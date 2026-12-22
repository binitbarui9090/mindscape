# Contributing to MINDSCAPE

Thank you for helping. Principles: **accuracy, honesty about sources, privacy, accessibility, performance.**

## Setup
```bash
npm install && npm run dev
npm test && npm run test:e2e   # before opening a PR
```

## Adding a concept
1. Copy an existing entry in `src/data/concepts/<category>.ts` and use `defineConcept`.
2. Every claim should be checkable at the cited source (the Wikipedia article is added automatically via `wiki`; add `extraSources` for primary sources). Never invent references. If something is disputed, say so in the text.
3. Provide ≥3 `related` concepts that exist (ids are validated), contributors with real years, ≥2 facts, and ≥3 questions with explanations. Avoid disputed or ambiguous answers; if unavoidable, explain the context.
4. Do **not** set `verifiedAt` unless a human has verified the page against sources.
5. `npm test` runs `validateDataset()` and the question-quality tests.

## Adding a domain
Add it to `CategoryId` in `data/types.ts` and to `data/categories.ts` (hue, glyph, subcategories); add an artwork case in `features/achievements/renderCard.ts`.

## Adding a source provider
See `docs/API_INTEGRATIONS.md`.

## Code style
TypeScript strict, small modules per feature, no giant components, no new dependency without a clear need, no unsafe HTML (`dangerouslySetInnerHTML` is not used and should not be).

## Privacy rules (non-negotiable)
No analytics, no trackers, no remote storage of personal data, no personal data in outbound requests.
