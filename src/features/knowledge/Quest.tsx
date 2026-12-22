import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CATEGORY_BY_ID } from '@/data/categories'
import { CONCEPT_BY_ID } from '@/data'
import { CategoryChip } from '@/components/CategoryChip'
import { Sketch } from '@/components/sketch/Sketch'
import { sketchFor } from '@/components/sketch/sketches'
import { Icon } from '@/components/Icon'
import { toast } from '@/components/Toast'
import { useStore } from '@/store'
import { fmtYear, fmtDate } from '@/utils/format'
import { allQuestionsFor, evaluate } from '../challenges/engine'
import { LiveSources } from './LiveSources'
import { Typed } from './hack'
import type { Concept } from '@/data/types'

type Kind = 'hook' | 'eli5' | 'learn' | 'why' | 'facts' | 'history' | 'people' | 'deep' | 'boss' | 'done'
interface Step { kind: Kind; label: string; xp: number; bonus?: boolean; sec?: { heading: string; body: string } }
interface Neighbour { id: string; why: string }

const LEVELS = ['Newcomer', 'Explorer', 'Scholar', 'Master']
const HACK_LEVELS = ['script kiddie', 'operator', 'hacker', 'root']
const FACT_XP = 5, BOSS_XP = 20
const initials = (n: string) => n.split(/\s+/).slice(0, 2).map((x) => x[0]).join('')

function buildSteps(c: Concept): Step[] {
  return [
    { kind: 'hook', label: 'Briefing', xp: 5 },
    { kind: 'eli5', label: 'In plain words', xp: 10 },
    ...c.understanding.map((s): Step => ({ kind: 'learn', label: s.heading, xp: 10, sec: s })),
    { kind: 'why', label: 'Why it matters', xp: 10 },
    { kind: 'facts', label: 'Surprises', xp: 5 },
    { kind: 'history', label: 'Through time', xp: 10 },
    { kind: 'people', label: 'The people', xp: 10 },
    ...c.deepDive.map((s): Step => ({ kind: 'deep', label: s.heading, xp: 15, bonus: true, sec: s })),
    { kind: 'boss', label: 'Boss check', xp: 10 },
    { kind: 'done', label: 'Debrief', xp: 0 },
  ]
}

/** One idea at a time: a short, game-like path through a concept instead of one long article. */
export function Quest({ c, ns, trail, hack, still, onRabbit }: { c: Concept; ns: Neighbour[]; trail: string[]; hack: boolean; still: boolean; onRabbit: () => void }) {
  const steps = useMemo(() => buildSteps(c), [c])
  const n = steps.length
  const setRead = useStore((s) => s.setRead)
  const start = useMemo(() => { const r = useStore.getState().explored[c.id]?.read ?? 0; return r >= 100 ? 0 : Math.min(n - 1, Math.round((r / 100) * (n - 1))) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const [idx, setIdx] = useState(start)
  const [reached, setReached] = useState(start)
  const [passed, setPassed] = useState<Set<number>>(() => new Set(Array.from({ length: start }, (_, i) => i)))
  const [extra, setExtra] = useState(0)
  const [gain, setGain] = useState<{ k: number; v: number } | null>(null)
  const step = steps[idx]
  const stepXp = [...passed].reduce((a, i) => a + steps[i].xp, 0)
  const xp = stepXp + extra
  const maxXp = steps.reduce((a, s) => a + s.xp, 0) + c.facts.length * FACT_XP + 3 * BOSS_XP
  const levels = hack ? HACK_LEVELS : LEVELS
  const level = levels[Math.min(levels.length - 1, Math.floor((xp / maxXp) * levels.length))]
  const top = useRef<HTMLDivElement>(null)

  const award = (v: number) => { setExtra((e) => e + v); setGain((g) => ({ k: (g?.k ?? 0) + 1, v })) }
  const go = (to: number, award_ = true) => {
    const t = Math.max(0, Math.min(n - 1, to))
    if (award_ && t > idx && !passed.has(idx)) { setPassed((p) => new Set(p).add(idx)); if (steps[idx].xp) setGain((g) => ({ k: (g?.k ?? 0) + 1, v: steps[idx].xp })) }
    setIdx(t); setReached((r) => Math.max(r, t))
    top.current?.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' })
  }
  useEffect(() => { setRead(c.id, (idx / (n - 1)) * 100) }, [idx, c.id, n, setRead])
  // Finishing the quest earns a (lower-tier, unscored) card; passing the full challenge later upgrades it.
  useEffect(() => {
    if (step.kind !== 'done') return
    const st = useStore.getState()
    if (st.cards.some((x) => x.conceptId === c.id)) return
    st.addCard({ id: `quest:${c.id}#${Date.now().toString(36)}`, kind: 'quest', conceptId: c.id, category: c.category, title: c.title, holder: st.profile?.name ?? 'Curious Explorer',
      correct: Math.min(xp, maxXp), total: maxXp, levelId: 'quest', levelName: 'Quest Complete', at: new Date().toISOString(), template: c.category })
    toast('Quest card added to your collection')
  }, [step.kind]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return
      if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1) } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1, false) }
    }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  })

  const bossIdx = steps.findIndex((s) => s.kind === 'boss')
  const isLast = idx === n - 1
  const nextLabel = idx === 0 ? (hack ? 'run ▸' : 'Begin') : step.kind === 'boss' ? 'Debrief' : 'Continue'
  const T = (t: string) => <Typed text={t} on={hack && !still} />

  return (
    <section className="quest" aria-label={`Quest: ${c.title}`}>
      <div ref={top} className="q-top">
        <h1 className="q-title">{c.title}</h1>
        <div className="q-xp" aria-live="polite"><Icon name="bolt" size={15} /> <b>{xp}</b> XP · <span>{level}</span>
          {gain && <i key={gain.k} className="q-gain" aria-hidden="true">+{gain.v}</i>}</div>
      </div>
      <ol className="q-map" aria-label="Quest progress">
        {steps.map((s, i) => (
          <li key={i}><button type="button" className={`q-dot${i === idx ? ' on' : ''}${passed.has(i) ? ' done' : ''}${s.bonus ? ' bonus' : ''}`} disabled={i > reached}
            aria-current={i === idx ? 'step' : undefined} aria-label={`Level ${i + 1} of ${n}: ${s.label}${s.bonus ? ' (bonus)' : ''}${i > reached ? ', locked' : ''}`} onClick={() => go(i, false)} /></li>
        ))}
      </ol>
      <div className="q-card" key={idx}>
        <p className="hack-only q-prompt">root@mindscape:~$ decrypt --node {c.id} --layer {idx + 1}/{n}</p>
        <p className="eyebrow">{step.bonus ? 'Bonus level' : `Level ${idx + 1} of ${n}`} · {step.label}</p>

        {step.kind === 'hook' && (
          <div className="q-hook">
            <Sketch name={sketchFor(c.id, c.category)} hue={CATEGORY_BY_ID[c.category].hue} size={96} className="q-hero-ic" />
            <div className="row"><CategoryChip id={c.category} />{c.subcategory && <span className="chip">{c.subcategory}</span>}</div>
            <h2 className="q-h">Briefing</h2>
            <p className="q-body">{T(c.intro)}</p>
            <p className="note">{n - 1} levels · about {Math.max(3, Math.round(n * 0.55))} minutes · up to {maxXp} XP.{' '}
              <span className="badge-prov" title="Text on this page is written with AI assistance and links to the sources listed at the end. It has not been independently fact-checked by a human reviewer.">◐ AI-assisted summary · see sources</span></p>
          </div>
        )}
        {step.kind === 'eli5' && (<><h2 className="q-h">Like you’re five</h2><p className="q-body">{T(c.eli5)}</p><p className="note">Simplified on purpose. The next levels add the real detail.</p></>)}
        {(step.kind === 'learn' || step.kind === 'deep') && step.sec && (<><h2 className="q-h">{step.sec.heading}</h2><p className="q-body">{T(step.sec.body)}</p>
          {step.bonus && <p className="note">Bonus level: harder material, safe to skip.</p>}</>)}
        {step.kind === 'why' && (<><h2 className="q-h">Why should I care?</h2><p className="q-body">{T(c.whyItMatters)}</p></>)}
        {step.kind === 'facts' && <Facts facts={c.facts} onReveal={() => award(FACT_XP)} />}
        {step.kind === 'history' && <History c={c} />}
        {step.kind === 'people' && (
          <><h2 className="q-h">The people behind it</h2>
            <div className="q-people">{c.contributors.map((p) => (
              <div key={p.name} className="person card"><span className="avatar" aria-hidden="true">{initials(p.name)}</span>
                <div><strong>{p.name}</strong><br /><span className="muted">{p.role}</span>{p.years && <><br /><span className="dim note">{p.years}</span></>}</div></div>))}</div></>
        )}
        {step.kind === 'boss' && <Boss c={c} hack={hack} onWin={() => award(BOSS_XP)} />}
        {step.kind === 'done' && <Debrief c={c} ns={ns} trail={trail} xp={xp} maxXp={maxXp} level={level} hack={hack} onRabbit={onRabbit} />}
      </div>

      <div className="q-foot">
        <button className="btn" onClick={() => go(idx - 1, false)} disabled={idx === 0}><Icon name="arrow" size={16} style={{ transform: 'rotate(180deg)' }} /> Back</button>
        <span className="note q-keys" aria-hidden="true">← → to move</span>
        <div className="row">
          {step.bonus && bossIdx > idx && <button className="btn btn-ghost" onClick={() => go(bossIdx, false)}>Skip bonus levels</button>}
          {!isLast && <button className="btn btn-primary" onClick={() => go(idx + 1)}>{nextLabel} <Icon name="arrow" size={16} /></button>}
        </div>
      </div>
    </section>
  )
}

function Facts({ facts, onReveal }: { facts: string[]; onReveal: () => void }) {
  const [open, setOpen] = useState<Set<number>>(new Set())
  const flip = (i: number) => { if (open.has(i)) return; setOpen((o) => new Set(o).add(i)); onReveal() }
  return (
    <>
      <h2 className="q-h">Surprises</h2>
      <p className="muted">Tap a card to reveal it. +{FACT_XP} XP each.</p>
      <div className="q-facts">
        {facts.map((f, i) => (
          <button key={i} type="button" className={`q-fact${open.has(i) ? ' open' : ''}`} onClick={() => flip(i)} aria-expanded={open.has(i)}>
            {open.has(i) ? f : <><b>Fact {i + 1}</b><span>Tap to reveal</span></>}
          </button>
        ))}
      </div>
    </>
  )
}

function History({ c }: { c: Concept }) {
  const list = useMemo(() => [...c.history].sort((a, b) => a.year - b.year), [c])
  const [shown, setShown] = useState(1)
  return (
    <>
      <h2 className="q-h">Through time</h2>
      <ol className="timeline q-time">
        {list.slice(0, shown).map((h) => <li key={h.year + h.text} className="tl-item"><div className="tl-year">{fmtYear(h.year)}</div><p className="muted">{h.text}</p></li>)}
      </ol>
      {shown < list.length
        ? <button className="btn" onClick={() => setShown((s) => s + 1)}>Next event <Icon name="arrow" size={16} /></button>
        : <p className="note">That’s the whole story, {list.length} milestones.</p>}
    </>
  )
}

function Boss({ c, hack, onWin }: { c: Concept; hack: boolean; onWin: () => void }) {
  const qs = useMemo(() => allQuestionsFor(c).filter((x) => x.kind === 'mcq' || x.kind === 'tf').slice(0, 3), [c])
  const [i, setI] = useState(0), [ok, setOk] = useState(0)
  const [pick, setPick] = useState<number | boolean | null>(null)
  if (!qs.length) return <><h2 className="q-h">Boss check</h2><p className="muted">No questions for this concept yet.</p></>
  const q = qs[i], over = i >= qs.length
  const hp = Math.max(0, qs.length - ok)
  const bar = <div className="q-hp" role="img" aria-label={`${hack ? 'Firewall' : 'Boss'} health: ${hp} of ${qs.length}`}>{qs.map((_, k) => <i key={k} className={k < hp ? 'on' : ''} />)}</div>
  if (over) return (
    <><h2 className="q-h">{ok === qs.length ? (hack ? 'Firewall breached' : 'Boss defeated') : ok > 0 ? 'Boss weakened' : 'Boss still standing'}</h2>{bar}
      <p className="q-body">You answered {ok} of {qs.length} correctly. {ok === qs.length ? 'Clean sweep.' : 'Replay the levels, then try the full challenge when you are ready.'}</p></>
  )
  const answered = pick !== null
  const opts: { label: string; value: number | boolean }[] = q.kind === 'tf' ? [{ label: 'True', value: true }, { label: 'False', value: false }] : q.kind === 'mcq' ? q.options.map((o, k) => ({ label: o, value: k })) : []
  const right = answered && evaluate(q, pick)
  return (
    <>
      <h2 className="q-h">{hack ? 'Break the firewall' : 'Boss check'}</h2>{bar}
      <p className="note">Question {i + 1} of {qs.length}. +{BOSS_XP} XP for each hit.</p>
      <p className="q-prompt-q">{q.prompt}</p>
      <div className="opts">
        {opts.map((o, k) => {
          const isRight = evaluate(q, o.value)
          const cls = answered ? (isRight ? 'right' : pick === o.value ? 'wrong' : '') : ''
          return <button key={k} className={`opt ${cls}`} disabled={answered} onClick={() => { setPick(o.value); if (evaluate(q, o.value)) { setOk((x) => x + 1); onWin() } }}><span className="k">{String.fromCharCode(65 + k)}</span>{o.label}</button>
        })}
      </div>
      {answered && <div className={`feedback ${right ? 'ok' : 'no'}`} role="status"><strong>{right ? 'Direct hit. ' : 'Not quite. '}</strong>{q.explanation}
        <div className="row" style={{ marginTop: '.7rem' }}><button className="btn btn-sm" onClick={() => { setPick(null); setI((x) => x + 1) }}>{i + 1 < qs.length ? 'Next question' : 'Finish'}</button></div></div>}
    </>
  )
}

function Debrief({ c, ns, trail, xp, maxXp, level, hack, onRabbit }: { c: Concept; ns: Neighbour[]; trail: string[]; xp: number; maxXp: number; level: string; hack: boolean; onRabbit: () => void }) {
  const [note, setNote] = useState('')
  const [live, setLive] = useState(false)
  const addJournal = useStore((s) => s.addJournal)
  return (
    <>
      <h2 className="q-h">{hack ? 'Access granted' : 'Quest complete'}</h2>
      <p className="q-body">You earned <b>{xp}</b> of {maxXp} XP and the rank of <b>{level}</b>. This quest added a card to your collection. Pass the full challenge to upgrade it to a scored, shareable Knowledge Card.</p>
      <div className="row">
        <Link className="btn btn-primary" to={`/play/topic/${c.id}`}><Icon name="bolt" size={16} /> Take the full challenge</Link>
        <button className="btn" onClick={onRabbit}><Icon name="compass" size={16} /> Next rabbit hole</button>
        <Link className="btn btn-ghost" to={`/universe?focus=${c.id}`}><Icon name="graph" size={16} /> In the universe</Link>
      </div>
      {ns.length > 0 && (
        <div className="q-next"><p className="eyebrow">Choose your next quest</p>
          <div className="q-next-grid">{ns.slice(0, 3).map((x) => { const t = CONCEPT_BY_ID[x.id]; return (
            <Link key={x.id} className="card" to={`/concept/${x.id}`} state={{ trail: [...trail, c.id].slice(-8) }}><strong>{t.title}</strong><span className="muted">{x.why}</span></Link>) })}</div></div>
      )}
      <div className="q-note stack"><label htmlFor="note" className="eyebrow">Curiosity journal</label>
        <textarea id="note" aria-label={`Your note about ${c.title}`} className="field" placeholder="What surprised you? What do you want to know next? (stays on your device)" value={note} onChange={(e) => setNote(e.target.value)} />
        <div><button className="btn btn-sm" disabled={!note.trim()} onClick={() => { addJournal(note, c.id); setNote(''); toast('Saved to your journal') }}>Save note</button></div></div>
      <details className="acc q-sources"><summary>Sources &amp; verification</summary><div className="body">
        <ul className="sources" style={{ paddingLeft: '1.1rem' }}>{c.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.provider}: {s.title}</a>{s.license && <span className="dim"> — {s.license}</span>}</li>)}</ul>
        <p className="note" style={{ marginTop: '.8rem' }}>The explanations here are <em>AI-assisted summaries</em> written to be consistent with these sources; they are not copied from them and have not been independently verified by a human editor{c.verifiedAt ? ` (last verified ${fmtDate(c.verifiedAt)})` : ' yet'}. Spotted an error? Please open an issue.</p>
        {!live ? <button className="btn btn-sm" onClick={() => setLive(true)}>Load live sources</button> : <LiveSources concept={c} />}
      </div></details>
    </>
  )
}
