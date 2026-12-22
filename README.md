# MINDSCAPE

**Live demo:** https://mindscape-explore.netlify.app · **Source:** https://github.com/binitbarui9090/mindscape

**Where curiosity becomes knowledge.**

An open-source, local-first knowledge exploration platform. Discover → Explore → Understand → Challenge → Remember.

- **74 hand-written concepts** across 12 domains (physics, astronomy, mathematics, biology, psychology, philosophy, history, technology, geography, economics, art, literature), each with a short intro, an "explain like I'm five" mode, clear explanations, deep dives, history timeline, contributors, facts, related concepts and cited sources.
- **Knowledge Universe** – an interactive 2D concept map (zoom, pan, search, focus, filter by domain, progressive reveal).
- **Challenge engine** – multiple choice, true/false, ordering, matching, recall; topic / domain / mixed / daily / revision challenges. 80 % unlocks a collectible **Knowledge Card**.
- **Knowledge Cards** – rendered on your device as PNG (download or native share), with domain-specific artwork and four achievement levels.
- **Live sources** – attributed, licence-aware content from Wikipedia, Wikidata, Wikimedia Commons, NASA, OpenAlex, Project Gutenberg and Smithsonian Open Access (see [docs/API_INTEGRATIONS.md](docs/API_INTEGRATIONS.md)).
- **Local-first privacy** – no accounts, no analytics, no server. Profile, journal, progress and cards live in IndexedDB/localStorage, with export / import / delete.
- Offline-capable app shell, reduced-motion support, keyboard and screen-reader friendly.

> Knowledge Cards are *learning achievements inside MINDSCAPE*, not academic qualifications or accredited certificates.

## Quick start

```bash
npm install
npm run dev          # http://localhost:5173
```

```bash
npm run build        # type-check + production build -> dist/
npm run preview      # serve the build on http://localhost:4173
npm test             # unit tests (Vitest)
npx playwright install chromium   # once
npm run test:e2e     # end-to-end tests at desktop, tablet and mobile viewports
```

Requires Node 20+. No API keys are required. Optional configuration lives in `.env.example`
(`VITE_*` variables are bundled into the frontend and are **public** — never put secrets there).

## Project layout

```
src/
  app/            routes and app shell
  components/     shared UI (Layout, Modal, SearchBox, Toast, Icon …)
  features/       discovery · knowledge · categories · challenges · achievements · profile · graph · settings · tools
  services/       sources/ (providers, http cache) · search/ · db.ts (IndexedDB)
  data/           types, categories, curated concepts (concepts/*.ts)
  store/          Zustand store + persistence
  styles/         design tokens + global + feature CSS
tests/            Vitest unit tests      e2e/   Playwright tests
docs/             architecture, API integrations
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for design decisions and [CONTRIBUTING.md](CONTRIBUTING.md) to add concepts or sources.

## Honesty about content

Concept text is written with AI assistance to be consistent with the cited sources, and it is **labelled as such in the UI**. It has not been independently fact-checked by a human editor (`verifiedAt` is deliberately unset). Live content is shown with each provider's own attribution and licence. If you find an error, please open an issue.

## Privacy in one paragraph

Personal data never leaves your browser. Fetching live information sends ordinary requests (concept name as search term; your IP and browser metadata are visible to the provider, as with any website) to the public APIs listed on the in-app **Privacy & sources** page. MINDSCAPE sets no cookies and sends no referrer. Live sources can be switched off entirely.

## Licence

MIT — see [LICENSE](LICENSE). Third-party content retains its own licence (Wikipedia text CC BY-SA 4.0, Commons files per-file, etc.).
