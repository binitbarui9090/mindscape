import type { Concept, GraphEdge, CategoryId } from './types'
import { physics } from './concepts/physics'
import { astronomy } from './concepts/astronomy'
import { mathematics } from './concepts/mathematics'
import { biology } from './concepts/biology'
import { psychology } from './concepts/psychology'
import { philosophy } from './concepts/philosophy'
import { history } from './concepts/history'
import { technology } from './concepts/technology'
import { geography } from './concepts/geography'
import { economics } from './concepts/economics'
import { art } from './concepts/art'
import { literature } from './concepts/literature'

import { more } from './concepts/more'
import { more2 } from './concepts/more2'
import { SCENARIOS } from './scenarios'

export const CONCEPTS: Concept[] = [
  ...physics, ...astronomy, ...mathematics, ...biology, ...psychology, ...philosophy,
  ...history, ...technology, ...geography, ...economics, ...art, ...literature, ...more, ...more2,
]

// Attach hand-written scenario questions to their concepts.
for (const sc of SCENARIOS) CONCEPTS.find((c) => c.id === sc.conceptId)?.questions.push(sc)

export const CONCEPT_BY_ID: Record<string, Concept> = Object.fromEntries(CONCEPTS.map((c) => [c.id, c]))
export const getConcept = (id: string) => CONCEPT_BY_ID[id]
export const conceptsIn = (cat: CategoryId) => CONCEPTS.filter((c) => c.category === cat)

/** Undirected edge list derived from `related` (deduplicated, both directions kept as one edge). */
export function buildEdges(): GraphEdge[] {
  const seen = new Set<string>()
  const edges: GraphEdge[] = []
  for (const c of CONCEPTS) {
    for (const r of c.related) {
      if (!CONCEPT_BY_ID[r.id]) continue
      const key = [c.id, r.id].sort().join('|')
      if (seen.has(key)) continue
      seen.add(key)
      edges.push({ from: c.id, to: r.id, why: r.why })
    }
  }
  return edges
}
export const EDGES = buildEdges()

/** Neighbours with relationship text, regardless of which side declared the relation. */
export function neighbours(id: string): { id: string; why: string }[] {
  const out: { id: string; why: string }[] = []
  for (const e of EDGES) {
    if (e.from === id) out.push({ id: e.to, why: e.why })
    else if (e.to === id) out.push({ id: e.from, why: e.why })
  }
  return out
}

/** Validate dataset integrity — used by tests and at dev time. */
export function validateDataset(): string[] {
  const errs: string[] = []
  const ids = new Set<string>()
  for (const c of CONCEPTS) {
    if (ids.has(c.id)) errs.push(`duplicate id ${c.id}`)
    ids.add(c.id)
    for (const r of c.related) if (!CONCEPT_BY_ID[r.id]) errs.push(`${c.id}: unknown related "${r.id}"`)
    for (const qq of c.questions) {
      if ((qq.kind === 'mcq' || qq.kind === 'scenario') && (qq.answer < 0 || qq.answer >= qq.options.length)) errs.push(`${qq.id}: bad answer index`)
    }
    if (c.sources.length === 0) errs.push(`${c.id}: no sources`)
  }
  return errs
}
