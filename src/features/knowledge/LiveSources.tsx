import { useEffect, useState } from 'react'
import type { Concept } from '@/data/types'
import { arxivPapers, commonsImages, gutenbergBooks, nasaImages, openAlexWorks, smithsonianObjects, wikidataFacts, wikipediaSummary, type WikiSummary } from '@/services/sources/providers'
import type { KnowledgeItem } from '@/services/sources/types'
import { useStore } from '@/store'

interface Live { wiki: WikiSummary | null; wd: Awaited<ReturnType<typeof wikidataFacts>>; images: KnowledgeItem[]; papers: KnowledgeItem[]; books: KnowledgeItem[]; artifacts: KnowledgeItem[]; errors: string[] }

const SCIENCE = new Set(['physics', 'astronomy', 'mathematics', 'biology', 'psychology', 'technology', 'economics'])

/** Fetches live, attributed information. Only the concept's public title/keywords leave the browser — never personal data. */
export function LiveSources({ concept, onLoaded }: { concept: Concept; onLoaded?: (w: WikiSummary | null) => void }) {
  const live = useStore((s) => s.prefs.liveSources)
  const lowData = useStore((s) => s.prefs.lowData)
  const empty: Live = { wiki: null, wd: null, images: [], papers: [], books: [], artifacts: [], errors: [] }
  const [data, setData] = useState<Live>(empty)
  const [pending, setPending] = useState(0)
  const [started, setStarted] = useState(false)
  const [tab, setTab] = useState<'images' | 'papers' | 'books'>('images')

  useEffect(() => { setData(empty); setStarted(false); setPending(0) }, [concept.id]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!live || lowData) return
    const ctrl = new AbortController(); const s = ctrl.signal
    setStarted(true)
    const q = concept.keywords?.[0] ?? concept.wiki
    const isSci = SCIENCE.has(concept.category)
    // Each provider reports independently, so one slow service never blocks the others from rendering.
    const jobs: { name: string; run: () => Promise<Partial<Live>> }[] = [
      { name: 'Wikipedia', run: async () => { const wiki = await wikipediaSummary(concept.wiki, s); onLoaded?.(wiki); return { wiki } } },
      { name: 'Wikidata', run: async () => ({ wd: await wikidataFacts(concept.wiki, s) }) },
      { name: 'Wikimedia Commons', run: async () => ({ images: await commonsImages(q, 6, s) }) },
    ]
    if (concept.category === 'astronomy' || concept.category === 'physics') jobs.push({ name: 'NASA', run: async () => ({ images: await nasaImages(q, 6, s) }) })
    if (isSci) jobs.push({ name: 'OpenAlex', run: async () => ({ papers: await openAlexWorks(q, 4, s) }) })
    if (['physics', 'astronomy', 'mathematics', 'technology'].includes(concept.category)) jobs.push({ name: 'arXiv', run: async () => ({ papers: await arxivPapers(q, 3, s) }) })
    if (concept.category === 'literature' || concept.category === 'philosophy') jobs.push({ name: 'Project Gutenberg', run: async () => ({ books: await gutenbergBooks(q, 4, s) }) })
    if (concept.category === 'art' || concept.category === 'history') jobs.push({ name: 'Smithsonian', run: async () => ({ artifacts: await smithsonianObjects(q, 6, s) }) })
    setPending(jobs.length)
    for (const j of jobs) {
      j.run().then((part) => {
        if (s.aborted) return
        setData((d) => ({ ...d, wiki: part.wiki ?? d.wiki, wd: part.wd ?? d.wd, images: [...d.images, ...(part.images ?? [])], papers: [...d.papers, ...(part.papers ?? [])], books: [...d.books, ...(part.books ?? [])], artifacts: [...d.artifacts, ...(part.artifacts ?? [])] }))
      }).catch(() => { if (!s.aborted) setData((d) => ({ ...d, errors: [...d.errors, j.name] })) })
        .finally(() => { if (!s.aborted) setPending((n) => n - 1) })
    }
    return () => ctrl.abort()
  }, [concept.id, live, lowData]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!live) return <div className="callout">Live sources are switched off in Privacy &amp; sources. Turn them on to see related articles, images and papers.</div>
  if (lowData) return <div className="callout">Low-data mode is on, so live sources are paused to save bandwidth.</div>
  const loadingAll = started && pending > 0 && !data.wiki && data.images.length + data.papers.length + data.books.length + data.artifacts.length === 0
  if (!started || loadingAll) return <div className="stack" aria-busy="true"><div className="skeleton" style={{ height: 20, width: '60%' }} /><div className="skeleton" style={{ height: 120 }} /></div>

  const sections = [
    { id: 'images' as const, label: `Images (${data.images.length + data.artifacts.length})`, items: [...data.images, ...data.artifacts] },
    { id: 'papers' as const, label: `Research (${data.papers.length})`, items: data.papers },
    { id: 'books' as const, label: `Free books (${data.books.length})`, items: data.books },
  ].filter((x) => x.items.length > 0)
  const cur = sections.find((x) => x.id === tab) ?? sections[0]

  return (
    <div className="stack">
      {data.wiki && (
        <div className="card live-wiki">
          {data.wiki.thumbnail && <img src={data.wiki.thumbnail} alt="" loading="lazy" width={120} height={120} referrerPolicy="no-referrer" />}
          <div>
            <p className="eyebrow">From Wikipedia · retrieved today</p>
            <p style={{ margin: '.4rem 0' }}>{data.wiki.extract}</p>
            <p className="note">Text from <a href={data.wiki.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>Wikipedia</a>, licensed {data.wiki.license}. Image licences are on each file's Commons page.{data.wd && <> · Wikidata: <a href={data.wd.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>{data.wd.id}</a></>}</p>
          </div>
        </div>
      )}
      {sections.length > 0 && (
        <>
          <div className="seg" role="tablist" aria-label="Live source types">
            {sections.map((s) => <button key={s.id} role="tab" aria-selected={cur?.id === s.id} onClick={() => setTab(s.id)}>{s.label}</button>)}
          </div>
          <ul className="live-grid" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {cur?.items.map((it) => (
              <li key={it.url} className="card live-item">
                {it.imageUrl && <img src={it.imageUrl} alt={it.title} loading="lazy" referrerPolicy="no-referrer" />}
                <div>
                  <a href={it.url} target="_blank" rel="noopener noreferrer" className="live-title">{it.title}</a>
                  {it.summary && <p className="note" style={{ marginTop: '.3rem' }}>{it.summary.slice(0, 160)}{it.summary.length > 160 ? '…' : ''}</p>}
                  <p className="note" style={{ marginTop: '.4rem' }}>{it.source.provider}{it.author ? ` · ${it.author}` : ''}{it.date ? ` · ${it.date}` : ''} · {it.source.license}</p>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      {pending > 0 && <p className="note" aria-live="polite">Still loading from {pending} more source{pending > 1 ? 's' : ''}…</p>}
      {pending === 0 && sections.length === 0 && !data.wiki && <div className="callout">No live results could be loaded right now (offline or a source is unavailable). The curated content on this page still works.</div>}
      {pending === 0 && data.errors.length > 0 && <p className="note">Some sources were unavailable: {data.errors.join(', ')}. MINDSCAPE keeps working without them.</p>}
      
    </div>
  )
}
