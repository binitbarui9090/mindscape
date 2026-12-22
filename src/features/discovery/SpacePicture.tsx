import { useEffect, useRef, useState } from 'react'
import { nasaApod } from '@/services/sources/providers'
import type { KnowledgeItem } from '@/services/sources/types'
import { useStore } from '@/store'

/** NASA Astronomy Picture of the Day. Renders nothing at all if the service (or DEMO_KEY quota) is unavailable. */
export function SpacePicture() {
  const live = useStore((s) => s.prefs.liveSources && !s.prefs.lowData)
  const [item, setItem] = useState<KnowledgeItem | null>(null)
  const holder = useRef<HTMLDivElement>(null)
  // Only ask NASA once the section is about to scroll into view — no request for visitors who never get that far.
  useEffect(() => {
    if (!live || !holder.current) return
    const c = new AbortController()
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); nasaApod(c.signal).then((x) => !c.signal.aborted && setItem(x)) } }, { rootMargin: '300px' })
    io.observe(holder.current)
    return () => { io.disconnect(); c.abort() }
  }, [live])
  if (!item) return <div ref={holder} aria-hidden="true" style={{ height: 1 }} />
  return (
    <section className="wrap" style={{ paddingBlock: 'var(--s6)' }} aria-labelledby="apod-h">
      <figure className="card" style={{ margin: 0, display: 'grid', gap: 'var(--s4)', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', alignItems: 'center', overflow: 'hidden' }}>
        <img src={item.imageUrl} alt={item.title} loading="lazy" referrerPolicy="no-referrer" style={{ width: '100%', maxHeight: 340, objectFit: 'cover', borderRadius: 'var(--r-md)' }} />
        <figcaption className="stack"><p className="eyebrow" id="apod-h">NASA · Astronomy Picture of the Day · {item.date}</p>
          <h2 style={{ fontSize: 'var(--t-xl)' }}>{item.title}</h2><p className="muted" style={{ fontSize: 'var(--t-sm)' }}>{item.summary?.slice(0, 260)}…</p>
          <p className="note"><a href={item.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>View on NASA APOD</a> · {item.source.license}</p></figcaption>
      </figure>
    </section>
  )
}
