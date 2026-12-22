import { describe, it, expect } from 'vitest'
import { CONCEPTS, EDGES, validateDataset, neighbours } from '@/data'
import { CATEGORIES } from '@/data/categories'
import { searchConcepts } from '@/services/search'

describe('dataset', () => {
  it('has no integrity errors', () => { expect(validateDataset()).toEqual([]) })
  it('covers all 12 categories with at least 4 concepts', () => {
    for (const c of CATEGORIES) expect(CONCEPTS.filter((x) => x.category === c.id).length).toBeGreaterThanOrEqual(4)
  })
  it('every concept has sources with URLs, questions and relations', () => {
    for (const c of CONCEPTS) {
      expect(c.sources.every((s) => s.url.startsWith('https://'))).toBe(true)
      expect(c.questions.length).toBeGreaterThanOrEqual(3)
      expect(c.related.length).toBeGreaterThanOrEqual(3)
      expect(c.facts.length).toBeGreaterThanOrEqual(2)
      expect(c.provenance).toBe('ai-assisted')
      expect(c.verifiedAt).toBeUndefined() // we never claim verification we have not done
    }
  })
  it('graph edges are symmetric via neighbours()', () => {
    for (const e of EDGES.slice(0, 20)) expect(neighbours(e.to).some((n) => n.id === e.from)).toBe(true)
  })
  it('every concept is connected to the graph', () => { for (const c of CONCEPTS) expect(neighbours(c.id).length).toBeGreaterThan(0) })
  it('question ids are unique', () => {
    const ids = CONCEPTS.flatMap((c) => c.questions.map((q) => q.id)); expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('search', () => {
  it('finds black holes first for "black hole"', () => { expect(searchConcepts('black hole')[0].concept.id).toBe('black-holes') })
  it('matches contributors and is accent-insensitive', () => { expect(searchConcepts('schrodinger').some((h) => h.concept.id === 'quantum-mechanics')).toBe(true) })
  it('returns nothing for empty or gibberish', () => { expect(searchConcepts('')).toEqual([]); expect(searchConcepts('zzzqqqxxx')).toEqual([]) })
})
