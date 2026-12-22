import { NavLink, Outlet, useLocation, Link } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'
import { useStore } from '@/store'
import { CONCEPTS } from '@/data'
import { Toaster } from './Toast'
import { Sketch, PencilDefs } from './sketch/Sketch'
import { startReveal } from '@/utils/reveal'
import { startSmooth, stopSmooth, pauseSmooth, smoothTo } from '@/utils/smooth'

const LINKS = [
  { to: '/', label: 'Home', icon: 'home', end: true },
  { to: '/explore', label: 'Explore', icon: 'compass' },
  { to: '/universe', label: 'Universe', icon: 'graph' },
  { to: '/challenges', label: 'Challenges', icon: 'bolt' },
  { to: '/profile', label: 'You', icon: 'user' },
]
const MORE = [
  { to: '/timeline', label: 'Timeline' },
  { to: '/compare', label: 'Compare' },
  { to: '/journal', label: 'Journal' },
  { to: '/cards', label: 'Cards' },
]

export function Layout() {
  const { pathname } = useLocation()
  const name = useStore((s) => s.profile?.name)
  const moreRef = useRef<HTMLDetailsElement>(null)
  const theme = useStore((s) => s.prefs.theme)
  const setPrefs = useStore((s) => s.setPrefs)
  const [sysDark, setSysDark] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches)
  useEffect(() => { const m = matchMedia('(prefers-color-scheme: dark)'); const h = (e: MediaQueryListEvent) => setSysDark(e.matches); m.addEventListener('change', h); return () => m.removeEventListener('change', h) }, [])
  const dark = theme === 'dark' || (theme === 'system' && sysDark)
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#000000' : '#fbfbfd') }, [dark])
  useEffect(() => { moreRef.current?.removeAttribute('open') }, [pathname])
  const motion = useStore((s) => s.prefs.motion)
  const still = motion === 'reduce' || (motion === 'system' && typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => { if (still) return; startSmooth(); return stopSmooth }, [still])
  useEffect(() => { smoothTo(0, true); window.scrollTo(0, 0) }, [pathname])
  useEffect(() => {
    const main = document.getElementById('main')
    if (still || !main || typeof IntersectionObserver === 'undefined') return
    return startReveal(main)
  }, [still])
  useEffect(() => {
    let raf = 0
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { document.documentElement.toggleAttribute('data-scrolled', scrollY > 8) }) }
    on(); addEventListener('scroll', on, { passive: true }); return () => { removeEventListener('scroll', on); cancelAnimationFrame(raf) }
  }, [])
  // the universe canvas owns the wheel (zoom), so page smoothing pauses there
  useEffect(() => { pauseSmooth(pathname.startsWith('/universe')) }, [pathname, still])
  const surprise = () => CONCEPTS[Math.floor(Math.random() * CONCEPTS.length)].id
  return (
    <>
      <PencilDefs />
      <div className="ambient" aria-hidden="true" />
      <a href="#main" className="skip">Skip to content</a>
      <header className="nav">
        <div className="wrap">
          <Link to="/" className="brand" aria-label="MINDSCAPE home"><Sketch name="burst" hue={250} size={30} />MINDSCAPE</Link>
          <nav className="nav-links" aria-label="Primary">
            {LINKS.slice(1, 4).map((l) => <NavLink key={l.to} to={l.to}>{l.label}</NavLink>)}
            {MORE.map((l) => <NavLink key={l.to} to={l.to} className="more-inline">{l.label}</NavLink>)}
          </nav>
          <details className="more" ref={moreRef}>
            <summary aria-label="More pages">More</summary>
            <div className="more-menu">{MORE.map((l) => <NavLink key={l.to} to={l.to} onClick={() => moreRef.current?.removeAttribute('open')}>{l.label}</NavLink>)}<NavLink to="/privacy" onClick={() => moreRef.current?.removeAttribute('open')}>Privacy &amp; sources</NavLink></div>
          </details>
          <span className="nav-spacer" />
          <Link className="btn btn-sm btn-ghost" to={`/concept/${surprise()}`} aria-label="Surprise me — open a random concept"><Icon name="dice" size={16} /> <span className="hide-md">Surprise me</span></Link>
          <button className="btn btn-sm btn-ghost btn-icon theme-toggle" aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={() => setPrefs({ theme: dark ? 'light' : 'dark' })}><Icon name={dark ? 'sun' : 'moon'} size={18} /></button>
          <NavLink className="btn btn-sm" to="/profile">{name ? name : 'Profile'}</NavLink>
        </div>
      </header>
      <main id="main" tabIndex={-1}><Outlet /></main>
      {!pathname.startsWith('/universe') && <footer className="footer">
        <div className="wrap spread">
          <div>
            <strong style={{ fontSize: '1.05rem', fontWeight: 650, letterSpacing: '-.02em', color: 'var(--text)' }}>MINDSCAPE</strong>
            <p style={{ marginTop: '.3rem' }}>Where curiosity becomes knowledge. Open source · MIT · No accounts · No tracking.</p>
            <p className="note" style={{ marginTop: '.5rem', maxWidth: '70ch' }}>MINDSCAPE achievements are learning milestones inside this app — not academic qualifications or accredited certificates.</p>
          </div>
          <nav className="row" aria-label="Footer"><Link to="/timeline">Timeline</Link><Link to="/compare">Compare</Link><Link to="/journal">Journal</Link><Link to="/cards">Cards</Link><Link to="/privacy">Privacy &amp; sources</Link></nav>
        </div>
      </footer>}
      <nav className="tabbar" aria-label="Primary mobile">
        {LINKS.map((l) => <NavLink key={l.to} to={l.to} end={l.end}><Icon name={l.icon} />{l.label}</NavLink>)}
      </nav>
      <Toaster />
    </>
  )
}
