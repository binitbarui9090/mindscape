import { useCallback, useEffect, useRef } from 'react'
import { CATEGORY_BY_ID } from '@/data/categories'
import { CONCEPT_BY_ID, EDGES } from '@/data'
import { sketchFor } from '@/components/sketch/sketches'
import { sketchSvg } from '@/components/sketch/Sketch'

interface N { id: string; x: number; y: number; z: number; vx: number; vy: number; vz: number; r: number; hue: number }
/** Camera orientation in radians: pitch tilts around X, yaw turns around Y, roll twists around Z (the view axis). */
export interface View { yaw: number; pitch: number; roll: number; dist: number }
export interface EngineProps {
  visible: Set<string>
  selected: string | null
  filter: Set<string> // categories hidden
  reduceMotion: boolean
  onSelect: (id: string | null) => void
  onCamera?: (v: View, spinning: boolean) => void
}
export type Preset = 'front' | 'top' | 'side'
export interface EngineApi {
  zoom: (f: number) => void
  reset: () => void
  focus: (id: string) => void
  setView: (v: Partial<View>) => void
  preset: (p: Preset) => void
  spin: (on?: boolean) => boolean
}

export const DIST_MIN = 240, DIST_MAX = 1800
const HOME: View = { yaw: 0.5, pitch: -0.28, roll: 0, dist: 780 }
const TAU = Math.PI * 2
const wrap = (a: number) => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI }
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

const degree: Record<string, number> = {}
for (const e of EDGES) { degree[e.from] = (degree[e.from] ?? 0) + 1; degree[e.to] = (degree[e.to] ?? 0) + 1 }

/** World offset -> view space. Order: yaw (Y), pitch (X), roll (Z). Camera looks along +z. */
export function rotate(v: { yaw: number; pitch: number; roll: number }, x: number, y: number, z: number): [number, number, number] {
  const cy = Math.cos(v.yaw), sy = Math.sin(v.yaw), cp = Math.cos(v.pitch), sp = Math.sin(v.pitch), cr = Math.cos(v.roll), sr = Math.sin(v.roll)
  const x1 = x * cy + z * sy, z1 = -x * sy + z * cy
  const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp
  return [x1 * cr - y2 * sr, x1 * sr + y2 * cr, z2]
}
/** View space -> world offset (inverse of rotate). */
function unrotate(v: { yaw: number; pitch: number; roll: number }, x: number, y: number, z: number): [number, number, number] {
  const cy = Math.cos(-v.yaw), sy = Math.sin(-v.yaw), cp = Math.cos(-v.pitch), sp = Math.sin(-v.pitch), cr = Math.cos(-v.roll), sr = Math.sin(-v.roll)
  const x1 = x * cr - y * sr, y1 = x * sr + y * cr
  const y2 = y1 * cp - z * sp, z2 = y1 * sp + z * cp
  return [x1 * cy + z2 * sy, y2, -x1 * sy + z2 * cy]
}

interface Proj { n: N; X: number; Y: number; vz: number; depth: number; s: number; rr: number }
interface Cam extends View { tx: number; ty: number; tz: number }

/**
 * A real 3D force-directed graph drawn with a software perspective camera on a 2D canvas.
 * Chosen over Three.js: tens of nodes need no GPU instancing, labels stay crisp, hit-testing is exact,
 * it adds no dependency, and it degrades gracefully where WebGL is blocked.
 * Controls: drag = orbit (yaw/pitch), right-drag / shift-drag = pan, wheel / pinch = dolly, two-finger twist or Q/E = roll.
 */
export function useGraphEngine(canvasRef: React.RefObject<HTMLCanvasElement | null>, props: EngineProps): EngineApi {
  const p = useRef(props); p.current = props
  const nodes = useRef(new Map<string, N>())
  const cam = useRef<Cam>({ ...HOME, tx: 0, ty: 0, tz: 0 }); const camT = useRef<Cam>({ ...HOME, tx: 0, ty: 0, tz: 0 })
  const alpha = useRef(1); const hover = useRef<string | null>(null)
  const size = useRef({ w: 0, h: 0, dpr: 1 })
  const dirty = useRef(true)
  const spinOn = useRef(!props.reduceMotion)
  const interacting = useRef(false)
  const projected = useRef<Proj[]>([])
  const stars = useRef(Array.from({ length: 150 }, () => {
    const u = Math.random() * 2 - 1, a = Math.random() * TAU, r = Math.sqrt(1 - u * u)
    return { x: r * Math.cos(a), y: u, z: r * Math.sin(a), b: 0.25 + Math.random() * 0.6 }
  }))

  const ensure = useCallback((ids: Set<string>) => {
    const m = nodes.current
    for (const id of [...m.keys()]) if (!ids.has(id)) m.delete(id)
    for (const id of ids) if (!m.has(id)) {
      // Spawn near an already-placed neighbour so the graph grows organically (in any direction).
      const anchor = EDGES.map((e) => (e.from === id ? e.to : e.to === id ? e.from : null)).find((o) => o && m.has(o))
      const a = anchor ? m.get(anchor)! : { x: 0, y: 0, z: 0 }
      const u = Math.random() * 2 - 1, ang = Math.random() * TAU, rr = Math.sqrt(1 - u * u)
      m.set(id, { id, x: a.x + rr * Math.cos(ang) * 50, y: a.y + u * 50, z: a.z + rr * Math.sin(ang) * 50, vx: 0, vy: 0, vz: 0, r: 6 + Math.min(8, (degree[id] ?? 1) * 0.9), hue: CATEGORY_BY_ID[CONCEPT_BY_ID[id].category].hue })
    }
    alpha.current = 1; dirty.current = true
  }, [])

  useEffect(() => { ensure(props.visible) }, [props.visible, ensure])
  useEffect(() => { dirty.current = true }, [props.selected, props.filter])

  const F = () => Math.min(size.current.w, size.current.h) * 1.05 + 160

  const focus = useCallback((id: string) => {
    const n = nodes.current.get(id); if (!n) return
    const around = EDGES.flatMap((e) => (e.from === id ? [e.to] : e.to === id ? [e.from] : [])).map((x) => nodes.current.get(x)).filter(Boolean) as N[]
    const r = Math.max(60, ...around.map((g) => Math.hypot(g.x - n.x, g.y - n.y, g.z - n.z)))
    const t = camT.current
    t.tx = n.x; t.ty = n.y; t.tz = n.z; t.dist = clamp(r * 2.3 + 260, 420, 1300); dirty.current = true
    if (p.current.reduceMotion) Object.assign(cam.current, t)
  }, [])
  useEffect(() => { if (props.selected) { const t = setTimeout(() => focus(props.selected!), 60); return () => clearTimeout(t) } }, [props.selected, focus])

  useEffect(() => {
    const cv = canvasRef.current!; const ctx = cv.getContext('2d')!
    const resize = () => { const b = cv.getBoundingClientRect(); const dpr = Math.min(devicePixelRatio || 1, 2); size.current = { w: b.width, h: b.height, dpr }; cv.width = b.width * dpr; cv.height = b.height * dpr; dirty.current = true }
    resize(); const ro = new ResizeObserver(resize); ro.observe(cv)

    const visibleNodes = () => [...nodes.current.values()].filter((n) => !p.current.filter.has(CONCEPT_BY_ID[n.id].category))
    const visibleEdges = () => { const m = nodes.current; return EDGES.filter((e) => m.has(e.from) && m.has(e.to) && !p.current.filter.has(CONCEPT_BY_ID[e.from].category) && !p.current.filter.has(CONCEPT_BY_ID[e.to].category)) }

    // Each concept is drawn as its own glass icon on a plate in its domain colour. Icons are rasterised once and cached.
    const sprites = new Map<string, HTMLCanvasElement | 'pending'>()
    const sprite = (name: string, hue: number): HTMLCanvasElement | null => {
      const key = `${name}|${Math.round(hue)}`, hit = sprites.get(key)
      if (hit && hit !== 'pending') return hit
      if (!hit) {
        sprites.set(key, 'pending')
        const img = new Image()
        img.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 192; c.getContext('2d')!.drawImage(img, 0, 0, 192, 192); sprites.set(key, c); dirty.current = true }
        img.onerror = () => sprites.delete(key)
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sketchSvg(name, hue, 192))
      }
      return null
    }

    function step() {
      const ns = visibleNodes(); const es = visibleEdges(); const a = alpha.current
      if (a < 0.02) return false
      for (let i = 0; i < ns.length; i++) for (let j = i + 1; j < ns.length; j++) {
        const A = ns[i], B = ns[j]; let dx = B.x - A.x, dy = B.y - A.y, dz = B.z - A.z; let d2 = dx * dx + dy * dy + dz * dz
        if (d2 < 1) { dx = Math.random() - .5; dy = Math.random() - .5; dz = Math.random() - .5; d2 = 1 }
        const d = Math.sqrt(d2); const f = (7000 / d2) * a
        A.vx -= (dx / d) * f; A.vy -= (dy / d) * f; A.vz -= (dz / d) * f; B.vx += (dx / d) * f; B.vy += (dy / d) * f; B.vz += (dz / d) * f
      }
      for (const e of es) {
        const A = nodes.current.get(e.from)!, B = nodes.current.get(e.to)!
        const dx = B.x - A.x, dy = B.y - A.y, dz = B.z - A.z; const d = Math.hypot(dx, dy, dz) || 1
        const f = (d - 140) * 0.02 * a
        A.vx += (dx / d) * f; A.vy += (dy / d) * f; A.vz += (dz / d) * f; B.vx -= (dx / d) * f; B.vy -= (dy / d) * f; B.vz -= (dz / d) * f
      }
      for (const n of ns) {
        n.vx -= n.x * 0.004 * a; n.vy -= n.y * 0.004 * a; n.vz -= n.z * 0.004 * a
        n.vx *= 0.82; n.vy *= 0.82; n.vz *= 0.82; n.x += n.vx; n.y += n.vy; n.z += n.vz
      }
      alpha.current *= 0.985
      return true
    }

    const fog = (vz: number, dist: number) => clamp(1.05 - 0.9 * (vz + 300) / (dist + 600), 0.22, 1)

    function project(): Proj[] {
      const c = cam.current, { w, h } = size.current, f = F(); const out: Proj[] = []
      for (const n of visibleNodes()) {
        const [vx, vy, vz] = rotate(c, n.x - c.tx, n.y - c.ty, n.z - c.tz)
        const depth = vz + c.dist
        if (depth < 40) continue
        const s = f / depth
        out.push({ n, X: w / 2 + vx * s, Y: h / 2 - vy * s, vz, depth, s, rr: n.r * s * 1.5 })
      }
      return out
    }

    function draw() {
      const { w, h, dpr } = size.current; const c = cam.current
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h)
      // distant stars: rotation only, so they give a sense of orientation
      const f = F()
      ctx.fillStyle = '#fff'
      for (const st of stars.current) {
        const [vx, vy, vz] = rotate(c, st.x, st.y, st.z)
        if (vz < 0.08) continue
        ctx.globalAlpha = st.b * Math.min(1, vz * 2)
        ctx.fillRect(w / 2 + (vx / vz) * f * 0.55, h / 2 - (vy / vz) * f * 0.55, 1.3, 1.3)
      }
      ctx.globalAlpha = 1
      const P = project(); projected.current = P
      const byId = new Map(P.map((q) => [q.n.id, q])); const sel = p.current.selected; const hov = hover.current
      const es = visibleEdges()
      const adj = new Set<string>(); if (sel) for (const e of es) { if (e.from === sel) adj.add(e.to); if (e.to === sel) adj.add(e.from) }
      for (const e of es) {
        const A = byId.get(e.from), B = byId.get(e.to); if (!A || !B) continue
        const hot = sel && (e.from === sel || e.to === sel)
        const fg = fog((A.vz + B.vz) / 2, c.dist), sc = (A.s + B.s) / 2
        ctx.strokeStyle = hot ? `rgba(240,244,255,${0.35 + fg * 0.6})` : `hsla(${A.n.hue},85%,68%,${(sel ? .1 : .42) * fg})`
        ctx.lineWidth = Math.max(0.5, (hot ? 1.9 : 1.05) * sc)
        const mx = (A.X + B.X) / 2, my = (A.Y + B.Y) / 2, ddx = B.X - A.X, ddy = B.Y - A.Y
        const bend = ((e.from.length + e.to.length) % 2 ? 1 : -1) * 0.1
        ctx.beginPath(); ctx.moveTo(A.X, A.Y); ctx.quadraticCurveTo(mx - ddy * bend, my + ddx * bend, B.X, B.Y); ctx.stroke()
      }
      if (hov) {
        ctx.font = '11px -apple-system, system-ui, sans-serif'; ctx.textAlign = 'center'
        for (const e of es) if (e.from === hov || e.to === hov) {
          const A = byId.get(e.from), B = byId.get(e.to); if (!A || !B) continue
          const txt = e.why.length > 44 ? e.why.slice(0, 42) + '…' : e.why
          const mx = (A.X + B.X) / 2, my = (A.Y + B.Y) / 2, tw = ctx.measureText(txt).width
          ctx.fillStyle = 'rgba(4,6,12,.9)'; ctx.fillRect(mx - tw / 2 - 4, my - 10, tw + 8, 16)
          ctx.fillStyle = '#dfe6ff'; ctx.fillText(txt, mx, my + 2)
        }
      }
      // far to near, so near nodes cover far ones
      for (const q of [...P].sort((a, b) => b.depth - a.depth)) {
        const n = q.n, dim = sel && n.id !== sel && !adj.has(n.id), isSel = n.id === sel, fg = fog(q.vz, c.dist)
        const cpt = CONCEPT_BY_ID[n.id]
        const rr = Math.max(3, q.rr * (isSel ? 1.3 : 1))
        ctx.globalAlpha = (dim ? 0.3 : 1) * (0.4 + 0.6 * fg)
        // plate: flat, domain-coloured, so a domain is recognisable at a glance
        if (isSel || n.id === hov) { ctx.shadowColor = `hsl(${n.hue} 90% 62%)`; ctx.shadowBlur = 26 }
        ctx.fillStyle = `hsla(${n.hue},55%,15%,.94)`; ctx.beginPath(); ctx.arc(q.X, q.Y, rr, 0, TAU); ctx.fill(); ctx.shadowBlur = 0
        ctx.strokeStyle = isSel ? '#f5f7ff' : `hsla(${n.hue},88%,68%,.9)`; ctx.lineWidth = Math.max(1, rr * (isSel ? 0.1 : 0.07)); ctx.stroke()
        const sp = rr > 7 ? sprite(sketchFor(n.id, cpt.category), n.hue) : null
        if (sp) { const is = rr * 1.7; ctx.drawImage(sp, q.X - is / 2, q.Y - is / 2, is, is) }
        else { ctx.fillStyle = `hsl(${n.hue} 90% 72%)`; ctx.beginPath(); ctx.arc(q.X, q.Y, Math.max(1.6, rr * 0.38), 0, TAU); ctx.fill() }
        const near = q.s > 1.25
        if (isSel || adj.has(n.id) || n.id === hov || near || (!sel && (degree[n.id] ?? 0) >= 4)) {
          ctx.globalAlpha = (dim ? 0.35 : 1) * (0.45 + 0.55 * fg)
          const fs = clamp(12.5 * q.s, 10, 17) * (isSel ? 1.18 : 1)
          ctx.font = `${fs}px "Inter Variable", system-ui, sans-serif`; ctx.textAlign = 'center'
          ctx.fillStyle = '#f5f7ff'; ctx.fillText(cpt.title, q.X, q.Y + rr + fs + 3)
        }
        ctx.globalAlpha = 1
      }
    }

    let raf = 0, lastCb = 0, pendingCb = false
    const frame = (now: number) => {
      const moved = step()
      const t = camT.current, c = cam.current, k = p.current.reduceMotion ? 1 : 0.14
      if (spinOn.current && !interacting.current && !p.current.selected && !p.current.reduceMotion) { c.yaw = wrap(c.yaw + 0.0014); t.yaw = c.yaw; dirty.current = true }
      const d = Math.abs(t.tx - c.tx) + Math.abs(t.ty - c.ty) + Math.abs(t.tz - c.tz) + Math.abs(t.dist - c.dist) + Math.abs(wrap(t.yaw - c.yaw)) + Math.abs(wrap(t.pitch - c.pitch)) + Math.abs(wrap(t.roll - c.roll)) * 80
      if (d > 0.004) {
        c.tx += (t.tx - c.tx) * k; c.ty += (t.ty - c.ty) * k; c.tz += (t.tz - c.tz) * k; c.dist += (t.dist - c.dist) * k
        c.yaw = wrap(c.yaw + wrap(t.yaw - c.yaw) * k); c.pitch = wrap(c.pitch + wrap(t.pitch - c.pitch) * k); c.roll = wrap(c.roll + wrap(t.roll - c.roll) * k)
        dirty.current = true
      }
      if (moved || dirty.current) { draw(); dirty.current = false; pendingCb = true }
      // throttled, but never drop the last value: the panel must end up showing where the camera actually stopped
      if (pendingCb && now - lastCb > 60) { lastCb = now; pendingCb = false; p.current.onCamera?.({ yaw: c.yaw, pitch: c.pitch, roll: c.roll, dist: c.dist }, spinOn.current) }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    // ---- interaction
    const pointers = new Map<number, { x: number; y: number }>()
    let dragMoved = 0, pinch = 0, twist = 0, mode: 'orbit' | 'pan' = 'orbit', space = false
    const pos = (e: PointerEvent | WheelEvent) => { const b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top } }
    const both = (fn: (c: Cam) => void) => { fn(cam.current); fn(camT.current); dirty.current = true }
    const orbit = (dx: number, dy: number) => both((c) => { c.yaw = wrap(c.yaw - dx * 0.006); c.pitch = wrap(c.pitch - dy * 0.006) })
    const pan = (dx: number, dy: number) => {
      const c = cam.current, s = F() / c.dist
      const [wx, wy, wz] = unrotate(c, -dx / s, dy / s, 0)
      both((q) => { q.tx += wx; q.ty += wy; q.tz += wz })
    }
    const hit = (sx: number, sy: number) => {
      let best: string | null = null, bd = Infinity
      for (const q of projected.current) { const d = Math.hypot(q.X - sx, q.Y - sy); if (d < q.rr + 10 && q.depth < bd) { bd = q.depth; best = q.n.id } }
      return best
    }
    const down = (e: PointerEvent) => {
      cv.setPointerCapture(e.pointerId); cv.focus({ preventScroll: true }); pointers.set(e.pointerId, pos(e)); dragMoved = 0; interacting.current = true
      mode = e.button === 2 || e.shiftKey || e.ctrlKey || e.metaKey ? 'pan' : 'orbit'
      if (space || mode === 'pan') cv.style.cursor = 'grabbing'
      if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); twist = Math.atan2(b.y - a.y, b.x - a.x) }
    }
    const move = (e: PointerEvent) => {
      const s = pos(e)
      if (!pointers.has(e.pointerId)) { const h = hit(s.x, s.y); if (h !== hover.current) { hover.current = h; cv.style.cursor = h ? 'pointer' : ''; dirty.current = true } return }
      const prev = pointers.get(e.pointerId)!; pointers.set(e.pointerId, s)
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y), ang = Math.atan2(b.y - a.y, b.x - a.x)
        if (pinch) both((c) => { c.dist = clamp(c.dist * (pinch / d), DIST_MIN, DIST_MAX) })
        if (twist !== 0 || ang !== 0) both((c) => { c.roll = wrap(c.roll - wrap(ang - twist)) })
        pinch = d; twist = ang; pan((s.x - prev.x) / 2, (s.y - prev.y) / 2); dragMoved += 10
      } else {
        const dx = s.x - prev.x, dy = s.y - prev.y; dragMoved += Math.abs(dx) + Math.abs(dy)
        if (dragMoved >= 6) (mode === 'pan' || space ? pan : orbit)(dx, dy)
      }
    }
    const up = (e: PointerEvent) => {
      const s = pos(e); pointers.delete(e.pointerId); pinch = 0; twist = 0
      if (pointers.size === 0) { interacting.current = false; cv.style.cursor = space ? 'grab' : hover.current ? 'pointer' : ''; if (dragMoved < 6 && e.button !== 2) p.current.onSelect(hit(s.x, s.y)) }
    }
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      if (e.shiftKey) { pan(-e.deltaX || -e.deltaY, 0); return }
      both((c) => { c.dist = clamp(c.dist * Math.exp(e.deltaY * 0.0014), DIST_MIN, DIST_MAX) })
    }
    const key = (e: KeyboardEvent) => {
      const big = e.shiftKey ? 3 : 1; let used = true
      switch (e.key) {
        case 'ArrowLeft': e.shiftKey ? pan(-30, 0) : orbit(-14, 0); break
        case 'ArrowRight': e.shiftKey ? pan(30, 0) : orbit(14, 0); break
        case 'ArrowUp': e.shiftKey ? pan(0, -30) : orbit(0, -14); break
        case 'ArrowDown': e.shiftKey ? pan(0, 30) : orbit(0, 14); break
        case 'q': case 'Q': both((c) => { c.roll = wrap(c.roll + 0.06 * big) }); break
        case 'e': case 'E': both((c) => { c.roll = wrap(c.roll - 0.06 * big) }); break
        case '+': case '=': both((c) => { c.dist = clamp(c.dist / 1.12, DIST_MIN, DIST_MAX) }); break
        case '-': case '_': both((c) => { c.dist = clamp(c.dist * 1.12, DIST_MIN, DIST_MAX) }); break
        default: used = false
      }
      if (used) { e.preventDefault(); spinOn.current = false }
    }
    // Hold Space and drag to move the whole scene, like the hand tool in a design app.
    const typing = (t: EventTarget | null) => t instanceof Element && !!t.closest('input:not([type="range"]), textarea, select, button, a, summary, [contenteditable="true"]')
    const spaceDown = (e: KeyboardEvent) => { if (e.code !== 'Space' || typing(e.target)) return; e.preventDefault(); if (!space) { space = true; if (!pointers.size) cv.style.cursor = 'grab' } }
    const spaceUp = (e: KeyboardEvent) => { if (e.code !== 'Space') return; space = false; if (!pointers.size) cv.style.cursor = hover.current ? 'pointer' : '' }
    const blur = () => { space = false; cv.style.cursor = '' }
    addEventListener('keydown', spaceDown); addEventListener('keyup', spaceUp); addEventListener('blur', blur)
    const leave = () => { hover.current = null; dirty.current = true }
    const ctxmenu = (e: Event) => e.preventDefault()
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('wheel', wheel, { passive: false }); cv.addEventListener('pointerleave', leave); cv.addEventListener('contextmenu', ctxmenu); cv.addEventListener('keydown', key)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); cv.removeEventListener('pointerdown', down); cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerup', up); cv.removeEventListener('pointercancel', up); cv.removeEventListener('wheel', wheel); cv.removeEventListener('pointerleave', leave); cv.removeEventListener('contextmenu', ctxmenu); cv.removeEventListener('keydown', key); removeEventListener('keydown', spaceDown); removeEventListener('keyup', spaceUp); removeEventListener('blur', blur) }
  }, [canvasRef])

  const ease = (to: Partial<View>) => {
    const t = camT.current, c = cam.current
    if (to.yaw !== undefined) t.yaw = c.yaw + wrap(to.yaw - c.yaw)
    if (to.pitch !== undefined) t.pitch = c.pitch + wrap(to.pitch - c.pitch)
    if (to.roll !== undefined) t.roll = c.roll + wrap(to.roll - c.roll)
    if (to.dist !== undefined) t.dist = clamp(to.dist, DIST_MIN, DIST_MAX)
    dirty.current = true
  }
  return {
    zoom: (f) => { camT.current.dist = clamp(camT.current.dist / f, DIST_MIN, DIST_MAX); dirty.current = true },
    reset: () => { ease(HOME); Object.assign(camT.current, { tx: 0, ty: 0, tz: 0 }); alpha.current = 1 },
    focus,
    setView: (v) => { const c = cam.current, t = camT.current; for (const k of ['yaw', 'pitch', 'roll'] as const) if (v[k] !== undefined) { c[k] = t[k] = wrap(v[k]!) } if (v.dist !== undefined) c.dist = t.dist = clamp(v.dist, DIST_MIN, DIST_MAX); spinOn.current = false; dirty.current = true },
    preset: (name) => { spinOn.current = false; ease(name === 'front' ? { yaw: 0, pitch: 0, roll: 0 } : name === 'top' ? { yaw: 0, pitch: -Math.PI / 2, roll: 0 } : { yaw: Math.PI / 2, pitch: 0, roll: 0 }) },
    spin: (on) => { spinOn.current = on ?? !spinOn.current; dirty.current = true; return spinOn.current },
  }
}
