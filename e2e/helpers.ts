import { expect, type Page } from '@playwright/test'
import { CONCEPT_BY_ID } from '../src/data/index'
import type { Question } from '../src/data/types'

/** Stub every external knowledge host so tests are deterministic and offline; record what would have been requested. */
export async function stubNetwork(page: Page) {
  const external: string[] = []
  await page.route(/^https?:\/\/(?!localhost)/, async (route) => {
    const url = route.request().url(); external.push(url)
    if (url.includes('wikipedia.org/api/rest_v1/page/summary')) {
      return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ title: 'Stub', extract: 'Stubbed Wikipedia extract for tests.', content_urls: { desktop: { page: 'https://en.wikipedia.org/wiki/Stub' } } }) })
    }
    return route.fulfill({ status: 503, headers: { 'access-control-allow-origin': '*' }, body: '' }) // simulate unavailable services
  })
  return external
}

export function collectConsoleErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message))
  page.on('console', (m) => {
    if (m.type() !== 'error') return
    const t = m.text()
    if (/Failed to load resource/.test(t)) return // stubbed 503s from external hosts are expected
    errors.push(t)
  })
  return errors
}

export const noHScroll = async (page: Page) => {
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(over, 'horizontal overflow (px)').toBeLessThanOrEqual(1)
}

/** Answer the current question correctly (or deliberately wrong) using the source dataset as ground truth. */
export async function answerCurrent(page: Page, conceptId: string, correct: boolean) {
  const prompt = (await page.locator('#q-prompt').innerText()).trim()
  const c = CONCEPT_BY_ID[conceptId]
  const orderMatch = /Put these developments in (.+?) in chronological order/.exec(prompt)
  const matchMatch = /Match each person to their contribution to (.+?)\./.exec(prompt)
  const q: Question | undefined = c.questions.find((x) => x.prompt === prompt)
  if (prompt.startsWith('This map shows')) {
    const want = correct ? c.title : (await page.locator('.opt').allInnerTexts()).map((t) => t.replace(/^[A-D]\s*/, '').trim()).find((t) => t !== c.title)!
    await page.locator('.opt', { hasText: want }).first().click()
  } else if (q?.kind === 'mcq' || q?.kind === 'scenario') {
    const want = correct ? q.options[q.answer] : q.options.find((_, i) => i !== q.answer)!
    await page.locator('.opt', { hasText: want }).first().click()
  } else if (q?.kind === 'tf') {
    await page.locator('.opt', { hasText: (correct ? q.answer : !q.answer) ? 'True' : 'False' }).click()
  } else if (orderMatch) {
    const years = (txt: string) => c.history.find((h) => txt.startsWith(h.text.slice(0, 30)))!.year
    for (let pass = 0; pass < 8; pass++) {
      const items = await page.locator('.order-list .txt').allInnerTexts()
      const ys = items.map(years)
      const target = correct ? [...ys].sort((a, b) => a - b) : [...ys].sort((a, b) => b - a)
      const bad = ys.findIndex((y, i) => y !== target[i])
      if (bad === -1) break
      const from = ys.indexOf(target[bad]); // move up until in place
      for (let k = from; k > bad; k--) await page.getByRole('button', { name: /^Move up/ }).nth(k).click()
    }
    await page.getByRole('button', { name: 'Check order' }).click()
  } else if (matchMatch) {
    const rows = page.locator('.match-row')
    const n = await rows.count()
    for (let i = 0; i < n; i++) {
      const left = (await rows.nth(i).locator('strong').innerText()).trim()
      const seen = new Set<string>(); const roles = c.contributors.filter((x) => { if (x.role.length >= 60 || seen.has(x.role)) return false; seen.add(x.role); return true }).slice(0, 3)
      const idx = roles.findIndex((r) => r.name === left)
      const wrongIdx = (idx + 1) % n
      await rows.nth(i).locator('select').selectOption({ label: roles[correct ? idx : wrongIdx].role })
    }
    await page.getByRole('button', { name: 'Check matches' }).click()
  } else throw new Error('Unhandled question: ' + prompt)
  const fb = (await page.locator('.feedback').innerText()).replace(/\n/g, ' ')
  await page.getByRole('button', { name: /Continue/ }).click()
  return { prompt, fb }
}

export async function completeTopic(page: Page, conceptId: string, correctCount: number | 'all') {
  const total = await page.locator('.note', { hasText: /Question 1 of/ }).innerText().then((t) => Number(/of (\d+)/.exec(t)![1]))
  for (let i = 0; i < total; i++) {
    const want = correctCount === 'all' ? true : i < correctCount
    const r = await answerCurrent(page, conceptId, want)
    expect(r.fb.startsWith(want ? '✓' : '✗'), `${r.prompt} -> ${r.fb}`).toBe(true)
  }
  return total
}
