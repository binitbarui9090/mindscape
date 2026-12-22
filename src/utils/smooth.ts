import LocomotiveScroll from 'locomotive-scroll'
import 'locomotive-scroll/locomotive-scroll.css'

let loco: LocomotiveScroll | null = null

/** Start Locomotive Scroll (Lenis under the hood). No-op on the server. Touch devices keep native momentum. */
export function startSmooth() {
  if (loco || typeof window === 'undefined') return
  loco = new LocomotiveScroll({ lenisOptions: { lerp: 0.09, wheelMultiplier: 0.95, smoothWheel: true } })
}
export function stopSmooth() { loco?.destroy(); loco = null }
export function pauseSmooth(paused: boolean) { if (paused) loco?.stop(); else loco?.start() }
export function smoothTo(target: number | HTMLElement, immediate = false) {
  if (loco) loco.scrollTo(target, { immediate, duration: 1.1, offset: typeof target === "number" ? 0 : -76 })
  else if (typeof target === 'number') window.scrollTo({ top: target })
  else target.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth', block: 'start' })
}
