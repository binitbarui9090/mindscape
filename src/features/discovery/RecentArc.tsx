import { useEffect, useMemo, useRef } from 'react'
import { Link } from 'react-router-dom'
import { CONCEPT_BY_ID } from '@/data'
import { CATEGORY_BY_ID } from '@/data/categories'
import type { Concept } from '@/data/types'
import { Sketch } from '@/components/sketch/Sketch'
import { sketchFor } from '@/components/sketch/sketches'
import { Icon } from '@/components/Icon'
import { useStore } from '@/store'

/**
 * Recently opened concepts hung along a wide circle, drifting slowly round. Drag to spin it, or use the arrows;
 * focusing an item with the keyboard turns it to the front. Recents come first, then ideas next door to them.
 */
const SLOTS = 14
const PITCH = 176

export function RecentArc({ recent, trending }: { recent: string[]; trending: Concept[] }) {
  const explored = useStore((s) => s.explored)
  const motion = useStore((s) => s.prefs.motion)
  const still = motion === 'reduce' || (motion === 'system' && typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)
  const box = useRef<HTMLDivElement>(null)
  const els = useRef<(HTMLAnchorElement | null)[]>([])
  const S = useRef({ off: 0, target: 0, drag: false, hover: false, focus: false })

  const items = useMemo(() => {
    const seen = new Set<string>(), out: Concept[] = []
    const add = (c?: Concept) => { if (c && !seen.has(c.id)) { seen.add(c.id); out.push(c) } }
    recent.forEach((id) => add(CONCEPT_BY_ID[id]))
    recent.forEach((id) => CONCEPT_BY_ID[id]?.related.forEach((r) => add(CONCEPT_BY_ID[r.id])))
    trending.forEach(add)
    return out.slice(0, SLOTS)
  }, [recent, trending])
  const n = items.length
  const fromRecent = recent.length > 0

  useEffect(() => {
    const el = box.current; if (!el || !n) return
    const s = S.current
    let raf = 0, last = performance.now(), W = el.clientWidth, visible = true
    const place = () => {
      const R = Math.max(W * 0.95, 760), step = PITCH / R
      els.current.forEach((a, i) => {
        if (!a) return
        // slot index along the circle: wrap each item to the nearest copy to the front
        let k = i - s.off; k = ((k + n / 2) % n + n) % n - n / 2
        const th = k * step
        const vis = Math.abs(th) < 1.0
        a.style.visibility = vis ? 'visible' : 'hidden'
        if (!vis) return
        const x = W / 2 + R * Math.sin(th), y = 30 + R * (1 - Math.cos(th))
        a.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, 0) rotate(${(th * 57.2958).toFixed(2)}deg)`
        a.style.opacity = String(Math.max(0, 1 - Math.max(0, Math.abs(th) - 0.5) / 0.42))
        a.style.zIndex = String(100 - Math.round(Math.abs(k) * 4))
      })
    }
    const frame = (now: number) => {
      raf = 0
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      if (!s.drag) {
        if (!still && !s.hover && !s.focus) s.target += dt * 0.16   // slow drift
        s.off += (s.target - s.off) * (still ? 1 : 1 - Math.exp(-dt * 5))
      }
      place()
      if (visible) raf = requestAnimationFrame(frame)
    }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(frame) } }, { threshold: 0.05 }); io.observe(el)
    const ro = new ResizeObserver(() => { W = el.clientWidth; place() }); ro.observe(el)
    place(); raf = requestAnimationFrame(frame)

    let sx = 0, so = 0, moved = 0
    const down = (e: PointerEvent) => { s.drag = true; sx = e.clientX; so = s.off; moved = 0 }
    const move = (e: PointerEvent) => { if (!s.drag) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); if (moved > 6) { s.off = so - dx / PITCH; s.target = s.off } }
    const up = () => { s.drag = false; if (moved > 6) s.target = Math.round(s.off) }
    const click = (e: MouseEvent) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); moved = 0 } }
    el.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); el.addEventListener('click', click, true)
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); el.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); el.removeEventListener('click', click, true) }
  }, [n, still])

  const focusItem = (i: number) => { const s = S.current; s.focus = true; s.target = s.off + ((((i - s.off) % n) + n + n / 2) % n) - n / 2 }
  const turn = (d: number) => { S.current.target = Math.round(S.current.target) + d }
  if (!n) return null
  return (
    <section className="arc-sec" aria-labelledby="recent-h">
      <div className="wrap arc-head">
        <div>
          <h2 id="recent-h">{fromRecent ? 'Pick up where you left off' : 'Start somewhere'}</h2>
          <p className="muted">{fromRecent ? 'What you opened lately, then ideas right next door.' : 'A few good places to begin. Drag the ring to spin it.'}</p>
        </div>
        <div className="arc-ctrl">
          <button type="button" className="ds-btn" aria-label="Turn left" onClick={() => turn(-1)}><Icon name="arrow" size={18} style={{ transform: 'rotate(180deg)' }} /></button>
          <button type="button" className="ds-btn" aria-label="Turn right" onClick={() => turn(1)}><Icon name="arrow" size={18} /></button>
        </div>
      </div>
      <div className="arc" ref={box} onPointerEnter={() => { S.current.hover = true }} onPointerLeave={() => { S.current.hover = false }}>
        {items.map((c, i) => {
          const cat = CATEGORY_BY_ID[c.category], read = explored[c.id]?.read
          return (
            <Link key={c.id} to={`/concept/${c.id}`} className="arc-item" ref={(a) => { els.current[i] = a }} draggable={false}
              style={{ '--h': cat.hue } as React.CSSProperties}
              onFocus={() => focusItem(i)}
              onBlur={() => { S.current.focus = false }}>
              <span className="arc-tile"><Sketch name={sketchFor(c.id, c.category)} hue={cat.hue} size={76} /></span>
              <b>{c.title}</b>
              <small>{read ? `${read}% read` : i < recent.length ? 'Opened' : cat.name}</small>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
