import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { CATEGORY_BY_ID } from '@/data/categories'
import { CONCEPT_BY_ID, neighbours } from '@/data'
import { CategoryChip } from '@/components/CategoryChip'
import { Icon } from '@/components/Icon'
import { toast } from '@/components/Toast'
import { useStore } from '@/store'
import { fmtYear } from '@/utils/format'
import { MiniGraph } from './MiniGraph'
import { QuickCheck } from './QuickCheck'
import { LiveSources } from './LiveSources'
import { ReadingRail } from './ReadingRail'
import { Quest } from './Quest'
import { HackBoot, MatrixRain, useHack, useStill } from './hack'
import { fmtDate } from '@/utils/format'

type Mode = 'understand' | 'eli5' | 'deep'
type View = 'quest' | 'article'
const VIEW_KEY = 'mindscape:kview'
const initials = (n: string) => n.split(/\s+/).slice(0, 2).map((x) => x[0]).join('')

export default function ConceptPage() {
  const { id = '' } = useParams()
  const c = CONCEPT_BY_ID[id]
  const nav = useNavigate()
  const loc = useLocation()
  const trail: string[] = (loc.state as { trail?: string[] } | null)?.trail ?? []
  const [mode, setMode] = useState<Mode>('understand')
  const [view, setViewState] = useState<View>(() => { try { return localStorage.getItem(VIEW_KEY) === 'article' ? 'article' : 'quest' } catch { return 'quest' } })
  const setView = (v: View) => { setViewState(v); try { localStorage.setItem(VIEW_KEY, v) } catch { /* private mode */ } }
  const { hack, booting, set: setHack } = useHack()
  const still = useStill()
  const [note, setNote] = useState('')
  const { markExplored, toggleBookmark, addJournal, scheduleReview } = useStore.getState()
  const bookmarked = useStore((s) => s.bookmarks.includes(id))
  const explored = useStore((s) => s.explored)
  const allJournal = useStore((s) => s.journal)
  const journal = useMemo(() => allJournal.filter((j) => j.conceptId === id), [allJournal, id])

  useEffect(() => { if (c) { markExplored(id); scheduleReview(id, true); setMode('understand'); document.title = `${c.title} — MINDSCAPE` } return () => { document.title = 'MINDSCAPE — Where curiosity becomes knowledge' } }, [id]) // eslint-disable-line

  const ns = useMemo(() => (c ? neighbours(id) : []), [c, id])
  if (!c) return <div className="wrap-narrow section stack"><h1>Concept not found</h1><Link className="btn" to="/explore">Explore everything</Link></div>
  const cat = CATEGORY_BY_ID[c.category]

  const rabbit = () => {
    // Prefer unexplored neighbours, and favour a crossing into another domain for serendipity.
    const fresh = ns.filter((n) => !explored[n.id] && !trail.includes(n.id))
    const pool = fresh.length ? fresh : ns
    const cross = pool.filter((n) => CONCEPT_BY_ID[n.id].category !== c.category)
    const src = cross.length > 0 && Math.random() < 0.6 ? cross : pool
    const choice = src[Math.floor(Math.random() * src.length)]
    if (choice) nav(`/concept/${choice.id}`, { state: { trail: [...trail, id].slice(-8) } })
  }
  const shareText = `${c.title} on MINDSCAPE`

  return (
    <div className="wrap wrap-wide page-in" style={{ '--h': cat.hue } as React.CSSProperties}>
      {hack && !still && <MatrixRain />}
      {booting && <HackBoot />}
      {trail.length > 0 && (
        <nav className={`trail${view === 'quest' ? ' trail-q' : ''}`} aria-label="Rabbit hole trail"><span>Rabbit hole:</span>
          {trail.map((t) => <span key={t}><Link to={`/concept/${t}`} state={{ trail: trail.slice(0, trail.indexOf(t)) }}>{CONCEPT_BY_ID[t]?.title}</Link> →</span>)}
          <strong style={{ color: 'var(--text)' }}>{c.title}</strong></nav>
      )}
      <div className={`k-bar${view === 'quest' ? ' k-bar-q' : ''}`}>
        <div className="seg" role="group" aria-label="Reading style">
          <button aria-pressed={view === 'quest'} onClick={() => setView('quest')}>Quest</button>
          <button aria-pressed={view === 'article'} onClick={() => setView('article')}>Full article</button>
        </div>
        <div className="row">
          <button className="btn btn-sm" aria-pressed={bookmarked} onClick={() => { toggleBookmark(id); toast(bookmarked ? 'Removed from saved' : 'Saved to your profile') }}><Icon name="bookmark" size={16} style={{ fill: bookmarked ? 'currentColor' : 'none' }} /> {bookmarked ? 'Saved' : 'Save'}</button>
          <button className="btn btn-sm" onClick={rabbit}><Icon name="compass" size={16} /> Rabbit hole</button>
          <button className="btn btn-sm hack-toggle" aria-pressed={hack} onClick={() => setHack(!hack)}><span aria-hidden="true">&gt;_</span> Hack mode</button>
        </div>
      </div>
      {view === 'quest' ? <Quest key={id} c={c} ns={ns} trail={trail} hack={hack} still={still} onRabbit={rabbit} /> : (
      <article id="k-article">
        <header className="pagehead stack">
          <div className="row"><CategoryChip id={c.category} />{c.subcategory && <span className="chip">{c.subcategory}</span>}
            <span className="badge-prov" title="Text on this page is written with AI assistance and links to the sources listed below. It has not been independently fact-checked by a human reviewer.">◐ AI-assisted summary · see sources</span></div>
          <h1 className="k-title">{c.title}</h1>
          <p className="k-intro">{c.intro}</p>
          <div className="row">
            <Link className="btn btn-sm btn-primary" to={`/play/topic/${c.id}`}><Icon name="bolt" size={16} /> Take the challenge</Link>
            <Link className="btn btn-sm btn-ghost" to={`/universe?focus=${c.id}`}><Icon name="graph" size={16} /> In the universe</Link>
            {'share' in navigator && <button className="btn btn-sm btn-ghost" onClick={() => navigator.share({ title: shareText, url: location.href }).catch(() => {})}><Icon name="share" size={16} /> Share</button>}
          </div>
        </header>

        <div className="k-layout has-rail">
          <ReadingRail conceptId={id} />
          <div className="k-main">
            <section id="sec-understand" aria-labelledby="understand-h" style={{ marginTop: 0 }}>
              <div className="spread" style={{ marginBottom: 'var(--s4)' }}>
                <h2 id="understand-h" style={{ margin: 0 }}>Understanding</h2>
                <div className="seg" role="group" aria-label="Explanation depth">
                  <button aria-pressed={mode === 'eli5'} onClick={() => setMode('eli5')}>Like I'm five</button>
                  <button aria-pressed={mode === 'understand'} onClick={() => setMode('understand')}>Clear</button>
                  <button aria-pressed={mode === 'deep'} onClick={() => setMode('deep')}>Deep dive</button>
                </div>
              </div>
              <div className="mode-pane" key={mode}>
                {mode === 'eli5' && <div className="prose"><p style={{ fontSize: 'var(--t-lg)', fontFamily: 'var(--font-display)' }}>{c.eli5}</p><p className="note" style={{ marginTop: '1rem' }}>Simplified on purpose. Switch to “Clear” or “Deep dive” for the fuller picture.</p></div>}
                {mode === 'understand' && c.understanding.map((s, i) => (
                  <details key={s.heading} className="acc" open={i === 0}><summary>{s.heading}</summary><div className="body"><p>{s.body}</p></div></details>
                ))}
                {mode === 'deep' && c.deepDive.map((s, i) => (
                  <details key={s.heading} className="acc" open={i === 0}><summary>{s.heading}</summary><div className="body"><p>{s.body}</p></div></details>
                ))}
              </div>
            </section>

            <section id="sec-why" aria-labelledby="why-h">
              <h2 id="why-h">Why should I care?</h2>
              <div className="callout prose"><p style={{ color: 'var(--text)' }}>{c.whyItMatters}</p></div>
            </section>

            <section id="sec-facts" aria-labelledby="facts-h"><h2 id="facts-h">Interesting facts</h2>
              <div className="facts">{c.facts.map((f, i) => <div key={i} className="fact"><b>Fact {i + 1}</b>{f}</div>)}</div></section>

            <section id="sec-history" aria-labelledby="hist-h"><h2 id="hist-h">History</h2>
              <ol className="timeline" style={{ listStyle: 'none', margin: '0 0 0 .4rem', padding: '0 0 0 1.6rem' }}>
                {[...c.history].sort((a, b) => a.year - b.year).map((h) => <li key={h.year + h.text} className="tl-item"><div className="tl-year">{fmtYear(h.year)}</div><p className="muted" style={{ maxWidth: '60ch' }}>{h.text}</p></li>)}
              </ol></section>

            <section id="sec-people" aria-labelledby="who-h"><h2 id="who-h">Important contributors</h2>
              <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))' }}>
                {c.contributors.map((p) => (
                  <div key={p.name} className="person card" style={{ padding: 'var(--s3) var(--s4)' }}>
                    <span className="avatar" aria-hidden="true">{initials(p.name)}</span>
                    <div><strong>{p.name}</strong><br /><span className="muted" style={{ fontSize: 'var(--t-sm)' }}>{p.role}</span>{p.years && <><br /><span className="dim note">{p.years}</span></>}</div>
                  </div>))}
              </div></section>

            <section id="sec-check" aria-labelledby="check-h"><h2 id="check-h">Test yourself</h2><QuickCheck concept={c} /></section>

            <section id="sec-live" aria-labelledby="live-h"><h2 id="live-h">Live from the world's open sources</h2>
              <p className="note" style={{ marginBottom: 'var(--s3)' }}>Fetched in your browser from Wikipedia, Wikidata, Wikimedia Commons, NASA, OpenAlex, arXiv and Project Gutenberg, depending on the topic. Each item shows its source and licence. <Link to="/privacy" style={{ textDecoration: 'underline' }}>What's sent?</Link></p>
              <LiveSources concept={c} /></section>

            <section id="sec-sources" aria-labelledby="src-h"><h2 id="src-h">Sources &amp; verification</h2>
              <ul className="sources" style={{ paddingLeft: '1.1rem' }}>
                {c.sources.map((s) => (
                  <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.provider}: {s.title}</a>{s.license && <span className="dim"> — {s.license}</span>}</li>
                ))}
              </ul>
              <div className="callout" style={{ marginTop: 'var(--s3)' }}>
                <strong style={{ color: 'var(--text)' }}>How to read this page.</strong> The explanations above are <em>AI-assisted summaries</em> written to be consistent with the sources listed; they are not copied from them and have not been independently verified by a human editor
                {c.verifiedAt ? ` (last verified ${fmtDate(c.verifiedAt)})` : ' yet'}. The “Live” section is retrieved directly from each provider with its own attribution. Where scientists disagree, the text says so. Spotted an error? Please open an issue.
              </div></section>
          </div>

          <aside className="k-aside" aria-label="Connections and tools">
            <div className="card"><p className="eyebrow">Connected ideas</p><MiniGraph id={id} /></div>
            <div className="card"><p className="eyebrow" style={{ marginBottom: '.6rem' }}>Related concepts</p>
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '.8rem' }}>
                {ns.map((n) => { const t = CONCEPT_BY_ID[n.id]; return (
                  <li key={n.id}><Link to={`/concept/${n.id}`} state={{ trail: [...trail, id].slice(-8) }} style={{ display: 'block' }}>
                    <span className="dot" style={{ display: 'inline-block', marginRight: 8, background: `hsl(${CATEGORY_BY_ID[t.category].hue} 75% 65%)` }} /><strong>{t.title}</strong>
                    <span className="muted" style={{ display: 'block', fontSize: 'var(--t-sm)' }}>{n.why}</span></Link></li>) })}
              </ul>
              <div className="row" style={{ marginTop: 'var(--s4)' }}>
                <Link className="btn btn-sm" to={`/compare?a=${id}${ns[0] ? `&b=${ns[0].id}` : ''}`}><Icon name="scale" size={16} /> Compare</Link>
              </div></div>
            <div className="card stack"><p className="eyebrow">Curiosity journal</p>
              <label htmlFor="note" className="sr-only">Your note about {c.title}</label>
              <textarea id="note" className="field" placeholder="What surprised you? What do you want to know next? (stays on your device)" value={note} onChange={(e) => setNote(e.target.value)} />
              <button className="btn btn-sm" disabled={!note.trim()} onClick={() => { addJournal(note, id); setNote(''); toast('Saved to your journal') }}>Save note</button>
              {journal.slice(0, 3).map((j) => <p key={j.id} className="note" style={{ borderTop: '1px solid var(--line)', paddingTop: '.6rem' }}>{j.text}</p>)}
            </div>
          </aside>
        </div>
      </article>
      )}
    </div>
  )
}
