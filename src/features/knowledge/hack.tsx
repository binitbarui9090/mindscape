import { useEffect, useRef, useState } from 'react'
import { useStore } from '@/store'

const KEY = 'mindscape:hack'

/** True when the user (or their system) asked for less motion. */
export function useStill(): boolean {
  const motion = useStore((s) => s.prefs.motion)
  return motion === 'reduce' || (motion === 'system' && typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)
}

/** Hacker reading mode: a remembered switch that re-skins the whole page while a concept is open. */
export function useHack(): { hack: boolean; booting: boolean; set: (v: boolean) => void } {
  const [hack, setHack] = useState(() => { try { return localStorage.getItem(KEY) === '1' } catch { return false } })
  const [booting, setBooting] = useState(false)
  const still = useStill()
  useEffect(() => {
    const root = document.documentElement
    if (hack) root.dataset.hack = '1'; else delete root.dataset.hack
    return () => { delete root.dataset.hack }
  }, [hack])
  useEffect(() => { if (!booting) return; const t = setTimeout(() => setBooting(false), 1500); return () => clearTimeout(t) }, [booting])
  const set = (v: boolean) => { setHack(v); try { localStorage.setItem(KEY, v ? '1' : '0') } catch { /* private mode */ } if (v && !still) setBooting(true) }
  return { hack, booting, set }
}

/** Falling glyphs behind the page. Pauses when the tab is hidden; not drawn at all under reduced motion. */
export function MatrixRain() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current; if (!cv) return
    const ctx = cv.getContext('2d'); if (!ctx) return
    const GLYPHS = '01アイウエオカキクケコサシスセソ{}<>/\\$#%=+*'.split('')
    const FS = 16
    let w = 0, h = 0, drops: number[] = [], raf = 0, last = 0
    const size = () => {
      w = cv.width = innerWidth; h = cv.height = innerHeight
      drops = Array.from({ length: Math.ceil(w / FS) }, () => Math.random() * -40)
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h)
    }
    size(); addEventListener('resize', size)
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw)
      if (document.hidden || t - last < 50) return
      last = t
      ctx.fillStyle = 'rgba(0,0,0,.09)'; ctx.fillRect(0, 0, w, h)
      ctx.font = `${FS}px ui-monospace, Menlo, monospace`
      for (let i = 0; i < drops.length; i++) {
        const y = drops[i] * FS
        ctx.fillStyle = '#39ff88'; ctx.fillText(GLYPHS[(Math.random() * GLYPHS.length) | 0], i * FS, y)
        if (y > h && Math.random() > .975) drops[i] = 0
        drops[i] += 1
      }
    }
    raf = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size) }
  }, [])
  return <canvas ref={ref} className="hack-rain" aria-hidden="true" />
}

/** A short "breach" sequence shown when hack mode is switched on. */
export function HackBoot() {
  return (
    <div className="hack-boot" aria-hidden="true">
      <p style={{ '--i': 0 } as React.CSSProperties}>&gt; initialising mindscape shell…</p>
      <p style={{ '--i': 1 } as React.CSSProperties}>&gt; bypassing boredom firewall… <b>OK</b></p>
      <p style={{ '--i': 2 } as React.CSSProperties}>&gt; decrypting knowledge… <b>OK</b></p>
      <p style={{ '--i': 3 } as React.CSSProperties}>&gt; access granted. welcome, operator.</p>
    </div>
  )
}

/** Types text out like a terminal. Screen readers get the whole text at once. */
export function Typed({ text, on }: { text: string; on: boolean }) {
  const [n, setN] = useState(on ? 0 : text.length)
  useEffect(() => {
    if (!on) { setN(text.length); return }
    setN(0)
    const cps = Math.max(240, text.length / 1.3), t0 = performance.now(); let raf = 0
    const tick = (t: number) => { const k = Math.min(text.length, Math.floor(((t - t0) / 1000) * cps)); setN(k); if (k < text.length) raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [text, on])
  if (!on) return <>{text}</>
  return <><span className="sr-only">{text}</span><span aria-hidden="true">{text.slice(0, n)}{n < text.length && <i className="caret" />}</span></>
}
