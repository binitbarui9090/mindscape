import { memo, useId } from 'react'
import { SKETCHES } from './sketches'

/** Kept for compatibility: the old pencil filter is gone, the glass icons need no shared defs. */
export function PencilDefs() { return null }

interface Props { name: string; hue?: number; size?: number | string; className?: string; label?: string; style?: React.CSSProperties }

/**
 * A smooth 3D "glass" icon: a soft ground shadow, a translucent tinted body with a specular sheen, and tube-like edges
 * with a bright rim light. Every colour derives from one hue, so icons follow their knowledge domain.
 */
export const Sketch = memo(function Sketch({ name, hue: domainHue = 215, size = 96, className = '', label, style }: Props) {
  const s = SKETCHES[name] ?? SKETCHES.sparkle
  const u = useId().replace(/[^a-zA-Z0-9]/g, '')
  // every domain maps into one cool blue-to-violet family so the whole icon set reads as a single system
  const hue = 203 + ((((domainHue % 360) + 360) % 360) / 360) * 62
  const deep = `hsl(${hue} 72% 44%)`, mid = `hsl(${hue} 82% 62%)`, lite = `hsl(${hue} 92% 88%)`
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={`sk ${className}`} style={{ color: mid, ...style }}
      role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} focusable="false">
      <defs>
        <linearGradient id={`${u}b`} x1="0.1" y1="0" x2="0.9" y2="1"><stop offset="0" stopColor={lite} stopOpacity=".95" /><stop offset=".55" stopColor={mid} stopOpacity=".9" /><stop offset="1" stopColor={deep} stopOpacity=".95" /></linearGradient>
        <linearGradient id={`${u}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".8" /><stop offset=".5" stopColor="#fff" stopOpacity=".08" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <filter id={`${u}f`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.2" /></filter>
      </defs>
      <g transform="translate(0 5)" filter={`url(#${u}f)`} opacity=".34" fill={deep} stroke={deep} strokeWidth="3" dangerouslySetInnerHTML={{ __html: s.w }} />
      <g fill={`url(#${u}b)`} stroke="#fff" strokeOpacity=".7" strokeWidth="1.2" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: s.w }} />
      <g fill={`url(#${u}s)`} stroke="none" dangerouslySetInnerHTML={{ __html: s.w }} />
      <g className="g-i" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <g stroke={deep} strokeWidth="4" opacity=".28" transform="translate(0 1.8)" dangerouslySetInnerHTML={{ __html: s.i }} />
        <g stroke={mid} strokeWidth="3.1" dangerouslySetInnerHTML={{ __html: s.i }} />
        <g stroke="#fff" strokeWidth="1" strokeOpacity=".85" transform="translate(-.5 -.7)" dangerouslySetInnerHTML={{ __html: s.i }} />
      </g>
    </svg>
  )
})

/** Standalone SVG markup of the same glass icon (used to paint icons onto canvases/WebGL textures). Keep in step with <Sketch>. */
export function sketchSvg(name: string, domainHue = 215, size = 512): string {
  const s = SKETCHES[name] ?? SKETCHES.sparkle
  const hue = 203 + ((((domainHue % 360) + 360) % 360) / 360) * 62
  const deep = `hsl(${hue} 72% 44%)`, mid = `hsl(${hue} 82% 62%)`, lite = `hsl(${hue} 92% 88%)`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" style="color:${mid}"><defs>
<linearGradient id="b" x1="0.1" y1="0" x2="0.9" y2="1"><stop offset="0" stop-color="${lite}" stop-opacity=".95"/><stop offset=".55" stop-color="${mid}" stop-opacity=".9"/><stop offset="1" stop-color="${deep}" stop-opacity=".95"/></linearGradient>
<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".8"/><stop offset=".5" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<filter id="f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.2"/></filter></defs>
<g transform="translate(0 5)" filter="url(#f)" opacity=".34" fill="${deep}" stroke="${deep}" stroke-width="3">${s.w}</g>
<g fill="url(#b)" stroke="#fff" stroke-opacity=".7" stroke-width="1.2" stroke-linejoin="round">${s.w}</g>
<g fill="url(#s)" stroke="none">${s.w}</g>
<g fill="none" stroke-linecap="round" stroke-linejoin="round">
<g stroke="${deep}" stroke-width="4" opacity=".28" transform="translate(0 1.8)">${s.i}</g>
<g stroke="${mid}" stroke-width="3.1">${s.i}</g>
<g stroke="#fff" stroke-width="1" stroke-opacity=".85" transform="translate(-.5 -.7)">${s.i}</g></g></svg>`
}
