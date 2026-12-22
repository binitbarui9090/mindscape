import type { SourceRef } from '@/data/types'
import { cachedFetch } from './http'
import { safeUrl, str, toText } from './sanitize'
import type { KnowledgeItem, ProviderInfo } from './types'

const today = () => new Date().toISOString().slice(0, 10)
const enc = encodeURIComponent

/* ---------------------------------------------------------------- Wikipedia */
export interface WikiSummary { title: string; extract: string; description?: string; thumbnail?: string; image?: string; url: string; license: string; lang: string; source: SourceRef }

export async function wikipediaSummary(title: string, signal?: AbortSignal): Promise<WikiSummary | null> {
  try {
    const j = await cachedFetch<any>(`https://en.wikipedia.org/api/rest_v1/page/summary/${enc(title.replace(/ /g, '_'))}`, { provider: 'Wikipedia', signal })
    if (!j || typeof j !== 'object' || j.type === 'disambiguation' && !j.extract) return null
    const url = safeUrl(j.content_urls?.desktop?.page) ?? `https://en.wikipedia.org/wiki/${enc(title)}`
    return {
      title: str(j.title, 200), extract: str(j.extract, 2000), description: str(j.description, 200) || undefined,
      thumbnail: safeUrl(j.thumbnail?.source), image: safeUrl(j.originalimage?.source), url, license: 'CC BY-SA 4.0', lang: 'en',
      source: { provider: 'Wikipedia', title: str(j.title, 200), url, license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', retrievedAt: today() },
    }
  } catch { return null }
}

export async function wikipediaSearch(q: string, limit = 6, signal?: AbortSignal): Promise<KnowledgeItem[]> {
  const j = await cachedFetch<any>(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${enc(q)}&srlimit=${limit}&format=json&origin=*`, { provider: 'Wikipedia', ttlMs: 6 * 3600_000, signal })
  const rows: any[] = j?.query?.search ?? []
  return rows.map((r) => {
    const url = `https://en.wikipedia.org/wiki/${enc(String(r.title).replace(/ /g, '_'))}`
    return { provider: 'Wikipedia', kind: 'article' as const, title: str(r.title, 200), summary: str(r.snippet, 300), url,
      source: { provider: 'Wikipedia', title: str(r.title, 200), url, license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', retrievedAt: today() } }
  })
}

/* ----------------------------------------------------------------- Wikidata */
export async function wikidataSearch(q: string, limit = 5, signal?: AbortSignal): Promise<KnowledgeItem[]> {
  const j = await cachedFetch<any>(`https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${enc(q)}&language=en&uselang=en&limit=${limit}&format=json&origin=*`, { provider: 'Wikidata', ttlMs: 24 * 3600_000, signal })
  const rows: any[] = j?.search ?? []
  return rows.map((r) => {
    const url = safeUrl(r.concepturi) ?? `https://www.wikidata.org/wiki/${enc(String(r.id))}`
    return { provider: 'Wikidata', kind: 'entity' as const, title: str(r.label, 200), summary: str(r.description, 300), url,
      source: { provider: 'Wikidata', title: `${str(r.label, 200)} (${str(r.id, 20)})`, url, license: 'CC0 1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', retrievedAt: today() } }
  })
}

/** Structured facts for an entity (inception, discoverer, etc.) — a few readable claims. */
export async function wikidataFacts(wikiTitle: string, signal?: AbortSignal): Promise<{ id: string; label: string; description: string; url: string } | null> {
  try {
    const j = await cachedFetch<any>(`https://en.wikipedia.org/w/api.php?action=query&prop=pageprops&ppprop=wikibase_item&titles=${enc(wikiTitle)}&format=json&origin=*&redirects=1`, { provider: 'Wikipedia', signal })
    const pages = j?.query?.pages ?? {}
    const id = Object.values<any>(pages)[0]?.pageprops?.wikibase_item
    if (typeof id !== 'string' || !/^Q\d+$/.test(id)) return null
    const e = await cachedFetch<any>(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${id}&props=labels|descriptions&languages=en&format=json&origin=*`, { provider: 'Wikidata', signal })
    const ent = e?.entities?.[id]
    return { id, label: str(ent?.labels?.en?.value, 200), description: str(ent?.descriptions?.en?.value, 300), url: `https://www.wikidata.org/wiki/${id}` }
  } catch { return null }
}

/* ------------------------------------------------------------ Wikimedia Commons */
export async function commonsImages(q: string, limit = 6, signal?: AbortSignal): Promise<KnowledgeItem[]> {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${enc(q + ' filetype:bitmap')}&gsrnamespace=6&gsrlimit=${limit}&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=640&format=json&origin=*`
  const j = await cachedFetch<any>(url, { provider: 'Wikimedia Commons', ttlMs: 24 * 3600_000, signal })
  const pages: any[] = Object.values(j?.query?.pages ?? {})
  const out: KnowledgeItem[] = []
  for (const p of pages) {
    const ii = p.imageinfo?.[0]
    const thumb = safeUrl(ii?.thumburl)
    if (!thumb) continue
    const meta = ii.extmetadata ?? {}
    const license = str(meta.LicenseShortName?.value, 60)
    if (!license) continue // never present media without a clear license
    const page = safeUrl(ii.descriptionurl) ?? 'https://commons.wikimedia.org'
    const author = str(meta.Artist?.value, 120) || 'Unknown'
    out.push({ provider: 'Wikimedia Commons', kind: 'image', title: str(p.title, 200).replace(/^File:/, ''), imageUrl: thumb, url: page, author,
      summary: str(meta.ImageDescription?.value, 240),
      source: { provider: 'Wikimedia Commons', title: str(p.title, 200), url: page, license, licenseUrl: safeUrl(meta.LicenseUrl?.value), retrievedAt: today() } })
  }
  return out
}

/* --------------------------------------------------------------------- NASA */
const NASA_KEY = (import.meta.env?.VITE_NASA_API_KEY as string | undefined) || ''
/** NASA Image and Video Library — no key required. Public-domain by default, but some items carry usage guidelines. */
export async function nasaImages(q: string, limit = 6, signal?: AbortSignal): Promise<KnowledgeItem[]> {
  const j = await cachedFetch<any>(`https://images-api.nasa.gov/search?q=${enc(q)}&media_type=image&page_size=${limit}`, { provider: 'NASA', ttlMs: 24 * 3600_000, signal })
  const items: any[] = j?.collection?.items ?? []
  const out: KnowledgeItem[] = []
  for (const it of items.slice(0, limit)) {
    const d = it.data?.[0]; const thumb = safeUrl(it.links?.[0]?.href)
    if (!d || !thumb) continue
    const url = `https://images.nasa.gov/details/${enc(String(d.nasa_id))}`
    out.push({ provider: 'NASA', kind: 'image', title: str(d.title, 200), summary: str(d.description, 280), imageUrl: thumb, url, date: str(d.date_created, 20).slice(0, 10), author: str(d.photographer || d.secondary_creator || d.center, 100) || 'NASA',
      source: { provider: 'NASA Image and Video Library', title: str(d.title, 200), url, license: 'NASA media usage guidelines (generally public domain)', licenseUrl: 'https://www.nasa.gov/nasa-brand-center/images-and-media/', retrievedAt: today() } })
  }
  return out
}

/** Astronomy Picture of the Day. Uses DEMO_KEY unless VITE_NASA_API_KEY is set (DEMO_KEY is heavily rate-limited). */
export async function nasaApod(signal?: AbortSignal): Promise<KnowledgeItem | null> {
  try {
    const j = await cachedFetch<any>(`https://api.nasa.gov/planetary/apod?api_key=${enc(NASA_KEY || 'DEMO_KEY')}&thumbs=true`, { provider: 'NASA', ttlMs: 6 * 3600_000, signal, retries: 1 })
    const img = j.media_type === 'image' ? safeUrl(j.url) : safeUrl(j.thumbnail_url)
    if (!img) return null
    const url = `https://apod.nasa.gov/apod/ap${String(j.date).slice(2).replace(/-/g, '')}.html`
    return { provider: 'NASA', kind: 'image', title: str(j.title, 200), summary: str(j.explanation, 500), imageUrl: img, url, date: str(j.date, 12), author: str(j.copyright, 100) || 'NASA',
      source: { provider: 'NASA APOD', title: str(j.title, 200), url, license: j.copyright ? `© ${str(j.copyright, 80)} — used per APOD terms` : 'NASA (public domain unless noted)', retrievedAt: today() } }
  } catch { return null }
}

/* ----------------------------------------------------------------- OpenAlex */
/** Scholarly works. No key required; the "polite pool" is available by passing an email, which we deliberately do NOT send (privacy). */
export async function openAlexWorks(q: string, limit = 5, signal?: AbortSignal): Promise<KnowledgeItem[]> {
  const j = await cachedFetch<any>(`https://api.openalex.org/works?search=${enc(q)}&per-page=${limit}&select=id,display_name,publication_year,doi,authorships,cited_by_count,primary_location&sort=cited_by_count:desc`, { provider: 'OpenAlex', ttlMs: 24 * 3600_000, signal })
  const rows: any[] = j?.results ?? []
  return rows.map((r) => {
    const url = safeUrl(r.doi) ?? safeUrl(r.id) ?? 'https://openalex.org'
    const authors = (r.authorships ?? []).slice(0, 3).map((a: any) => str(a?.author?.display_name, 80)).filter(Boolean).join(', ')
    return { provider: 'OpenAlex', kind: 'paper' as const, title: str(r.display_name, 300), url, author: authors || undefined, date: r.publication_year ? String(r.publication_year) : undefined,
      summary: `${r.cited_by_count ?? 0} citations${r.primary_location?.source?.display_name ? ' · ' + str(r.primary_location.source.display_name, 100) : ''}`,
      source: { provider: 'OpenAlex', title: str(r.display_name, 300), url, license: 'CC0 (OpenAlex metadata)', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', retrievedAt: today() } }
  })
}

/* -------------------------------------------------------------------- arXiv */
/**
 * arXiv Atom API. TESTED: export.arxiv.org sends NO Access-Control-Allow-Origin header, so browsers block direct calls.
 * It is therefore only active when VITE_ARXIV_PROXY_URL points at a CORS-enabled proxy you control
 * (the proxy receives `?search_query=...` and must forward to https://export.arxiv.org/api/query). Otherwise returns [].
 * Parsed with DOMParser (never injected as HTML). Throttled to 1 request / 3s as arXiv requires.
 */
const ARXIV_PROXY = (import.meta.env?.VITE_ARXIV_PROXY_URL as string | undefined) || ''
export const arxivAvailable = () => !!ARXIV_PROXY
export async function arxivPapers(q: string, limit = 4, signal?: AbortSignal): Promise<KnowledgeItem[]> {
  if (!ARXIV_PROXY) return []
  const xml = await cachedFetch<string>(`${ARXIV_PROXY}?search_query=all:${enc(q)}&start=0&max_results=${limit}&sortBy=relevance`, { provider: 'arXiv', as: 'text', ttlMs: 24 * 3600_000, signal })
  const doc = new DOMParser().parseFromString(xml, 'application/xml')
  return Array.from(doc.getElementsByTagName('entry')).map((e) => {
    const g = (t: string) => e.getElementsByTagName(t)[0]?.textContent ?? ''
    const url = safeUrl(g('id').replace('http://', 'https://')) ?? 'https://arxiv.org'
    const authors = Array.from(e.getElementsByTagName('author')).slice(0, 3).map((a) => str(a.getElementsByTagName('name')[0]?.textContent, 80)).join(', ')
    return { provider: 'arXiv', kind: 'paper' as const, title: str(g('title'), 300), summary: str(g('summary'), 320), url, author: authors, date: str(g('published'), 10),
      source: { provider: 'arXiv', title: str(g('title'), 300), url, license: 'Per-paper license chosen by authors; metadata is free to reuse', licenseUrl: 'https://info.arxiv.org/help/license/index.html', retrievedAt: today() } }
  })
}

/* --------------------------------------------------------------- Smithsonian */
/** Smithsonian Open Access uses an api.data.gov key. DEMO_KEY works (tested, CORS enabled) but is heavily rate-limited; set VITE_SMITHSONIAN_API_KEY for a real one. */
const SI_KEY = (import.meta.env?.VITE_SMITHSONIAN_API_KEY as string | undefined) || 'DEMO_KEY'
export const smithsonianAvailable = () => true
export async function smithsonianObjects(q: string, limit = 6, signal?: AbortSignal): Promise<KnowledgeItem[]> {
  const j = await cachedFetch<any>(`https://api.si.edu/openaccess/api/v1.0/search?q=${enc(q + ' AND online_media_type:"Images"')}&rows=${limit}&api_key=${enc(SI_KEY)}`, { provider: 'Smithsonian', ttlMs: 24 * 3600_000, signal, retries: 1 })
  const rows: any[] = j?.response?.rows ?? []
  const out: KnowledgeItem[] = []
  for (const r of rows) {
    const media = r.content?.descriptiveNonRepeating?.online_media?.media?.[0]
    const img = safeUrl(media?.content); const url = safeUrl(r.content?.descriptiveNonRepeating?.record_link)
    if (!img || !url) continue
    out.push({ provider: 'Smithsonian', kind: 'artifact', title: str(r.title, 200), imageUrl: img, url, summary: str(r.content?.freetext?.notes?.[0]?.content, 240),
      source: { provider: 'Smithsonian Open Access', title: str(r.title, 200), url, license: 'CC0 where marked in the record', licenseUrl: 'https://www.si.edu/openaccess', retrievedAt: today() } })
  }
  return out
}

/* ----------------------------------------------------- Project Gutenberg (Gutendex) */
/** Gutendex is a community JSON API over Project Gutenberg's catalogue. */
export async function gutenbergBooks(q: string, limit = 5, signal?: AbortSignal): Promise<KnowledgeItem[]> {
  const j = await cachedFetch<any>(`https://gutendex.com/books/?search=${enc(q)}`, { provider: 'Gutenberg', ttlMs: 7 * 24 * 3600_000, signal })
  const rows: any[] = (j?.results ?? []).slice(0, limit)
  return rows.map((b) => {
    const url = `https://www.gutenberg.org/ebooks/${enc(String(b.id))}`
    return { provider: 'Project Gutenberg', kind: 'book' as const, title: str(b.title, 200), url, author: (b.authors ?? []).map((a: any) => str(a.name, 80)).join('; ') || undefined, imageUrl: safeUrl(b.formats?.['image/jpeg']),
      summary: `${(b.download_count ?? 0).toLocaleString()} downloads`,
      source: { provider: 'Project Gutenberg', title: str(b.title, 200), url, license: 'Public domain in the USA (check your jurisdiction)', licenseUrl: 'https://www.gutenberg.org/policy/permission.html', retrievedAt: today() } }
  })
}

export const PROVIDERS: ProviderInfo[] = [
  { id: 'wikipedia', name: 'Wikipedia (REST + Action API)', homepage: 'https://en.wikipedia.org', docs: 'https://en.wikipedia.org/api/rest_v1/', auth: 'None', rateLimit: 'Generous; asks clients to be considerate (<200 req/s) and set a User-Agent where possible', license: 'Text CC BY-SA 4.0; attribution + share-alike required', status: 'integrated', notes: 'Summaries, thumbnails, search.' },
  { id: 'wikidata', name: 'Wikidata', homepage: 'https://www.wikidata.org', docs: 'https://www.wikidata.org/w/api.php', auth: 'None', rateLimit: 'Standard MediaWiki limits', license: 'CC0 1.0', status: 'integrated', notes: 'Entity search and identifiers.' },
  { id: 'commons', name: 'Wikimedia Commons', homepage: 'https://commons.wikimedia.org', docs: 'https://commons.wikimedia.org/w/api.php', auth: 'None', rateLimit: 'Standard MediaWiki limits', license: 'Per-file (CC BY, CC BY-SA, CC0, public domain…). MINDSCAPE shows author + license for each image and hides images with no license data.', status: 'integrated', notes: 'Image search with license metadata.' },
  { id: 'nasa', name: 'NASA Open APIs', homepage: 'https://api.nasa.gov', docs: 'https://api.nasa.gov', auth: 'Image library: none. APOD: api.nasa.gov key (DEMO_KEY works but is limited to ~30 req/hr per IP, 50/day)', rateLimit: 'Per-key via api.data.gov', license: 'Generally public domain; some media carry third-party copyright (APOD flags it)', status: 'integrated', notes: 'Image and Video Library + APOD.' },
  { id: 'openalex', name: 'OpenAlex', homepage: 'https://openalex.org', docs: 'https://docs.openalex.org', auth: 'None for basic use', rateLimit: 'Daily request budget; optional polite-pool email (not sent by MINDSCAPE)', license: 'CC0', status: 'integrated', notes: 'Scholarly works ranked by citations.' },
  { id: 'arxiv', name: 'arXiv API', homepage: 'https://arxiv.org', docs: 'https://info.arxiv.org/help/api/index.html', auth: 'None, but arXiv sends no CORS headers, so browsers cannot call it directly', rateLimit: '1 request per 3 seconds (enforced client-side)', license: 'Metadata free to reuse; papers carry authors\' licenses', status: 'optional', notes: 'Code complete and parsed safely, but INACTIVE unless VITE_ARXIV_PROXY_URL is set to a CORS proxy you run. Research papers come from OpenAlex meanwhile.' },
  { id: 'smithsonian', name: 'Smithsonian Open Access', homepage: 'https://www.si.edu/openaccess', docs: 'https://edan.si.edu/openaccess/apidocs/', auth: 'api.data.gov key. DEMO_KEY is used by default (tested working, low limits); set VITE_SMITHSONIAN_API_KEY for your own free key', rateLimit: 'DEMO_KEY: ~30 req/hr and 50/day per IP; own key: 1,000/hr', license: 'CC0 for open-access records', status: 'integrated', notes: 'Art/history objects with images.' },
  { id: 'gutenberg', name: 'Project Gutenberg via Gutendex', homepage: 'https://www.gutenberg.org', docs: 'https://gutendex.com', auth: 'None', rateLimit: 'Community-run service; be gentle (results cached 7 days)', license: 'Public domain in the USA', status: 'integrated', notes: 'Free public-domain books. During testing the service was intermittently unreachable; the app degrades gracefully.' },
]

export { toText }
