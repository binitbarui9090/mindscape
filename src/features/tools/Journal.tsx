import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '@/store'
import { CONCEPTS, CONCEPT_BY_ID } from '@/data'
import { CATEGORY_BY_ID } from '@/data/categories'
import { toast } from '@/components/Toast'
import { Sketch } from '@/components/sketch/Sketch'
import { sketchFor } from '@/components/sketch/sketches'
import { fmtDate } from '@/utils/format'
import { hashString, todayKey } from '@/utils/rand'
import { useDaily } from '../discovery/useDaily'

const PROMPTS = (t: string) => [
  `What surprised you most about ${t}?`, `Explain ${t} to a friend in a single sentence.`, `Where in everyday life could you spot ${t}?`,
  `What would you ask an expert on ${t}?`, `What does ${t} remind you of from a completely different subject?`, `What is one thing about ${t} you still don't quite believe?`,
]
const dayKey = (iso: string) => { const d = new Date(iso); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }

export default function Journal() {
  const { journal, addJournal, deleteJournal } = useStore()
  const daily = useDaily()
  const [text, setText] = useState(''); const [cid, setCid] = useState(''); const [day, setDay] = useState<string | null>(null)
  const today = new Date()
  const prompt = PROMPTS(daily.concept.title)[hashString(todayKey()) % 6]
  const cat = CATEGORY_BY_ID[daily.concept.category]
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => { const d = new Date(today); d.setDate(d.getDate() - i); return d }), []) // eslint-disable-line
  const byDay = useMemo(() => { const m = new Map<string, number>(); for (const j of journal) m.set(dayKey(j.at), (m.get(dayKey(j.at)) ?? 0) + 1); return m }, [journal])
  const streak = useMemo(() => { let n = 0; for (const d of days) { if (byDay.has(dayKey(d.toISOString()))) n++; else if (n > 0 || d.toDateString() !== today.toDateString()) break } return n }, [byDay, days]) // eslint-disable-line
  const shown = day ? journal.filter((j) => dayKey(j.at) === day) : journal
  const week = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
  const wk = useMemo(() => Array.from({ length: 7 }, (_, i) => { const d = new Date(today); d.setDate(d.getDate() - (6 - i)); return d }), []) // eslint-disable-line

  return (
    <div className="wrap page-in" style={{ paddingBottom: 'var(--s8)' }}>
      <header className="pagehead stack"><p className="eyebrow">Curiosity journal</p><h1>What are you <em>wondering?</em></h1><p className="lead">Private notes, kept only on this device.</p></header>
      <div className="nb">
        <nav className="nb-days" aria-label="Filter entries by day">
          <button className={`nb-day${day === null ? ' on' : ''}`} style={{ cursor: 'pointer', background: 'none' }} aria-pressed={day === null} onClick={() => setDay(null)}><b>All</b>entries</button>
          {days.map((d) => { const k = dayKey(d.toISOString()); const n = byDay.get(k) ?? 0; return (
            <button key={k} className={`nb-day${day === k ? ' on' : ''}`} style={{ cursor: 'pointer', background: day === k ? undefined : 'none' }} aria-pressed={day === k} onClick={() => setDay(day === k ? null : k)}>
              {d.toLocaleDateString(undefined, { weekday: 'short' })}<b>{d.getDate()}</b>{n > 0 ? `${n} note${n > 1 ? 's' : ''}` : '—'}</button>) })}
        </nav>
        <div>
          <div className="nb-book">
            <div className="nb-rings" aria-hidden="true">{[8, 24, 40, 56, 72, 88].map((t) => <i key={t} style={{ top: `${t}%` }} />)}</div>
            <section className="nb-page left" aria-label="Today">
              <p className="eyebrow">{today.toLocaleDateString(undefined, { weekday: 'long' })}</p>
              <p className="hand" style={{ fontSize: '2.2rem', lineHeight: 1.1 }}>{today.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}</p>
              <figure className="nb-polaroid" style={{ margin: 'var(--s5) auto 0' }}>
                <Sketch name={sketchFor(daily.concept.id, daily.concept.category)} hue={cat.hue} />
                <figcaption><p>{daily.concept.title}</p></figcaption>
              </figure>
              <p className="note" style={{ textAlign: 'center', marginTop: '.8rem' }}>Today's discovery · <Link to={`/concept/${daily.concept.id}`} style={{ textDecoration: 'underline' }}>read it</Link></p>
              <div className="nb-week" aria-label="This week">{wk.map((d) => <span key={d.toISOString()}>{week[d.getDay()]}<b className={byDay.has(dayKey(d.toISOString())) ? 'on' : ''}>{d.getDate()}</b></span>)}</div>
              <p style={{ textAlign: 'center', marginTop: 'var(--s4)', fontWeight: 650 }}>{streak} day{streak === 1 ? '' : 's'} of writing</p>
              <p className="note" style={{ textAlign: 'center' }}>{streak > 0 ? 'Keep the thread going.' : 'One line is enough to start.'}</p>
            </section>
            <section className="nb-page right" aria-label="Write an entry">
              <form className="stack" onSubmit={(e) => { e.preventDefault(); addJournal(text, cid || daily.concept.id); setText(''); toast('Saved to your journal') }}>
                <div className="prompt-card"><p className="eyebrow"><span>Today's prompt</span><span>{cat.name}</span></p><p className="q">{prompt}</p></div>
                <label htmlFor="j-text" className="sr-only">New entry</label>
                <textarea id="j-text" className="lines" value={text} onChange={(e) => setText(e.target.value)} placeholder="Write it down, in your own words…" maxLength={5000} />
                <div className="row"><label htmlFor="j-c" className="sr-only">Related concept</label>
                  <select id="j-c" className="field" style={{ width: 'auto', flex: '1 1 180px' }} value={cid} onChange={(e) => setCid(e.target.value)}><option value="">Link to today's concept</option>{[...CONCEPTS].sort((a, b) => a.title.localeCompare(b.title)).map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select>
                  <button className="btn btn-primary" disabled={!text.trim()}>Save entry</button></div>
              </form>
            </section>
          </div>
        </div>
      </div>
      <section aria-label="Your entries">
        <div className="nb-entries">
          {shown.length === 0 && <p className="muted">{journal.length === 0 ? 'No entries yet — your first page is waiting.' : 'No entries on that day.'}</p>}
          {shown.map((j) => (
            <article key={j.id} className="card nb-entry"><p className="txt">{j.text}</p>
              <div className="spread" style={{ marginTop: '.8rem', paddingLeft: '1.4rem' }}><span className="note">{fmtDate(j.at)}{j.conceptId && CONCEPT_BY_ID[j.conceptId] && <> · <Link to={`/concept/${j.conceptId}`} style={{ textDecoration: 'underline' }}>{CONCEPT_BY_ID[j.conceptId].title}</Link></>}</span>
                <button className="btn btn-ghost btn-sm" onClick={() => deleteJournal(j.id)} aria-label="Delete this entry">Delete</button></div></article>))}
        </div>
      </section>
    </div>
  )
}
