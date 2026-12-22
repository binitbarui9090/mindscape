import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { buildChallenge, score, PASS_THRESHOLD, type ChallengeSpec } from './engine'
import { QuestionView } from './QuestionView'
import { useStore } from '@/store'
import { CONCEPT_BY_ID } from '@/data'
import { CATEGORY_BY_ID } from '@/data/categories'
import { hashString, todayKey } from '@/utils/rand'
import type { CategoryId } from '@/data/types'
import type { EarnedCard } from '@/store/types'
import { toast } from '@/components/Toast'

export default function Play() {
  const { kind = 'mixed', target } = useParams()
  const nav = useNavigate()
  const [attempt, setAttempt] = useState(0)
  const store = useStore()

  const spec: ChallengeSpec | null = useMemo(() => {
    if (kind === 'topic' && target && CONCEPT_BY_ID[target]) return { kind: 'topic', conceptId: target, seed: attempt ? undefined : undefined }
    if (kind === 'category' && target && CATEGORY_BY_ID[target as CategoryId]) return { kind: 'category', category: target as CategoryId }
    if (kind === 'daily') return { kind: 'daily', seed: hashString('daily' + todayKey()) }
    if (kind === 'revision') {
      let ids = (target ?? '').split(',').filter((x) => CONCEPT_BY_ID[x])
      if (!ids.length) ids = Object.keys(store.explored).slice(0, 5)
      if (!ids.length) return { kind: 'mixed' }
      return { kind: 'revision', ids }
    }
    if (kind === 'mixed') return { kind: 'mixed' }
    return null
  }, [kind, target, attempt]) // eslint-disable-line react-hooks/exhaustive-deps

  const challenge = useMemo(() => (spec ? buildChallenge({ ...spec, seed: spec.seed ?? Math.floor(Math.random() * 2 ** 31) }) : null), [spec, attempt]) // eslint-disable-line
  const [i, setI] = useState(0)
  const [results, setResults] = useState<boolean[]>([])
  const saved = useRef<string | null>(null)

  useEffect(() => { setI(0); setResults([]); saved.current = null }, [attempt, kind, target])

  if (!challenge || challenge.questions.length === 0) return <div className="wrap-narrow section stack"><h1>Challenge not found</h1><Link className="btn" to="/challenges">Back to challenges</Link></div>
  const total = challenge.questions.length
  const finished = results.length === total
  const result = finished ? score(results.filter(Boolean).length, total) : null

  return (
    <div className="wrap section page-in" style={{ maxWidth: 820 }}>
      {!finished ? (
        <>
          <div className="spread" style={{ marginBottom: 'var(--s4)' }}>
            <div><p className="eyebrow">{challenge.title}</p><p className="note">Question {i + 1} of {total} · pass mark {Math.round(PASS_THRESHOLD * 100)}%</p></div>
            <button className="btn btn-ghost btn-sm" onClick={() => nav(-1)}>Leave</button>
          </div>
          <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={i} aria-label="Challenge progress"><i style={{ width: `${(i / total) * 100}%` }} /></div>
          <div style={{ marginTop: 'var(--s6)' }}>
            <QuestionView key={`${attempt}-${i}`} q={challenge.questions[i]} onAnswer={(ok) => { setResults((r) => [...r, ok]); setI((x) => x + 1) }} />
          </div>
        </>
      ) : (
        <Finish challenge={challenge} results={results} result={result!} saved={saved} onRetry={() => setAttempt((a) => a + 1)} />
      )}
    </div>
  )
}

function Finish({ challenge, results, result, saved, onRetry }: { challenge: NonNullable<ReturnType<typeof buildChallenge>>; results: boolean[]; result: ReturnType<typeof score>; saved: React.MutableRefObject<string | null>; onRetry: () => void }) {
  const { profile, saveProfile, recordQuiz, addCard, scheduleReview, cards } = useStore()
  const [name, setName] = useState(profile?.name ?? '')
  const [cardId, setCardId] = useState<string | null>(null)
  const missed = challenge.questions.filter((_, k) => !results[k]).map((q) => q.conceptId)

  // Record once per attempt. Cards are issued ONLY when the threshold is met.
  useEffect(() => {
    if (saved.current) return
    const id = crypto.randomUUID(); saved.current = id
    recordQuiz({ id, title: challenge.title, conceptId: challenge.conceptId, category: challenge.category, kind: challenge.kind, correct: result.correct, total: result.total, passed: result.passed, at: new Date().toISOString(), missed: [...new Set(missed)] })
    challenge.questions.forEach((q, k) => scheduleReview(q.conceptId, results[k]))
    if (result.passed && result.level) {
      const key = `${challenge.kind}:${challenge.conceptId ?? challenge.category ?? 'all'}${challenge.kind === 'daily' ? ':' + todayKey() : ''}`
      const existing = cards.find((c) => c.id.startsWith(key + '#'))
      const lvlRank = (n: string) => ['Curious Mind', 'Knowledge Explorer', 'Deep Thinker', 'Master Explorer'].indexOf(n)
      if (existing && existing.correct / existing.total >= result.ratio && lvlRank(existing.levelName) >= lvlRank(result.level.name)) { setCardId(existing.id); return }
      const first = challenge.conceptId ? CONCEPT_BY_ID[challenge.conceptId] : null
      const card: EarnedCard = {
        id: `${key}#${Date.now().toString(36)}`, conceptId: challenge.conceptId, category: challenge.category ?? first?.category,
        title: challenge.title.replace(/ Challenge$/, ''), holder: profile?.name ?? 'Curious Explorer', correct: result.correct, total: result.total,
        levelId: result.level.id, levelName: result.level.name, at: new Date().toISOString(), template: challenge.category ?? first?.category ?? 'mixed',
      }
      useStore.setState((s) => ({ cards: s.cards.filter((c) => c.id !== existing?.id && !(c.kind === 'quest' && card.conceptId && c.conceptId === card.conceptId)) }))
      addCard(card); setCardId(card.id); toast('Knowledge Card unlocked')
    }
  }, []) // eslint-disable-line

  const pct = Math.round(result.ratio * 100)
  return (
    <div className="stack" style={{ textAlign: 'center' }}>
      <p className="eyebrow">{challenge.title} · complete</p>
      <div className="stat" style={{ fontSize: 'clamp(4rem, 14vw, 7rem)', color: result.passed ? 'var(--gold)' : 'var(--text)' }}>{result.correct}/{result.total}</div>
      <p className="lead" style={{ marginInline: 'auto' }}>{result.passed
        ? <>{pct}% — <strong>{result.level?.name}</strong>. {result.level?.blurb}</>
        : <>{pct}% — the pass mark is {Math.round(PASS_THRESHOLD * 100)}%. So close things are worth another look: the explanations you just read are the best revision. No card yet — try again!</>}</p>
      {result.passed && cardId && <div className="callout" style={{ textAlign: 'left' }} role="status">
        <strong style={{ color: 'var(--text)' }}>Knowledge Card unlocked.</strong> {!profile?.name && 'Add your name to put it on your card:'}
        {!profile?.name && <form className="row" style={{ marginTop: '.6rem' }} onSubmit={(e) => { e.preventDefault(); if (name.trim()) { saveProfile({ name }); useStore.setState((s) => ({ cards: s.cards.map((c) => (c.id === cardId ? { ...c, holder: name.trim() } : c)) })); toast('Name added to your card') } }}>
          <label className="sr-only" htmlFor="holder">Your name</label><input id="holder" className="field" style={{ maxWidth: 260 }} placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} /><button className="btn btn-sm">Save name</button></form>}</div>}
      <div className="row" style={{ justifyContent: 'center' }}>
        {result.passed && cardId && <Link className="btn btn-primary" to={`/cards/${encodeURIComponent(cardId)}`}>View my card</Link>}
        <button className={`btn ${result.passed ? '' : 'btn-primary'}`} onClick={onRetry}>{result.passed ? 'Play again' : 'Retry challenge'}</button>
        {challenge.conceptId && <Link className="btn" to={`/concept/${challenge.conceptId}`}>Review the topic</Link>}
        <Link className="btn btn-ghost" to="/challenges">More challenges</Link>
      </div>
      {missed.length > 0 && <p className="note">Worth revisiting: {[...new Set(missed)].map((id, n) => <span key={id}>{n > 0 && ', '}<Link to={`/concept/${id}`} style={{ textDecoration: 'underline' }}>{CONCEPT_BY_ID[id].title}</Link></span>)}</p>}
    </div>
  )
}
