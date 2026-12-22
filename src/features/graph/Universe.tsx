import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CATEGORIES, CATEGORY_BY_ID } from '@/data/categories'
import { CONCEPTS, CONCEPT_BY_ID, EDGES, neighbours } from '@/data'
import { SearchBox } from '@/components/SearchBox'
import { Icon } from '@/components/Icon'
import { useStore } from '@/store'
import { useGraphEngine, rotate, DIST_MAX, DIST_MIN, type View } from './useGraphEngine'
import { hashString, todayKey } from '@/utils/rand'

/** Concept ids within `depth` hops of `id`. */
function ring(id: string, depth: number) {
  const seen = new Set([id]); let frontier = [id]
  for (let d = 0; d < depth; d++) {
    const next: string[] = []
    for (const f of frontier) for (const n of neighbours(f)) if (!seen.has(n.id)) { seen.add(n.id); next.push(n.id) }
    frontier = next
  }
  return seen
}

const deg = (r: number) => Math.round((r * 180) / Math.PI)
const rad = (d: number) => (d * Math.PI) / 180

/** Three coloured axes that turn with the camera, so you always know which way is which. */
function AxisGizmo({ view }: { view: View }) {
  const axes = ([['X', 1, 0, 0, '#ff6b7a'], ['Y', 0, 1, 0, '#7ef0a1'], ['Z', 0, 0, 1, '#6ea8ff']] as const)
    .map(([l, x, y, z, c]) => { const [vx, vy, vz] = rotate(view, x, y, z); return { l, c, vx, vy, vz } })
    .sort((a, b) => b.vz - a.vz)
  return (
    <svg className="uni-gizmo" viewBox="-36 -36 72 72" width="72" height="72" role="img" aria-label={`Axes: pitch ${deg(view.pitch)}°, yaw ${deg(view.yaw)}°, roll ${deg(view.roll)}°`}>
      <circle r="33" fill="rgba(255,255,255,.04)" stroke="rgba(255,255,255,.14)" />
      {axes.map((a) => (
        <g key={a.l} opacity={a.vz > 0 ? 0.55 : 1}>
          <line x1="0" y1="0" x2={a.vx * 22} y2={-a.vy * 22} stroke={a.c} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx={a.vx * 22} cy={-a.vy * 22} r="5.4" fill={a.c} />
          <text x={a.vx * 22} y={-a.vy * 22 + 3} fontSize="8" fontWeight="700" textAnchor="middle" fill="#04060c">{a.l}</text>
        </g>
      ))}
    </svg>
  )
}

function Slider({ label, value, min, max, unit, onChange }: { label: string; value: number; min: number; max: number; unit?: string; onChange: (v: number) => void }) {
  return (
    <label className="uni-slider"><span>{label}</span>
      <input type="range" min={min} max={max} step="1" value={Math.max(min, Math.min(max, value))} onChange={(e) => onChange(Number(e.target.value))} />
      <output>{value}{unit}</output></label>
  )
}

export default function Universe() {
  const [params, setParams] = useSearchParams()
  const motion = useStore((s) => s.prefs.motion)
  const reduce = motion === 'reduce' || (motion === 'system' && typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)
  const startId = useMemo(() => {
    const f = params.get('focus'); if (f && CONCEPT_BY_ID[f]) return f
    const hubs = [...CONCEPTS].sort((a, b) => neighbours(b.id).length - neighbours(a.id).length).slice(0, 12)
    return hubs[hashString(todayKey()) % hubs.length].id
  }, []) // eslint-disable-line
  const [visible, setVisible] = useState<Set<string>>(() => ring(startId, 2))
  // On phones the detail sheet covers the map, so only open it when the user arrived with an explicit focus.
  const [selected, setSelected] = useState<string | null>(params.get('focus') || innerWidth > 760 ? startId : null)
  const [hidden, setHidden] = useState<Set<string>>(() => { const c = params.get('cat'); return c ? new Set(CATEGORIES.filter((x) => x.id !== c).map((x) => x.id)) : new Set() })
  const ref = useRef<HTMLCanvasElement>(null)
  const [key, setKey] = useState('')
  const [view, setView] = useState<View>({ yaw: 0.5, pitch: -0.28, roll: 0, dist: 780 })
  const [spinning, setSpinning] = useState(!reduce)
  const [camOpen, setCamOpen] = useState(() => innerWidth > 760)
  const markExplored = useStore((s) => s.markExplored)

  const select = (id: string | null) => {
    setSelected(id)
    if (id) {
      if (innerWidth <= 760) setCamOpen(false) // one bottom sheet at a time on phones
      // progressive loading: reveal one more ring around whatever you touch
      setVisible((v) => { const n = new Set(v); for (const x of ring(id, 1)) n.add(x); return n.size === v.size ? v : n })
      setParams((p) => { const q = new URLSearchParams(p); q.set('focus', id); return q }, { replace: true })
    }
  }
  const api = useGraphEngine(ref, { visible, selected, filter: hidden, reduceMotion: reduce, onSelect: select, onCamera: (v, sp) => { setView(v); setSpinning(sp) } })
  useEffect(() => { document.title = 'Knowledge Universe — MINDSCAPE' }, [])

  const sel = selected ? CONCEPT_BY_ID[selected] : null
  const ns = selected ? neighbours(selected) : []
  const showAll = () => setVisible(new Set(CONCEPTS.map((c) => c.id)))
  const edgesShown = EDGES.filter((e) => visible.has(e.from) && visible.has(e.to)).length

  return (
    <div className={`uni night${camOpen ? ' cam-open' : ''}`} role="region" aria-label="Knowledge universe: interactive concept map">
      <canvas ref={ref} tabIndex={0} role="application" aria-label={`3D concept graph with ${visible.size} concepts and ${edgesShown} connections. Arrow keys orbit, Shift plus arrows pan, Q and E roll, plus and minus zoom. The list in the side panel lists every concept for keyboard navigation.`} />
      <div className="uni-panel uni-search stack">
        <SearchBox placeholder="Find in the universe…" onPick={(id) => { setVisible((v) => new Set([...v, ...ring(id, 1)])); select(id) }} />
        <div className="row"><span className="note">{visible.size}/{CONCEPTS.length} concepts shown</span>
          {visible.size < CONCEPTS.length && <button className="btn btn-sm btn-ghost" onClick={showAll}>Show all</button>}
          {visible.size > 24 && selected && <button className="btn btn-sm btn-ghost" onClick={() => setVisible(ring(selected, 2))}>Focus mode</button>}</div>
      </div>

      <div className="uni-poster">
        <div className="uni-nums" aria-label={`${visible.size} of ${CONCEPTS.length} concepts shown`}><small>concepts in view</small>{String(visible.size).padStart(2, '0')}<br />{String(CONCEPTS.length).padStart(2, '0')}</div>
        <h1>Universe<i>.</i></h1>
        <p>{edgesShown} connections between ideas. Drag to orbit in 3D, hold Space and drag to move the scene, scroll or pinch to zoom, twist two fingers to roll. Tap any point of light to open it.</p>
        <div className="uni-bar" role="group" aria-label="Filter domains">
          {CATEGORIES.map((c) => (
            <button key={c.id} style={{ '--h': c.hue } as React.CSSProperties} aria-label={c.name} aria-pressed={!hidden.has(c.id)} onMouseEnter={() => setKey(c.name)} onFocus={() => setKey(c.name)} onMouseLeave={() => setKey('')} onBlur={() => setKey('')}
              onClick={() => setHidden((h) => { const n = new Set(h); n.has(c.id) ? n.delete(c.id) : n.add(c.id); return n })} />
          ))}
        </div>
        <div className="uni-key" aria-hidden="true">{key || 'Tap a colour to hide or show a domain'}</div>
      </div>
      <div className="uni-vert" aria-hidden="true">Mindscape · knowledge graph · {new Date().getFullYear()}</div>

      <details className="uni-panel uni-cam" open={camOpen} onToggle={(e) => setCamOpen(e.currentTarget.open)}>
        <summary>Camera <span>3 axes</span></summary>
        <div className="uni-cam-body" role="group" aria-label="Camera controls">
          <div className="uni-cam-top">
            <AxisGizmo view={view} />
            <div className="uni-presets" role="group" aria-label="Viewpoints">
              <button className="btn btn-sm" onClick={() => api.preset('front')}>Front</button>
              <button className="btn btn-sm" onClick={() => api.preset('top')}>Top</button>
              <button className="btn btn-sm" onClick={() => api.preset('side')}>Side</button>
            </div>
          </div>
          <Slider label="Tilt · X" value={deg(view.pitch)} min={-180} max={180} unit="°" onChange={(v) => { api.setView({ pitch: rad(v) }); setView((o) => ({ ...o, pitch: rad(v) })); setSpinning(false) }} />
          <Slider label="Turn · Y" value={deg(view.yaw)} min={-180} max={180} unit="°" onChange={(v) => { api.setView({ yaw: rad(v) }); setView((o) => ({ ...o, yaw: rad(v) })); setSpinning(false) }} />
          <Slider label="Roll · Z" value={deg(view.roll)} min={-180} max={180} unit="°" onChange={(v) => { api.setView({ roll: rad(v) }); setView((o) => ({ ...o, roll: rad(v) })); setSpinning(false) }} />
          <Slider label="Zoom" value={Math.round(DIST_MAX + DIST_MIN - view.dist)} min={DIST_MIN} max={DIST_MAX} onChange={(v) => { api.setView({ dist: DIST_MAX + DIST_MIN - v }); setView((o) => ({ ...o, dist: DIST_MAX + DIST_MIN - v })); setSpinning(false) }} />
          <div className="row">
            <button className="btn btn-sm" aria-pressed={spinning} onClick={() => setSpinning(api.spin())}>Orbit {spinning ? 'on' : 'off'}</button>
            <button className="btn btn-icon btn-sm" aria-label="Zoom in" onClick={() => api.zoom(1.3)}><Icon name="plus" size={16} /></button>
            <button className="btn btn-icon btn-sm" aria-label="Zoom out" onClick={() => api.zoom(1 / 1.3)}><Icon name="minus" size={16} /></button>
            <button className="btn btn-icon btn-sm" aria-label="Reset view" onClick={() => api.reset()}>⟲</button>
          </div>
          <p className="note">Drag = orbit · hold Space + drag = move the scene · wheel = zoom · Q / E = roll</p>
        </div>
      </details>

      {sel && (
        <aside className="uni-panel uni-detail stack" aria-label={`Details: ${sel.title}`} style={{ '--h': CATEGORY_BY_ID[sel.category].hue } as React.CSSProperties}>
          <div className="spread"><span className="chip chip-cat">{CATEGORY_BY_ID[sel.category].glyph} {CATEGORY_BY_ID[sel.category].name}</span><button className="btn btn-ghost btn-icon btn-sm" aria-label="Clear selection" onClick={() => setSelected(null)}><Icon name="x" size={16} /></button></div>
          <h2 style={{ fontSize: 'var(--t-xl)' }}>{sel.title}</h2>
          <p className="muted" style={{ fontSize: 'var(--t-sm)' }}>{sel.intro}</p>
          <div className="row"><Link className="btn btn-primary btn-sm" to={`/concept/${sel.id}`} onClick={() => markExplored(sel.id)}>Open page</Link><Link className="btn btn-sm" to={`/play/topic/${sel.id}`}>Challenge</Link></div>
          <p className="eyebrow">Connected to</p>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '.6rem' }}>
            {ns.map((n) => (
              <li key={n.id}><button className="btn btn-ghost btn-sm" style={{ whiteSpace: 'normal', textAlign: 'left', justifyContent: 'flex-start', width: '100%', height: 'auto', padding: '.5rem .6rem' }} onClick={() => select(n.id)}>
                <span className="dot" style={{ background: `hsl(${CATEGORY_BY_ID[CONCEPT_BY_ID[n.id].category].hue} 75% 65%)` }} />
                <span><strong>{CONCEPT_BY_ID[n.id].title}</strong><br /><span className="dim" style={{ fontWeight: 400 }}>{n.why}</span></span></button></li>
            ))}
          </ul>
        </aside>
      )}
      <div className="sr-only"><h2>Concepts in view</h2><ul>{[...visible].filter((id) => !hidden.has(CONCEPT_BY_ID[id].category)).map((id) => <li key={id}><button onClick={() => select(id)}>{CONCEPT_BY_ID[id].title}</button></li>)}</ul></div>
    </div>
  )
}
