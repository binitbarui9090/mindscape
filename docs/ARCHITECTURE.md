# Architecture

## Stack and why
| Concern | Choice | Reason |
|---|---|---|
| UI | React 19 + TypeScript + Vite | Fast builds, strong typing, code splitting by route. |
| Routing | react-router-dom | Standard, lazy route modules. |
| State | Zustand | Tiny, selector-based, trivial to persist. |
| Storage | IndexedDB (`services/db.ts`, no library) + localStorage | Structured personal data in IDB; light prefs in LS. |
| Styling | Hand-written CSS with design tokens | No runtime cost, full control of the visual identity. No Tailwind needed. |
| Graph | Custom Canvas 2D force layout | See below. |
| Animation | CSS transitions/keyframes + canvas | GSAP/Framer Motion were evaluated and skipped: nothing required them and each adds 30–100 KB. All motion honours `prefers-reduced-motion` and an in-app override. |
| Sanitisation | DOMPurify | All external strings are reduced to plain text; URLs validated to http(s). |
| Tests | Vitest, Playwright, axe-core | Unit, e2e at 3 viewports, accessibility. |

### 2D vs 3D universe
A 3D (Three.js) graph was considered. It looks dramatic but is harder to read, harder to make accessible, heavier on mobile GPUs and not needed for graphs of tens-to-hundreds of nodes. The Canvas 2D engine gives crisp labels, pointer/pinch/wheel navigation, a keyboard-accessible list alternative, and ~10 KB gzip. The engine (`features/graph/useGraphEngine.ts`) is isolated behind a small API, so a WebGL renderer could replace it.
Progressive loading: the graph starts with a 2-hop neighbourhood of a focus concept and reveals one more ring around whatever the user selects; "Show all" and category filters are opt-in.

## Data model
`src/data/types.ts` defines `Concept` (id, title, category, intro, eli5, understanding, deepDive, whyItMatters, history, contributors, facts, related, sources, questions, provenance, retrievedAt, verifiedAt). `SourceRef` carries provider, URL, licence and retrieval/verification dates. Questions are typed (`mcq | tf | order | match | recall | scenario`) and always reference a `conceptId`, with explanation and difficulty. Order and match questions are *generated* from each concept's own history/contributors, so they stay consistent with the content.

Adding domains/subcategories/concepts means editing data only (`data/categories.ts`, `data/concepts/*.ts`); no component changes. `validateDataset()` plus unit tests guard integrity (unknown relations, duplicate ids, missing sources, ambiguous generated questions).

## Source providers (`services/sources`)
- `http.ts` – `cachedFetch`: memory + IndexedDB cache with TTL, in-flight request de-duplication, timeout, bounded retry with exponential back-off, per-provider throttling, stale-cache fallback when offline, `credentials: 'omit'`, `referrerPolicy: 'no-referrer'`.
- `providers.ts` – one function per provider mapping to normalised `KnowledgeItem`s that retain `SourceRef` (provider, licence, URL, retrieval date). Failures are isolated; one provider being down never blocks the page.
- `sanitize.ts` – `toText`, `safeUrl`, `str`: nothing from an API is ever injected as HTML.

## Local-first persistence (`store/`)
All personal data is one validated document (`PersonalData`) stored under a single IndexedDB key. Writes happen immediately and are coalesced; a synchronous write-ahead copy in localStorage guarantees that a change survives an immediate navigation or tab close (removed once IndexedDB confirms). Imports and hydration pass through `sanitizeData`, which drops unknown fields and wrong types. "Delete everything" destroys the database, preferences and cache.

## Challenge engine (`features/challenges/engine.ts`)
Pure functions: `buildChallenge` (seeded shuffle; options re-ordered with the answer index remapped), `evaluate` (per kind), `score` / `levelFor` / `passed` (threshold `PASS_THRESHOLD = 0.8`). Cards are issued in `Play.tsx` only when `score(...).passed`.

## Achievement cards (`features/achievements`)
`renderCard.ts` draws a 1080×1440 card on a `<canvas>` — domain-specific procedural artwork, metal finish by level, grain, typography — then `toBlob` → PNG. Download uses an object URL; sharing uses `navigator.share({files})` where `canShare`, otherwise falls back to download.

## Offline
`public/sw.js` precaches the shell and hashed assets and uses network-first navigation with cached fallback. API data is cached separately in IndexedDB. The worker is registered in production only.

## Accessibility
Semantic landmarks, skip link, focus-visible rings, accessible dialogs (focus trap, Escape), ARIA combobox search, canvas graph with a hidden keyboard list and detail list, order questions operable with buttons (no drag-only), colour never the only signal, reduced-motion support, axe checks in e2e.
