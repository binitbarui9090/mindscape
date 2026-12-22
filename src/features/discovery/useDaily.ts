import { useMemo } from 'react'
import { CONCEPTS, EDGES, CONCEPT_BY_ID } from '@/data'
import { hashString, mulberry32, todayKey, shuffle } from '@/utils/rand'

export function useDaily() {
  return useMemo(() => {
    const key = todayKey()
    const rnd = mulberry32(hashString('mindscape-' + key))
    const concept = CONCEPTS[Math.floor(rnd() * CONCEPTS.length)]
    const fact = concept.facts[Math.floor(rnd() * concept.facts.length)]
    const cross = EDGES.filter((e) => CONCEPT_BY_ID[e.from].category !== CONCEPT_BY_ID[e.to].category)
    const connections = shuffle(cross, rnd).slice(0, 3)
    return { key, concept, fact, connections }
  }, [])
}
