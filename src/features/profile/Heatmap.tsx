import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '@/store'
import { CONCEPT_BY_ID } from '@/data'
import { activityByDay, heatLevel, heatWeeks } from '@/utils/progress'
import { todayKey } from '@/utils/rand'
import { fmtDate } from '@/utils/format'

const WEEKS = 53
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** A GitHub-style year of learning: one square per day, darker = more happened. Everything is computed locally from the profile. */
export function Heatmap() {
  const explored = useStore((s) => s.explored), quizzes = useStore((s) => s.quizzes), cards = useStore((s) => s.cards), journal = useStore((s) => s.journal), activeDays = useStore((s) => s.activeDays)
  const act = useMemo(() => activityByDay({ explored, quizzes, cards, journal, activeDays }, (id) => CONCEPT_BY_ID[id]?.title ?? id), [explored, quizzes, cards, journal, activeDays])
  const weeks = useMemo(() => heatWeeks(WEEKS), [])
  const today = todayKey()
  const [sel, setSel] = useState<string>(today)
  const grid = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  useEffect(() => { const el = scroller.current; if (el) el.scrollLeft = el.scrollWidth }, []) // newest weeks first on narrow screens

  const days = weeks.flat().filter(Boolean) as string[]
  const total = days.reduce((a, d) => a + (act[d]?.count ?? 0), 0)
  const active = days.filter((d) => act[d]).length
  const months = weeks.map((w, i) => { const d = w.find(Boolean)!; const m = Number(d.slice(5, 7)) - 1; const prev = i > 0 ? Number(weeks[i - 1].find(Boolean)!.slice(5, 7)) - 1 : -1; return m !== prev ? MONTHS[m] : '' })
  const detail = act[sel]

  const move = (e: React.KeyboardEvent, w: number, d: number) => {
    const step = e.key === 'ArrowRight' ? [1, 0] : e.key === 'ArrowLeft' ? [-1, 0] : e.key === 'ArrowDown' ? [0, 1] : e.key === 'ArrowUp' ? [0, -1] : null
    if (!step) return
    e.preventDefault()
    const nw = w + step[0], nd = d + step[1]
    const target = weeks[nw]?.[nd]
    if (target) { setSel(target); requestAnimationFrame(() => grid.current?.querySelector<HTMLElement>(`[data-day="${target}"]`)?.focus()) }
  }

  return (
    <section className="section hm" aria-labelledby="hm-h" style={{ paddingBottom: 0 }}>
      <div className="hm-head"><h2 id="hm-h" style={{ fontSize: 'var(--t-xl)' }}>Learning activity</h2>
        <p className="muted"><strong>{total}</strong> thing{total === 1 ? '' : 's'} learned across <strong>{active}</strong> day{active === 1 ? '' : 's'} in the last year</p></div>
      <div className="hm-scroll" data-lenis-prevent ref={scroller}>
        <div className="hm-body">
          <div className="hm-months" aria-hidden="true">{months.map((m, i) => <span key={i}>{m}</span>)}</div>
          <div className="hm-dows" aria-hidden="true"><span /><span>Mon</span><span /><span>Wed</span><span /><span>Fri</span><span /></div>
          <div className="hm-grid" ref={grid} role="grid" aria-label="Daily learning activity for the last year. Use arrow keys to move between days.">
            {weeks.map((w, wi) => (
              <div key={wi} className="hm-col" role="row">
                {w.map((d, di) => d
                  ? <button key={d} type="button" role="gridcell" data-day={d} data-l={heatLevel(act[d]?.count ?? 0)} className={`hm-cell${d === sel ? ' sel' : ''}${d === today ? ' today' : ''}`}
                      tabIndex={d === sel ? 0 : -1} aria-selected={d === sel} aria-label={`${fmtDate(d + 'T12:00:00')}: ${act[d]?.count ?? 0} ${act[d]?.count === 1 ? 'activity' : 'activities'}`}
                      title={`${act[d]?.count ?? 0} on ${fmtDate(d + 'T12:00:00')}`} onClick={() => setSel(d)} onFocus={() => setSel(d)} onKeyDown={(e) => move(e, wi, di)} />
                  : <span key={di} className="hm-cell hm-void" aria-hidden="true" />)}
              </div>))}
          </div>
        </div>
      </div>
      <div className="hm-foot">
        <div className="hm-detail" aria-live="polite">
          <p className="eyebrow">{fmtDate(sel + 'T12:00:00')}</p>
          {detail ? <ul>{detail.events.slice(0, 6).map((e, i) => <li key={i}>{e.to ? <Link to={e.to}>{e.label}</Link> : e.label}</li>)}{detail.events.length > 6 && <li className="dim">+ {detail.events.length - 6} more</li>}</ul> : <p className="muted">Nothing on this day.</p>}
        </div>
        <div className="hm-legend" aria-hidden="true">Less {[0, 1, 2, 3, 4].map((l) => <i key={l} className="hm-cell" data-l={l} />)} More</div>
      </div>
    </section>
  )
}
