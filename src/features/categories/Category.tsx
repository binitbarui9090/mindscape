import { Link, useParams } from 'react-router-dom'
import { CATEGORY_BY_ID } from '@/data/categories'
import { conceptsIn } from '@/data'
import { ConceptCard } from '@/components/ConceptCard'
import { useStore } from '@/store'
import type { CategoryId } from '@/data/types'

export default function Category() {
  const { id } = useParams()
  const cat = CATEGORY_BY_ID[id as CategoryId]
  const explored = useStore((s) => s.explored)
  if (!cat) return <div className="wrap-narrow section"><h1>Unknown domain</h1><Link className="btn" to="/explore">Explore all</Link></div>
  const list = conceptsIn(cat.id)
  const done = list.filter((c) => explored[c.id]).length
  return (
    <div className="wrap page-in" style={{ '--h': cat.hue } as React.CSSProperties}>
      <header className="pagehead stack">
        <p className="eyebrow" style={{ color: `hsl(${cat.hue} 75% 70%)` }}>{cat.glyph} Domain</p>
        <h1>{cat.name}</h1>
        <p className="lead">{cat.tagline}.</p>
        <div className="row">{cat.subcategories.map((s) => <span key={s} className="chip">{s}</span>)}</div>
        <div className="row"><Link className="btn btn-primary" to={`/play/category/${cat.id}`}>{cat.name} challenge</Link><Link className="btn" to={`/universe?cat=${cat.id}`}>See in universe</Link><span className="note">{done}/{list.length} explored</span></div>
      </header>
      <div className="grid grid-3">{list.map((c) => <ConceptCard key={c.id} c={c} />)}</div>
    </div>
  )
}
