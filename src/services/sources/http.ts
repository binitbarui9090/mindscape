import { idb } from '../db'

export class SourceError extends Error {
  constructor(public provider: string, message: string, public status?: number) { super(message) }
}

interface CacheEntry<T> { at: number; data: T }
const inflight = new Map<string, Promise<unknown>>() // request deduplication
const mem = new Map<string, CacheEntry<unknown>>()

export interface FetchOpts {
  provider: string
  ttlMs?: number // cache lifetime (default 24h)
  timeoutMs?: number
  retries?: number
  as?: 'json' | 'text'
  signal?: AbortSignal
}

/** Minimum gap between requests per provider, to stay well inside public rate limits. */
const lastCall = new Map<string, number>()
const MIN_GAP: Record<string, number> = { arXiv: 3000 } // arXiv API asks for max 1 request / 3 seconds

async function throttle(provider: string) {
  const gap = MIN_GAP[provider]
  if (!gap) return
  const wait = (lastCall.get(provider) ?? 0) + gap - Date.now()
  lastCall.set(provider, Math.max(Date.now(), (lastCall.get(provider) ?? 0) + gap))
  if (wait > 0) await new Promise((r) => setTimeout(r, wait))
}

/**
 * Fetch with: in-memory + IndexedDB cache, in-flight dedupe, timeout, bounded retry with backoff.
 * Falls back to stale cache if the network fails (offline-friendly).
 * Never sends cookies or custom identifying headers.
 */
export async function cachedFetch<T>(url: string, opts: FetchOpts): Promise<T> {
  const { provider, ttlMs = 24 * 3600_000, timeoutMs = 7000, retries = 1, as = 'json' } = opts
  const key = url
  const now = Date.now()
  const m = mem.get(key) as CacheEntry<T> | undefined
  if (m && now - m.at < ttlMs) return m.data

  let stored: CacheEntry<T> | undefined
  try { stored = await idb.get<CacheEntry<T>>('cache', key) } catch { /* no idb */ }
  if (stored && now - stored.at < ttlMs) { mem.set(key, stored); return stored.data }

  const existing = inflight.get(key) as Promise<T> | undefined
  if (existing) return existing

  const p = (async () => {
    let lastErr: unknown
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        await throttle(provider)
        const ctrl = new AbortController()
        const timer = setTimeout(() => ctrl.abort(), timeoutMs)
        opts.signal?.addEventListener('abort', () => ctrl.abort(), { once: true })
        let res: Response
        try {
          res = await fetch(url, { signal: ctrl.signal, credentials: 'omit', referrerPolicy: 'no-referrer', headers: { Accept: as === 'json' ? 'application/json' : '*/*' } })
        } finally { clearTimeout(timer) }
        if (res.status === 429 || res.status >= 500) throw new SourceError(provider, `HTTP ${res.status}`, res.status)
        if (!res.ok) throw new SourceError(provider, `HTTP ${res.status}`, res.status) // 4xx: not retried below
        const data = (as === 'json' ? await res.json() : await res.text()) as T
        const entry: CacheEntry<T> = { at: Date.now(), data }
        mem.set(key, entry)
        idb.set('cache', key, entry).catch(() => {})
        return data
      } catch (e) {
        lastErr = e
        if (e instanceof SourceError && e.status && e.status < 500 && e.status !== 429) break
        if (opts.signal?.aborted) break
        if (attempt < retries) await new Promise((r) => setTimeout(r, 400 * 2 ** attempt))
      }
    }
    // Offline / failing: serve stale cache if we have any.
    if (stored) return stored.data
    throw lastErr instanceof Error ? lastErr : new SourceError(provider, 'Request failed')
  })()
  inflight.set(key, p)
  try { return await p } finally { inflight.delete(key) }
}

export const clearApiCache = async () => { mem.clear(); await idb.clear('cache').catch(() => {}) }
