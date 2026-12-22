import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CATEGORIES, CATEGORY_BY_ID } from '@/data/categories'
import { CONCEPTS, neighbours } from '@/data'
import { fmtYear } from '@/utils/format'
import { RollText } from '@/components/RollText'
import type { CategoryId } from '@/data/types'

const ERAS = [
  { id: 'all', label: 'All time', from: -Infinity, to: Infinity },
  { id: 'ancient', label: 'Ancient', from: -Infinity, to: 500 },
  { id: 'medieval', label: '500–1500', from: 500, to: 1500 },
  { id: 'early', label: '1500–1800', from: 1500, to: 1800 },
  { id: 'modern', label: '1800–1950', from: 1800, to: 1950 },
  { id: 'contemporary', label: '1950 →', from: 1950, to: Infinity },
]
const BANDS = [{ to: 500, name: 'Antiquity' }, { to: 1500, name: 'Middle ages' }, { to: 1800, name: 'Early modern' }, { to: 1950, name: 'Modern' }, { to: Infinity, name: 'Today' }]
const bandOf = (y: number) => BANDS.findIndex((b) => y < b.to)

/** Vertical scrolling drives a sideways journey through time: the page stays put while the line slides past. */
/** The big year. Owns its own state so scrolling only re-renders this small piece. */
function YearHud({ register, initial }: { register: (fn: (v: string) => void) => void; initial: string }) {
  const [v, setV] = useState(initial)
  useEffect(() => { register(setV) }, [register])
  return <RollText value={v} />
}

export default function Timeline() {
  const [era, setEra] = useState('all'); const [hidden, setHidden] = useState<Set<CategoryId>>(new Set())
  const events = useMemo(() => CONCEPTS.flatMap((c) => c.history.map((h) => ({ ...h, c, weight: neighbours(c.id).length }))).sort((a, b) => a.year - b.year), [])
  const e = ERAS.find((x) => x.id === era)!
  const list = useMemo(() => events.filter((x) => x.year >= e.from && x.year < e.to && !hidden.has(x.c.category)), [events, e, hidden])

  const outer = useRef<HTMLDivElement>(null), sticky = useRef<HTMLDivElement>(null), track = useRef<HTMLDivElement>(null), mapFill = useRef<HTMLElement>(null)
  const [dim, setDim] = useState({ vw: 1200, vh: 700 })
  // The current year and the highlighted dot change on every scroll tick; they bypass React state so the long list never re-renders.
  const yearSet = useRef<(v: string) => void>(() => {}), lastIdx = useRef(-1), lastTxt = useRef('')
  const spacing = dim.vw < 760 ? 172 : 232, pad = Math.round(dim.vw * 0.12)
  const trackW = pad * 2 + Math.max(list.length - 1, 0) * spacing + 200
  const range = Math.max(trackW - dim.vw, 0)

  useLayoutEffect(() => {
    const m = () => setDim({ vw: document.documentElement.clientWidth, vh: sticky.current?.clientHeight || innerHeight - 68 })
    m(); addEventListener('resize', m); return () => removeEventListener('resize', m)
  }, [])

  const place = useCallback(() => {
    const o = outer.current; if (!o || !track.current) return
    const top = o.getBoundingClientRect().top + scrollY
    const p = range <= 0 ? 0 : Math.max(0, Math.min(1, (scrollY - top + 68) / Math.max(1, o.offsetHeight - dim.vh)))
    track.current.style.transform = `translate3d(${-p * range}px,0,0)`
    mapFill.current?.style.setProperty('--p', String(p))
    const idx = Math.max(0, Math.min(list.length - 1, Math.round((p * range + dim.vw * 0.35 - pad) / spacing)))
    if (idx !== lastIdx.current) {
      const dots = track.current.querySelectorAll('.tlh-dot')
      dots[lastIdx.current]?.classList.remove('is-now'); dots[idx]?.classList.add('is-now'); lastIdx.current = idx
    }
    const txt = list[idx] ? fmtYear(list[idx].year) : ''
    if (txt !== lastTxt.current) { lastTxt.current = txt; yearSet.current(txt) }
  }, [range, dim, list.length, pad, spacing])
  useEffect(() => { lastIdx.current = -1; lastTxt.current = '' }, [list])
  useEffect(() => {
    let raf = 0; const on = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; place() }) }
    place(); addEventListener('scroll', on, { passive: true }); return () => { removeEventListener('scroll', on); cancelAnimationFrame(raf) }
  }, [place])

  const focusItem = (i: number) => {
    const o = outer.current; if (!o || range <= 0) return
    const top = o.getBoundingClientRect().top + scrollY - 68
    const p = Math.max(0, Math.min(1, (pad + i * spacing - dim.vw * 0.35) / range))
    scrollTo({ top: top + p * (o.offsetHeight - dim.vh), behavior: 'auto' })
  }
  const outerH = range + dim.vh
  const ticks = BANDS.slice(0, 4).map((b, bi) => { const first = list.findIndex((x) => bandOf(x.year) === bi + 1); return first < 0 ? null : { left: ((pad + first * spacing) / trackW) * 100, name: BANDS[bi + 1].name } }).filter(Boolean).filter((t, i, arr) => i === 0 || t!.left - arr[i - 1]!.left > 9) as { left: number; name: string }[]

  return (
    <div className="page-in">
      <div className="wrap">
        <header className="pagehead stack"><p className="eyebrow">Knowledge timeline</p><h1>How ideas <em>unfolded</em></h1><p className="lead">{events.length} dated developments from every concept on one line. Scroll down to travel forward in time, and notice what happens in different fields at once.</p>
          <div className="seg" role="group" aria-label="Era" style={{ flexWrap: 'wrap', borderRadius: 18 }}>{ERAS.map((x) => <button key={x.id} aria-pressed={era === x.id} onClick={() => setEra(x.id)}>{x.label}</button>)}</div>
          <div className="row" role="group" aria-label="Filter domains">{CATEGORIES.map((c) => <button key={c.id} className="chip chip-cat" style={{ '--h': c.hue, opacity: hidden.has(c.id) ? .4 : 1 } as React.CSSProperties} aria-pressed={!hidden.has(c.id)} onClick={() => setHidden((h) => { const n = new Set(h); n.has(c.id) ? n.delete(c.id) : n.add(c.id); return n })}>{c.glyph} {c.name}</button>)}</div></header>
      </div>
      {list.length === 0 ? <p className="wrap muted" style={{ padding: '3rem 0' }}>Nothing in this selection.</p> : (
        <div className="tlh" ref={outer} style={{ height: outerH }}>
          <div className="tlh-sticky" ref={sticky}>
            <div className="wrap tlh-hud">
              <div><div className="tlh-year-now" aria-live="off"><YearHud register={(fn) => { yearSet.current = fn }} initial={list[0] ? fmtYear(list[0].year) : ''} /></div></div>
              <p className="tlh-scrollhint" aria-hidden="true">keep scrolling ↓ the line moves →</p>
            </div>
            <div className="tlh-view">
              <div className="tlh-track" ref={track} style={{ width: trackW }}>
                <div className="tlh-line" />
                {list.map((x, i) => {
                  const left = pad + i * spacing, band = bandOf(x.year), newBand = i === 0 || bandOf(list[i - 1].year) !== band
                  const d = 9 + Math.min(16, x.weight * 2.2)
                  return (
                    <div key={`${x.c.id}-${x.year}-${i}`}>
                      {newBand && <span className="tlh-era" style={{ left }} aria-hidden="true">{BANDS[band].name}</span>}
                      <div className={`tlh-item ${i % 2 ? 'down' : 'up'}`} style={{ left, '--d': d } as React.CSSProperties}>
                        <span className="tlh-dot" aria-hidden="true" />
                        <div className="tlh-card">
                          <h3><Link to={`/concept/${x.c.id}`} onFocus={() => focusItem(i)}>{x.c.title}</Link></h3>
                          <span className="yr">{fmtYear(x.year)}</span>
                          <p>{x.text}</p>
                          <span className="chip chip-cat" style={{ '--h': CATEGORY_BY_ID[x.c.category].hue } as React.CSSProperties}>{CATEGORY_BY_ID[x.c.category].name}</span>
                        </div>
                      </div>
                    </div>)
                })}
              </div>
            </div>
            <div className="tlh-map" aria-hidden="true"><i ref={mapFill} />{ticks.map((t) => <span key={t.name} style={{ left: `${t.left}%` }}>{t.name}</span>)}</div>
          </div>
        </div>)}
    </div>
  )
}
