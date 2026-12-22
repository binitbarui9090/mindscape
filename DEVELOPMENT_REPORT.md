# DEVELOPMENT REPORT — MINDSCAPE v0.1.0

## 1. Features completed
Homepage (hero constellation, search, daily discovery, streak/heat-map, 12 domains, cross-domain connections, recent, NASA APOD, loop CTA) · Explore/category pages · concept pages (ELI5 / Clear / Deep dive, why-care, facts, timeline, contributors, quick-check, mini connection map, related, journal note, live sources, sources & provenance) · Surprise me · Rabbit hole with trail · Compare with shortest connection path · Knowledge timeline (era + domain filters) · Curiosity journal · Knowledge Universe · Challenge engine & all challenge modes · Knowledge Cards (PNG/download/share/history) · local profile with export/import/delete/reset/clear · Privacy & sources page with toggles · offline shell · reduced-motion setting.

## 2. Features partially completed
- **Content scale:** 74 concepts (4–7 per domain) rather than hundreds. Text is AI-assisted and **not human-verified** (labelled in-app; `verifiedAt` unset).
- **Live sources:** Gutenberg unverified; arXiv inactive without proxy (below).
- **Motion:** CSS/canvas only; GSAP/Framer/Three.js deliberately not used (see ARCHITECTURE).
- **"Connect related ideas" quiz type, drag-and-drop ordering:** ordering uses accessible up/down buttons, not drag.
- **Not done:** 3D universe, multi-language, accounts (by design), deployment.

## 3. External APIs integrated (tested 2026-12-20; details in docs/API_INTEGRATIONS.md)
Verified working from a real browser: Wikipedia REST + Action API, Wikidata, Wikimedia Commons, NASA Image Library, OpenAlex, Smithsonian Open Access (DEMO_KEY). NASA APOD: wired and tested, but NASA returned 503 in tests (hidden on failure). **Gutendex: unreachable in every test — unverified.** **arXiv: no CORS headers, so inactive unless `VITE_ARXIV_PROXY_URL` is set.**

## 4. Data sources used
Curated dataset in `src/data/concepts` (written for this project; each concept cites its Wikipedia article); live content from the APIs above with per-item attribution and licence.

## 5. Tests performed
- **Unit (Vitest, 33 passing):** dataset integrity, search relevance/accents, scoring/threshold edge cases (exactly 80 %), level mapping, answer evaluation per question type, deterministic seeded challenges, option shuffling keeps answers correct, ambiguity guards for generated questions, persistence/rehydration, export/import, hostile-import sanitisation, delete-all, scoped reset.
- **End-to-end (Playwright, 24 tests × desktop 1440×900 / tablet 820×1180 / mobile 390×844 = 72 passing):** all pages render with no console errors and no horizontal overflow; responsive navigation; search + keyboard; concept page sections/modes/sources/live merge; graceful degradation when providers fail; rabbit hole; universe search/zoom/detail/canvas pixels; failing attempt gives no card; passing gives card; exact-80 % boundary; PNG export (magic bytes + size); history persistence; profile/bookmark/journal persistence across reloads; data export → delete → import; **no personal data in any outbound request** and live-sources-off stops requests; dialog focus/Escape; timeline & compare; offline reload via service worker; axe-core WCAG A/AA (no serious/critical on 4 key pages).
- **Manual/scripted:** curl probes of every API (status + CORS + shape); real-network (unstubbed) browser run for Black Holes, Quantum Mechanics, Odyssey, Van Gogh with 0 console errors and 0 non-200 responses (Gutendex excluded: pending); screenshots reviewed at desktop/tablet/mobile; Lighthouse on the final build (home page, 2026-12-20): mobile and desktop both scored 100 for performance, accessibility, best practices and SEO (mobile LCP 0.8 s, CLS 0, TBT 20 ms)
- **Not tested:** real iOS/Android devices or Safari/Firefox (only Chromium); native share sheet on a real phone (fallback path is logic-tested only); screen-reader (VoiceOver/NVDA) passes by a human.

## 6. Build status
`npm run build` ✅ (tsc strict + Vite). Main chunk 491 kB / 169 kB gzip; route chunks lazy. All tests green at last run.

## 7. Known limitations
See PROJECT_PROGRESS.md: unverified content, Gutendex/arXiv, offline only for visited pages, only Chromium tested, cards not independently verifiable, Lighthouse measured on the home page only (other routes not audited).

## 8. Remaining tasks
Human fact-check; more concepts; verify Gutendex; Safari/Firefox/device testing; screen-reader audit; optional WebGL renderer; deployment (requires owner approval).

## 9. Run it
```bash
npm install
npm run dev            # http://localhost:5173
npm run build && npm run preview   # http://localhost:4173
npm test && npx playwright install chromium && npm run test:e2e
```
No credentials needed. Optional: `VITE_NASA_API_KEY`, `VITE_SMITHSONIAN_API_KEY`, `VITE_ARXIV_PROXY_URL` (see `.env.example`; frontend-bundled, so public).
