import { Link } from 'react-router-dom'
import { CATEGORY_BY_ID } from '@/data/categories'
import { CONCEPT_BY_ID, neighbours } from '@/data'

/** Small radial SVG map of a concept and its direct connections. Accessible: every node is a link. */
export function MiniGraph({ id, hideCenter }: { id: string; hideCenter?: boolean }) {
  const c = CONCEPT_BY_ID[id]
  const ns = neighbours(id).slice(0, 8)
  const Wrap = ({ to, link, children }: { to: string; link: boolean; children: React.ReactNode }) => (link ? <Link to={to}>{children}</Link> : <g>{children}</g>)
  const W = 480, H = 300, cx = 160, cy = H / 2, R = 108
  return (
    <svg viewBox={`-80 0 ${W} ${H}`} role="group" aria-label={hideCenter ? `Concepts connected to a hidden concept: ${ns.map((n) => CONCEPT_BY_ID[n.id].title).join(', ')}` : `Connections of ${c.title}`} style={{ width: '100%', height: 'auto' }}>
      {ns.map((n, i) => {
        const a = (i / ns.length) * Math.PI * 2 - Math.PI / 2
        const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R * .9
        const cat = CATEGORY_BY_ID[CONCEPT_BY_ID[n.id].category]
        const label = CONCEPT_BY_ID[n.id].title
        const anchor = x < cx - 10 ? 'end' : x > cx + 10 ? 'start' : 'middle'
        const lx = anchor === 'end' ? x - 12 : anchor === 'start' ? x + 12 : x
        const ly = anchor === 'middle' ? (y < cy ? y - 14 : y + 24) : y + 4
        return (
          <g key={n.id}>
            <line x1={cx} y1={cy} x2={x} y2={y} style={{ stroke: "var(--iris)" }} strokeWidth="1.4" strokeDasharray="3 5" strokeLinecap="round" />
            <Wrap to={`/concept/${n.id}`} link={!hideCenter}>
              <title>{`${label}${hideCenter ? '' : ': ' + n.why}`}</title>
              <circle cx={x} cy={y} r={8} fill={`hsl(${cat.hue} 70% 72%)`} style={{ stroke: "var(--surface)" }} strokeWidth="2.5" />
              <text x={lx} y={ly} textAnchor={anchor} fontSize="12.5" fontWeight="600" style={{ fill: "var(--text)" }}>{label.length > 22 ? label.slice(0, 21) + '…' : label}</text>
            </Wrap>
          </g>
        )
      })}
      <circle cx={cx} cy={cy} r={16} fill={`hsl(${CATEGORY_BY_ID[c.category].hue} 70% 72%)`} style={{ stroke: "var(--surface)" }} strokeWidth="3" />
      {hideCenter && <text x={cx} y={cy + 6} textAnchor="middle" fontSize="18" fontWeight="700" fill="#fff" aria-hidden="true">?</text>}
      <circle cx={cx} cy={cy} r={24} fill="none" style={{ stroke: "var(--iris)" }} strokeDasharray="2 4" />
    </svg>
  )
}
