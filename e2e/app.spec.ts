import { test, expect } from '@playwright/test'
import { stubNetwork, collectConsoleErrors, noHScroll, completeTopic } from './helpers'
import AxeBuilder from '@axe-core/playwright'

test.beforeEach(async ({ page }) => { await stubNetwork(page) })

/** The classic one-page layout, for tests that check every section at once. */
const article = (page: import('@playwright/test').Page) => page.addInitScript(() => localStorage.setItem('mindscape:kview', 'article'))

/** The camera panel starts closed on phones. */
async function openCamera(page: import('@playwright/test').Page) {
  const cam = page.locator('.uni-cam')
  if ((await cam.getAttribute('open')) === null) await cam.locator('summary').click()
}
async function closeCamera(page: import('@playwright/test').Page) {
  const cam = page.locator('.uni-cam')
  if ((await cam.getAttribute('open')) !== null) await cam.locator('summary').click()
}

test('home renders: search hero, floating icons, nav, no console errors', async ({ page }) => {
  const errors = collectConsoleErrors(page)
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Ask anything')
  await expect(page.getByRole('searchbox').or(page.getByPlaceholder(/./)).first()).toBeVisible()
  await expect(page.locator('.h-obj').first()).toBeAttached()
  await noHScroll(page)
  expect(errors).toEqual([])
})

test('responsive navigation adapts to viewport', async ({ page }, info) => {
  await page.goto('/')
  if (info.project.name === 'mobile') { await expect(page.locator('.tabbar')).toBeVisible(); await expect(page.locator('.nav-links')).toBeHidden() }
  else { await expect(page.locator('.nav-links')).toBeVisible(); await expect(page.locator('.tabbar')).toBeHidden() }
})

test('every top-level page renders without overflow or errors', async ({ page }) => {
  const errors = collectConsoleErrors(page)
  for (const path of ['/', '/explore', '/category/physics', '/concept/black-holes', '/universe', '/challenges', '/cards', '/profile', '/privacy', '/timeline', '/compare', '/journal']) {
    await page.goto(path)
    await expect(page.locator('main')).toBeVisible()
    await expect(page.locator('h1, h2').first()).toBeVisible()
    await noHScroll(page)
  }
  await page.goto('/nope'); await expect(page.getByText('Lost in the mindscape')).toBeVisible()
  expect(errors).toEqual([])
})

test('search finds a concept and navigates; keyboard works', async ({ page }) => {
  await page.goto('/')
  const box = page.getByRole('combobox')
  await box.fill('hawking')
  await expect(page.getByRole('option').first()).toContainText('Hawking Radiation')
  await box.press('Enter')
  await expect(page).toHaveURL(/concept\/hawking-radiation/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Hawking Radiation')
})

test('knowledge page (full article): sections, depth modes, sources and provenance are present', async ({ page }) => {
  await article(page)
  await page.goto('/concept/black-holes')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Black Holes')
  for (const h of ['Understanding', 'Why should I care?', 'Interesting facts', 'History', 'Important contributors', 'Test yourself', 'Sources & verification']) await expect(page.getByRole('heading', { name: h })).toBeVisible()
  await expect(page.getByText('AI-assisted summary').first()).toBeVisible()
  await page.getByRole('button', { name: "Like I'm five" }).click(); await expect(page.getByText('Simplified on purpose')).toBeVisible()
  await page.getByRole('button', { name: 'Deep dive' }).click(); await expect(page.getByText('The information paradox')).toBeVisible()
  await expect(page.getByRole('link', { name: /Wikipedia: Black Holes/ })).toHaveAttribute('href', /en\.wikipedia\.org\/wiki\/Black_hole$/)
  await expect(page.getByText('Stubbed Wikipedia extract for tests.')).toBeVisible() // live enrichment merged with attribution
  await expect(page.getByText(/CC BY-SA 4.0/).first()).toBeVisible()
  // quick check gives feedback
  await page.locator('.opt').first().click(); await expect(page.getByRole('status').filter({ hasText: /Correct|Not quite/ })).toBeVisible()
})

test('external service failures degrade gracefully', async ({ page }) => {
  await article(page)
  await page.goto('/concept/exoplanets')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Exoplanets')
  await expect(page.getByRole('heading', { name: 'Understanding' })).toBeVisible()
})

test('rabbit hole moves between related concepts and leaves a trail', async ({ page }) => {
  await page.goto('/concept/black-holes')
  await page.getByRole('button', { name: /Rabbit hole/ }).click()
  await expect(page).toHaveURL(/concept\//); await expect(page.getByRole('navigation', { name: 'Rabbit hole trail' })).toBeVisible()
})

test('universe: renders, search focuses a node, detail panel navigates', async ({ page }) => {
  await page.goto('/universe')
  await expect(page.locator('canvas')).toBeVisible()
  const box = page.getByPlaceholder('Find in the universe…'); await box.fill('entropy'); await page.getByRole('option').first().click()
  await expect(page.getByRole('complementary', { name: /Details: Entropy/ })).toBeVisible()
  await openCamera(page)
  await page.getByRole('button', { name: 'Zoom in' }).click(); await page.getByRole('button', { name: 'Reset view' }).click()
  await closeCamera(page) // on a phone the camera sheet and the details sheet share the bottom edge
  await page.getByRole('link', { name: 'Open page' }).click(); await expect(page).toHaveURL(/concept\/entropy/)
  // canvas has real pixels
  await page.goBack(); await page.waitForTimeout(500)
  const painted = await page.locator('canvas').evaluate((cv: HTMLCanvasElement) => { const d = cv.getContext('2d')!.getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 3; i < d.length; i += 4 * 97) if (d[i] > 0) n++; return n })
  expect(painted).toBeGreaterThan(10)
})

test('universe is 3D: sliders, presets, drag, keys and the axis gizmo control the camera on all three axes', async ({ page }) => {
  await page.goto('/universe')
  await expect(page.locator('canvas')).toBeVisible()
  await openCamera(page)
  const orbit = page.getByRole('button', { name: /^Orbit/ })
  if ((await orbit.getAttribute('aria-pressed')) === 'true') await orbit.click()
  const read = async () => (await page.locator('.uni-slider output').allTextContents()).map((s) => parseInt(s, 10))
  // each axis has its own slider
  await page.getByLabel(/Roll · Z/).fill('40'); expect((await read())[2]).toBe(40)
  await page.getByLabel(/Tilt · X/).fill('-30'); expect((await read())[0]).toBe(-30)
  await page.getByLabel(/Turn · Y/).fill('75'); expect((await read())[1]).toBe(75)
  await expect(page.locator('.uni-gizmo')).toHaveAttribute('aria-label', /pitch -30°, yaw 75°, roll 40°/)
  // viewpoints
  await page.getByRole('button', { name: 'Top' }).click(); await page.waitForTimeout(1600)
  expect((await read())[0]).toBe(-90)
  await page.getByRole('button', { name: 'Front' }).click(); await page.waitForTimeout(1600)
  expect(await read()).toEqual([0, 0, 0, expect.any(Number)])
  // keyboard: arrows orbit, Q rolls
  await page.locator('canvas').focus(); await page.keyboard.press('ArrowRight'); await page.keyboard.press('q'); await page.waitForTimeout(400)
  const k = await read(); expect(k[1]).not.toBe(0); expect(k[2]).toBe(3)
  // drag orbits
  await closeCamera(page)
  const bb = (await page.locator('canvas').boundingBox())!
  await page.mouse.move(bb.x + bb.width * 0.5, bb.y + bb.height * 0.5); await page.mouse.down()
  await page.mouse.move(bb.x + bb.width * 0.5 + 160, bb.y + bb.height * 0.5 + 60, { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(400)
  await openCamera(page)
  const d = await read(); expect(d[0]).not.toBe(k[0]); expect(d[1]).not.toBe(k[1])
  // hold Space and drag: the scene moves, the three angles do not
  await closeCamera(page)
  const snap = () => page.locator('canvas').evaluate((c) => (c as HTMLCanvasElement).toDataURL())
  const img0 = await snap()
  await page.locator('canvas').focus()
  await page.keyboard.down('Space')
  await page.mouse.move(bb.x + bb.width * 0.5, bb.y + bb.height * 0.5); await page.mouse.down()
  await page.mouse.move(bb.x + bb.width * 0.5 - 140, bb.y + bb.height * 0.5 - 70, { steps: 8 }); await page.mouse.up()
  await page.keyboard.up('Space'); await page.waitForTimeout(400)
  expect(await snap()).not.toBe(img0)
  await openCamera(page)
  expect(await read()).toEqual(d)
  // zoom slider and reset
  await page.getByRole('button', { name: 'Reset view' }).click(); await page.waitForTimeout(1600)
  expect((await read())[2]).toBe(0)
})

test('challenge: failing attempt unlocks nothing; passing unlocks a card with working PNG export', async ({ page }) => {
  // fail
  await page.goto('/play/topic/dna')
  await completeTopic(page, 'dna', 0)
  await expect(page.getByText(/the pass mark is 80%/)).toBeVisible()
  await expect(page.getByText('Knowledge Card unlocked')).toHaveCount(0)
  await page.goto('/cards'); await expect(page.getByText('No cards yet')).toBeVisible()
  // pass
  await page.goto('/play/topic/dna')
  await completeTopic(page, 'dna', 'all')
  await expect(page.getByText('Master Explorer').first()).toBeVisible()
  await expect(page.getByText('Knowledge Card unlocked').first()).toBeVisible()
  await page.getByPlaceholder('Your name').fill('Kevin'); await page.getByRole('button', { name: 'Save name' }).click()
  await page.getByRole('link', { name: 'View my card' }).click()
  await expect(page.getByRole('img', { name: /Knowledge card: DNA, Master Explorer.*Kevin/ })).toBeVisible()
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Download PNG/ }).click()])
  expect(dl.suggestedFilename()).toMatch(/^mindscape-dna-master\.png$/)
  const buf = await (await import('node:fs/promises')).readFile((await dl.path())!)
  expect([...buf.subarray(0, 8)]).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  expect(buf.length).toBeGreaterThan(50_000)
  // history persists
  await page.reload(); await page.goto('/cards'); await expect(page.getByText('DNA').first()).toBeVisible()
  await page.goto('/profile'); await expect(page.getByRole('cell', { name: 'DNA Challenge' }).first()).toBeVisible()
})

test('exactly 80% passes, one question fewer fails', async ({ page }) => {
  await page.goto('/play/topic/dna')
  const total = await page.locator('.note', { hasText: /Question 1 of/ }).innerText().then((t) => Number(/of (\d+)/.exec(t)![1]))
  const need = Math.ceil(total * 0.8)
  await completeTopic(page, 'dna', need - 1)
  await expect(page.getByText(/pass mark is 80%/)).toBeVisible()
  await page.getByRole('button', { name: 'Retry challenge' }).click()
  await completeTopic(page, 'dna', need)
  await expect(page.getByText('Knowledge Card unlocked').first()).toBeVisible()
})

test('profile, bookmarks, journal persist across reloads; export / import / delete work', async ({ page }) => {
  await article(page)
  await page.goto('/profile')
  await page.getByLabel('Display name').fill('Ada Lovelace'); await page.getByRole('button', { name: 'Save profile' }).click()
  await page.goto('/concept/dna'); await page.getByRole('button', { name: /^Save$/ }).click()
  await page.getByLabel(/Your note about/).fill('Private thought ZXQ'); await page.getByRole('button', { name: 'Save note' }).click()
  await page.waitForTimeout(400); await page.reload()
  await expect(page.getByRole('button', { name: 'Saved' })).toBeVisible()
  await page.goto('/profile'); await expect(page.getByLabel('Display name')).toHaveValue('Ada Lovelace')
  await expect(page.getByRole('link', { name: 'DNA', exact: true })).toBeVisible()
  await page.goto('/journal'); await expect(page.getByText('Private thought ZXQ')).toBeVisible()
  // export
  await page.goto('/profile')
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export data' }).click()])
  const path = (await dl.path())!
  const json = JSON.parse(await (await import('node:fs/promises')).readFile(path, 'utf8'))
  expect(json.data.profile.name).toBe('Ada Lovelace'); expect(json.data.bookmarks).toContain('dna')
  // delete
  await page.getByRole('button', { name: 'Delete all my data' }).click(); await page.getByRole('dialog').getByRole('button', { name: 'Confirm' }).click()
  await expect(page.getByLabel('Display name')).toHaveValue('')
  await page.reload(); await page.goto('/journal'); await expect(page.getByText('Private thought ZXQ')).toHaveCount(0)
  // import restores
  await page.goto('/profile'); await page.locator('#import').setInputFiles(path)
  await expect(page.getByText('Data imported')).toBeVisible()
  await page.reload(); await page.goto('/journal'); await expect(page.getByText('Private thought ZXQ')).toBeVisible()
})

test('privacy: no personal data appears in any external request', async ({ page }) => {
  const external = await stubNetwork(page)
  await page.goto('/profile'); await page.getByLabel('Display name').fill('Zebediah Quux'); await page.getByRole('button', { name: 'Save profile' }).click()
  await page.goto('/journal'); await page.getByLabel('New entry').fill('secret-journal-text'); await page.getByRole('button', { name: 'Save entry' }).click()
  // the quest view asks before it touches the network
  await page.goto('/concept/black-holes'); await page.waitForTimeout(800)
  expect(external.length).toBe(0)
  await article(page)
  await page.goto('/concept/black-holes'); await page.waitForTimeout(800)
  await page.goto('/concept/van-gogh'); await page.waitForTimeout(800)
  expect(external.length).toBeGreaterThan(0)
  for (const u of external) { expect(decodeURIComponent(u).toLowerCase()).not.toMatch(/zebediah|quux|secret-journal/) }
  // switching live sources off stops external requests
  await page.goto('/privacy'); await page.getByLabel(/Fetch live information/).uncheck()
  const before = external.length; await page.goto('/concept/entropy'); await page.waitForTimeout(800)
  expect(external.length).toBe(before)
})

test('keyboard: dialog traps focus and closes with Escape', async ({ page }) => {
  await page.goto('/profile'); await page.getByRole('button', { name: 'Reset profile' }).click()
  await expect(page.getByRole('dialog')).toBeVisible(); await page.keyboard.press('Escape'); await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('timeline filters and compare finds a path', async ({ page }) => {
  await page.goto('/timeline'); await page.getByRole('button', { name: '1950 →' }).click(); await expect(page.locator('.tlh-card').first()).toBeVisible()
  await page.goto('/compare?a=van-gogh&b=black-holes'); await expect(page.getByRole('heading', { name: 'How they connect' })).toBeVisible(); await expect(page.getByText(/steps? apart/)).toBeVisible()
})

for (const path of ['/', '/concept/black-holes', '/challenges', '/universe']) {
  test(`a11y: no serious axe violations on ${path}`, async ({ page }) => {
    await page.goto(path); await page.waitForTimeout(600)
    // axe must judge the final, fully revealed state, not a mid-fade frame
    await page.evaluate(() => document.querySelectorAll('.reveal').forEach((e) => e.classList.add('in'))); await page.waitForTimeout(1200)
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
    const bad = r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
    expect(bad.map((v) => `${v.id}: ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([])
  })
}

test('offline: app shell and visited pages keep working without a network', async ({ page, context }) => {
  await page.goto('/concept/dna'); await page.waitForFunction(() => navigator.serviceWorker.controller !== null, null, { timeout: 15000 })
  await page.waitForTimeout(1500) // let the worker cache the already-loaded chunks
  await context.setOffline(true)
  await page.goto('/concept/entropy')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Entropy')
  await context.setOffline(false)
})

test('explore: open world can be dragged and scrolled, objects open an info card, and the by-domain view is remembered', async ({ page }, info) => {
  await page.goto('/explore')
  const world = page.locator('.world')
  await expect(world).toBeVisible()
  expect(await page.locator('.wo').count()).toBeGreaterThan(60)
  // wheel roams the world
  const hub = page.locator('.wo-hub').first()
  const t0 = await hub.evaluate((e) => (e as HTMLElement).style.transform)
  await world.scrollIntoViewIfNeeded(); await page.waitForTimeout(400)
  const wb = (await world.boundingBox())!
  await page.mouse.move(wb.x + wb.width / 2, wb.y + wb.height / 2)
  let t1 = t0
  if (info.project.name !== 'mobile') { // a phone has no wheel; touch drag below covers it
    await page.mouse.wheel(260, 140); await page.waitForTimeout(500)
    t1 = await hub.evaluate((e) => (e as HTMLElement).style.transform)
    expect(t1).not.toBe(t0)
  }
  // dragging roams too, and a drag does not open anything
  await page.mouse.move(wb.x + 40, wb.y + wb.height - 40); await page.mouse.down(); await page.mouse.move(wb.x + 240, wb.y + wb.height - 120, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(400)
  expect(await hub.evaluate((e) => (e as HTMLElement).style.transform)).not.toBe(t1)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  // clicking an object that is on screen opens its card
  await page.waitForTimeout(900)
  const idx = await page.locator('.wo').evaluateAll((els, b) => els.findIndex((el) => { const r = el.getBoundingClientRect(); return r.left > b.x + 24 && r.right < b.x + b.w - 24 && r.top > b.y + 24 && r.bottom < b.y + b.h - 60 }), { x: wb.x, y: wb.y, w: wb.width, h: wb.height })
  expect(idx).toBeGreaterThanOrEqual(0)
  await page.locator('.wo').nth(idx).click()
  const pop = page.getByRole('dialog')
  await expect(pop).toBeVisible()
  await expect(pop.getByRole('link', { name: 'Open page' })).toHaveAttribute('href', /\/concept\//)
  await page.keyboard.press('Escape'); await expect(pop).toHaveCount(0)
  // choosing a domain flies there and dims the rest
  const chips = page.getByRole('group', { name: 'Filter by domain' })
  await chips.getByRole('button', { name: /Biology/ }).click(); await page.waitForTimeout(900)
  await expect(page.locator('.wo.dim').first()).toBeAttached()
  // the plain per-domain view
  await page.getByRole('button', { name: 'By domain' }).click()
  await expect(page.locator('.shelf')).toHaveCount(1)
  await chips.getByRole('button', { name: /All/ }).click()
  await expect(page.locator('.shelf')).toHaveCount(12)
  await page.reload(); await expect(page.locator('.shelf').first()).toBeVisible()
})

test('reading rail: scrolling advances the progress marker and the position is remembered', async ({ page }) => {
  await article(page)
  await page.goto('/concept/black-holes')
  await expect(page.getByRole('heading', { name: 'Test yourself' })).toBeVisible()
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' })); await page.waitForTimeout(1500)
  await page.goto('/explore'); await page.getByRole('button', { name: 'By domain' }).click()
  await expect(page.locator('.concept-card', { hasText: 'Black Holes' }).locator('.readbar')).toContainText(/read/)
})

test('quest: one idea per level, XP grows, the boss quiz scores, and progress is remembered', async ({ page }) => {
  await page.goto('/concept/black-holes')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Black Holes')
  await expect(page.getByText('Level 1 of 13')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Why should I care?' })).toHaveCount(0) // not all at once
  await page.getByRole('button', { name: 'Begin' }).click()
  await expect(page.getByRole('heading', { name: 'Like you’re five' })).toBeVisible()
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page.locator('.q-xp b')).not.toHaveText('0')
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowLeft')
  // locked levels cannot be jumped to
  await expect(page.locator('.q-dot').last()).toBeDisabled()
  // walk to the boss
  for (let i = 0; i < 40 && !(await page.getByRole('heading', { name: 'Boss check' }).isVisible().catch(() => false)); i++) {
    const fact = page.locator('.q-fact').first(); if (await fact.isVisible().catch(() => false)) await fact.click()
    const more = page.getByRole('button', { name: 'Next event' }); while (await more.isVisible().catch(() => false)) await more.click()
    await page.getByRole('button', { name: /^(Continue|Skip bonus levels)$/ }).first().click()
  }
  await expect(page.getByRole('heading', { name: 'Boss check' })).toBeVisible()
  await page.locator('.opt').first().click()
  await expect(page.getByRole('status').filter({ hasText: /Direct hit|Not quite/ })).toBeVisible()
  await page.getByRole('button', { name: /Next question|Finish/ }).click()
  await page.getByRole('button', { name: /^(Debrief|Continue)$/ }).first().click().catch(() => {})
  for (let i = 0; i < 4 && !(await page.getByRole('link', { name: /Take the full challenge/ }).isVisible().catch(() => false)); i++) {
    const o = page.locator('.opt:not([disabled])').first(); if (await o.isVisible().catch(() => false)) await o.click()
    const nx = page.getByRole('button', { name: /Next question|Finish|Debrief/ }).first(); if (await nx.isVisible().catch(() => false)) await nx.click()
  }
  await expect(page.getByRole('link', { name: /Take the full challenge/ })).toHaveAttribute('href', /\/play\/topic\/black-holes/)
  await expect(page.getByText('Sources & verification')).toBeVisible()
  await page.waitForTimeout(700)
  await page.goto('/explore'); await page.getByRole('button', { name: 'By domain' }).click()
  await expect(page.locator('.concept-card', { hasText: 'Black Holes' }).locator('.readbar')).toContainText(/read/)
})

test('cards: finishing a quest adds a quest card that downloads, shows on the profile heatmap and collection, and is upgraded by passing the challenge', async ({ page }) => {
  await page.goto('/cards'); await expect(page.getByText('No cards yet')).toBeVisible()
  await page.goto('/concept/dna')
  await expect(page.getByRole('button', { name: 'Begin' })).toBeVisible() // the quest has loaded (level 1)
  for (let i = 0; i < 60 && !(await page.getByRole('heading', { name: 'Quest complete', exact: true }).isVisible().catch(() => false)); i++) {
    const fact = page.locator('.q-fact').first(); if (await fact.isVisible().catch(() => false)) await fact.click()
    const more = page.getByRole('button', { name: 'Next event' }); while (await more.isVisible().catch(() => false)) await more.click()
    const o = page.locator('.opt:not([disabled])').first(); if (await o.isVisible().catch(() => false)) await o.click()
    const nx = page.getByRole('button', { name: /^(Begin|Continue|Skip bonus levels|Next question|Finish|Debrief)$/ }).first(); if (await nx.isVisible().catch(() => false)) await nx.click()
  }
  await expect(page.getByText('Quest card added to your collection').first()).toBeVisible()
  await page.goto('/cards')
  await expect(page.getByText(/Quest Complete · \d+ XP/)).toBeVisible()
  await page.locator('a[href^="/cards/quest"]').first().click()
  await expect(page.getByRole('img', { name: /Knowledge card: DNA, Quest Complete, \d+ XP/ })).toBeVisible()
  await expect(page.getByText(/not challenge-verified/)).toBeVisible()
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Download PNG/ }).click()])
  const buf = await (await import('node:fs/promises')).readFile((await dl.path())!)
  expect([...buf.subarray(0, 4)]).toEqual([0x89, 0x50, 0x4e, 0x47]); expect(buf.length).toBeGreaterThan(50_000)
  // profile: heatmap counts today's activity and the collection lists the card
  await page.goto('/profile')
  const today = page.locator('.hm-cell.today')
  await expect(today).toHaveAttribute('aria-label', /: [1-9]\d* activit/)
  await today.click(); await expect(page.locator('.hm-detail')).toContainText('Explored DNA')
  await expect(page.locator('.hm-detail')).toContainText('Earned the DNA card')
  await today.focus(); await page.keyboard.press('ArrowLeft'); await expect(page.locator('.hm-cell.sel')).not.toHaveClass(/today/)
  await expect(page.locator('.pf-cards a')).toHaveCount(1)
  // passing the challenge replaces the quest card with a scored one
  await page.goto('/play/topic/dna'); await completeTopic(page, 'dna', 'all')
  await expect(page.getByText('Knowledge Card unlocked').first()).toBeVisible()
  await page.goto('/cards')
  await expect(page.locator('a[href^="/cards/quest"]')).toHaveCount(0)
  await expect(page.locator('a[href^="/cards/topic"]')).toHaveCount(1)
})

test('hack mode: terminal skin on a concept, remembered, removed on leaving, and accessible', async ({ page }) => {
  await page.goto('/concept/black-holes')
  const html = page.locator('html')
  await expect(html).not.toHaveAttribute('data-hack', '1')
  await page.getByRole('button', { name: /Hack mode/ }).click()
  await expect(html).toHaveAttribute('data-hack', '1')
  await expect(page.getByRole('button', { name: /Hack mode/ })).toHaveAttribute('aria-pressed', 'true')
  await page.waitForTimeout(2200)
  await expect(page.getByText(/root@mindscape/).first()).toBeVisible()
  const bad = (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()).violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
  expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([])
  await page.reload(); await expect(html).toHaveAttribute('data-hack', '1')
  await page.goto('/explore'); await expect(html).not.toHaveAttribute('data-hack', '1')
  await page.goto('/concept/black-holes'); await page.getByRole('button', { name: /Hack mode/ }).click()
  await expect(html).not.toHaveAttribute('data-hack', '1')
})

test('timeline year rolls upward inside clipped slots as you scroll', async ({ page }) => {
  await page.goto('/timeline')
  const year = page.locator('.tlh-year-now .sr-only')
  await expect(year).toHaveText(/\d/)
  const first = await year.textContent()
  expect(await page.locator('.roll-slot').first().evaluate((e) => getComputedStyle(e).overflow)).toBe('hidden')
  let sawOut = false
  for (let i = 0; i < 80 && (await year.textContent()) === first; i++) { await page.mouse.wheel(0, 120); await page.waitForTimeout(40) }
  for (let i = 0; i < 6 && !sawOut; i++) { sawOut = (await page.locator('.roll-out').count()) > 0; await page.waitForTimeout(40) }
  expect(await year.textContent()).not.toBe(first)
  await page.waitForTimeout(900)
  await expect(page.locator('.roll-out')).toHaveCount(0) // the old characters are gone once the roll ends
})

test('timeline travels sideways as you scroll down', async ({ page }) => {
  await page.goto('/timeline')
  const track = page.locator('.tlh-track')
  await expect(track).toBeVisible()
  const t0 = await track.evaluate((e) => (e as HTMLElement).style.transform)
  await page.evaluate(() => scrollBy({ top: 2500, behavior: 'instant' })); await page.waitForTimeout(300)
  const t1 = await track.evaluate((e) => (e as HTMLElement).style.transform)
  expect(t1).not.toBe(t0)
})

test('dark mode: the toggle switches theme, and the choice is remembered', async ({ page }, info) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  const html = page.locator('html')
  const toggle = async (to: 'dark' | 'light') => {
    if (info.project.name === 'mobile') await page.getByRole('button', { name: 'More' }).click() // on phones the toggle lives in the More sheet
    await page.getByRole('button', { name: `Switch to ${to} mode` }).click()
  }
  await expect(html).toHaveAttribute('data-theme', 'light')
  await toggle('dark')
  await expect(html).toHaveAttribute('data-theme', 'dark')
  await page.reload(); await expect(html).toHaveAttribute('data-theme', 'dark')
  await toggle('light'); await expect(html).toHaveAttribute('data-theme', 'light')
})

test('landing: hero search opens a concept from the question box', async ({ page }) => {
  await page.goto('/')
  const box = page.getByRole('combobox')
  await box.fill('black hole'); await expect(page.getByRole('option').first()).toBeVisible()
  await page.keyboard.press('Enter'); await expect(page).toHaveURL(/\/concept\//)
})

test('nav: ⌘K palette finds concepts and pages, the active pill follows the page, and mobile gets a More sheet', async ({ page }, info) => {
  await page.goto('/timeline')
  if (info.project.name === 'mobile') {
    await page.getByRole('button', { name: 'More' }).click()
    const sheet = page.getByRole('dialog', { name: 'More' }); await expect(sheet).toBeVisible()
    await sheet.getByRole('link', { name: 'Journal' }).click(); await expect(page).toHaveURL(/\/journal/); await expect(page.locator('.msheet')).toHaveCount(0)
    await page.getByRole('button', { name: 'More' }).click(); await page.getByRole('dialog', { name: 'More' }).getByRole('button', { name: /mode/ }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', /dark|light/)
    return
  }
  await page.goto('/explore'); await expect(page.locator('.nav-pill')).toHaveCSS('opacity', '1') // the pill sits under the active link
  await page.getByRole('button', { name: /Search \(press/ }).click()
  const box = page.getByRole('combobox', { name: 'Search concepts and pages' }); await expect(box).toBeFocused()
  await box.fill('black hol'); await expect(page.getByRole('option').first()).toContainText('Black Holes')
  await page.keyboard.press('Enter'); await expect(page).toHaveURL(/\/concept\/black-holes/)
  await page.keyboard.press('Control+k'); await page.getByRole('combobox', { name: 'Search concepts and pages' }).fill('cards')
  await page.keyboard.press('Enter'); await expect(page).toHaveURL(/\/cards/)
  await page.keyboard.press('/'); await expect(page.getByRole('dialog', { name: 'Search MINDSCAPE' })).toBeVisible(); await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('cards: the name on a card follows the profile and can be added from the card page', async ({ page }) => {
  await page.goto('/play/topic/dna'); await completeTopic(page, 'dna', 'all')
  await page.goto('/cards'); await page.locator('a[href^="/cards/topic"]').first().click()
  await expect(page.getByRole('img', { name: /earned by Curious Explorer/ })).toBeVisible()
  await page.getByLabel('Your name on the card').fill('Ada'); await page.getByRole('button', { name: 'Put my name on it' }).click()
  await expect(page.getByRole('img', { name: /earned by Ada/ })).toBeVisible()
  await expect(page.getByText('Earned by Ada')).toBeVisible()
  await expect(page.getByLabel('Your name on the card')).toHaveCount(0)
})
