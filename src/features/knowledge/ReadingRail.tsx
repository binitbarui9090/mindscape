import { smoothTo } from '@/utils/smooth'
import { useEffect, useRef, useState } from 'react'
import { Sketch } from '@/components/sketch/Sketch'
import { useStore } from '@/store'

export const SECTIONS: [string, string][] = [
  ['sec-understand', 'Understanding'], ['sec-why', 'Why care'], ['sec-facts', 'Facts'], ['sec-history', 'History'],
  ['sec-people', 'Contributors'], ['sec-check', 'Test yourself'], ['sec-live', 'Live sources'], ['sec-sources', 'Sources'],
]
const OX = [8, 24]

/** "On this page" rail: a dotted route with a paper plane that flies ahead as you read, plus a thin progress bar. */
export function ReadingRail({ conceptId }: { conceptId: string }) {
  const [active, setActive] = useState(0)
  const [pct, setPct] = useState(0)
  const bar = useRef<HTMLDivElement>(null)
  const setRead = useStore((s) => s.setRead)
  const latest = useRef(0)

  useEffect(() => {
    let raf = 0; let timer: ReturnType<typeof setTimeout>
    const measure = () => {
      raf = 0
      const art = document.getElementById('k-article'); if (!art) return
      const vh = innerHeight, r = art.getBoundingClientRect()
      const total = Math.max(1, r.height - vh * 0.55)
      const p = Math.max(0, Math.min(1, (-r.top + vh * 0.1) / total))
      let a = 0
      SECTIONS.forEach(([id], i) => { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top <= vh * 0.42) a = i })
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4
      setActive(atEnd ? SECTIONS.length - 1 : a)
      const v = atEnd ? 100 : Math.round(p * 100)
      latest.current = v; setPct(v); bar.current?.style.setProperty('--p', String(v / 100))
      clearTimeout(timer); timer = setTimeout(() => setRead(conceptId, latest.current), 500)
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(measure) }
    measure()
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on)
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); if (raf) cancelAnimationFrame(raf); clearTimeout(timer); setRead(conceptId, latest.current) }
  }, [conceptId, setRead])

  const go = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); { const el = document.getElementById(id); if (el) smoothTo(el) }; history.replaceState(null, '', `#${id}`) }
  return (
    <>
      <div className="read-bar" ref={bar} aria-hidden="true" />
      <div className="read-pill" aria-hidden="true">{SECTIONS[active][1]} <b>{pct}%</b></div>
      <nav className="rail" aria-label="On this page">
        <p className="rail-title">On this page <b aria-label={`${pct} percent read`}>{pct}%</b></p>
        <ol>
          {SECTIONS.map(([id, label], i) => {
            const state = i < active ? 'done' : i === active ? 'on' : ''
            const x = OX[i % 2], nx = OX[(i + 1) % 2]
            return (
              <li key={id} className={state}>
                {i < SECTIONS.length - 1 && <svg className="link" aria-hidden="true"><path d={`M${x} 11 C${x} 34 ${nx} 34 ${nx} 57`} /></svg>}
                <span className="dot-n" style={{ left: x }} />
                {i === active && <Sketch name="plane" hue={250} size={28} className="plane" style={{ left: x }} />}
                <a href={`#${id}`} onClick={go(id)} aria-current={i === active ? 'location' : undefined}>{label}</a>
              </li>
            )
          })}
        </ol>
      </nav>
    </>
  )
}
