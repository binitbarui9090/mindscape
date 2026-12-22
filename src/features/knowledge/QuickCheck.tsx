import { useMemo, useState } from 'react'
import { allQuestionsFor, evaluate } from '../challenges/engine'
import type { Concept } from '@/data/types'

/** One inline, no-stakes question so quizzes appear naturally while reading. Only simple kinds. */
export function QuickCheck({ concept }: { concept: Concept }) {
  const [seed, setSeed] = useState(0)
  const pool = useMemo(() => allQuestionsFor(concept).filter((x) => x.kind === 'mcq' || x.kind === 'tf'), [concept])
  const q = pool[seed % pool.length]
  const [pick, setPick] = useState<number | boolean | null>(null)
  if (!q) return null
  const answered = pick !== null
  const opts: { label: string; value: number | boolean }[] = q.kind === 'tf' ? [{ label: 'True', value: true }, { label: 'False', value: false }] : q.kind === 'mcq' ? q.options.map((o, i) => ({ label: o, value: i })) : []
  return (
    <div className="card" role="group" aria-label="Quick check">
      <p className="eyebrow">Quick check</p>
      <p className="q-prompt" style={{ fontSize: 'var(--t-lg)', margin: '.5rem 0 1rem' }}>{q.prompt}</p>
      <div className="opts">
        {opts.map((o, i) => {
          const right = evaluate(q, o.value)
          const cls = answered ? (right ? 'right' : pick === o.value ? 'wrong' : '') : ''
          return <button key={i} className={`opt ${cls}`} disabled={answered} onClick={() => setPick(o.value)}><span className="k">{String.fromCharCode(65 + i)}</span>{o.label}</button>
        })}
      </div>
      {answered && <div className={`feedback ${evaluate(q, pick) ? 'ok' : 'no'}`} role="status"><strong>{evaluate(q, pick) ? 'Correct. ' : 'Not quite. '}</strong>{q.explanation}
        <div className="row" style={{ marginTop: '.7rem' }}><button className="btn btn-sm" onClick={() => { setPick(null); setSeed((s) => s + 1) }}>Another</button></div></div>}
    </div>
  )
}
