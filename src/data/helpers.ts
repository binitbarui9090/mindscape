import type { CategoryId, Concept, MCQ, TF, Question, SourceRef, Contributor, HistoryEvent, Relation, Section, Difficulty } from './types'

export const wikiSource = (title: string, display = title): SourceRef => ({
  provider: 'Wikipedia',
  title: display,
  url: `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`,
  license: 'CC BY-SA 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
})

/** Compact authoring helpers for the curated dataset. */
export const q = {
  mcq: (conceptId: string, n: number, prompt: string, options: string[], answer: number, explanation: string, difficulty: Difficulty = 1): MCQ =>
    ({ id: `${conceptId}-q${n}`, conceptId, kind: 'mcq', prompt, options, answer, explanation, difficulty }),
  tf: (conceptId: string, n: number, prompt: string, answer: boolean, explanation: string, difficulty: Difficulty = 1): TF =>
    ({ id: `${conceptId}-q${n}`, conceptId, kind: 'tf', prompt, answer, explanation, difficulty }),
}

export interface ConceptInput {
  id: string; title: string; category: CategoryId; subcategory?: string
  intro: string; eli5: string
  understanding: [string, string][]
  deepDive: [string, string][]
  why: string
  history: [number, string][]
  contributors: [string, string, string?][]
  facts: string[]
  related: [string, string][]
  wiki?: string
  extraSources?: SourceRef[]
  questions: (id: string) => Question[]
}

const sec = (a: [string, string][]): Section[] => a.map(([heading, body]) => ({ heading, body }))

export function defineConcept(c: ConceptInput): Concept {
  return {
    id: c.id, title: c.title, category: c.category, subcategory: c.subcategory,
    intro: c.intro, eli5: c.eli5,
    understanding: sec(c.understanding), deepDive: sec(c.deepDive),
    whyItMatters: c.why,
    history: c.history.map(([year, text]): HistoryEvent => ({ year, text })),
    contributors: c.contributors.map(([name, role, years]): Contributor => ({ name, role, years })),
    facts: c.facts,
    related: c.related.map(([id, why]): Relation => ({ id, why })),
    wiki: c.wiki ?? c.title,
    sources: [wikiSource(c.wiki ?? c.title, c.title), ...(c.extraSources ?? [])],
    questions: c.questions(c.id),
    // Text is written with AI assistance; the cited sources are where to verify it.
    provenance: 'ai-assisted',
    // No human verification has been recorded yet: verifiedAt stays unset on purpose.
  }
}
