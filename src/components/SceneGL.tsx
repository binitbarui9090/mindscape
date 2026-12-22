import { useEffect, useRef, useState } from 'react'

/**
 * Blueprint / ember background drawn in a shader so it can react to the cursor: ripples run outward from the pointer,
 * the paper bulges slightly towards it and the drafting grid lights up under it. The crisp arcs, rays and rulers stay as
 * SVG on top. Draws a single still frame until the pointer arrives, then animates only while it is moving or fading.
 */
interface Pal { c: string[]; stops: [number, number]; cen: [number, number]; rad: [number, number] }
const PAL: Record<'blueprint' | 'ember', Pal> = {
  blueprint: { c: ['#11a0ff', '#0a74d9', '#064aa0', '#04316f'], stops: [0.38, 0.7], cen: [0.66, 0.54], rad: [0.6, 0.85] },
  ember: { c: ['#ff9140', '#f05a12', '#c43c07', '#8f2c06'], stops: [0.34, 0.64], cen: [0.5, 1.0], rad: [0.7, 0.85] },
}
const VERT = 'attribute vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }'
const FRAG = `
precision mediump float;
uniform vec2 res; uniform vec2 mouse; uniform float str; uniform float time; uniform float step;
uniform vec3 c0; uniform vec3 c1; uniform vec3 c2; uniform vec3 c3; uniform vec2 stops; uniform vec2 cen; uniform vec2 rad;
float line(float v, float cell){ return 1. - smoothstep(0., 1.4, abs(fract(v / cell - .5) - .5) * cell); }
void main(){
  vec2 fc = gl_FragCoord.xy;
  vec2 d = fc - mouse; float dist = length(d);
  float fall = exp(-dist / (step * 3.2));
  vec2 p = fc;
  p += normalize(d + vec2(1e-3)) * sin(dist / (step * .16) - time * 4.2) * fall * step * .16 * str;
  p -= d * fall * .2 * str;
  vec2 q = (p / res - cen) / rad; float g = length(q);
  vec3 col = g < stops.x ? mix(c0, c1, g / stops.x) : g < stops.y ? mix(c1, c2, (g - stops.x) / (stops.y - stops.x)) : mix(c2, c3, clamp((g - stops.y) / (1. - stops.y), 0., 1.));
  float glow = exp(-dist * dist / (2. * step * step * 5.)) * str;
  float minor = max(line(p.x, step), line(p.y, step));
  float major = max(line(p.x, step * 5.), line(p.y, step * 5.));
  float a = minor * (.10 + glow * .55) + major * (.26 + glow * .5);
  col = mix(col, vec3(1.), clamp(a, 0., 1.)) + vec3(.05, .09, .12) * glow;
  gl_FragColor = vec4(col, 1.);
}`
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)

export function SceneGL({ variant }: { variant: 'blueprint' | 'ember' }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [gen, setGen] = useState(0)
  useEffect(() => {
    const cv = ref.current, host = cv?.parentElement
    if (!cv || !host) return
    const gl = cv.getContext('webgl', { antialias: false, alpha: false })
    if (!gl) return
    if (gl.isContextLost()) { setGen((g) => g + 1); return }
    const sh = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null }
    const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG)
    if (!vs || !fs) return
    const prog = gl.createProgram()!; gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
    gl.useProgram(prog)
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const l = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0)
    const U = (n: string) => gl.getUniformLocation(prog, n)
    const pal = PAL[variant]
    gl.uniform3fv(U('c0'), rgb(pal.c[0])); gl.uniform3fv(U('c1'), rgb(pal.c[1])); gl.uniform3fv(U('c2'), rgb(pal.c[2])); gl.uniform3fv(U('c3'), rgb(pal.c[3]))
    gl.uniform2f(U('stops'), ...pal.stops); gl.uniform2f(U('cen'), ...pal.cen); gl.uniform2f(U('rad'), ...pal.rad)
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'reduce'
    let W = 0, H = 0, step = 60, raf = 0, str = 0, want = 0
    const m = { x: 0, y: 0, tx: 0, ty: 0 }
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2), cw = host.clientWidth, ch = host.clientHeight
      W = Math.round(cw * dpr); H = Math.round(ch * dpr); cv.width = W; cv.height = H; gl.viewport(0, 0, W, H)
      step = 60 * Math.max(cw / 1200, ch / 600) * dpr   // matches the SVG overlay's 60-unit grid
    }
    const draw = (now: number) => {
      gl.uniform2f(U('res'), W, H); gl.uniform2f(U('mouse'), m.x, m.y); gl.uniform1f(U('str'), str); gl.uniform1f(U('time'), now / 1000); gl.uniform1f(U('step'), step)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    const frame = (now: number) => {
      raf = 0
      str += (want - str) * 0.12; m.x += (m.tx - m.x) * 0.2; m.y += (m.ty - m.y) * 0.2
      draw(now)
      if (want > 0 || str > 0.01) raf = requestAnimationFrame(frame)
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame) }
    const pos = (e: PointerEvent) => { const r = host.getBoundingClientRect(), dpr = W / r.width; m.tx = (e.clientX - r.left) * dpr; m.ty = (r.bottom - e.clientY) * dpr }
    const enter = (e: PointerEvent) => { if (still) return; pos(e); if (want === 0) { m.x = m.tx; m.y = m.ty } want = 1; kick() }
    const move = (e: PointerEvent) => { if (still) return; pos(e); kick() }
    const leave = () => { want = 0; kick() }
    resize(); draw(performance.now()); host.classList.add('gl')
    const ro = new ResizeObserver(() => { resize(); draw(performance.now()) }); ro.observe(host)
    const onLost = (e: Event) => { e.preventDefault(); host.classList.remove('gl') }   // CSS gradient + SVG grid take over again
    cv.addEventListener('webglcontextlost', onLost)
    host.addEventListener('pointerenter', enter); host.addEventListener('pointermove', move); host.addEventListener('pointerleave', leave)
    return () => { cancelAnimationFrame(raf); cv.removeEventListener('webglcontextlost', onLost); ro.disconnect(); host.removeEventListener('pointerenter', enter); host.removeEventListener('pointermove', move); host.removeEventListener('pointerleave', leave); host.classList.remove('gl') }
  }, [variant, gen])
  return <canvas key={gen} ref={ref} className="scene-gl" aria-hidden="true" />
}
