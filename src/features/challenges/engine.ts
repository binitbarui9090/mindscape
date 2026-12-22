import { CONCEPTS, CONCEPT_BY_ID, neighbours } from '@/data'
import type { CategoryId, Concept, MCQ, MatchQ, OrderQ, Question, RecallQ } from '@/data/types'
import { hashString, mulberry32, shuffle } from '@/utils/rand'

export const PASS_THRESHOLD = 0.8 // configurable: unlock cards at >= 80%

export interface Level { id: string; name: string; min: number; blurb: string }
/** Achievement levels. Names are MINDSCAPE learning achievements — not accredited qualifications. */
export const LEVELS: Level[] = [
  { id: 'curious', name: 'Curious Mind', min: 0.8, blurb: 'You showed real understanding.' },
  { id: 'explorer', name: 'Knowledge Explorer', min: 0.9, blurb: 'A confident grasp of the topic.' },
  { id: 'thinker', name: 'Deep Thinker', min: 0.95, blurb: 'Nearly flawless, including the tricky parts.' },
  { id: 'master', name: 'Master Explorer', min: 1, blurb: 'A perfect score on a full challenge.' },
]
export function levelFor(ratio: number): Level | null {
  let found: Level | null = null
  for (const l of LEVELS) if (ratio + 1e-9 >= l.min) found = l
  return found
}
export const passed = (ratio: number, threshold = PASS_THRESHOLD) => ratio + 1e-9 >= threshold

/** Questions generated straight from the concept's own history and contributor data. */
export function generatedQuestions(c: Concept, opts: { recall?: boolean } = {}): Question[] {
  const out: Question[] = []
  // Visual identification: a connection map with the centre hidden — name the concept from its neighbours.
  const ns = neighbours(c.id)
  if (ns.length >= 3) {
    const rnd = mulberry32(hashString('vis' + c.id))
    const neighbourIds = new Set(ns.map((n) => n.id))
    const distractors = shuffle(CONCEPTS.filter((x) => x.id !== c.id && !neighbourIds.has(x.id)), rnd).slice(0, 3)
    const options = shuffle([c.title, ...distractors.map((d) => d.title)], rnd)
    const v: MCQ = { id: `${c.id}-gen-visual`, conceptId: c.id, kind: 'mcq', difficulty: 2, visualOf: c.id,
      prompt: 'This map shows ideas connected to a mystery concept. Which concept sits at the centre?', options, answer: options.indexOf(c.title),
      explanation: `${c.title} connects to ${ns.slice(0, 4).map((n) => CONCEPT_BY_ID[n.id].title).join(', ')}.` }
    out.push(v)
  }
  if (opts.recall) {
    const p = c.contributors.find((x) => !/[,&]| and /.test(x.name) && x.role.length < 60)
    if (p) {
      const last = p.name.split(' ').slice(-1)[0]
      const r: RecallQ = { id: `${c.id}-gen-recall`, conceptId: c.id, kind: 'recall', difficulty: 3, accept: [p.name, last], hint: 'A name — surname is enough',
        prompt: `Who is known for this in the story of ${c.title}: “${p.role}”?`, explanation: `${p.name} — ${p.role}.` }
      out.push(r)
    }
  }
  const ev = c.history.filter((h) => h.year !== 0)
  if (ev.length >= 3) {
    const picked = ev.slice(0, 4)
    const o: OrderQ = {
      id: `${c.id}-gen-order`, conceptId: c.id, kind: 'order', difficulty: 2,
      prompt: `Put these developments in ${c.title} in chronological order (earliest first).`,
      items: picked.map((h) => ({ text: h.text, year: h.year })),
      explanation: 'Order: ' + picked.slice().sort((a, b) => a.year - b.year).map((h) => `${h.year < 0 ? -h.year + ' BC' : h.year}`).join(' → ') + '.',
    }
    out.push(o)
  }
  // Only people with distinct, short role descriptions — otherwise the match would be ambiguous.
  const seenRoles = new Set<string>()
  const roles = c.contributors.filter((x) => { if (x.role.length >= 60 || seenRoles.has(x.role)) return false; seenRoles.add(x.role); return true }).slice(0, 3)
  if (roles.length >= 3) {
    const m: MatchQ = {
      id: `${c.id}-gen-match`, conceptId: c.id, kind: 'match', difficulty: 2,
      prompt: `Match each person to their contribution to ${c.title}.`,
      pairs: roles.map((r) => ({ left: r.name, right: r.role })),
      explanation: roles.map((r) => `${r.name}: ${r.role}`).join('; ') + '.',
    }
    out.push(m)
  }
  return out
}

export const allQuestionsFor = (c: Concept, opts: { recall?: boolean } = {}): Question[] => [...c.questions, ...generatedQuestions(c, opts)]

export type ChallengeKind = 'topic' | 'category' | 'mixed' | 'daily' | 'revision'
export interface ChallengeSpec { kind: ChallengeKind; conceptId?: string; category?: CategoryId; ids?: string[]; seed?: number; size?: number }
export interface Challenge { id: string; title: string; kind: ChallengeKind; conceptId?: string; category?: CategoryId; questions: Question[]; seedKey: string }

/** Build a challenge with a randomised, deterministic-per-seed question sequence. */
export function buildChallenge(spec: ChallengeSpec): Challenge {
  const rnd = mulberry32(spec.seed ?? Math.floor(Math.random() * 2 ** 31))
  const size = spec.size ?? (spec.kind === 'topic' ? 8 : 10)
  let pool: Question[] = []
  let title = 'Mixed Challenge'
  if (spec.kind === 'topic' && spec.conceptId) {
    const c = CONCEPT_BY_ID[spec.conceptId]
    pool = allQuestionsFor(c); title = `${c.title} Challenge`
  } else if (spec.kind === 'category' && spec.category) {
    const cs = CONCEPTS.filter((c) => c.category === spec.category)
    // take up to 3 questions from each concept for breadth
    for (const c of cs) pool.push(...shuffle(allQuestionsFor(c), rnd).slice(0, 3))
    title = `${spec.category[0].toUpperCase()}${spec.category.slice(1)} Challenge`
  } else if (spec.kind === 'revision' && spec.ids?.length) {
    for (const id of spec.ids) { const c = CONCEPT_BY_ID[id]; if (c) pool.push(...shuffle(allQuestionsFor(c, { recall: true }), rnd).slice(0, 3)) }
    title = 'Revision Challenge'
  } else {
    for (const c of CONCEPTS) pool.push(...shuffle(allQuestionsFor(c), rnd).slice(0, 1))
    title = spec.kind === 'daily' ? 'Daily Challenge' : 'Mixed Knowledge Challenge'
  }
  let qs = shuffle(pool, rnd).slice(0, size)
  // Shuffle MCQ options so the correct answer is not predictable.
  qs = qs.map((qq) => {
    if (qq.kind !== 'mcq' && qq.kind !== 'scenario') return qq
    const order = shuffle(qq.options.map((_, i) => i), rnd)
    return { ...qq, options: order.map((i) => qq.options[i]), answer: order.indexOf(qq.answer) }
  })
  return { id: `${spec.kind}-${spec.conceptId ?? spec.category ?? 'all'}-${spec.seed ?? 'r'}`, title, kind: spec.kind, conceptId: spec.conceptId, category: spec.category, questions: qs, seedKey: String(spec.seed ?? '') }
}

export type Answer = number | boolean | number[] | string | null

/** Evaluate an answer. For order: array of indices into `items` in the user's order. For match: array where entry i is the index of the right-hand item chosen for pair i. */
export function evaluate(qq: Question, a: Answer): boolean {
  if (a === null || a === undefined) return false
  switch (qq.kind) {
    case 'mcq': case 'scenario': return a === qq.answer
    case 'tf': return a === qq.answer
    case 'order': {
      if (!Array.isArray(a) || a.length !== qq.items.length) return false
      const years = a.map((i) => qq.items[i]?.year)
      return years.every((y, i) => i === 0 || (years[i - 1] as number) <= (y as number))
    }
    case 'match': return Array.isArray(a) && a.length === qq.pairs.length && a.every((v, i) => qq.pairs[v] !== undefined && qq.pairs[v].right === qq.pairs[i].right)
    case 'recall': {
      if (typeof a !== 'string') return false
      const n = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
      return qq.accept.some((x) => n(x) === n(a))
    }
  }
}

export interface Result { correct: number; total: number; ratio: number; passed: boolean; level: Level | null }
export function score(correct: number, total: number, threshold = PASS_THRESHOLD): Result {
  const ratio = total === 0 ? 0 : correct / total
  const ok = passed(ratio, threshold)
  return { correct, total, ratio, passed: ok, level: ok ? levelFor(ratio) : null }
}
