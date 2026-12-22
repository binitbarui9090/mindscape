import type { CategoryId } from '@/data/types'

/**
 * Original hand-built vector drawings, rendered as smooth 3D glass icons (100×100 viewBox). Every drawing has an `i` (ink) layer and a `w` (colour wash) layer;
 * the <Sketch> component adds the pencil wobble, a second faint pass and the slightly misregistered watercolour wash.
 * All artwork here was drawn for MINDSCAPE — no third-party assets.
 */
export interface SketchDef { i: string; w: string }
const P = (d: string) => `<path d="${d}"/>`
const PF = (d: string, fill = 'currentColor') => `<path d="${d}" fill="${fill}"/>`
const C = (cx: number, cy: number, r: number) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`
const E = (cx: number, cy: number, rx: number, ry: number, rot = 0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ''}/>`
const H = (d: string) => `<path class="hh" d="${d}"/>`

export const SKETCHES: Record<string, SketchDef> = {
  /* ───────── physics */
  atom: { w: C(50, 50, 20), i: E(50, 50, 42, 15) + E(50, 50, 42, 15, 60) + E(50, 50, 42, 15, 120) + C(50, 50, 5) + C(92, 50, 2.6) + C(71, 86, 2.6) + C(29, 86, 2.6) },
  magnet: { w: P('M22 20 v38 a28 28 0 0 0 56 0 V20 h-16 v38 a12 12 0 0 1 -24 0 V20 z'), i: P('M22 20 v38 a28 28 0 0 0 56 0 V20 h-16 v38 a12 12 0 0 1 -24 0 V20 z') + P('M22 32 h16 M62 32 h16') + H('M26 40 l8 -4 M26 48 l8 -4 M66 40 l8 -4') + P('M30 8 q-6 4 -2 10 M70 8 q6 4 2 10') },
  prism: { w: P('M50 14 L84 76 H16 Z'), i: P('M50 14 L84 76 H16 Z') + P('M2 60 L36 52') + P('M64 52 L98 38 M66 58 L98 54 M68 64 L98 70') + H('M44 40 l-14 26 M50 46 l-16 26') },
  /* ───────── astronomy */
  planet: { w: C(50, 50, 21), i: `<g transform="rotate(-20 50 50)">${P('M8 50 A42 11 0 0 1 92 50')}${PF('M29 50 a21 21 0 1 0 42 0 a21 21 0 1 0 -42 0')}${P('M8 50 A42 11 0 0 0 92 50')}</g>` + H('M38 40 q12 5 24 -2 M36 52 q14 5 28 -1') },
  telescope: { w: P('M14 58 L70 30 L78 46 L22 74 Z'), i: P('M14 58 L70 30 L78 46 L22 74 Z') + P('M14 58 L8 62 L16 76 L22 74') + P('M46 60 L30 94 M46 60 L62 94 M46 60 L46 94') + P('M60 36 l6 12') + C(88, 18, 2) + C(80, 8, 1.4) + C(94, 30, 1.4) },
  rocket: { w: P('M50 6 C64 22 66 46 62 66 H38 C34 46 36 22 50 6 Z'), i: P('M50 6 C64 22 66 46 62 66 H38 C34 46 36 22 50 6 Z') + C(50, 36, 7) + P('M38 56 L24 76 L38 70 M62 56 L76 76 L62 70') + P('M44 70 Q50 94 56 70') + H('M42 48 q-2 8 0 14') },
  /* ───────── mathematics */
  compass: { w: P('M47 18 L28 88 L72 88 L53 18 Z'), i: C(50, 14, 5) + P('M47 18 L28 88 M53 18 L72 88') + P('M37 54 h26') + P('M28 88 l-1.5 7 M72 88 l1.5 7') + P('M14 94 A44 44 0 0 1 86 94') },
  dice: { w: P('M50 12 L84 30 L50 48 L16 30 Z'), i: P('M50 12 L84 30 L50 48 L16 30 Z') + P('M16 30 L50 48 V90 L16 70 Z') + P('M84 30 V70 L50 90 V48') + C(50, 30, 2.6) + C(27, 49, 2.4) + C(39, 74, 2.4) + C(62, 62, 2.4) + C(72, 50, 2.4) + C(72, 72, 2.4) },
  pi: { w: E(50, 52, 34, 26), i: P('M16 34 Q50 24 84 32') + P('M36 33 Q34 60 28 84') + P('M62 31 Q60 62 70 80 Q74 86 82 80') + H('M20 44 q20 -6 56 -2') },
  /* ───────── biology */
  leaf: { w: P('M20 82 C16 40 44 12 84 14 C86 54 60 84 20 82 Z'), i: P('M20 82 C16 40 44 12 84 14 C86 54 60 84 20 82 Z') + P('M20 82 C40 60 58 40 78 20') + P('M32 68 L30 50 M42 58 L52 50 M50 50 L48 36 M58 42 L70 40 M36 72 L52 72') + P('M20 82 L10 94') },
  dna: { w: P('M32 6 C32 24 68 30 68 50 C68 70 32 76 32 94 L68 94 C68 76 32 70 32 50 C32 30 68 24 68 6 Z'), i: P('M32 6 C32 24 68 30 68 50 C68 70 32 76 32 94') + P('M68 6 C68 24 32 30 32 50 C32 70 68 76 68 94') + P('M37.6 17.6 H62.4 M38 37.3 H62 M32 50 H68 M37.6 62.8 H62.4 M37.6 82.4 H62.4') },
  cell: { w: P('M22 40 C20 22 44 14 62 20 C84 24 86 50 76 66 C66 84 36 86 24 70 C16 60 22 50 22 40 Z'), i: P('M22 40 C20 22 44 14 62 20 C84 24 86 50 76 66 C66 84 36 86 24 70 C16 60 22 50 22 40 Z') + C(50, 48, 12) + C(53, 46, 4) + E(30, 66, 6, 3, -30) + E(70, 34, 6, 3, 20) + E(68, 70, 5, 2.6, 60) + H('M44 52 q6 5 12 0') },
  /* ───────── psychology */
  brain: { w: P('M50 20 C40 8 20 12 20 30 C8 34 8 52 20 56 C18 70 34 80 46 72 L46 90 H54 V72 C66 80 82 70 80 56 C92 52 92 34 80 30 C80 12 60 8 50 20 Z'), i: P('M50 20 C40 8 20 12 20 30 C8 34 8 52 20 56 C18 70 34 80 46 72 L46 90 H54 V72 C66 80 82 70 80 56 C92 52 92 34 80 30 C80 12 60 8 50 20 Z') + P('M50 20 V72') + P('M30 34 q8 4 8 12 M70 34 q-8 4 -8 12 M28 58 q8 -2 12 4 M72 58 q-8 -2 -12 4') },
  eye: { w: P('M6 50 Q50 12 94 50 Q50 88 6 50 Z'), i: P('M6 50 Q50 12 94 50 Q50 88 6 50 Z') + C(50, 50, 17) + `<circle cx="50" cy="50" r="7" fill="#0b1f55"/>` + P('M50 14 V4 M28 20 L22 10 M72 20 L78 10') + `<circle cx="44" cy="44" r="2.4" fill="#fff" stroke="none"/>` },
  key: { w: C(28, 50, 16), i: C(28, 50, 16) + C(28, 50, 7) + P('M44 50 H92') + P('M80 50 v14 M90 50 v10 M70 50 v8') + H('M20 40 q8 -6 16 0') },
  /* ───────── philosophy */
  owl: { w: E(50, 56, 26, 32), i: E(50, 56, 26, 32) + C(40, 42, 9) + C(60, 42, 9) + C(40, 42, 3) + C(60, 42, 3) + P('M46 50 L50 58 L54 50 Z') + P('M30 30 L34 18 L42 26 M70 30 L66 18 L58 26') + P('M26 58 Q22 78 36 86 M74 58 Q78 78 64 86') + P('M42 88 v6 M58 88 v6') + P('M42 68 q4 4 8 0 q4 4 8 0 M44 76 q3 3 6 0 q3 3 6 0') },
  column: { w: P('M32 26 V80 H68 V26 Z'), i: P('M22 18 H78 M26 18 V26 H74 V18') + P('M32 26 V80 M68 26 V80') + P('M44 28 V78 M56 28 V78') + P('M26 80 H74 V88 H26 Z M20 88 H80 V94 H20 Z') },
  hourglass: { w: P('M38 24 H62 L50 44 Z M36 88 Q50 66 64 88 Z'), i: P('M24 10 H76 M24 90 H76') + P('M30 10 C30 40 50 44 50 50 C50 56 30 60 30 90 M70 10 C70 40 50 44 50 50 C50 56 70 60 70 90') + P('M50 46 V66') + H('M38 24 H62 M42 32 H58') },
  /* ───────── history */
  amphora: { w: P('M40 12 Q40 24 34 32 C20 44 24 76 42 88 H58 C76 76 80 44 66 32 Q60 24 60 12 Z'), i: P('M38 12 H62 M40 12 Q40 24 34 32 C20 44 24 76 42 88 H58 C76 76 80 44 66 32 Q60 24 60 12') + P('M34 32 C16 30 14 52 28 58 M66 32 C84 30 86 52 72 58') + P('M30 48 H70 M32 66 H68') + P('M32 57 l4 -4 l4 4 l4 -4 l4 4 l4 -4 l4 4 l4 -4 l4 4') },
  scroll: { w: P('M24 26 H80 V76 H24 Z'), i: P('M18 20 Q18 14 24 14 H80 Q86 14 86 20 Q86 26 80 26 H24 Q18 26 18 20 Z') + P('M24 26 V76 M80 26 V76') + P('M18 82 Q18 76 24 76 H80 Q86 76 86 82 Q86 88 80 88 H24 Q18 88 18 82 Z') + P('M34 38 H70 M34 48 H70 M34 58 H58') },
  castle: { w: P('M16 90 V44 H84 V90 Z'), i: P('M16 90 V34 H24 V40 H32 V34 H40 V44 M60 44 V34 H68 V40 H76 V34 H84 V90 M16 90 H84') + P('M40 90 V22 H60 V90') + P('M38 22 V14 H44 V18 H48 V14 H52 V18 H56 V14 H62 V22') + P('M44 90 V72 Q50 62 56 72 V90') + P('M50 34 v10') + H('M20 56 h8 M72 56 h8 M20 66 h8 M72 66 h8') },
  /* ───────── technology */
  chip: { w: P('M26 26 H74 V74 H26 Z'), i: P('M26 26 H74 V74 H26 Z M38 38 H62 V62 H38 Z') + P('M26 36 H14 M26 50 H14 M26 64 H14 M74 36 H86 M74 50 H86 M74 64 H86 M36 26 V14 M50 26 V14 M64 26 V14 M36 74 V86 M50 74 V86 M64 74 V86') + C(44, 44, 1.8) },
  gear: { w: C(50, 50, 26), i: [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<rect x="45" y="12" width="10" height="13" transform="rotate(${a} 50 50)"/>`).join('') + C(50, 50, 26) + C(50, 50, 10) },
  robot: { w: P('M26 30 H74 V72 H26 Z'), i: P('M26 30 H74 V72 H26 Z') + P('M50 30 V16') + C(50, 13, 3) + C(40, 48, 6) + C(60, 48, 6) + P('M40 62 H60 M44 58 v8 M50 58 v8 M56 58 v8') + P('M20 44 H26 V58 H20 Z M74 44 H80 V58 H74 Z') + P('M44 72 V82 H56 V72 M30 88 H70') },
  /* ───────── geography */
  globe: { w: C(50, 46, 38), i: C(50, 46, 38) + E(50, 46, 16, 38) + P('M12 46 H88') + P('M18 28 Q50 36 82 28 M18 64 Q50 56 82 64') + P('M50 84 V92 M34 94 H66') },
  mountain: { w: P('M6 84 L36 30 L52 56 L64 38 L94 84 Z'), i: P('M6 84 L36 30 L52 56 L64 38 L94 84 Z') + P('M28 44 L36 30 L44 44 L38 42 L34 46 Z') + H('M36 54 L30 78 M42 58 L40 80 M64 52 l-6 28 M70 58 l-4 22') + C(82, 18, 8) },
  rose: { w: P('M50 8 L58 42 L92 50 L58 58 L50 92 L42 58 L8 50 L42 42 Z'), i: C(50, 50, 36) + P('M50 8 L58 42 L92 50 L58 58 L50 92 L42 58 L8 50 L42 42 Z') + C(50, 50, 4) + H('M50 8 V50 L58 42 M50 50 L42 58') },
  /* ───────── economics */
  coins: { w: P('M24 40 v34 a26 9 0 0 0 52 0 V40 Z'), i: [70, 56, 42].map((y) => P(`M24 ${y} v10 a26 9 0 0 0 52 0 v-10`)).join('') + E(50, 42, 26, 9) + E(50, 42, 15, 5) + H('M30 56 q20 6 40 0') },
  scales: { w: P('M6 58 H30 Q18 72 6 58 Z M70 58 H94 Q82 72 70 58 Z'), i: P('M50 14 V84 M32 90 H68 M40 84 H60') + P('M18 28 H82') + P('M18 28 L8 58 M18 28 L28 58 M82 28 L72 58 M82 28 L92 58') + P('M6 58 H30 Q18 72 6 58 M70 58 H94 Q82 72 70 58') + C(50, 12, 3) },
  chart: { w: P('M24 60 H36 V86 H24 Z M44 44 H56 V86 H44 Z M64 26 H76 V86 H64 Z'), i: P('M14 14 V86 H90') + P('M24 86 V60 H36 V86 M44 86 V44 H56 V86 M64 86 V26 H76 V86') + P('M20 50 L40 36 L56 40 L84 14 M74 14 H84 V24') },
  /* ───────── art */
  palette: { w: P('M50 10 C22 10 6 32 10 54 C14 76 38 90 56 86 C66 84 62 72 68 68 C76 62 90 70 92 52 C94 28 76 10 50 10 Z'), i: P('M50 10 C22 10 6 32 10 54 C14 76 38 90 56 86 C66 84 62 72 68 68 C76 62 90 70 92 52 C94 28 76 10 50 10 Z') + C(34, 32, 5) + C(54, 24, 5) + C(74, 34, 5) + C(24, 54, 5) + C(70, 54, 6) + C(40, 70, 5) },
  brush: { w: P('M38 56 C28 58 20 68 14 88 C34 86 46 78 44 62 Z'), i: P('M90 10 L82 6 L46 46 L54 54 Z') + P('M46 46 L54 54 L44 62 L38 56 Z') + P('M38 56 C28 58 20 68 14 88 C34 86 46 78 44 62') + P('M12 92 Q22 98 32 92') + H('M80 14 L52 44') },
  easel: { w: P('M26 14 H74 V62 H26 Z'), i: P('M26 14 H74 V62 H26 Z') + P('M30 62 L20 92 M70 62 L80 92 M50 62 V92') + P('M22 70 H78') + C(60, 30, 6) + P('M26 54 Q42 38 54 52 Q64 44 74 54') },
  /* ───────── literature */
  book: { w: P('M50 28 C38 20 22 20 8 24 V78 C22 74 38 74 50 82 C62 74 78 74 92 78 V24 C78 20 62 20 50 28 Z'), i: P('M50 28 C38 20 22 20 8 24 V78 C22 74 38 74 50 82 C62 74 78 74 92 78 V24 C78 20 62 20 50 28 Z') + P('M50 28 V82') + P('M18 36 C26 35 34 36 42 40 M18 46 C26 45 34 46 42 50 M18 56 C26 55 34 56 42 60 M82 36 C74 35 66 36 58 40 M82 46 C74 45 66 46 58 50 M82 56 C74 55 66 56 58 60') },
  quill: { w: P('M84 8 C52 14 30 40 22 78 C46 72 78 50 84 8 Z'), i: P('M84 8 C52 14 30 40 22 78 C46 72 78 50 84 8 Z') + P('M84 8 L16 92') + P('M62 24 L52 20 M50 40 L40 38 M40 56 L30 58 M70 36 L72 46 M58 52 L60 62') + C(12, 94, 1.6) },
  inkpot: { w: P('M30 44 H70 V84 Q70 92 62 92 H38 Q30 92 30 84 Z'), i: P('M30 44 H70 V84 Q70 92 62 92 H38 Q30 92 30 84 Z') + P('M38 44 V36 H62 V44') + P('M38 62 H62 M38 72 H62') + P('M58 36 L90 6') + P('M90 6 C78 8 70 16 66 28 C76 26 86 18 90 6') },
  /* ───────── decoration */
  sparkle: { w: P('M50 6 Q52 44 94 50 Q52 56 50 94 Q48 56 6 50 Q48 44 50 6 Z'), i: P('M50 6 Q52 44 94 50 Q52 56 50 94 Q48 56 6 50 Q48 44 50 6 Z') },
  plane: { w: P('M6 46 L94 8 L62 90 L48 58 Z'), i: P('M6 46 L94 8 L62 90 L48 58 Z M94 8 L48 58') },
  burst: { w: C(50, 50, 8), i: P('M50 8 V30 M50 70 V92 M8 50 H30 M70 50 H92 M20 20 L35 35 M65 65 L80 80 M80 20 L65 35 M35 65 L20 80') + C(50, 50, 5) },
}

/** Which drawings belong to which domain. */
export const CATEGORY_SKETCHES: Record<CategoryId, string[]> = {
  physics: ['atom', 'magnet', 'prism'],
  astronomy: ['planet', 'telescope', 'rocket'],
  mathematics: ['compass', 'dice', 'pi'],
  biology: ['leaf', 'dna', 'cell'],
  psychology: ['brain', 'eye', 'key'],
  philosophy: ['owl', 'column', 'hourglass'],
  history: ['amphora', 'scroll', 'castle'],
  technology: ['chip', 'gear', 'robot'],
  geography: ['globe', 'mountain', 'rose'],
  economics: ['coins', 'scales', 'chart'],
  art: ['palette', 'brush', 'easel'],
  literature: ['book', 'quill', 'inkpot'],
}

/** Per-concept drawings where an object obviously fits; everything else falls back to a stable pick from its domain. */
const SPECIFIC: Record<string, string> = {
  'black-holes': 'planet', exoplanets: 'planet', 'solar-system': 'planet', 'space-race': 'rocket', 'big-bang': 'burst', supernova: 'burst',
  dna: 'dna', crispr: 'dna', evolution: 'leaf', photosynthesis: 'leaf', neuron: 'cell', mitochondria: 'cell',
  memory: 'brain', neural: 'brain', 'cognitive-bias': 'brain', 'colour-perception': 'eye', 'unconscious-mind': 'key',
  'printing-press': 'book', frankenstein: 'book', shakespeare: 'quill', odyssey: 'scroll', 'prime-numbers': 'dice', 'pi': 'pi', infinity: 'pi',
  'van-gogh': 'palette', impressionism: 'palette', 'post-impressionism': 'brush', cubism: 'easel', 'renaissance-perspective': 'easel', 'ukiyo-e': 'brush',
  'quantum-computing': 'chip', transistor: 'chip', 'artificial-intelligence': 'robot', 'neural-networks': 'robot', internet: 'globe', 'public-key-cryptography': 'key',
  inflation: 'coins', 'supply-and-demand': 'chart', 'comparative-advantage': 'scales', 'game-theory': 'dice', 'opportunity-cost': 'scales', 'great-depression': 'chart',
  'plate-tectonics': 'mountain', monsoon: 'globe', 'ocean-currents': 'globe', 'amazon-rainforest': 'leaf', 'water-cycle': 'globe', 'greenhouse-effect': 'globe',
  stoicism: 'column', 'allegory-of-the-cave': 'column', existentialism: 'hourglass', cogito: 'owl', utilitarianism: 'scales', 'four-noble-truths': 'owl',
  'silk-road': 'rose', 'french-revolution': 'castle', 'fall-of-rome': 'column', 'industrial-revolution': 'gear',
  'general-relativity': 'prism', spacetime: 'prism', electromagnetism: 'magnet', 'standard-model': 'atom', 'quantum-mechanics': 'atom', entropy: 'hourglass', 'newtons-laws': 'magnet',
  calculus: 'compass', 'euclidean-geometry': 'compass', 'pythagorean-theorem': 'compass', 'bayes-theorem': 'dice',
  'magical-realism': 'inkpot', 'stream-of-consciousness': 'quill', romanticism: 'quill',
}

export function sketchFor(conceptId: string, category: CategoryId): string {
  const s = SPECIFIC[conceptId]
  if (s && SKETCHES[s]) return s
  const list = CATEGORY_SKETCHES[category]
  let h = 0; for (const ch of conceptId) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return list[h % list.length]
}
