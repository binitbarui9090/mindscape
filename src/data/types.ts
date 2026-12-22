export type CategoryId =
  | 'physics' | 'astronomy' | 'mathematics' | 'biology' | 'psychology' | 'philosophy'
  | 'history' | 'technology' | 'geography' | 'economics' | 'art' | 'literature'

export interface Category {
  id: CategoryId
  name: string
  tagline: string
  hue: number // HSL hue used for graph nodes, cards, accents
  glyph: string // single unicode glyph used as an emblem
  subcategories: string[]
}

export type Provenance = 'curated' | 'sourced' | 'ai-assisted'

export interface SourceRef {
  provider: string // e.g. "Wikipedia"
  title: string
  url: string
  license?: string
  licenseUrl?: string
  retrievedAt?: string // ISO date
  verifiedAt?: string // ISO date of last human verification of the link/claims
}

export interface Contributor { name: string; role: string; years?: string }
export interface HistoryEvent { year: number; label?: string; text: string }
export interface Relation { id: string; why: string }

export interface Section { heading: string; body: string }

export type QuestionKind = 'mcq' | 'tf' | 'order' | 'match' | 'recall' | 'scenario'
export type Difficulty = 1 | 2 | 3

interface QBase { id: string; conceptId: string; difficulty: Difficulty; explanation: string; kind: QuestionKind; prompt: string }
export interface MCQ extends QBase { kind: 'mcq' | 'scenario'; options: string[]; answer: number; /** render the connection map of this concept (centre hidden) above the options */ visualOf?: string }
export interface TF extends QBase { kind: 'tf'; answer: boolean }
export interface OrderQ extends QBase { kind: 'order'; items: { text: string; year: number }[] } // answer = ascending year
export interface MatchQ extends QBase { kind: 'match'; pairs: { left: string; right: string }[] }
export interface RecallQ extends QBase { kind: 'recall'; accept: string[]; hint?: string }
export type Question = MCQ | TF | OrderQ | MatchQ | RecallQ

export interface Concept {
  id: string
  title: string
  category: CategoryId
  subcategory?: string
  /** Short engaging introduction */
  intro: string
  /** Simplified explanation (Explain Like I'm Five) */
  eli5: string
  understanding: Section[]
  deepDive: Section[]
  whyItMatters: string
  history: HistoryEvent[]
  contributors: Contributor[]
  facts: string[]
  related: Relation[]
  /** Wikipedia article title used for live enrichment (images, extracts) */
  wiki: string
  /** NASA/Commons etc. search keyword override */
  keywords?: string[]
  sources: SourceRef[]
  questions: Question[]
  provenance: Provenance
  retrievedAt?: string
  verifiedAt?: string
}

export interface GraphEdge { from: string; to: string; why: string }
