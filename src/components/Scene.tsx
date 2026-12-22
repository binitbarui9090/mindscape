import type { ReactNode } from 'react'

import { SceneGL } from './SceneGL'

type Variant = 'ink' | 'sky' | 'blueprint' | 'ember'

/** Engineering-drawing overlay: grid, quarter arcs, dotted angle rays and ruler ticks. Decorative only. */
function Blueprint({ step }: { step: number }) {
  const W = 1200, H = 600, cols = W / step, rows = H / step
  const ticks = Array.from({ length: cols + 1 }, (_, i) => i)
  const rays = [15, 30, 45, 60]
  return (
    <svg className="scene-draw" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMinYMax slice" aria-hidden="true" focusable="false">
      <g className="sd-grid">
        {Array.from({ length: cols + 1 }, (_, i) => <line key={`v${i}`} x1={i * step} y1="0" x2={i * step} y2={H} className={i % 5 === 0 ? 'major' : ''} />)}
        {Array.from({ length: rows + 1 }, (_, i) => <line key={`h${i}`} x1="0" y1={H - i * step} x2={W} y2={H - i * step} className={i % 5 === 0 ? 'major' : ''} />)}
      </g>
      <g className="sd-arcs">
        {[2, 4, 6, 8].map((k) => <path key={k} d={`M ${k * step} ${H} A ${k * step} ${k * step} 0 0 0 0 ${H - k * step}`} />)}
        {rays.map((a) => { const r = 14 * step, x = r * Math.cos((a * Math.PI) / 180), y = r * Math.sin((a * Math.PI) / 180); return <line key={a} x1="0" y1={H} x2={x} y2={H - y} className="ray" /> })}
        {rays.map((a) => { const r = 3.1 * step, x = r * Math.cos((a * Math.PI) / 180), y = r * Math.sin((a * Math.PI) / 180); return <text key={a} x={x} y={H - y} className="lab">{a}°</text> })}
      </g>
      <g className="sd-ruler">
        {ticks.map((i) => <g key={i}><line x1={i * step} y1={H} x2={i * step} y2={H - (i % 5 === 0 ? 14 : 8)} />{i % 5 === 0 && <text x={i * step} y={H - 20} className="lab" textAnchor="middle">{i * 2.5}</text>}</g>)}
      </g>
    </svg>
  )
}

/** A full-width statement panel with a soft drifting colour field, film grain and (optionally) a drafting overlay. */
export function Scene({ variant, children, label, nested }: { variant: Variant; children: ReactNode; label: string; nested?: boolean }) {
  return (
    <section className={nested ? 'scene-nested' : 'wrap section'} aria-label={label}>
      <div className={`scene scene-${variant}`} data-reveal>
        <div className="scene-field" aria-hidden="true" />
        {(variant === 'blueprint' || variant === 'ember') && <><SceneGL variant={variant} /><Blueprint step={60} /></>}
        <div className="scene-body">{children}</div>
      </div>
    </section>
  )
}
