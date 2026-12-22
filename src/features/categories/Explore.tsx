import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CATEGORIES } from '@/data/categories'
import { CONCEPTS } from '@/data'
import { SearchBox } from '@/components/SearchBox'
import { World } from './World'
import { DomainShelf } from './DomainShelf'
import type { CategoryId } from '@/data/types'

type View = 'world' | 'domains'
const KEY = 'mindscape:explore-view'
const read = (): View => { try { return localStorage.getItem(KEY) === 'domains' ? 'domains' : 'world' } catch { return 'world' } }

export default function Explore() {
  const [cat, setCat] = useState<CategoryId | 'all'>('all')
  const [view, setView] = useState<View>(read)
  const pick = (v: View) => { setView(v); try { localStorage.setItem(KEY, v) } catch { /* private mode */ } }
  const filtered = useMemo(() => CONCEPTS.filter((c) => cat === 'all' || c.category === cat), [cat])
  const shelves = useMemo(() => CATEGORIES
    .map((c) => ({ cat: c, items: filtered.filter((x) => x.category === c.id).sort((a, b) => (a.subcategory ?? '').localeCompare(b.subcategory ?? '') || a.title.localeCompare(b.title)) }))
    .filter((g) => g.items.length), [filtered])
  return (
    <div className="wrap page-in">
      <header className="pagehead stack">
        <p className="eyebrow">Explore</p>
        <h1>Everything is out there. <em>Go and find it.</em></h1>
        <SearchBox />
        <div className="spread">
          <div className="row" role="group" aria-label="Filter by domain">
            <button className="chip" aria-pressed={cat === 'all'} onClick={() => setCat('all')}>All · {CONCEPTS.length}</button>
            {CATEGORIES.map((c) => <button key={c.id} className="chip" aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>{c.glyph} {c.name}</button>)}
          </div>
          <div className="row">
            <div className="seg" role="group" aria-label="Layout">
              <button aria-pressed={view === 'world'} onClick={() => pick('world')}>Open world</button>
              <button aria-pressed={view === 'domains'} onClick={() => pick('domains')}>By domain</button>
            </div>
          </div>
        </div>
      </header>
      {view === 'world'
        ? <World items={CONCEPTS} focus={cat} />
        : <div className="shelves" aria-live="polite">{shelves.map((g) => <DomainShelf key={g.cat.id} cat={g.cat} items={g.items} />)}</div>}
      {view === 'world' && <p className="note" style={{ marginTop: 'var(--s3)' }}>All {CONCEPTS.length} concepts are out there, grouped into twelve domain islands, and the world has no edge. Choose a domain above to fly to it, or switch to “By domain” for a plain list.</p>}
      <p className="note" style={{ marginTop: 'var(--s5)' }}>Looking for something that isn't here yet? <Link to="/privacy" style={{ textDecoration: 'underline' }}>Live sources</Link> on every concept page can pull related articles, papers and images; new concepts are easy to add — see CONTRIBUTING.md.</p>
    </div>
  )
}
