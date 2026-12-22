import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CONCEPTS, CONCEPT_BY_ID, neighbours } from '@/data'
import { CATEGORY_BY_ID } from '@/data/categories'
import { fmtYear } from '@/utils/format'
import { Sketch } from '@/components/sketch/Sketch'
import { sketchFor } from '@/components/sketch/sketches'

/** Shortest connection path between two concepts (BFS over the relationship graph). */
export function shortestPath(a: string, b: string): string[] | null {
  if (a === b) return [a]
  const prev = new Map<string, string>([[a, '']]); const q = [a]
  while (q.length) { const x = q.shift()!; for (const n of neighbours(x)) if (!prev.has(n.id)) { prev.set(n.id, x); if (n.id === b) { const path = [b]; let c = b; while (prev.get(c)) { c = prev.get(c)!; path.unshift(c) } return path } q.push(n.id) } }
  return null
}

export default function Compare() {
  const [p, setP] = useSearchParams()
  const a = CONCEPT_BY_ID[p.get('a') ?? ''] ?? CONCEPTS[0]
  const b = CONCEPT_BY_ID[p.get('b') ?? ''] ?? CONCEPTS[1]
  const set = (k: 'a' | 'b', v: string) => setP((o) => { const n = new URLSearchParams(o); n.set(k, v); return n }, { replace: true })
  const path = useMemo(() => shortestPath(a.id, b.id), [a.id, b.id])
  const shared = useMemo(() => { const nb = new Set(neighbours(b.id).map((n) => n.id)); return neighbours(a.id).filter((n) => nb.has(n.id)) }, [a.id, b.id])
  const opts = [...CONCEPTS].sort((x, y) => x.title.localeCompare(y.title))
  const col = (c: typeof a, key: 'a' | 'b') => {
    const cat = CATEGORY_BY_ID[c.category]; const years = c.history.map((h) => h.year)
    return (
      <section className="card stack" aria-label={c.title} >
        <Sketch name={sketchFor(c.id, c.category)} hue={cat.hue} size={72} />
        <label className="eyebrow" htmlFor={`sel-${key}`}>{key === 'a' ? 'First concept' : 'Second concept'}</label>
        <select id={`sel-${key}`} className="field" style={{ width: 'calc(100% - 84px)' }} value={c.id} onChange={(e) => set(key, e.target.value)}>{opts.map((o) => <option key={o.id} value={o.id}>{o.title}</option>)}</select>
        <span className="chip chip-cat" style={{ '--h': cat.hue, alignSelf: 'start' } as React.CSSProperties}>{cat.glyph} {cat.name}{c.subcategory ? ` · ${c.subcategory}` : ''}</span>
        <h2 style={{ fontSize: 'var(--t-xl)' }}><Link to={`/concept/${c.id}`}>{c.title}</Link></h2>
        <p className="muted">{c.intro}</p>
        <dl className="cmp"><dt>Key idea</dt><dd>{c.understanding[0].heading}: {c.understanding[0].body.slice(0, 170)}…</dd>
          <dt>Era of development</dt><dd>{fmtYear(Math.min(...years))} – {fmtYear(Math.max(...years))}</dd>
          <dt>Key people</dt><dd>{c.contributors.slice(0, 3).map((x) => x.name).join(', ')}</dd>
          <dt>Why it matters</dt><dd>{c.whyItMatters}</dd>
          <dt>Connections</dt><dd>{neighbours(c.id).length} direct links</dd></dl>
      </section>)
  }
  return (
    <div className="wrap page-in">
      <header className="pagehead stack"><p className="eyebrow">Compare anything</p><h1>Two ideas, side by side</h1><p className="lead">Pick any two concepts to see how they differ — and the shortest chain of ideas that connects them.</p></header>
      <div className="vs">{col(a, 'a')}<div className="vs-mid" aria-hidden="true"><Sketch name="scales" hue={250} /><span>vs</span></div>{col(b, 'b')}</div>
      <section className="card stack" style={{ marginTop: 'var(--s5)' }} aria-labelledby="path-h">
        <h2 id="path-h" style={{ fontSize: 'var(--t-lg)' }}>How they connect</h2>
        {path ? (path.length === 1 ? <p className="muted">That's the same concept.</p> : <>
          <ol className="route" aria-label="Chain of ideas">{path.map((id) => <li key={id}><Link className="chip chip-cat" style={{ '--h': CATEGORY_BY_ID[CONCEPT_BY_ID[id].category].hue } as React.CSSProperties} to={`/concept/${id}`}>{CONCEPT_BY_ID[id].title}</Link></li>)}</ol>
          <p className="note">{path.length - 1} step{path.length === 2 ? '' : 's'} apart. {path.slice(0, -1).map((id, i) => neighbours(id).find((n) => n.id === path[i + 1])?.why).filter(Boolean).join(' → ')}.</p></>) : <p className="muted">No connection recorded yet.</p>}
        {shared.length > 0 && <p className="note">Shared neighbours: {shared.map((s) => CONCEPT_BY_ID[s.id].title).join(', ')}.</p>}
        <div className="row"><Link className="btn btn-sm" to={`/universe?focus=${a.id}`}>See in universe</Link></div>
      </section>
    </div>
  )
}
