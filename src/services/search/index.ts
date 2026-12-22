import { CONCEPTS } from '@/data'
import { CATEGORY_BY_ID } from '@/data/categories'
import type { Concept } from '@/data/types'

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

export interface SearchHit { concept: Concept; score: number }

/** Lightweight weighted local search over the curated dataset. */
export function searchConcepts(query: string, limit = 8): SearchHit[] {
  const q = norm(query.trim())
  if (!q) return []
  const terms = q.split(/\s+/).filter(Boolean)
  const hits: SearchHit[] = []
  for (const c of CONCEPTS) {
    const title = norm(c.title)
    const cat = norm(CATEGORY_BY_ID[c.category].name)
    const sub = norm(c.subcategory ?? '')
    const body = norm([c.intro, ...c.facts, ...c.contributors.map((x) => x.name)].join(' '))
    let score = 0
    for (const t of terms) {
      if (title === t) score += 12
      else if (title.startsWith(t)) score += 8
      else if (title.includes(t)) score += 6
      if (cat.includes(t) || sub.includes(t)) score += 3
      if (c.id.includes(t)) score += 2
      if (body.includes(t)) score += 1.5
    }
    if (title.includes(q)) score += 6
    if (score > 0) hits.push({ concept: c, score })
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit)
}
