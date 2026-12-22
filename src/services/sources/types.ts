import type { SourceRef } from '@/data/types'

/** Normalised result every provider maps into, keeping its own attribution. */
export interface KnowledgeItem {
  provider: string
  kind: 'article' | 'paper' | 'image' | 'entity' | 'book' | 'artifact'
  title: string
  summary?: string
  imageUrl?: string
  url: string
  author?: string
  date?: string
  source: SourceRef
}

export interface ProviderInfo {
  id: string
  name: string
  homepage: string
  docs: string
  auth: string // human-readable
  rateLimit: string
  license: string
  status: 'integrated' | 'optional'
  notes: string
}
