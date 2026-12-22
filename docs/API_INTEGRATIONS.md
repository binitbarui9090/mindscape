# API integrations

Each integration was tested against the live service (status code, response shape and CORS header) during development, on 2026-12-20. "Browser-callable" means the response carried `Access-Control-Allow-Origin`.

| Provider | Endpoint(s) used | Auth | Browser-callable | Tested result | Licence / attribution |
|---|---|---|---|---|---|
| Wikipedia | `/api/rest_v1/page/summary/{title}`, Action API `list=search`, `prop=pageprops` | none | yes | ✅ 200 | Text CC BY-SA 4.0 — shown with link + licence |
| Wikidata | `wbsearchentities`, `wbgetentities` | none | yes | ✅ 200 | CC0 |
| Wikimedia Commons | `generator=search&prop=imageinfo&iiprop=extmetadata` | none | yes | ✅ 200; images with no licence metadata are hidden | Per file; author + licence shown on every item |
| NASA Image & Video Library | `images-api.nasa.gov/search` | none | yes | ✅ 200 | Generally public domain; guidelines linked |
| NASA APOD | `api.nasa.gov/planetary/apod` | `DEMO_KEY` default; `VITE_NASA_API_KEY` optional | yes | ⚠️ upstream returned 503 during testing (their service); UI hides the section on failure. DEMO_KEY reported `x-ratelimit-limit: 10` | NASA; copyright credit shown when APOD flags it |
| OpenAlex | `/works?search=…&select=…` | none (shared daily free budget per IP; own key optional) | yes | ✅ 200 | CC0 metadata |
| arXiv | `export.arxiv.org/api/query` | none | **no** (no CORS header) | ❌ blocked in browsers. Code (Atom parsed with DOMParser, 1 req/3 s throttle) is complete but **inactive** unless `VITE_ARXIV_PROXY_URL` points to a CORS proxy you run | Metadata free; papers carry authors' licences |
| Smithsonian Open Access | `api.si.edu/openaccess/api/v1.0/search` | api.data.gov key; `DEMO_KEY` default (works, low limits), `VITE_SMITHSONIAN_API_KEY` for yours | yes | ✅ 200 | CC0 where marked |
| Project Gutenberg (via Gutendex) | `gutendex.com/books/?search=` | none | unknown | ⚠️ Service unreachable (connection failure) at test time and again on final re-test. Integration written against its documented JSON shape but **not verified end to end**; failure is handled silently | Public domain in the USA |

## Behaviour common to all
- Cached (memory + IndexedDB), de-duplicated, timed out at 9 s, retried twice with back-off (not on 4xx other than 429), stale cache used when offline.
- No cookies, `credentials: 'omit'`, `referrerPolicy: 'no-referrer'`, no custom identifying headers. OpenAlex's optional "polite pool" email is intentionally **not** sent.
- Only the concept's public title/keywords are sent. Providers still see IP address and standard request metadata.
- All strings are sanitised to plain text; URLs must be http(s).

## Credentials
None required. Optional: `VITE_NASA_API_KEY`, `VITE_SMITHSONIAN_API_KEY` (free, rate-limit only; bundled into frontend code, so treat as public), `VITE_ARXIV_PROXY_URL`.

## Adding a provider
1. Read its docs; check auth, rate limits, licence, CORS (`curl -I -H 'Origin: http://localhost:4173' …`).
2. Add a function in `services/sources/providers.ts` returning `KnowledgeItem[]` with a full `SourceRef`.
3. Add a `PROVIDERS` entry (shown on the Privacy page) and wire it in `LiveSources.tsx` for relevant categories.
