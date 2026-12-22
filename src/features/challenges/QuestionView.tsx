import { useMemo, useState } from 'react'
import type { Question } from '@/data/types'
import { evaluate, type Answer } from './engine'
import { Icon } from '@/components/Icon'
import { mulberry32, shuffle, hashString } from '@/utils/rand'
import { MiniGraph } from '../knowledge/MiniGraph'

/** Renders any question kind, evaluates, shows feedback. Calls onDone(correct) after the user continues. */
export function QuestionView({ q, onAnswer }: { q: Question; onAnswer: (correct: boolean) => void }) {
  const [answer, setAnswer] = useState<Answer>(null)
  const [done, setDone] = useState(false)
  const rnd = useMemo(() => mulberry32(hashString(q.id)), [q.id])
  const orderInit = useMemo(() => (q.kind === 'order' ? shuffle(q.items.map((_, i) => i), rnd) : []), [q, rnd])
  const rightOrder = useMemo(() => (q.kind === 'match' ? shuffle(q.pairs.map((_, i) => i), rnd) : []), [q, rnd])
  const [order, setOrder] = useState<number[]>(orderInit)
  const [matches, setMatches] = useState<(number | '')[]>(() => (q.kind === 'match' ? q.pairs.map(() => '') : []))
  const [text, setText] = useState('')

  const submit = (a: Answer) => { if (done) return; setAnswer(a); setDone(true) }
  const correct = done ? evaluate(q, answer) : false
  const move = (i: number, d: number) => setOrder((o) => { const n = o.slice(); const j = i + d; if (j < 0 || j >= n.length) return o; [n[i], n[j]] = [n[j], n[i]]; return n })

  return (
    <div className="q-card">
      <p className="eyebrow">{({ mcq: 'Multiple choice', tf: 'True or false', order: 'Put in order', match: 'Match the pairs', recall: 'Recall', scenario: 'Scenario' } as const)[q.kind]} · {'●'.repeat(q.difficulty)}{'○'.repeat(3 - q.difficulty)}</p>
      <h2 className="q-prompt" id="q-prompt">{q.prompt}</h2>

      {(q.kind === 'mcq' || q.kind === 'scenario') && q.visualOf && (
        <div className="card" style={{ maxWidth: 420, margin: '0 auto var(--s5)' }}><MiniGraph id={q.visualOf} hideCenter /></div>)}

      {(q.kind === 'mcq' || q.kind === 'scenario') && (
        <div className="opts" role="group" aria-labelledby="q-prompt">
          {q.options.map((o, i) => (
            <button key={i} className={`opt${done ? (i === q.answer ? ' right' : answer === i ? ' wrong' : '') : ''}`} disabled={done} onClick={() => submit(i)}>
              <span className="k">{String.fromCharCode(65 + i)}</span>{o}</button>))}
        </div>)}

      {q.kind === 'tf' && (
        <div className="opts" role="group" aria-labelledby="q-prompt">
          {[true, false].map((v) => (
            <button key={String(v)} className={`opt${done ? (v === q.answer ? ' right' : answer === v ? ' wrong' : '') : ''}`} disabled={done} onClick={() => submit(v)}>
              <span className="k">{v ? 'T' : 'F'}</span>{v ? 'True' : 'False'}</button>))}
        </div>)}

      {q.kind === 'order' && (
        <>
          <ol className="order-list" aria-labelledby="q-prompt">
            {order.map((idx, pos) => (
              <li key={idx} style={done ? { borderColor: q.items[idx].year === [...q.items].sort((a, b) => a.year - b.year)[pos].year ? 'var(--ok)' : 'var(--bad)' } : undefined}>
                <span className="k" style={{ width: 26, textAlign: 'center', color: 'var(--text-3)' }}>{pos + 1}</span>
                <span className="txt">{q.items[idx].text}{done && <span className="dim"> — {q.items[idx].year < 0 ? `${-q.items[idx].year} BC` : q.items[idx].year}</span>}</span>
                {!done && <span className="row" style={{ gap: '.3rem' }}>
                  <button className="btn btn-sm btn-icon" aria-label={`Move up: ${q.items[idx].text}`} disabled={pos === 0} onClick={() => move(pos, -1)}>↑</button>
                  <button className="btn btn-sm btn-icon" aria-label={`Move down: ${q.items[idx].text}`} disabled={pos === order.length - 1} onClick={() => move(pos, 1)}>↓</button></span>}
              </li>))}
          </ol>
          {!done && <button className="btn btn-primary" style={{ marginTop: 'var(--s4)' }} onClick={() => submit(order)}>Check order</button>}
        </>)}

      {q.kind === 'match' && (
        <>
          <div role="group" aria-labelledby="q-prompt">
            {q.pairs.map((p, i) => (
              <div key={i} className="match-row">
                <strong id={`m-${i}`}>{p.left}</strong>
                <select className="field" aria-labelledby={`m-${i}`} disabled={done} value={matches[i]} onChange={(e) => setMatches((m) => m.map((x, k) => (k === i ? (e.target.value === '' ? '' : Number(e.target.value)) : x)))}
                  style={done ? { borderColor: matches[i] === i ? 'var(--ok)' : 'var(--bad)' } : undefined}>
                  <option value="">Choose…</option>
                  {rightOrder.map((ri) => <option key={ri} value={ri}>{q.pairs[ri].right}</option>)}
                </select>
              </div>))}
          </div>
          {!done && <button className="btn btn-primary" disabled={matches.some((m) => m === '')} onClick={() => submit(matches as number[])}>Check matches</button>}
        </>)}

      {q.kind === 'recall' && (
        <form onSubmit={(e) => { e.preventDefault(); submit(text) }} className="row">
          <label className="sr-only" htmlFor="recall">Your answer</label>
          <input id="recall" className="field" style={{ flex: 1, minWidth: 200 }} value={text} onChange={(e) => setText(e.target.value)} disabled={done} placeholder={q.hint ?? 'Type your answer'} autoComplete="off" />
          {!done && <button className="btn btn-primary" disabled={!text.trim()}>Check</button>}
        </form>)}

      {done && (
        <div className={`feedback ${correct ? 'ok' : 'no'}`} role="status" aria-live="polite">
          <strong>{correct ? '✓ Correct.' : '✗ Not quite.'}</strong> {q.explanation}
          <div className="row" style={{ marginTop: '.9rem' }}>
            <button className="btn btn-primary" autoFocus onClick={() => onAnswer(correct)}>Continue <Icon name="arrow" size={16} /></button>
          </div>
        </div>)}
    </div>
  )
}
