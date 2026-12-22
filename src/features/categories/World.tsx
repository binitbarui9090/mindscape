import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Sketch } from '@/components/sketch/Sketch'
import { CATEGORY_SKETCHES, sketchFor } from '@/components/sketch/sketches'
import { CATEGORIES, CATEGORY_BY_ID } from '@/data/categories'
import { CategoryChip } from '@/components/CategoryChip'
import { mulberry32, hashString } from '@/utils/rand'
import { useStore } from '@/store'
import type { CategoryId, Concept } from '@/data/types'

/** Neighbouring domains sit next to each other (the world wraps, so the last column touches the first). */
const GRID: CategoryId[][] = [
  ['physics', 'astronomy', 'mathematics', 'technology'],
  ['biology', 'psychology', 'philosophy', 'economics'],
  ['geography', 'history', 'art', 'literature'],
]
const PAD = 220

interface Obj { c: Concept; wx: number; wy: number; s: number; r: number; t: number; d: number }
interface Hub { id: CategoryId; wx: number; wy: number; n: number }

function build(items: Concept[], small: boolean) {
  const k = small ? 0.72 : 1
  const cw = 800 * k, ch = 733 * k, W = cw * 4, H = ch * 3
  const rnd = mulberry32(hashString('mindscape-world'))
  const hubs: Hub[] = [], objs: Obj[] = []
  GRID.forEach((row, ry) => row.forEach((id, rx) => {
    const wx = (rx + .5) * cw + (rnd() - .5) * 70 * k, wy = (ry + .5) * ch + (rnd() - .5) * 60 * k
    const list = items.filter((c) => c.category === id).sort((a, b) => a.id.localeCompare(b.id))
    hubs.push({ id, wx, wy, n: list.length })
    const a0 = rnd() * 6.28
    list.forEach((c, i) => {
      const f = Math.sqrt((i + .5) / Math.max(list.length, 1)), ang = a0 + i * 2.399 + (rnd() - .5) * .5
      const rad = (118 + 128 * f + (rnd() - .5) * 22) * k
      objs.push({ c, wx: wx + Math.cos(ang) * rad * 1.15, wy: wy + Math.sin(ang) * rad, s: (small ? 78 : 102) + rnd() * (small ? 18 : 34), r: (rnd() - .5) * 26, t: 4.5 + rnd() * 4, d: -rnd() * 8 })
    })
  }))
  return { W, H, hubs, objs }
}

const mod = (a: number, n: number) => ((a % n) + n) % n

/**
 * An open world of concepts. Every concept floats in space, grouped into twelve domain islands.
 * Drag, scroll, swipe or use the arrow keys to roam; the world wraps, so there is no edge.
 */
export function World({ items, focus }: { items: Concept[]; focus: CategoryId | 'all' }) {
  const box = useRef<HTMLDivElement>(null)
  const nodes = useRef(new Map<string, HTMLElement>())
  const hubEls = useRef(new Map<string, HTMLElement>())
  const [open, setOpen] = useState<{ id: string; x: number; y: number } | null>(null)
  const [grabbing, setGrabbing] = useState(false)
  const [small, setSmall] = useState(() => typeof innerWidth !== 'undefined' && innerWidth < 760)
  const motion = useStore((s) => s.prefs.motion)
  const explored = useStore((s) => s.explored)
  const still = motion === 'reduce' || (motion === 'system' && typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)
  const world = useMemo(() => build(items, small), [items, small])
  const S = useRef({
    cam: { x: 0, y: 0 }, tgt: { x: 0, y: 0 }, v: { x: 0, y: 0 }, vw: 0, vh: 0, inited: false,
    px: -9999, py: -9999, down: null as null | { x: number; y: number; moved: number }, raf: 0,
    off: new Map<string, { x: number; y: number }>(), world, still,
  })
  S.current.world = world; S.current.still = still

  const frame = () => {
    const s = S.current, { W, H, objs, hubs } = s.world
    if (!s.vw) { s.raf = 0; return }
    let busy = !!s.down
    if (!s.down) {
      s.tgt.x += s.v.x; s.tgt.y += s.v.y; s.v.x *= .93; s.v.y *= .93
      if (Math.abs(s.v.x) < .05) s.v.x = 0
      if (Math.abs(s.v.y) < .05) s.v.y = 0
      if (s.v.x || s.v.y) busy = true
    }
    const k = s.still ? 1 : .17
    s.cam.x += (s.tgt.x - s.cam.x) * k; s.cam.y += (s.tgt.y - s.cam.y) * k
    if (Math.abs(s.tgt.x - s.cam.x) > .15 || Math.abs(s.tgt.y - s.cam.y) > .15) busy = true
    box.current?.style.setProperty('--bx', String(-s.cam.x * .5)); box.current?.style.setProperty('--by', String(-s.cam.y * .5))
    for (const o of objs) {
      const el = nodes.current.get(o.c.id); if (!el) continue
      const x = mod(o.wx - s.cam.x + PAD, W) - PAD, y = mod(o.wy - s.cam.y + PAD, H) - PAD
      const v = s.off.get(o.c.id) ?? { x: 0, y: 0 }
      let tx = 0, ty = 0
      if (!s.still && !s.down) {
        const dx = x - s.px, dy = y - s.py, dist = Math.hypot(dx, dy), R = 170
        if (dist < R && dist > 0) { const p = Math.pow(1 - dist / R, 1.6) * 64; tx = (dx / dist) * p; ty = (dy / dist) * p }
      }
      v.x += (tx - v.x) * .14; v.y += (ty - v.y) * .14; s.off.set(o.c.id, v)
      if (Math.abs(tx - v.x) > .2 || Math.abs(ty - v.y) > .2) busy = true
      el.style.transform = `translate3d(${(x + v.x - o.s / 2).toFixed(1)}px,${(y + v.y - o.s / 2).toFixed(1)}px,0)`
    }
    for (const h of hubs) {
      const el = hubEls.current.get(h.id); if (!el) continue
      el.style.transform = `translate3d(${(mod(h.wx - s.cam.x + PAD, W) - PAD - 85).toFixed(1)}px,${(mod(h.wy - s.cam.y + PAD, H) - PAD - 46).toFixed(1)}px,0)`
    }
    s.raf = busy ? requestAnimationFrame(frame) : 0
  }
  const kick = () => { if (!S.current.raf) S.current.raf = requestAnimationFrame(frame) }
  /** Screen position of a world point, nearest wrap. */
  const screenOf = (wx: number, wy: number) => {
    const s = S.current
    return { x: mod(wx - s.cam.x + PAD, s.world.W) - PAD, y: mod(wy - s.cam.y + PAD, s.world.H) - PAD }
  }
  const flyTo = (wx: number, wy: number) => {
    const s = S.current, p = screenOf(wx, wy)
    s.v.x = 0; s.v.y = 0; s.tgt.x = s.cam.x + (p.x - s.vw / 2); s.tgt.y = s.cam.y + (p.y - s.vh / 2); kick()
  }

  useLayoutEffect(() => {
    const el = box.current; if (!el) return
    const measure = () => {
      const s = S.current, r = el.getBoundingClientRect()
      s.vw = r.width; s.vh = r.height
      if (!s.inited && r.width) { s.inited = true; s.cam.x = s.tgt.x = s.world.W / 2 - r.width / 2; s.cam.y = s.tgt.y = s.world.H / 2 - r.height / 2 }
      setSmall(innerWidth < 760); kick()
    }
    measure()
    const ro = new ResizeObserver(measure); ro.observe(el)
    return () => { ro.disconnect(); cancelAnimationFrame(S.current.raf); S.current.raf = 0 }
  }, [])
  useLayoutEffect(() => { kick() }, [world])

  // wheel / trackpad roam the world (needs a non-passive listener to stop the page scrolling)
  useEffect(() => {
    const el = box.current; if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const m = e.deltaMode === 1 ? 16 : 1, s = S.current
      s.tgt.x += (e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX) * m; s.tgt.y += (e.shiftKey && !e.deltaX ? 0 : e.deltaY) * m
      s.v.x = 0; s.v.y = 0; setOpen(null); kick()
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  // fly to a domain when its chip is chosen
  useEffect(() => {
    if (focus === 'all') return
    const h = S.current.world.hubs.find((x) => x.id === focus); if (h) { setOpen(null); flyTo(h.wx, h.wy) }
  }, [focus])
  useEffect(() => { const t = setTimeout(() => { S.current.px = S.current.py = -9999 }, 0); return () => clearTimeout(t) }, [])

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return
    const s = S.current; s.down = { x: e.clientX, y: e.clientY, moved: 0 }; s.v.x = s.v.y = 0
    let lx = e.clientX, ly = e.clientY, lt = performance.now(), vx = 0, vy = 0
    const move = (ev: PointerEvent) => {
      const d = s.down; if (!d) return
      const dx = ev.clientX - lx, dy = ev.clientY - ly; lx = ev.clientX; ly = ev.clientY
      d.moved = Math.max(d.moved, Math.hypot(ev.clientX - d.x, ev.clientY - d.y))
      if (d.moved < 6) return
      if (d.moved >= 6 && !grabRef.current) { grabRef.current = true; setGrabbing(true); setOpen(null) }
      const now = performance.now(), dt = Math.max(now - lt, 1); lt = now
      vx = vx * .6 + (-dx / dt * 16) * .4; vy = vy * .6 + (-dy / dt * 16) * .4
      s.tgt.x -= dx; s.tgt.y -= dy; s.cam.x -= dx; s.cam.y -= dy; kick()
    }
    const up = () => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up)
      const moved = s.down?.moved ?? 0; s.down = null
      if (moved >= 6 && !s.still) { s.v.x = Math.max(-40, Math.min(40, vx)); s.v.y = Math.max(-40, Math.min(40, vy)) }
      lastMoved.current = moved; grabRef.current = false; setGrabbing(false); kick()
    }
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up)
  }
  const grabRef = useRef(false), lastMoved = useRef(0)
  const onPointerMove = (e: React.PointerEvent) => {
    if (S.current.still || e.pointerType === 'touch') return
    const r = box.current!.getBoundingClientRect(); S.current.px = e.clientX - r.left; S.current.py = e.clientY - r.top; kick()
  }
  const onLeave = () => { S.current.px = S.current.py = -9999; kick() }
  const onClickCapture = (e: React.MouseEvent) => { if (lastMoved.current >= 6) { e.preventDefault(); e.stopPropagation(); lastMoved.current = 0 } }
  const onKey = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 420 : 160, s = S.current
    const map: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
    if (e.key === 'Escape') { setOpen(null); return }
    const d = map[e.key]; if (!d) return
    e.preventDefault(); s.v.x = s.v.y = 0; s.tgt.x += d[0]; s.tgt.y += d[1]; setOpen(null); kick()
  }

  const select = (o: Obj) => {
    if (open?.id === o.c.id) { setOpen(null); return }
    const p = screenOf(o.wx, o.wy), s = S.current
    const w = Math.min(320, s.vw - 24), right = p.x > s.vw / 2
    setOpen({ id: o.c.id, x: Math.max(12, Math.min(right ? p.x - o.s / 2 - w - 12 : p.x + o.s / 2 + 12, s.vw - w - 12)), y: Math.max(12, Math.min(p.y - 50, s.vh - 270)) })
  }
  const sel = open && world.objs.find((o) => o.c.id === open.id)

  return (
    <div ref={box} className={`world${grabbing ? ' grabbing' : ''}`} tabIndex={0} role="application" data-lenis-prevent
      aria-label="Open world of concepts. Drag, scroll or use the arrow keys to move around. Tab to reach each concept."
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerLeave={onLeave} onClickCapture={onClickCapture} onKeyDown={onKey}>
      {world.hubs.map((h) => {
        const cat = CATEGORY_BY_ID[h.id], dim = focus !== 'all' && focus !== h.id
        return (
          <div key={h.id} className={`wo-hub${dim ? ' dim' : ''}`} ref={(el) => { if (el) hubEls.current.set(h.id, el); else hubEls.current.delete(h.id) }}>
            <Link to={`/category/${h.id}`} draggable={false} aria-label={`${cat.name} — open domain page`}>
              <Sketch name={CATEGORY_SKETCHES[h.id][0]} hue={cat.hue} size={46} />
              <strong>{cat.name}</strong><small>{h.n} concepts</small>
            </Link>
          </div>
        )
      })}
      {world.objs.map((o) => {
        const cat = CATEGORY_BY_ID[o.c.category], dim = focus !== 'all' && focus !== o.c.category
        return (
          <button key={o.c.id} type="button" draggable={false} ref={(el) => { if (el) nodes.current.set(o.c.id, el); else nodes.current.delete(o.c.id) }}
            className={`wo${explored[o.c.id] ? ' seen' : ''}${dim ? ' dim' : ''}`} aria-expanded={open?.id === o.c.id} aria-haspopup="dialog" aria-label={`${o.c.title} — ${cat.name}`}
            style={{ '--s': `${o.s}px`, '--r': o.r, '--t': `${o.t}s`, '--d': `${o.d}s` } as React.CSSProperties}
            onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) flyTo(o.wx, o.wy) }}
            onClick={() => select(o)}>
            <span className="wo-in" style={still ? { animation: 'none' } : undefined}><Sketch name={sketchFor(o.c.id, o.c.category)} hue={cat.hue} size="100%" /></span>
            <span className="wo-tag" aria-hidden="true">{o.c.title}</span>
          </button>
        )
      })}
      {sel && open && (
        <div className="fo-pop" role="dialog" aria-label={sel.c.title} style={{ left: open.x, top: open.y }} onPointerDown={(e) => e.stopPropagation()}>
          <div className="spread"><CategoryChip id={sel.c.category} link={false} /><button className="btn btn-ghost btn-sm btn-icon" aria-label="Close" onClick={() => setOpen(null)}>✕</button></div>
          <h3>{sel.c.title}</h3>
          <p className="muted" style={{ fontSize: 'var(--t-sm)' }}>{sel.c.intro}</p>
          <div className="row" style={{ marginTop: '.9rem' }}>
            <Link className="btn btn-primary btn-sm" to={`/concept/${sel.c.id}`}>Open page</Link>
            <Link className="btn btn-sm" to={`/play/topic/${sel.c.id}`}>Challenge</Link>
            <Link className="btn btn-ghost btn-sm" to={`/universe?focus=${sel.c.id}`}>Universe</Link>
          </div>
          <p className="note" style={{ marginTop: '.6rem' }}>{sel.c.subcategory ?? CATEGORY_BY_ID[sel.c.category].name}</p>
        </div>
      )}
      <p className="wo-hint" aria-hidden="true">drag or scroll to roam · tap anything</p>
    </div>
  )
}
