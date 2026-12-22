import type { CategoryId } from '@/data/types'

export interface Profile { name: string; avatar?: string; interests: CategoryId[]; createdAt: string }
export interface QuizRecord { id: string; title: string; conceptId?: string; category?: CategoryId; kind: string; correct: number; total: number; passed: boolean; at: string; missed: string[] }
export interface EarnedCard { id: string; conceptId?: string; category?: CategoryId; title: string; holder: string; correct: number; total: number; levelId: string; levelName: string; at: string; template: CategoryId | 'mixed'; /** 'quest' = finished the guided quest (no scored challenge yet); default = passed a challenge */ kind?: 'quest' | 'challenge' }
export interface JournalEntry { id: string; conceptId?: string; text: string; at: string }
export interface Explored { count: number; first: string; last: string; /** furthest reading position, 0–100 */ read?: number }

export interface PersonalData {
  version: 1
  profile: Profile | null
  explored: Record<string, Explored>
  bookmarks: string[]
  journal: JournalEntry[]
  quizzes: QuizRecord[]
  cards: EarnedCard[]
  activeDays: string[] // YYYY-MM-DD days with any learning activity
  recent: string[]
  /** spaced-review: concept id -> { due, interval days } */
  review: Record<string, { due: string; interval: number }>
}

export interface Prefs { motion: 'system' | 'reduce' | 'full'; lowData: boolean; liveSources: boolean; theme: 'system' | 'light' | 'dark' }
export const DEFAULT_PREFS: Prefs = { motion: 'system', lowData: false, liveSources: true, theme: 'system' }

export const emptyData = (): PersonalData => ({ version: 1, profile: null, explored: {}, bookmarks: [], journal: [], quizzes: [], cards: [], activeDays: [], recent: [], review: {} })
