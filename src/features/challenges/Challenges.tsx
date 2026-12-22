import { Link } from 'react-router-dom'
import { Scene } from '@/components/Scene'
import { CATEGORIES } from '@/data/categories'
import { CONCEPTS } from '@/data'
import { useStore } from '@/store'
import { levelFor, PASS_THRESHOLD } from './engine'
import { Icon } from '@/components/Icon'
import { Sketch } from '@/components/sketch/Sketch'
import { CATEGORY_SKETCHES } from '@/components/sketch/sketches'

export default function Challenges() {
  const { quizzes, review, cards } = useStore()
  const best = (pred: (q: (typeof quizzes)[number]) => boolean) => { const r = quizzes.filter(pred).map((q) => q.correct / q.total); return r.length ? Math.max(...r) : null }
  const due = Object.entries(review).filter(([, r]) => new Date(r.due) <= new Date()).map(([id]) => id)
  const missed = [...new Set(quizzes.slice(0, 10).flatMap((q) => q.missed))].slice(0, 5)
  return (
    <div className="wrap page-in">
      <header className="pagehead stack">
        <p className="eyebrow">Challenges</p><h1>Prove it to <em>yourself</em></h1>
        <p className="lead">Score {Math.round(PASS_THRESHOLD * 100)}% or more to unlock a collectible Knowledge Card. Every answer comes with an explanation, and you can retry as often as you like. {cards.length > 0 && <>You hold <Link to="/cards" style={{ textDecoration: 'underline' }}>{cards.length} card{cards.length === 1 ? '' : 's'}</Link>.</>}</p>
      </header>
      <div className="grid grid-3">
        <Link to="/play/daily" className="card"><p className="eyebrow">Daily</p><h3 style={{ margin: '.4rem 0' }}>Today's challenge</h3><p className="muted">Ten mixed questions. The same set for everyone today.</p></Link>
        <Link to="/play/mixed" className="card"><p className="eyebrow">Mixed</p><h3 style={{ margin: '.4rem 0' }}>Everything shuffle</h3><p className="muted">One question from across the whole universe, randomised each time.</p></Link>
        <Link to={due.length || missed.length ? `/play/revision/${(due.length ? due : missed).slice(0, 5).join(',')}` : '/play/revision'} className="card"><p className="eyebrow">Revision</p><h3 style={{ margin: '.4rem 0' }}>Remember it</h3><p className="muted">{due.length ? `${due.length} concept${due.length > 1 ? 's' : ''} due for review.` : 'Revisit concepts you explored or missed.'}</p></Link>
      </div>

      <Scene variant="ember" nested label="Get it right, keep it longer">
        <h2>Get it <mark>right</mark>, then keep it <mark>longer</mark>.</h2>
        <p>Pass with 80% to unlock a card. Miss a few and the explanations bring them back later.</p>
      </Scene>

      <section className="section" style={{ paddingBottom: 0 }}><h2 style={{ fontSize: 'var(--t-xl)', marginBottom: 'var(--s4)' }}>By domain</h2>
        <div className="stamps">{CATEGORIES.map((c) => { const b = best((q) => q.kind === 'category' && q.category === c.id); const pass = b !== null && b >= PASS_THRESHOLD; return (
          <Link key={c.id} to={`/play/category/${c.id}`} className="stamp" style={{ '--h': c.hue } as React.CSSProperties}>
            <div className="stamp-in"><Sketch name={CATEGORY_SKETCHES[c.id][1]} hue={c.hue} /><h3>{c.name}</h3><small>10 questions · {CONCEPTS.filter((x) => x.category === c.id).length} concepts</small></div>
            {b !== null && <span className={`stamp-mark${pass ? '' : ' try'}`} aria-label={pass ? `Passed with ${Math.round(b * 100)} percent` : `Best ${Math.round(b * 100)} percent`}>{pass ? 'PASSED ' : 'BEST '}{Math.round(b * 100)}%</span>}
          </Link>) })}</div></section>

      <section className="section"><h2 style={{ fontSize: 'var(--t-xl)', marginBottom: 'var(--s4)' }}>By topic</h2>
        <div className="grid grid-3" style={{ gap: 'var(--s3)' }}>{CONCEPTS.map((c) => { const b = best((q) => q.conceptId === c.id && q.kind === 'topic'); const lvl = b !== null && b >= PASS_THRESHOLD ? levelFor(b) : null; return (
          <Link key={c.id} to={`/play/topic/${c.id}`} className="ticket">
            <strong>{c.title}</strong>{lvl ? <span className="chip" style={{ color: 'var(--ok)', borderColor: 'var(--ok)' }}><Icon name="trophy" size={14} /> {lvl.name}</span> : b !== null ? <span className="chip">{Math.round(b * 100)}%</span> : <span className="dim note">10 Qs</span>}</Link>) })}</div></section>
    </div>
  )
}
