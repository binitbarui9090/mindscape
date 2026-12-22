import { create } from 'zustand'
import { idb } from '@/services/db'
import { todayKey } from '@/utils/rand'
import { DEFAULT_PREFS, emptyData, type EarnedCard, type JournalEntry, type PersonalData, type Prefs, type Profile, type QuizRecord } from './types'
import { clearApiCache } from '@/services/sources/http'
import { CATEGORY_BY_ID } from '@/data/categories'
import type { CategoryId } from '@/data/types'

const PREFS_KEY = 'mindscape:prefs'
const DATA_KEY = 'personal-data'

function loadPrefs(): Prefs {
  try { return { ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') } } catch { return DEFAULT_PREFS }
}

interface State extends PersonalData {
  ready: boolean
  prefs: Prefs
  hydrate: () => Promise<void>
  setPrefs: (p: Partial<Prefs>) => void
  saveProfile: (p: Partial<Profile> & { name: string }) => void
  markExplored: (id: string) => void
  setRead: (id: string, pct: number) => void
  toggleBookmark: (id: string) => void
  addJournal: (text: string, conceptId?: string) => void
  deleteJournal: (id: string) => void
  recordQuiz: (q: QuizRecord) => void
  addCard: (c: EarnedCard) => void
  touchActive: () => void
  scheduleReview: (id: string, success: boolean) => void
  clearHistory: () => void
  resetProfile: () => void
  exportData: () => string
  importData: (json: string) => { ok: boolean; error?: string }
  deleteEverything: () => Promise<void>
}

const pickData = (s: State): PersonalData => ({
  version: 1, profile: s.profile, explored: s.explored, bookmarks: s.bookmarks, journal: s.journal,
  quizzes: s.quizzes, cards: s.cards, activeDays: s.activeDays, recent: s.recent, review: s.review,
})

let saveTimer: ReturnType<typeof setTimeout> | undefined
let writing = false, queued = false
/** Write immediately (so a navigation right after a change cannot lose it); coalesce writes that arrive while one is in flight. */
const WAL_KEY = 'mindscape:wal'
function persist(get: () => State) {
  const data = pickData(get()); const t = Date.now()
  // Synchronous write-ahead copy: guarantees the change survives an immediate navigation/close. Removed once IndexedDB has it.
  try { localStorage.setItem(WAL_KEY, JSON.stringify({ t, data })) } catch { /* quota: IndexedDB write still happens */ }
  if (writing) { queued = true; return }
  writing = true
  idb.set('kv', DATA_KEY, data).then(() => { try { const w = JSON.parse(localStorage.getItem(WAL_KEY) || 'null'); if (w?.t === t) localStorage.removeItem(WAL_KEY) } catch { /* ignore */ } })
    .catch(() => {}).finally(() => { writing = false; if (queued) { queued = false; persist(get) } })
}
const flushNow = persist
function hookFlush(get: () => State) { void get } // retained for API stability; writes are already immediate

/** Defensive validation of imported/hydrated data: only known fields with the right shapes are kept. */
export function sanitizeData(raw: unknown): PersonalData | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, any>
  const d = emptyData()
  const arr = (v: unknown) => (Array.isArray(v) ? v : [])
  if (r.profile && typeof r.profile.name === 'string') {
    d.profile = { name: r.profile.name.slice(0, 60), avatar: typeof r.profile.avatar === 'string' && r.profile.avatar.startsWith('data:image/') ? r.profile.avatar : undefined, interests: arr(r.profile.interests).filter((x) => typeof x === 'string') as Profile['interests'], createdAt: String(r.profile.createdAt || new Date().toISOString()) }
  }
  if (r.explored && typeof r.explored === 'object') for (const [k, v] of Object.entries<any>(r.explored)) if (v && typeof v.count === 'number') d.explored[k] = { count: v.count, first: String(v.first), last: String(v.last), ...(typeof v.read === 'number' ? { read: Math.max(0, Math.min(100, Math.round(v.read))) } : {}) }
  d.bookmarks = arr(r.bookmarks).filter((x) => typeof x === 'string')
  d.journal = arr(r.journal).filter((j) => j && typeof j.text === 'string' && typeof j.id === 'string').map((j) => ({ id: j.id, conceptId: typeof j.conceptId === 'string' ? j.conceptId : undefined, text: j.text.slice(0, 5000), at: String(j.at) }))
  d.quizzes = arr(r.quizzes).filter((q) => q && typeof q.id === 'string' && typeof q.correct === 'number' && typeof q.total === 'number')
  d.cards = arr(r.cards).filter((c) => c && typeof c.id === 'string' && typeof c.title === 'string' && typeof c.correct === 'number').map((c) => ({
    id: c.id, conceptId: typeof c.conceptId === 'string' ? c.conceptId : undefined, category: typeof c.category === 'string' ? c.category : undefined,
    title: c.title.slice(0, 120), holder: String(c.holder ?? 'Curious Explorer').slice(0, 60), correct: c.correct, total: Math.max(1, Number(c.total) || 1),
    levelId: String(c.levelId ?? 'curious'), levelName: String(c.levelName ?? 'Curious Mind').slice(0, 40), at: String(c.at),
    template: typeof c.template === 'string' && (c.template === 'mixed' || CATEGORY_BY_ID[c.template as CategoryId]) ? c.template : 'mixed',
    ...(c.kind === 'quest' ? { kind: 'quest' as const } : {}),
  }))
  d.activeDays = arr(r.activeDays).filter((x) => typeof x === 'string')
  d.recent = arr(r.recent).filter((x) => typeof x === 'string')
  if (r.review && typeof r.review === 'object') for (const [k, v] of Object.entries<any>(r.review)) if (v && typeof v.due === 'string') d.review[k] = { due: v.due, interval: Number(v.interval) || 1 }
  return d
}

export const useStore = create<State>((set, get) => ({
  ...emptyData(),
  ready: false,
  prefs: loadPrefs(),

  async hydrate() {
    hookFlush(get)
    try {
      let raw = await idb.get<unknown>('kv', DATA_KEY)
      try { const w = JSON.parse(localStorage.getItem(WAL_KEY) || 'null'); if (w?.data) raw = w.data } catch { /* ignore */ } // unflushed newer data wins
      const d = sanitizeData(raw)
      if (d) { set({ ...d }); if (localStorage.getItem(WAL_KEY)) persist(get) }
    } catch { /* storage unavailable: run in-memory */ }
    set({ ready: true })
  },
  setPrefs(p) {
    const prefs = { ...get().prefs, ...p }
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)) } catch { /* ignore */ }
    set({ prefs })
  },
  saveProfile(p) {
    const cur = get().profile
    set({ profile: { name: p.name.trim().slice(0, 40), avatar: p.avatar ?? cur?.avatar, interests: p.interests ?? cur?.interests ?? [], createdAt: cur?.createdAt ?? new Date().toISOString() } })
    persist(get)
  },
  setRead(id, pct) {
    const e = get().explored[id]; const p = Math.max(0, Math.min(100, Math.round(pct)))
    if (!e || p <= (e.read ?? 0)) return
    set({ explored: { ...get().explored, [id]: { ...e, read: p } } }); persist(get)
  },
  markExplored(id) {
    const now = new Date().toISOString(); const e = get().explored[id]
    const recent = [id, ...get().recent.filter((x) => x !== id)].slice(0, 20)
    set({ explored: { ...get().explored, [id]: { count: (e?.count ?? 0) + 1, first: e?.first ?? now, last: now, read: e?.read } }, recent })
    get().touchActive()
  },
  toggleBookmark(id) {
    const b = get().bookmarks
    set({ bookmarks: b.includes(id) ? b.filter((x) => x !== id) : [id, ...b] }); persist(get)
  },
  addJournal(text, conceptId) {
    const t = text.trim(); if (!t) return
    const entry: JournalEntry = { id: crypto.randomUUID(), text: t.slice(0, 5000), conceptId, at: new Date().toISOString() }
    set({ journal: [entry, ...get().journal] }); get().touchActive()
  },
  deleteJournal(id) { set({ journal: get().journal.filter((j) => j.id !== id) }); persist(get) },
  recordQuiz(q) { set({ quizzes: [q, ...get().quizzes].slice(0, 500) }); get().touchActive() },
  addCard(c) { set({ cards: [c, ...get().cards] }); persist(get) },
  touchActive() {
    const k = todayKey(); const d = get().activeDays
    if (!d.includes(k)) set({ activeDays: [...d, k].slice(-400) })
    persist(get)
  },
  scheduleReview(id, success) {
    const cur = get().review[id]
    const interval = success ? Math.min(60, Math.max(1, Math.round((cur?.interval ?? 0.5) * 2))) : 1
    const due = new Date(Date.now() + interval * 86400_000).toISOString()
    set({ review: { ...get().review, [id]: { due, interval } } }); persist(get)
  },
  clearHistory() { set({ explored: {}, recent: [], quizzes: [], review: {}, activeDays: [] }); persist(get) },
  resetProfile() { set({ profile: null }); persist(get) },
  exportData() { return JSON.stringify({ app: 'MINDSCAPE', exportedAt: new Date().toISOString(), data: pickData(get()) }, null, 2) },
  importData(json) {
    try {
      const parsed = JSON.parse(json)
      const d = sanitizeData(parsed?.data ?? parsed)
      if (!d) return { ok: false, error: 'This file does not look like a MINDSCAPE export.' }
      set({ ...d }); persist(get)
      return { ok: true }
    } catch { return { ok: false, error: 'Could not read the file (invalid JSON).' } }
  },
  async deleteEverything() {
    queued = false
    await idb.destroy()
    try { localStorage.removeItem(PREFS_KEY); localStorage.removeItem(WAL_KEY) } catch { /* ignore */ }
    await clearApiCache().catch(() => {})
    set({ ...emptyData(), prefs: DEFAULT_PREFS })
  },
}))
