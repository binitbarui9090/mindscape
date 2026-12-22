import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CATEGORIES } from '@/data/categories'
import type { Category } from '@/data/types'
import { CONCEPTS } from '@/data'
import { sketchSvg } from '@/components/sketch/Sketch'
import { CATEGORY_SKETCHES } from '@/components/sketch/sketches'
import { Icon } from '@/components/Icon'
import { useStore } from '@/store'

/**
 * The twelve domains as a draggable row of tiles on a WebGL canvas. The row is wrapped round an invisible cylinder, so tiles
 * bend away smoothly towards the left and right edges: narrower, shorter and darker, like a curved carousel.
 * Keyboard and screen-reader users get real buttons and a live label; without WebGL it falls back to plain 2D drawing.
 */
const TEX = 640
const N = CATEGORIES.length

const GRID = 16
const VERT = `attribute vec2 a; uniform vec2 res; uniform vec2 c; uniform float s; uniform float rc; varying vec2 v; varying float sh;
void main(){
  v = a*.5+.5;
  vec2 p = c + a*s*.5;
  float X = p.x - res.x*.5, Y = p.y - res.y*.5;
  float th = clamp(X/rc, -1.45, 1.45);        // angle round a cylinder standing in the middle of the canvas
  float k = cos(th);
  float x2 = res.x*.5 + rc*sin(th);          // the row wraps round it, so it narrows towards the edges ...
  float y2 = res.y*.5 + Y/(1. + (1.-k)*1.05); // ... and gets shorter as it turns away (perspective)
  sh = mix(.84, 1., pow(k, 1.2));              // and slightly dimmer as it turns away
  gl_Position = vec4(x2/res.x*2.-1., 1.-y2/res.y*2., 0., 1.);
}`
const FRAG = `precision mediump float; uniform sampler2D t; varying vec2 v; varying float sh;
void main(){ vec4 c = texture2D(t, vec2(v.x, v.y)); gl_FragColor = vec4(c.rgb*sh, c.a); }`

function roundRect(x: CanvasRenderingContext2D, px: number, py: number, w: number, h: number, r: number) {
  x.beginPath(); x.moveTo(px + r, py); x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r); x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath()
}

/** Turns the glass icon's SVG markup into an image the canvas can draw. */
async function iconImage(name: string, hue: number): Promise<HTMLImageElement> {
  const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sketchSvg(name, hue, 512)); await img.decode()
  return img
}

async function buildTile(c: Category): Promise<HTMLCanvasElement> {
  const img = await iconImage(CATEGORY_SKETCHES[c.id][0], c.hue)
  const cv = document.createElement('canvas'); cv.width = cv.height = TEX
  const x = cv.getContext('2d')!
  const pad = 60, s = TEX - pad * 2
  x.save(); x.shadowColor = 'rgba(16,28,96,.24)'; x.shadowBlur = 46; x.shadowOffsetY = 24
  x.fillStyle = `hsl(${c.hue} 85% 95%)`; roundRect(x, pad, pad - 12, s, s, 140); x.fill(); x.restore()
  x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 4; roundRect(x, pad + 2, pad - 10, s - 4, s - 4, 138); x.stroke()
  const is = s * 0.62; x.drawImage(img, (TEX - is) / 2, (TEX - is) / 2 - 12, is, is)
  return cv
}

export function DomainSlider() {
  const nav = useNavigate()
  const wrap = useRef<HTMLDivElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)
  const [active, setActive] = useState(0)
  const [ready, setReady] = useState(false)
  const [gen, setGen] = useState(0)        // bumping this mounts a fresh canvas (a stale or lost WebGL context cannot be revived)
  const [soft, setSoft] = useState(false)   // true once WebGL has been lost for good: draw with the 2D canvas instead
  const motion = useStore((s) => s.prefs.motion)
  const still = motion === 'reduce' || (motion === 'system' && typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)
  const st = useRef({ pos: 0, target: 0, vel: 0, drag: false, goTo: (_: number) => {} })
  const cat = CATEGORIES[active]
  const count = CONCEPTS.filter((c) => c.category === cat.id).length

  const go = useCallback((n: number) => st.current.goTo(n), [])

  useEffect(() => {
    const canvas = cv.current, box = wrap.current
    if (!canvas || !box) return
    const S = st.current
    let dead = false, raf = 0, visible = false, last = performance.now()
    let tiles: HTMLCanvasElement[] = [], pitch = 300, size = 280, W = 0, H = 0
    const gl = soft ? null : canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true })
    if (gl && gl.isContextLost()) { setGen((g) => g + 1); return }
    const ctx2d = gl ? null : canvas.getContext('2d')
    let prog: WebGLProgram | null = null, texs: WebGLTexture[] = [], U: Record<string, WebGLUniformLocation | null> = {}
    const mod = (n: number) => ((n % N) + N) % N

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = Math.round(box.clientWidth * dpr); H = Math.round(box.clientHeight * dpr)
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H }
      size = H * 0.86; pitch = size * 1.02
      if (gl) gl.viewport(0, 0, W, H)
    }
    const setup = () => {
      if (!gl) return
      const sh = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); return o }
      prog = gl.createProgram()!; gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog); gl.useProgram(prog)
      const verts: number[] = [], idx: number[] = []
      for (let y = 0; y <= GRID; y++) for (let x = 0; x <= GRID; x++) verts.push((x / GRID) * 2 - 1, (y / GRID) * 2 - 1)
      for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) { const i = y * (GRID + 1) + x; idx.push(i, i + 1, i + GRID + 1, i + 1, i + GRID + 2, i + GRID + 1) }
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW)
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW)
      const l = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0)
      for (const n of ['res', 'c', 's', 'rc', 't']) U[n] = gl.getUniformLocation(prog, n)
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0)
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1)
      texs = tiles.map((t) => { const x = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return x })
    }
    const offsets = () => { const out: { i: number; d: number }[] = []; for (let i = 0; i < N; i++) { let d = mod(i - S.pos + N / 2) - N / 2; if (Math.abs(d) < 3.4) out.push({ i, d }) } return out.sort((a, b) => Math.abs(b.d) - Math.abs(a.d)) }
    const draw = (now: number) => {
      const list = offsets()
      if (gl && prog) {
        gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(U.res, W, H); gl.uniform1f(U.rc, W * 0.56)
        for (const { i, d } of list) {
          const sc = 1 - 0.03 * Math.min(Math.abs(d), 2)
          gl.uniform2f(U.c, W / 2 + d * pitch, H / 2); gl.uniform1f(U.s, size * sc); gl.bindTexture(gl.TEXTURE_2D, texs[i]); gl.drawElements(gl.TRIANGLES, GRID * GRID * 6, gl.UNSIGNED_SHORT, 0)
        }
      } else if (ctx2d) {
        ctx2d.clearRect(0, 0, W, H)
        for (const { i, d } of list) { const sc = 1 - 0.09 * Math.min(Math.abs(d), 2), z = size * sc; ctx2d.drawImage(tiles[i], W / 2 + d * pitch - z / 2, H / 2 - z / 2, z, z) }
      }
    }
    const frame = (now: number) => {
      raf = 0
      if (dead || !visible) return
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      const before = S.pos
      if (!S.drag) S.pos += (S.target - S.pos) * (still ? 1 : 1 - Math.exp(-dt * 6.5))
      S.vel += (((S.pos - before) / Math.max(dt, 0.001)) * 0.4 - S.vel) * Math.min(1, dt * 10)
      if (Math.abs(S.vel) < 0.001) S.vel = 0
      draw(now)
      const idx = mod(Math.round(S.target)); setActive((a) => (a === idx ? a : idx))
      raf = requestAnimationFrame(frame)   // the surface keeps breathing, so the loop runs while the row is on screen
    }
    const kick = () => { if (!raf && visible && tiles.length) { last = performance.now(); raf = requestAnimationFrame(frame) } }
    S.goTo = (n) => { S.target = Math.round(S.target) + n; if (still) S.pos = S.target; kick() }

    resize()
    Promise.all(CATEGORIES.map(buildTile)).then((t) => { if (dead) return; tiles = t; setup(); setReady(true); draw(performance.now()); kick() }).catch(() => {})
    let lostTimer = 0
    const onLost = (e: Event) => { e.preventDefault(); lostTimer = window.setTimeout(() => setSoft(true), 1500) }
    const onRestored = () => { clearTimeout(lostTimer); if (tiles.length) { setup(); resize(); draw(performance.now()) } }
    if (gl) { canvas.addEventListener('webglcontextlost', onLost); canvas.addEventListener('webglcontextrestored', onRestored) }
    const ro = new ResizeObserver(() => { resize(); if (tiles.length) draw(performance.now()) }); ro.observe(box)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick() }, { threshold: 0.05 }); io.observe(box)

    // drag / swipe, and tap-to-select
    let sx = 0, sp = 0, moved = 0, t0 = 0
    const down = (e: PointerEvent) => { S.drag = true; sx = e.clientX; sp = S.pos; moved = 0; t0 = performance.now(); box.setPointerCapture(e.pointerId) }
    const move = (e: PointerEvent) => { if (!S.drag) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); S.pos = sp - (dx * (window.devicePixelRatio || 1)) / pitch; S.target = S.pos; kick() }
    const up = (e: PointerEvent) => {
      if (!S.drag) return; S.drag = false
      if (moved < 6 && performance.now() - t0 < 500) {
        const r = box.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * W, d = Math.round((x - W / 2) / pitch)
        const tile = offsets().find((o) => Math.abs(W / 2 + o.d * pitch - x) < size / 2)
        if (tile) { if (Math.abs(tile.d) < 0.5) nav(`/category/${CATEGORIES[tile.i].id}`); else S.goTo(Math.round(tile.d)) } else if (d !== 0) S.goTo(d)
      } else S.target = Math.round(S.pos + S.vel * 0.12)
      kick()
    }
    box.addEventListener('pointerdown', down); box.addEventListener('pointermove', move); box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up)
    return () => { dead = true; clearTimeout(lostTimer); canvas.removeEventListener('webglcontextlost', onLost); canvas.removeEventListener('webglcontextrestored', onRestored); cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); box.removeEventListener('pointerdown', down); box.removeEventListener('pointermove', move); box.removeEventListener('pointerup', up); box.removeEventListener('pointercancel', up) }
  }, [nav, still, gen, soft])

  return (
    <section className="dslider" aria-roledescription="carousel" aria-label="Knowledge domains"
      onKeyDown={(e) => { if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1) } else if (e.key === 'ArrowRight') { e.preventDefault(); go(1) } }}>
      <div className="ds-label" aria-live="polite">
        <span className="ds-idx">{String(active + 1).padStart(2, '0')} / {N}</span>
        <h2>{cat.name}</h2>
        <p>{cat.tagline} · {count} concepts</p>
      </div>
      <div className={`ds-stage${ready ? ' ready' : ''}`} ref={wrap}><canvas key={`${gen}-${soft}`} ref={cv} aria-hidden="true" /></div>
      <div className="ds-ctrl">
        <button type="button" className="ds-btn" aria-label="Previous domain" onClick={() => go(-1)}><Icon name="arrow" size={18} style={{ transform: 'rotate(180deg)' }} /></button>
        <Link className="ds-open" to={`/category/${cat.id}`} aria-label={`Open ${cat.name}`}><span /></Link>
        <button type="button" className="ds-btn" aria-label="Next domain" onClick={() => go(1)}><Icon name="arrow" size={18} /></button>
      </div>
      <p className="ds-all"><Link to="/explore">Browse all {CONCEPTS.length} concepts →</Link></p>
    </section>
  )
}
