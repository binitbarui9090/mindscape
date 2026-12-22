import { todayKey } from './rand'

export function streak(days: string[], today = new Date()): number {
  const set = new Set(days)
  let n = 0
  const d = new Date(today)
  // a streak is still alive if you were active yesterday but not yet today
  if (!set.has(todayKey(d))) d.setDate(d.getDate() - 1)
  while (set.has(todayKey(d))) { n++; d.setDate(d.getDate() - 1) }
  return n
}
export function lastNDays(n: number, today = new Date()): string[] {
  const out: string[] = []
  for (let i = n - 1; i >= 0; i--) { const d = new Date(today); d.setDate(d.getDate() - i); out.push(todayKey(d)) }
  return out
}

export interface DayEvent { kind: 'explored' | 'quiz' | 'card' | 'journal' | 'active'; label: string; to?: string }
export interface DayActivity { count: number; events: DayEvent[] }
type ActivitySource = Pick<import('@/store/types').PersonalData, 'explored' | 'quizzes' | 'cards' | 'journal' | 'activeDays'>
const dayOf = (iso: string) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? null : todayKey(d) }

/** Everything the learner did, bucketed by local calendar day (the data behind the profile heatmap). */
export function activityByDay(d: ActivitySource, title: (id: string) => string = (id) => id): Record<string, DayActivity> {
  const out: Record<string, DayActivity> = {}
  const add = (day: string | null, e: DayEvent) => { if (!day) return; (out[day] ??= { count: 0, events: [] }); out[day].count++; out[day].events.push(e) }
  for (const [id, e] of Object.entries(d.explored)) add(dayOf(e.first), { kind: 'explored', label: `Explored ${title(id)}`, to: `/concept/${id}` })
  for (const q of d.quizzes) add(dayOf(q.at), { kind: 'quiz', label: `${q.passed ? 'Passed' : 'Attempted'} ${q.title} (${q.correct}/${q.total})`, to: q.conceptId ? `/play/topic/${q.conceptId}` : undefined })
  for (const c of d.cards) add(dayOf(c.at), { kind: 'card', label: `Earned the ${c.title} card · ${c.levelName}`, to: `/cards/${encodeURIComponent(c.id)}` })
  for (const j of d.journal) add(dayOf(j.at), { kind: 'journal', label: 'Wrote a journal note', to: '/journal' })
  // days with activity we have no richer record of (e.g. revisits) still count once
  for (const k of d.activeDays) if (!out[k]) add(k, { kind: 'active', label: 'Spent time learning' })
  return out
}

/** Heat level 0–4 for a day's count (GitHub-style buckets). */
export const heatLevel = (n: number) => (n <= 0 ? 0 : n === 1 ? 1 : n <= 3 ? 2 : n <= 5 ? 3 : 4)

/** Weeks (Sunday-first columns) covering the last `weeks` weeks up to and including today; days after today are null. */
export function heatWeeks(weeks = 53, today = new Date()): (string | null)[][] {
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const start = new Date(end); start.setDate(start.getDate() - end.getDay() - (weeks - 1) * 7)
  const cols: (string | null)[][] = []
  for (let w = 0; w < weeks; w++) {
    const col: (string | null)[] = []
    for (let dd = 0; dd < 7; dd++) { const d = new Date(start); d.setDate(start.getDate() + w * 7 + dd); col.push(d > end ? null : todayKey(d)) }
    cols.push(col)
  }
  return cols
}
