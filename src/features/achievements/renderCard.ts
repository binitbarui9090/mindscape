import { CATEGORY_BY_ID } from '@/data/categories'
import type { EarnedCard } from '@/store/types'
import { hashString, mulberry32 } from '@/utils/rand'
import { sketchFor } from '@/components/sketch/sketches'
import { sketchSvg } from '@/components/sketch/Sketch'
import { CONCEPT_BY_ID } from '@/data'

export const CARD_W = 1080
export const CARD_H = 1440
const SERIF = '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif'
const SANS = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, Arial, sans-serif'

interface Metal { name: string; a: string; b: string; c: string }
const METALS: Record<string, Metal> = {
  curious: { name: 'Bronze', a: '#e9b88c', b: '#b87a45', c: '#7a4a24' },
  explorer: { name: 'Silver', a: '#f3f5fb', b: '#aab2c6', c: '#6b7388' },
  thinker: { name: 'Gold', a: '#fff1c4', b: '#e8b84e', c: '#8f6417' },
  master: { name: 'Platinum', a: '#f4fbff', b: '#a8d8ff', c: '#c4a1ff' },
  quest: { name: 'Graphite', a: '#d8dce6', b: '#7d8496', c: '#454b5c' },
}

const iconCache = new Map<string, Promise<HTMLImageElement | null>>()
/** The concept's 3D glass icon, rasterised once. Resolves null if it cannot be drawn (the card then falls back to the domain glyph). */
function loadIcon(name: string, hue: number): Promise<HTMLImageElement | null> {
  const k = `${name}:${hue}`
  if (!iconCache.has(k)) iconCache.set(k, new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sketchSvg(name, hue, 512)) }))
  return iconCache.get(k)!
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(' '); const lines: string[] = []; let cur = ''
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w } else cur = t }
  if (cur) lines.push(cur)
  return lines
}

/** Procedural, per-domain illustration drawn behind the content. Deterministic per card. */
function motif(ctx: CanvasRenderingContext2D, cat: string, hue: number, rnd: () => number) {
  const col = (l: number, a: number) => `hsla(${hue},70%,${l}%,${a})`
  ctx.save(); ctx.lineWidth = 2
  const cx = CARD_W / 2, cy = 410
  switch (cat) {
    case 'physics': for (let i = 1; i < 9; i++) { ctx.strokeStyle = col(70, .22 - i * .02); ctx.beginPath(); ctx.ellipse(cx, cy, 90 + i * 55, 40 + i * 22, i * .38, 0, 7); ctx.stroke() } break
    case 'astronomy': for (let i = 0; i < 160; i++) { ctx.fillStyle = col(85, .2 + rnd() * .6); const r = rnd() * 2.6; ctx.beginPath(); ctx.arc(rnd() * CARD_W, rnd() * 980, r, 0, 7); ctx.fill() }
      ctx.strokeStyle = col(75, .3); ctx.beginPath(); ctx.ellipse(cx, 410, 340, 90, -.35, 0, 7); ctx.stroke(); ctx.fillStyle = col(60, .2); ctx.beginPath(); ctx.arc(cx, 410, 190, 0, 7); ctx.fill(); break
    case 'mathematics': { ctx.strokeStyle = col(70, .12); for (let x = 0; x < CARD_W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1000); ctx.stroke() } for (let y = 0; y < 1000; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CARD_W, y); ctx.stroke() }
      ctx.strokeStyle = col(78, .5); ctx.lineWidth = 3; ctx.beginPath(); for (let t = 0; t < 14; t += .03) { const r = 8 * Math.exp(.3 * t); ctx.lineTo(cx + Math.cos(t) * r, cy + Math.sin(t) * r) } ctx.stroke(); break }
    case 'biology': for (let r = 0; r < 12; r++) for (let c = 0; c < 10; c++) { const x = c * 120 + (r % 2) * 60, y = r * 104 + 20; ctx.strokeStyle = col(70, .13); ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 3 * k + Math.PI / 6; ctx.lineTo(x + Math.cos(a) * 58, y + Math.sin(a) * 58) } ctx.closePath(); ctx.stroke() } break
    case 'psychology': for (let i = 0; i < 7; i++) { ctx.strokeStyle = col(72, .28); ctx.beginPath(); ctx.arc(cx + (i - 3) * 60, cy + Math.sin(i) * 40, 200, 0, 7); ctx.stroke() } break
    case 'philosophy': for (let i = 0; i < 6; i++) { const x = 140 + i * 160; ctx.fillStyle = col(70, .08); ctx.fillRect(x, 180, 70, 760); ctx.strokeStyle = col(80, .25); ctx.strokeRect(x, 180, 70, 760) } ctx.strokeStyle = col(80, .3); ctx.beginPath(); ctx.moveTo(100, 180); ctx.lineTo(cx, 80); ctx.lineTo(CARD_W - 100, 180); ctx.closePath(); ctx.stroke(); break
    case 'history': for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2; const r1 = 300, r2 = i % 6 ? 330 : 380; ctx.strokeStyle = col(75, i % 6 ? .2 : .45); ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2); ctx.stroke() } ctx.beginPath(); ctx.arc(cx, cy, 250, 0, 7); ctx.stroke(); break
    case 'technology': ctx.strokeStyle = col(72, .3); for (let i = 0; i < 18; i++) { let x = rnd() * CARD_W, y = rnd() * 980; ctx.beginPath(); ctx.moveTo(x, y); for (let k = 0; k < 4; k++) { if (rnd() > .5) x += (rnd() - .5) * 240; else y += (rnd() - .5) * 240; ctx.lineTo(x, y) } ctx.stroke(); ctx.fillStyle = col(80, .6); ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill() } break
    case 'geography': for (let i = 1; i < 16; i++) { ctx.strokeStyle = col(70, .08 + (i % 3) * .06); ctx.beginPath(); for (let a = 0; a <= 6.4; a += .05) { const r = i * 34 + Math.sin(a * 3 + i) * 18 + Math.cos(a * 5) * 10; ctx.lineTo(cx + Math.cos(a) * r * 1.5, cy + Math.sin(a) * r) } ctx.closePath(); ctx.stroke() } break
    case 'economics': for (let i = 0; i < 24; i++) { const x = 60 + i * 42, h = 60 + rnd() * 320 + i * 8; ctx.fillStyle = col(68, .13 + rnd() * .1); ctx.fillRect(x, 900 - h, 26, h); ctx.fillStyle = col(80, .35); ctx.fillRect(x + 12, 900 - h - 30, 2, h + 60) } break
    case 'art': for (let i = 0; i < 26; i++) { ctx.strokeStyle = `hsla(${(hue + rnd() * 80 - 20) % 360},75%,${55 + rnd() * 25}%,${.2 + rnd() * .3})`; ctx.lineWidth = 8 + rnd() * 22; ctx.lineCap = 'round'; ctx.beginPath(); const x = rnd() * CARD_W, y = rnd() * 900; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 120 + rnd() * 120, y - 100 + rnd() * 200, x + 200 + rnd() * 200, y + rnd() * 100); ctx.stroke() } break
    case 'literature': ctx.strokeStyle = col(75, .2); for (let i = 0; i < 30; i++) { const y = 140 + i * 30; const x0 = 120 + rnd() * 40; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(CARD_W - 120 - rnd() * (i % 5 === 4 ? 400 : 60), y); ctx.stroke() } ctx.fillStyle = col(80, .18); ctx.font = `700 420px ${SERIF}`; ctx.textAlign = 'center'; ctx.fillText('“', cx, 520); break
    default: for (let i = 0; i < 12; i++) { const h = i * 30; ctx.strokeStyle = `hsla(${h},70%,70%,.2)`; ctx.beginPath(); ctx.arc(cx, cy, 120 + i * 24, 0, 7); ctx.stroke() }
  }
  ctx.restore()
}

export async function renderCard(canvas: HTMLCanvasElement, card: EarnedCard) {
  const quest = card.kind === 'quest'
  const cpt = card.conceptId ? CONCEPT_BY_ID[card.conceptId] : undefined
  const hue0 = card.template === 'mixed' ? 42 : CATEGORY_BY_ID[card.template]?.hue ?? 42
  const icon = cpt ? await loadIcon(sketchFor(cpt.id, cpt.category), hue0) : null
  canvas.width = CARD_W; canvas.height = CARD_H
  const ctx = canvas.getContext('2d')!
  const cat = card.template === 'mixed' ? 'mixed' : card.template
  const hue = hue0
  const metal = METALS[card.levelId] ?? METALS.curious
  const rnd = mulberry32(hashString(card.id))
  ctx.textBaseline = 'alphabetic'

  // base
  const bg = ctx.createLinearGradient(0, 0, CARD_W * .6, CARD_H)
  bg.addColorStop(0, `hsl(${hue} 42% 17%)`); bg.addColorStop(.55, `hsl(${(hue + 18) % 360} 38% 8%)`); bg.addColorStop(1, '#06070b')
  ctx.fillStyle = bg; ctx.fillRect(0, 0, CARD_W, CARD_H)
  const glow = ctx.createRadialGradient(CARD_W * .75, 160, 10, CARD_W * .75, 160, 700)
  glow.addColorStop(0, `hsla(${hue},80%,60%,.32)`); glow.addColorStop(1, 'transparent'); ctx.fillStyle = glow; ctx.fillRect(0, 0, CARD_W, CARD_H)
  motif(ctx, cat, hue, rnd)
  // grain
  for (let i = 0; i < 5200; i++) { ctx.fillStyle = `rgba(255,255,255,${rnd() * .045})`; ctx.fillRect(rnd() * CARD_W, rnd() * CARD_H, 1.4, 1.4) }
  // fade the lower half for text legibility
  const fade = ctx.createLinearGradient(0, 700, 0, CARD_H); fade.addColorStop(0, 'rgba(5,6,10,0)'); fade.addColorStop(.35, 'rgba(5,6,10,.82)'); fade.addColorStop(1, 'rgba(5,6,10,.96)'); ctx.fillStyle = fade; ctx.fillRect(0, 600, CARD_W, CARD_H - 600)

  // frame
  const edge = ctx.createLinearGradient(0, 0, CARD_W, CARD_H); edge.addColorStop(0, metal.a); edge.addColorStop(.5, metal.b); edge.addColorStop(1, metal.c)
  ctx.strokeStyle = edge; ctx.lineWidth = 5; if (quest) ctx.setLineDash([22, 14]); roundRect(ctx, 38, 38, CARD_W - 76, CARD_H - 76, 44); ctx.stroke(); ctx.setLineDash([])
  ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1.5; roundRect(ctx, 62, 62, CARD_W - 124, CARD_H - 124, 30); ctx.stroke()

  // header
  ctx.fillStyle = '#f2f3f8'; ctx.textAlign = 'left'; ctx.font = `500 40px ${SERIF}`; letter(ctx, 'MINDSCAPE', 136, 140, 14)
  ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.font = `600 22px ${SANS}`; ctx.textAlign = 'right'; letter(ctx, quest ? 'QUEST CARD' : 'KNOWLEDGE ACHIEVEMENT', CARD_W - 110, 138, 5, true)
  ctx.fillStyle = edge; ctx.beginPath(); ctx.arc(104, 126, 9, 0, 7); ctx.fill()

  // emblem: the concept's own glass icon on a plate (or the domain glyph for mixed cards)
  const ex = CARD_W / 2, ey = 410
  ctx.save(); ctx.fillStyle = 'rgba(8,10,18,.55)'; ctx.beginPath(); ctx.arc(ex, ey, 150, 0, 7); ctx.fill()
  ctx.strokeStyle = edge; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(ex, ey, 150, 0, 7); ctx.stroke()
  ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ex, ey, 172, 0, 7); ctx.stroke(); ctx.restore()
  if (icon) ctx.drawImage(icon, ex - 112, ey - 112, 224, 224)
  else { ctx.textAlign = 'center'; ctx.fillStyle = `hsla(${hue},80%,78%,.9)`; ctx.font = `400 130px ${SERIF}`; ctx.fillText(card.template === 'mixed' ? '✺' : CATEGORY_BY_ID[card.template]?.glyph ?? '✺', ex, ey + 44) }
  ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,.62)'; ctx.font = `600 24px ${SANS}`
  letter(ctx, (card.template === 'mixed' ? 'ACROSS DOMAINS' : (CATEGORY_BY_ID[card.template]?.name ?? '').toUpperCase()), CARD_W / 2, 624, 8)

  // title
  ctx.fillStyle = '#fff'; let size = 112; ctx.font = `500 ${size}px ${SERIF}`
  let lines = wrap(ctx, card.title, CARD_W - 240)
  while ((lines.length > 3 || lines.some((l) => ctx.measureText(l).width > CARD_W - 240)) && size > 56) { size -= 6; ctx.font = `500 ${size}px ${SERIF}`; lines = wrap(ctx, card.title, CARD_W - 240) }
  let y = 800
  for (const l of lines) { ctx.fillText(l, CARD_W / 2, y); y += size * 1.08 }
  ctx.fillStyle = 'rgba(255,255,255,.62)'; ctx.font = `400 30px ${SANS}`
  ctx.fillText(quest ? 'Finished the guided quest. Pass the challenge to upgrade this card.' : `Successfully completed the ${card.title} challenge.`.length > 58 ? 'Successfully completed the challenge.' : `Successfully completed the ${card.title} challenge.`, CARD_W / 2, y + 30)

  // holder
  ctx.fillStyle = '#fff'; ctx.font = `italic 400 64px ${SERIF}`; ctx.fillText(card.holder.length > 22 ? card.holder.slice(0, 21) + '…' : card.holder, CARD_W / 2, 1050)
  ctx.strokeStyle = edge; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(CARD_W / 2 - 150, 1078); ctx.lineTo(CARD_W / 2 + 150, 1078); ctx.stroke()

  // stats row
  const col = (x: number, label: string, value: string) => { ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.font = `600 20px ${SANS}`; letter(ctx, label, x, 1140, 4); ctx.fillStyle = '#fff'; ctx.font = `500 52px ${SERIF}`; ctx.fillText(value, x, 1200) }
  col(250, quest ? 'XP' : 'SCORE', quest ? `${card.correct}` : `${card.correct}/${card.total}`)
  col(CARD_W / 2, quest ? 'OF' : 'PERCENT', quest ? `${card.total}` : `${Math.round((card.correct / card.total) * 100)}%`)
  col(CARD_W - 250, 'DATE', new Date(card.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }))

  // level badge
  const bw = 520, bx = (CARD_W - bw) / 2, by = 1244
  const bgrad = ctx.createLinearGradient(bx, by, bx + bw, by + 76); bgrad.addColorStop(0, metal.a); bgrad.addColorStop(.5, metal.b); bgrad.addColorStop(1, metal.c)
  ctx.fillStyle = bgrad; roundRect(ctx, bx, by, bw, 76, 38); ctx.fill()
  ctx.fillStyle = '#0b0b10'; ctx.font = `700 30px ${SANS}`; ctx.textAlign = 'center'; letter(ctx, card.levelName.toUpperCase(), CARD_W / 2, by + 49, 4)

  // footer
  ctx.fillStyle = 'rgba(255,255,255,.42)'; ctx.font = `400 21px ${SANS}`
  ctx.fillText('Earned on MINDSCAPE · a learning achievement, not an accredited qualification', CARD_W / 2, 1368)
  ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.font = `500 18px ${SANS}`; ctx.fillText(`No. ${String(hashString(card.id) % 10000).padStart(4, '0')}`, CARD_W - 110, 176)
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath()
}
/** Letter-spaced text, aligned per ctx.textAlign (centre / left / right supported). */
function letter(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, spacing: number, right = false) {
  const align = ctx.textAlign; ctx.textAlign = 'left'
  const widths = [...text].map((ch) => ctx.measureText(ch).width + spacing)
  const total = widths.reduce((a, b) => a + b, 0) - spacing
  let cx = align === 'center' ? x - total / 2 : right || align === 'right' ? x - total : x
  ;[...text].forEach((ch, i) => { ctx.fillText(ch, cx, y); cx += widths[i] })
  ctx.textAlign = align
}

export const cardToBlob = async (card: EarnedCard): Promise<Blob> => {
  const cv = document.createElement('canvas'); await renderCard(cv, card)
  return new Promise((resolve, reject) => cv.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG export failed'))), 'image/png'))
}
export const cardFileName = (card: EarnedCard) => `mindscape-${card.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${card.levelId}.png`
