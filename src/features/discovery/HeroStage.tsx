import { useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { SearchBox } from '@/components/SearchBox'
import { CATEGORIES } from '@/data/categories'
import { CONCEPTS } from '@/data'
import { useStore } from '@/store'
import { useDaily } from './useDaily'


const OBJECTS: { n: string; x: number; y: number; w: number; r: number; z: number; to?: string; label?: string; d: number }[] = [
  { n: 'coffee', x: 4, y: 6, w: 135, r: -7, z: 34, to: '__daily', label: 'Today’s daily discovery', d: 1.8 },
  { n: 'bubble', x: 25, y: 9, w: 125, r: -6, z: 40, d: 1.2 },
  { n: 'gem', x: 47, y: 5, w: 52, r: 6, z: 36, d: 1.5 },
  { n: 'chair', x: 2, y: 36, w: 245, r: -2, z: 30, d: 0 },
  { n: 'clover', x: 5, y: 75, w: 108, r: 14, z: 38, to: '__surprise', label: 'Feeling lucky? Surprise me', d: .9 },
  { n: 'journal', x: 19, y: 80, w: 215, r: -5, z: 26, to: '/journal', label: 'Open your curiosity journal', d: .6 },
  { n: 'cursor', x: 73.5, y: 51, w: 44, r: 0, z: 44, d: 0 },
  { n: 'folder', x: 82, y: 50, w: 165, r: 3, z: 28, to: '/profile', label: 'Open your profile and library', d: 2.2 },
]

/** Landing hero: one big question box surrounded by live "widgets" built from the real knowledge data. */
export function HeroStage() {
  const daily = useDaily()
  const nav = useNavigate()
  const ref = useRef<HTMLDivElement>(null)
  const { explored } = useStore()
  const motion = useStore((s) => s.prefs.motion)
  const still = motion === 'reduce' || (motion === 'system' && typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)
  const done = Object.keys(explored).length
    useEffect(() => {
    if (still) return
    let raf = 0
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => ref.current?.style.setProperty('--sy', String(Math.min(1, scrollY / 700)))) }
    addEventListener('scroll', on, { passive: true }); return () => { removeEventListener('scroll', on); cancelAnimationFrame(raf) }
  }, [still])
  const move = (e: React.PointerEvent) => {
    if (still || !ref.current) return
    const b = ref.current.getBoundingClientRect()
    ref.current.style.setProperty('--mx', String(((e.clientX - b.left) / b.width - .5) * 2)); ref.current.style.setProperty('--my', String(((e.clientY - b.top) / b.height - .5) * 2))
  }
  const surprise = () => nav(`/concept/${CONCEPTS[Math.floor(Math.random() * CONCEPTS.length)].id}`)
  const r = 36, C = 2 * Math.PI * r

  return (
    <section className="hero2" ref={ref} onPointerMove={move} aria-labelledby="hero-h">
      <div className="hero2-field">
        {OBJECTS.map((o) => {
          const to = o.to === '__daily' ? `/concept/${daily.concept.id}` : o.to
          const img = <img src={`/assets/hero/${o.n}.webp`} alt="" width={o.w} draggable={false} loading="eager" decoding="async" />
          const style = { '--x': o.x, '--y': o.y, '--z': o.z, '--r': `${o.r}deg`, '--d': `${o.d}s`, width: o.w } as React.CSSProperties
          if (o.to === '__surprise') return <button key={o.n} className={`h-obj h-${o.n}`} style={style} onClick={surprise} aria-label={o.label}>{img}</button>
          if (to) return <Link key={o.n} className={`h-obj h-${o.n}`} style={style} to={to} aria-label={o.label}>{img}</Link>
          return <span key={o.n} className={`h-obj h-deco h-${o.n}`} style={style} aria-hidden="true">{img}</span>
        })}
        <button className="w-card w-lime" style={{ '--x': 62, '--y': 4, '--z': 22 } as React.CSSProperties} onClick={surprise}><span className="w-eyebrow">Rabbit hole</span><strong>Surprise me</strong><span className="w-arrow">↗</span></button>
        <div className="w-card w-ring" style={{ '--x': 80, '--y': 2, '--z': 12 } as React.CSSProperties}>
          <svg viewBox="0 0 90 90" width="86" height="86" aria-hidden="true"><circle cx="45" cy="45" r={r} className="ring-bg" /><circle cx="45" cy="45" r={r} className="ring-fg" strokeDasharray={C} strokeDashoffset={C * (1 - done / CONCEPTS.length)} transform="rotate(-90 45 45)" /></svg>
          <span className="ring-num">{done}</span><span className="w-eyebrow">of {CONCEPTS.length} explored</span>
        </div>
        <div className="w-card w-dark" style={{ '--x': 81, '--y': 28, '--z': 20 } as React.CSSProperties}>
          <span className="w-eyebrow">Did you know</span><p>{daily.fact}</p>
        </div>
        <Link to="/challenges" className="w-card w-challenge" style={{ '--x': 83, '--y': 77, '--z': 24 } as React.CSSProperties}>
          <span className="w-eyebrow">Challenge</span><strong>Pass 80%, earn a card</strong>
        </Link>
      </div>
      <div className="hero2-core">
        <h1 id="hero-h">Ask anything. <span className="grad">Follow the thread.</span></h1>
        <SearchBox variant="hero" />
        <p className="hero2-sub">{CONCEPTS.length} hand-written concepts across {CATEGORIES.length} domains, wired together so one idea always leads to another.</p>
        <div className="row" style={{ justifyContent: 'center' }}>
          <Link className="btn btn-primary" to="/universe">Enter the universe</Link>
          <Link className="btn btn-ghost" to="/explore">Explore all concepts ›</Link>
        </div>
      </div>
    </section>
  )
}
