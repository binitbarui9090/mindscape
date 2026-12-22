import { useEffect, useRef, useState } from 'react'
import { useStill } from '@/features/knowledge/hack'

const MS = 520

/**
 * Text whose changing characters roll upward, like an odometer. Each character lives in its own
 * overflow-hidden slot: the new one rises from below while the old one leaves through the top.
 * Characters that stay the same do not move.
 *
 * Rolls never restart halfway: if the value changes mid-roll, the latest value waits and the roll
 * after the current one goes straight to it (intermediate values are skipped), so fast scrolling
 * stays fluid instead of flickering. Screen readers get the plain value; reduced motion swaps instantly.
 */
export function RollText({ value, className }: { value: string; className?: string }) {
  const still = useStill()
  const [st, setSt] = useState({ cur: value, old: null as string | null, tick: 0 })
  const curRef = useRef(value), tickRef = useRef(0), busy = useRef(false), pending = useRef(value)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const roll = () => {
    const next = pending.current
    if (next === curRef.current) return
    busy.current = true
    setSt({ cur: next, old: curRef.current, tick: ++tickRef.current })
    curRef.current = next
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      busy.current = false
      setSt((x) => ({ ...x, old: null }))
      if (pending.current !== curRef.current) roll()
    }, MS + 60)
  }
  useEffect(() => {
    pending.current = value
    if (still) { curRef.current = value; setSt({ cur: value, old: null, tick: tickRef.current }); return }
    if (!busy.current) roll()
  }, [value, still]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => clearTimeout(timer.current), [])

  const { cur: shown, old, tick } = st
  const n = Math.max(shown.length, old?.length ?? 0)
  const a = shown.padStart(n, '\u0000'), b = (old ?? shown).padStart(n, '\u0000')
  const ch = (c: string) => (c === '\u0000' ? '' : c === ' ' ? '\u00a0' : c)
  return (
    <span className={`roll${className ? ` ${className}` : ''}`}>
      <span className="sr-only">{shown}</span>
      <span aria-hidden="true" className="roll-row">
        {Array.from({ length: n }, (_, i) => {
          const changed = old !== null && a[i] !== b[i]
          const delay = { '--d': `${(n - 1 - i) * 45}ms` } as React.CSSProperties
          return (
            <span key={i} className="roll-slot">
              {changed
                ? <><span key={`o${tick}`} className="roll-out" style={delay}>{ch(b[i])}</span>
                    <span key={`i${tick}`} className="roll-in" style={delay}>{ch(a[i])}</span></>
                : <span className="roll-still">{ch(a[i])}</span>}
            </span>
          )
        })}
      </span>
    </span>
  )
}
