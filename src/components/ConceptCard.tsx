import { Link } from 'react-router-dom'
import { CATEGORY_BY_ID } from '@/data/categories'
import type { Concept } from '@/data/types'
import { useStore } from '@/store'
import { Sketch } from './sketch/Sketch'
import { sketchFor } from './sketch/sketches'

export function ConceptCard({ c, why }: { c: Concept; why?: string }) {
  const cat = CATEGORY_BY_ID[c.category]
  const explored = useStore((s) => !!s.explored[c.id])
  const read = useStore((s) => s.explored[c.id]?.read ?? 0)
  return (
    <Link to={`/concept/${c.id}`} className="card concept-card" style={{ '--h': cat.hue } as React.CSSProperties}>
      <Sketch name={sketchFor(c.id, c.category)} hue={cat.hue} className="cc-sk" />
      <div className="spread" style={{ marginBottom: '.6rem' }}>
        <span className="chip chip-cat">{cat.glyph} {cat.name}</span>
        </div>
      <h3 style={{ fontSize: 'var(--t-lg)' }}>{c.title}</h3>
      <p className="muted" style={{ fontSize: 'var(--t-sm)', marginTop: '.4rem', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{why ?? c.intro}</p>
      {explored && <div className="readbar" title="How far you have read"><b><i style={{ width: `${Math.max(read, 4)}%` }} /></b>{read >= 95 ? 'read' : read > 0 ? `${read}% read` : 'opened'}</div>}
    </Link>
  )
}
