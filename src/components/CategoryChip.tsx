import { CATEGORY_BY_ID } from '@/data/categories'
import type { CategoryId } from '@/data/types'
import { Link } from 'react-router-dom'

export function CategoryChip({ id, link = true }: { id: CategoryId; link?: boolean }) {
  const c = CATEGORY_BY_ID[id]
  const style = { '--h': c.hue } as React.CSSProperties
  return link
    ? <Link to={`/category/${id}`} className="chip chip-cat" style={style}>{c.glyph} {c.name}</Link>
    : <span className="chip chip-cat" style={style}>{c.glyph} {c.name}</span>
}
