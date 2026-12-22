import DOMPurify from 'dompurify'

/** Plain-text only: strip every tag from external content. */
export function toText(html: unknown): string {
  if (typeof html !== 'string') return ''
  const clean = DOMPurify.sanitize(html, { ALLOWED_TAGS: [], KEEP_CONTENT: true })
  const el = document.createElement('textarea')
  el.innerHTML = clean
  return el.value.replace(/\s+/g, ' ').trim()
}

/** Only allow http(s) URLs from external data. */
export function safeUrl(u: unknown): string | undefined {
  if (typeof u !== 'string') return undefined
  try { const x = new URL(u); return x.protocol === 'https:' || x.protocol === 'http:' ? x.toString() : undefined } catch { return undefined }
}

export const str = (v: unknown, max = 600): string => (typeof v === 'string' ? toText(v).slice(0, max) : '')
