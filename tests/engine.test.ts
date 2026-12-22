import { describe, it, expect } from 'vitest'
import { buildChallenge, evaluate, score, levelFor, passed, PASS_THRESHOLD, generatedQuestions } from '@/features/challenges/engine'
import { CONCEPT_BY_ID, CONCEPTS } from '@/data'
import type { OrderQ, MatchQ, RecallQ } from '@/data/types'

describe('scoring and thresholds', () => {
  it('passes at exactly 80% and fails below', () => {
    expect(PASS_THRESHOLD).toBe(0.8)
    expect(score(8, 10).passed).toBe(true)
    expect(score(7, 10).passed).toBe(false)
    expect(score(4, 5).passed).toBe(true)
    expect(score(3, 4).passed).toBe(false)
    expect(passed(0.79999)).toBe(false)
  })
  it('failed attempts get no level (so no card)', () => { expect(score(3, 10).level).toBeNull(); expect(score(7, 10).level).toBeNull() })
  it('maps ratio to achievement levels', () => {
    expect(levelFor(0.8)?.name).toBe('Curious Mind'); expect(levelFor(0.9)?.name).toBe('Knowledge Explorer')
    expect(levelFor(0.95)?.name).toBe('Deep Thinker'); expect(levelFor(1)?.name).toBe('Master Explorer'); expect(levelFor(0.5)).toBeNull()
  })
  it('handles an empty challenge safely', () => { expect(score(0, 0).passed).toBe(false) })
})

describe('evaluation', () => {
  it('mcq / tf', () => {
    const c = CONCEPT_BY_ID['black-holes']; const mcq = c.questions.find((q) => q.kind === 'mcq')!; const tf = c.questions.find((q) => q.kind === 'tf')!
    if (mcq.kind === 'mcq') { expect(evaluate(mcq, mcq.answer)).toBe(true); expect(evaluate(mcq, (mcq.answer + 1) % mcq.options.length)).toBe(false) }
    if (tf.kind === 'tf') { expect(evaluate(tf, tf.answer)).toBe(true); expect(evaluate(tf, !tf.answer)).toBe(false) }
    expect(evaluate(mcq, null)).toBe(false)
  })
  it('order questions accept only chronological order', () => {
    const q = generatedQuestions(CONCEPT_BY_ID['quantum-mechanics']).find((x) => x.kind === 'order') as OrderQ
    expect(q).toBeTruthy()
    const asc = q.items.map((_, i) => i).sort((a, b) => q.items[a].year - q.items[b].year)
    expect(evaluate(q, asc)).toBe(true); expect(evaluate(q, [...asc].reverse())).toBe(false)
  })
  it('match questions', () => {
    const q = generatedQuestions(CONCEPT_BY_ID['quantum-mechanics']).find((x) => x.kind === 'match') as MatchQ
    expect(evaluate(q, q.pairs.map((_, i) => i))).toBe(true); expect(evaluate(q, [1, 0, 2])).toBe(false)
  })
  it('recall is forgiving about case and punctuation', () => {
    const q: RecallQ = { id: 'r', conceptId: 'x', kind: 'recall', prompt: '', explanation: '', difficulty: 1, accept: ['Max Planck'] }
    expect(evaluate(q, 'max  planck!')).toBe(true); expect(evaluate(q, 'Einstein')).toBe(false)
  })
})

describe('challenge builder', () => {
  it('topic challenge uses only that concept\'s questions', () => {
    const ch = buildChallenge({ kind: 'topic', conceptId: 'dna', seed: 1 })
    expect(ch.questions.length).toBeGreaterThanOrEqual(4); expect(ch.questions.every((q) => q.conceptId === 'dna')).toBe(true)
  })
  it('is deterministic per seed and differs across seeds', () => {
    const a = buildChallenge({ kind: 'daily', seed: 7 }), b = buildChallenge({ kind: 'daily', seed: 7 }), c = buildChallenge({ kind: 'daily', seed: 8 })
    expect(a.questions.map((q) => q.id)).toEqual(b.questions.map((q) => q.id)); expect(a.questions.map((q) => q.id)).not.toEqual(c.questions.map((q) => q.id))
  })
  it('shuffling options keeps the correct answer correct', () => {
    for (let seed = 0; seed < 30; seed++) for (const q of buildChallenge({ kind: 'mixed', seed, size: 30 }).questions) {
      if (q.kind === 'mcq' || q.kind === 'scenario') {
        const orig = CONCEPT_BY_ID[q.conceptId].questions.find((x) => x.id === q.id) ?? generatedQuestions(CONCEPT_BY_ID[q.conceptId]).find((x) => x.id === q.id)!
        if (orig.kind === 'mcq' || orig.kind === 'scenario') expect(q.options[q.answer]).toBe(orig.options[orig.answer])
      }
    }
  })
  it('category challenge draws from that category', () => {
    const ch = buildChallenge({ kind: 'category', category: 'art', seed: 3 })
    expect(ch.questions.every((q) => CONCEPT_BY_ID[q.conceptId].category === 'art')).toBe(true)
  })
  it('every concept can produce a topic challenge that is passable', () => {
    for (const c of CONCEPTS) { const ch = buildChallenge({ kind: 'topic', conceptId: c.id, seed: 5 }); expect(ch.questions.length).toBeGreaterThanOrEqual(4) }
  })
})

describe('generated questions are unambiguous', () => {
  it('match questions never contain duplicate role texts', () => {
    for (const c of CONCEPTS) for (const q of generatedQuestions(c)) if (q.kind === 'match') {
      const rights = q.pairs.map((p) => p.right); expect(new Set(rights).size, c.id).toBe(rights.length)
    }
  })
  it('order questions never contain duplicate years', () => {
    for (const c of CONCEPTS) for (const q of generatedQuestions(c)) if (q.kind === 'order') {
      const ys = q.items.map((i) => i.year); expect(new Set(ys).size, c.id).toBe(ys.length)
    }
  })
})

describe('visual and recall questions', () => {
  it('visual question: correct option is the concept, distractors are not its neighbours', async () => {
    const { neighbours } = await import('@/data')
    for (const c of CONCEPTS) {
      const v = generatedQuestions(c).find((q) => q.id.endsWith('gen-visual'))
      if (!v || v.kind !== 'mcq') continue
      expect(v.options[v.answer]).toBe(c.title)
      const nb = new Set(neighbours(c.id).map((n) => CONCEPT_BY_ID[n.id].title))
      v.options.forEach((o, i) => { if (i !== v.answer) expect(nb.has(o)).toBe(false) })
      expect(new Set(v.options).size).toBe(4)
    }
  })
  it('recall questions accept the surname and are only generated on request', () => {
    const c = CONCEPT_BY_ID['quantum-mechanics']
    expect(generatedQuestions(c).some((q) => q.kind === 'recall')).toBe(false)
    const r = generatedQuestions(c, { recall: true }).find((q) => q.kind === 'recall')!
    if (r.kind === 'recall') { expect(evaluate(r, r.accept[1])).toBe(true); expect(evaluate(r, 'nobody')).toBe(false) }
  })
  it('scenario questions are attached and valid', () => {
    const sc = CONCEPTS.flatMap((c) => c.questions).filter((q) => q.kind === 'scenario')
    expect(sc.length).toBeGreaterThanOrEqual(10)
    for (const q of sc) if (q.kind === 'scenario') expect(q.options[q.answer]).toBeTruthy()
  })
})

import { activityByDay, heatLevel, heatWeeks } from '@/utils/progress'
describe('profile activity heatmap', () => {
  it('buckets exploring, quizzes, cards and journal notes by local day', () => {
    const d = (day: string) => new Date(`${day}T12:00:00`).toISOString()
    const a = activityByDay({
      explored: { dna: { count: 2, first: d('2026-03-02'), last: d('2026-03-05') } },
      quizzes: [{ id: 'q', title: 'DNA Challenge', correct: 9, total: 10, passed: true, at: d('2026-03-02'), kind: 'topic', missed: [] }],
      cards: [{ id: 'c', title: 'DNA', holder: 'K', correct: 9, total: 10, levelId: 'explorer', levelName: 'Knowledge Explorer', at: d('2026-03-02'), template: 'biology' }],
      journal: [{ id: 'j', text: 'hi', at: d('2026-03-04') }], activeDays: ['2026-03-02', '2026-03-09'],
    })
    expect(a['2026-03-02'].count).toBe(3)            // explored + quiz + card; the activeDays entry is not double-counted
    expect(a['2026-03-04'].events[0].kind).toBe('journal')
    expect(a['2026-03-09'].events[0].kind).toBe('active')
    expect(a['2026-03-05']).toBeUndefined()           // a later revisit is not a new event
  })
  it('heat levels and the week grid', () => {
    expect([0, 1, 2, 3, 4, 5, 6, 40].map(heatLevel)).toEqual([0, 1, 2, 2, 3, 3, 4, 4])
    const w = heatWeeks(53, new Date(2026, 2, 11))   // Wed 11 Mar 2026
    expect(w).toHaveLength(53); expect(w.every((c) => c.length === 7)).toBe(true)
    const days = w.flat().filter(Boolean) as string[]
    expect(days.at(-1)).toBe('2026-03-11'); expect(new Set(days).size).toBe(days.length)
    expect(w.at(-1)!.slice(4)).toEqual([null, null, null])  // Thu–Sat of the current week are in the future
    expect(new Date(w[0][0]! + 'T00:00').getDay()).toBe(0)
  })
})
