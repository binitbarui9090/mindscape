# PROJECT_PROGRESS

**Current milestone:** v0.1.0 feature-complete; final QA done (2026-12-20). Next: content expansion + human fact-check.

## Completed
- [x] **Design pivot to a system-style language:** neutral white/black surfaces with one blue accent, Inter type, translucent slim nav, pill buttons, soft shadows; light/dark theme toggle (follows system by default, saved in prefs, no flash); 3D glass icon set in one blue-violet family (see docs/ICONS.md); landing page rebuilt around a large question box with live data widgets. The earlier paper/pencil direction was replaced.
- [x] **Design overhaul ("paper & ink", frontend-only pass):** four-colour palette (ink navy #050c57, iris #6360b3, lilac #cbb4e0, paper #fdf8ec); Fraunces / Inter / Caveat served locally via @fontsource (no external font requests); 36 original pencil-and-wash SVG drawings (`src/components/sketch/`); hand-cut card shapes; Explore = floating curiosities that shy away from the cursor (click for info) with a Floating/Catalogue toggle; concept pages get an "On this page" rail with a paper plane and persisted per-concept read progress (also shown on cards); Universe = night-sky poster with curved neuron-like branches and a colour-bar domain filter; Timeline = scroll-driven horizontal journey; Journal = two-page spiral notebook with daily prompt; Challenges = postage-stamp domains and ticket topics; Compare = balance-scale layout with route chain. Knowledge Cards were intentionally left untouched.
- [x] Vite + React + TS app, lazy routes, design tokens/system, responsive shell (top nav ≥760px, bottom tab bar on phones, "More" menu on tablets)
- [x] 12 domains, 74 concepts (intro, ELI5, understanding, deep dive, why, history, contributors, facts, related, sources, questions)
- [x] Search (local weighted), Explore, Category pages, Daily discovery, Surprise me, Rabbit hole (with trail), Compare (BFS connection path), Timeline, Curiosity journal
- [x] Knowledge Universe (Canvas 2D force graph: zoom/pan/pinch, search, focus, domain filter, progressive reveal, keyboard list)
- [x] Challenge engine (mcq, tf, order, match, recall, scenario, visual identification), topic/category/mixed/daily/revision, 80% threshold, 4 levels, spaced revision schedule
- [x] Knowledge Cards: per-domain artwork, 4 metal finishes, PNG download, native share with fallback, history; issued only on pass
- [x] Local-first profile (IndexedDB + localStorage write-ahead log), export/import/delete/reset/clear history
- [x] Source providers (Wikipedia, Wikidata, Commons, NASA, OpenAlex, Smithsonian, Gutenberg; arXiv optional) with cache/dedupe/timeout/retry and progressive rendering
- [x] Offline service worker; reduced-motion; axe checks; Lighthouse on the final build (home page, 2026-12-20): mobile and desktop both scored 100 for performance, accessibility, best practices and SEO (mobile LCP 0.8 s, CLS 0, TBT 20 ms)
- [x] Docs: README, ARCHITECTURE, API_INTEGRATIONS, CONTRIBUTING, DEVELOPMENT_REPORT

## Pending / ideas
- Human fact-check of all 74 concepts, then set `verifiedAt` per concept
- More concepts (target 150+), more hand-written scenario questions
- Optional 3D/WebGL renderer for the universe behind the same engine API
- Gutendex integration needs verification when the service is reachable
- arXiv requires a CORS proxy (no CORS headers upstream)
- Per-category code splitting of the dataset (main chunk 169 KB gzip)
- Test in Safari/Firefox and on real devices; screen-reader pass by a human

## Known bugs / limitations
- Gutendex unreachable in all tests (unverified end to end); NASA APOD returned 503 once (UI hides section on failure)
- Offline works for pages visited at least once while online
- Cards cannot be independently verified (generated locally); documented in the UI

## Failed tests
None at last run: 33 unit, 72 e2e (24 tests × desktop/tablet/mobile).

## Technical decisions
See docs/ARCHITECTURE.md (2D canvas over Three.js; no Tailwind/Framer/GSAP; custom IndexedDB wrapper; write-ahead log for persistence; DOMPurify sanitisation).

## Bugs found by testing and fixed
- Zustand selector returning a new array caused an infinite render loop on concept pages
- Debounced persistence lost data on fast navigation (now immediate write plus write-ahead log)
- Ambiguous generated match question (duplicate roles)
- Header overflow at tablet width; mobile universe controls hidden under the bottom sheet
- One slow provider blocked all live content (now progressive rendering)
- Service-worker cache `Vary` mismatch
- Seven factual errors found while auditing my own dataset

## Next actions
1. Human review pass on content. 2. Grow the dataset. 3. Deployment (needs owner authorisation; not done).

- Smooth scrolling: Locomotive Scroll v5 (Lenis) via `src/utils/smooth.ts`, started from `Layout`. Off when reduced motion is set, paused on `/universe` (canvas owns the wheel), touch keeps native scrolling. Verified: wheel eases (172→498 px over 6 frames), rail anchor links glide, 72 e2e pass. Not tested on real trackpads, Safari or Firefox.
- Motion pass: scroll reveal (`src/utils/reveal.ts`, IntersectionObserver, staggered, off under reduced motion), nav shadow on scroll, hero objects/widgets lag behind the page for depth, and hover motion on cards, tiles, tickets, buttons, chips, quiz options and nav links. Axe test now judges the fully revealed state. 72 e2e pass.
- Removed the cursor glow (user did not like it). Spacing pass: one rhythm for sections/headings/cards/forms, domain tiles stack icon above text, challenge domain tiles are a clean 6/4/3/2 grid, 2-column domain tiles and full-width fact card on mobile. Added focus-on-hover: siblings of a hovered card blur and dim (`:has()`, hover devices only).
- Gradient scenes (`src/components/Scene.tsx`): ink, sky, blueprint (grid, arcs, angle rays, rulers) and ember variants with a slow drifting colour field and film grain, recreated from user references. Used on Home (ink, blueprint) and Challenges (ember). "The loop" panel now sits on a cropped pixel-art Earth (`public/assets/loop-earth.webp`, cropped from a user-supplied film title frame with the title and rating badge removed; confirm you have the right to publish it before open-sourcing). Axe cannot measure contrast over gradients, so text on scenes was checked by eye only.
- Landing rebuild: the 12-tile domains grid and the "Nothing is unrelated" band are gone. New: `DomainSlider` (raw WebGL carousel, tiles smear/ripple/split into colour fringes towards the screen edges, drag/arrows/keys, 2D fallback), `RecentArc` (recents hung on a slowly turning ring, drag or arrows), redesigned "Ideas that cross borders" cards (two named nodes, why they connect, link into the Universe), `EarthSpin` (shader re-projects the Earth photo onto a sphere and turns it), and `SceneGL` (cursor ripples, lens and glowing grid on the blueprint/ember scenes). All WebGL is plain WebGL1 with no new dependency, pauses off-screen, and falls back to static content under reduced motion or without WebGL. Verified only in headless Chromium with software GL (SwiftShader); real GPUs, Safari, Firefox and mobile GPUs are untested. Earth rotation is a visual approximation: the photo shows one hemisphere, so surface detail is mirrored as it turns.
- Landing page reduced to the hero only (search, floating PNG objects, glass-icon widgets). The sections below it (daily discovery, domain slider, ideas that cross borders, recent arc, space picture, "the loop") are removed from Home but their components remain in src/features/discovery and src/components, ready to restore. Domain slider tile texture orientation was flipped to upright.
- Landing hero: removed Daily discovery and Connected ideas widgets, spread the PNG objects into the empty areas, added a white dot grid background.
- Explore: open world (src/features/categories/World.tsx). 74 concepts float in 12 domain islands on a wrapping canvas; drag, wheel, touch and arrow keys roam it; domain chips fly the camera; By domain keeps shelves (DomainShelf). Replaces FloatField and the plain grid.
- Concept page: default view is now a step-by-step "Quest" (src/features/knowledge/Quest.tsx): briefing, plain-words, one idea per level, surprises (tap to reveal), history reveal, people, bonus deep-dive levels, boss quiz, debrief with sources. XP and level are per page visit and not stored; reading progress (`read`) still saves. "Full article" is the old one-page layout (choice saved in localStorage `mindscape:kview`). Live sources in Quest load only after a click.
- Hack mode (src/features/knowledge/hack.tsx, src/styles/quest.css): `html[data-hack]` terminal skin with matrix rain, scanlines, typed text and a boot sequence. Remembered in localStorage `mindscape:hack`, removed when leaving a concept. Rain and boot are skipped under reduced motion.
- Tests: 26 e2e specs x 3 viewports (78) pass; 33 unit tests pass. Not checked on a real GPU, Safari, Firefox or a screen reader.
- Universe is now 3D (src/features/graph/useGraphEngine.ts): 3D force layout drawn with a software perspective camera on a 2D canvas (no new dependency). Controls: drag = orbit (yaw/pitch), hold Space + drag or right/Shift-drag = pan, wheel/pinch = zoom, two-finger twist or Q/E = roll, arrows orbit. Camera panel has Tilt X / Turn Y / Roll Z / Zoom sliders, an axis gizmo, Front/Top/Side presets and auto-orbit. The footer is not rendered on /universe. On phones the camera and details panels are bottom sheets, one at a time.
- Tests: 27 e2e specs x 3 viewports (81) pass; 33 unit tests pass. 3D was only checked in headless Chromium.
- Universe nodes are now icon badges: each concept shows its own glass icon on a dark plate with a ring in its domain colour (replaces the plain spheres). Icons are rasterised once and cached in the engine.
- Cards: finishing a concept's quest adds an unscored "Quest Complete" card (graphite, dashed frame, XP instead of score, labelled not challenge-verified); passing the full challenge (≥80%) replaces it with the scored card (Curious Mind → Master Explorer). Card art redesigned: the concept's own glass icon on a plate, per-domain motif, serial number. renderCard is now async.
- Profile: GitHub-style learning heatmap (53 weeks, keyboard navigable, day detail with links) built by `activityByDay` from explored/quizzes/cards/journal/activeDays, plus the full card collection below it. Unit-tested in tests/engine.test.ts.

- Public release: the film-frame Earth image and its `EarthSpin` component (unused since the landing page became hero-only) were removed because the image's licence could not be confirmed. DomainSlider/RecentArc/SpacePicture remain in the source but are not mounted.
- Nav: segmented pill with a sliding active indicator, ⌘K / Ctrl+K / "/" command palette (concepts + pages), search button, and on phones a "More" bottom sheet (Timeline, Compare, Journal, Cards, Profile, Privacy, Search, Surprise me, theme). Icon-only buttons no longer collapse to 2px. Card holder name follows the profile name; the card page can add a name.
