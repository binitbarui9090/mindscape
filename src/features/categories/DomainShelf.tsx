import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ConceptCard } from '@/components/ConceptCard'
import { Sketch } from '@/components/sketch/Sketch'
import { CATEGORY_SKETCHES } from '@/components/sketch/sketches'
import { Icon } from '@/components/Icon'
import { useStore } from '@/store'
import type { Category, Concept } from '@/data/types'

/** One domain: a heading with its 3D icon and progress, then a swipeable shelf of its concepts. */
export function DomainShelf({ cat, items }: { cat: Category; items: Concept[] }) {
  const rail = useRef<HTMLDivElement>(null)
  const explored = useStore((s) => s.explored)
  const done = items.filter((c) => explored[c.id]).length
  const go = (dir: 1 | -1) => rail.current?.scrollBy({ left: dir * Math.round(rail.current.clientWidth * 0.8), behavior: 'smooth' })
  return (
    <section className="shelf" id={`d-${cat.id}`} aria-labelledby={`h-${cat.id}`} style={{ '--h': cat.hue } as React.CSSProperties}>
      <header className="shelf-head">
        <Sketch name={CATEGORY_SKETCHES[cat.id][0]} hue={cat.hue} className="shelf-ic" />
        <div className="shelf-title">
          <h2 id={`h-${cat.id}`}>{cat.name}</h2>
          <p className="muted">{cat.tagline}</p>
        </div>
        <div className="shelf-meta">
          <span className="note">{done}/{items.length} explored</span>
          <Link className="btn btn-sm" to={`/category/${cat.id}`}>Open {cat.name}</Link>
          <div className="shelf-arrows">
            <button className="icon-btn" onClick={() => go(-1)} aria-label={`Scroll ${cat.name} back`}><Icon name="arrow" size={16} style={{ transform: 'rotate(180deg)' }} /></button>
            <button className="icon-btn" onClick={() => go(1)} aria-label={`Scroll ${cat.name} forward`}><Icon name="arrow" size={16} /></button>
          </div>
        </div>
      </header>
      <div className="scroller shelf-rail" ref={rail} tabIndex={0} aria-label={`${cat.name} concepts`}>
        {items.map((c) => <ConceptCard key={c.id} c={c} />)}
      </div>
    </section>
  )
}
