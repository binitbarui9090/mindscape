import { describe, it, expect, beforeEach } from 'vitest'
import { useStore, sanitizeData } from '@/store'
import { emptyData } from '@/store/types'
import { idb } from '@/services/db'

beforeEach(async () => { await useStore.getState().deleteEverything(); localStorage.clear() })
const wait = (ms = 300) => new Promise((r) => setTimeout(r, ms))

describe('local-first persistence', () => {
  it('persists profile, bookmarks and cards to IndexedDB and rehydrates', async () => {
    const s = useStore.getState()
    s.saveProfile({ name: 'Kevin', interests: ['physics'] }); s.toggleBookmark('dna'); s.markExplored('dna')
    s.addCard({ id: 'c1', title: 'DNA', holder: 'Kevin', correct: 9, total: 10, levelId: 'explorer', levelName: 'Knowledge Explorer', at: new Date().toISOString(), template: 'biology' })
    await wait()
    useStore.setState({ ...emptyData(), ready: false })
    await useStore.getState().hydrate()
    const n = useStore.getState()
    expect(n.profile?.name).toBe('Kevin'); expect(n.bookmarks).toContain('dna'); expect(n.cards[0].title).toBe('DNA'); expect(n.explored.dna.count).toBe(1)
  })
  it('exports and re-imports data', async () => {
    const s = useStore.getState(); s.saveProfile({ name: 'Ada' }); s.addJournal('hello', 'dna')
    const json = s.exportData()
    await s.deleteEverything(); expect(useStore.getState().profile).toBeNull()
    expect(useStore.getState().importData(json).ok).toBe(true)
    expect(useStore.getState().profile?.name).toBe('Ada'); expect(useStore.getState().journal[0].text).toBe('hello')
  })
  it('rejects garbage imports without changing state', () => {
    const s = useStore.getState(); s.saveProfile({ name: 'Keep' })
    expect(s.importData('not json').ok).toBe(false); expect(s.importData('123').ok).toBe(false)
    expect(useStore.getState().profile?.name).toBe('Keep')
  })
  it('sanitises hostile imported data', () => {
    const d = sanitizeData({ profile: { name: 'x'.repeat(500), avatar: 'javascript:alert(1)' }, bookmarks: [1, 'ok'], journal: [{ id: 'a', text: 5 }], cards: 'nope' })!
    expect(d.profile!.name.length).toBe(60); expect(d.profile!.avatar).toBeUndefined(); expect(d.bookmarks).toEqual(['ok']); expect(d.journal).toEqual([]); expect(d.cards).toEqual([])
  })
  it('delete everything wipes storage', async () => {
    const s = useStore.getState(); s.saveProfile({ name: 'Gone' }); await wait()
    await s.deleteEverything()
    expect(await idb.get('kv', 'personal-data')).toBeUndefined(); expect(useStore.getState().profile).toBeNull()
  })
  it('reset profile and clear history are scoped', () => {
    const s = useStore.getState(); s.saveProfile({ name: 'A' }); s.markExplored('dna'); s.toggleBookmark('dna')
    s.clearHistory(); expect(useStore.getState().explored).toEqual({}); expect(useStore.getState().bookmarks).toContain('dna'); expect(useStore.getState().profile?.name).toBe('A')
    s.resetProfile(); expect(useStore.getState().profile).toBeNull(); expect(useStore.getState().bookmarks).toContain('dna')
  })
})
