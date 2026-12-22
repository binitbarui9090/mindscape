import { Scene } from '@/components/Scene'
import { Heatmap } from './Heatmap'
import { CardCanvas } from '../achievements/CardCanvas'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '@/store'
import { CATEGORIES } from '@/data/categories'
import { CONCEPTS, CONCEPT_BY_ID } from '@/data'
import { Modal } from '@/components/Modal'
import { toast } from '@/components/Toast'
import { streak } from '@/utils/progress'
import { fmtDate } from '@/utils/format'
import type { CategoryId } from '@/data/types'

async function toAvatar(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Please choose an image file.')
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Could not read that image.')); i.src = url })
    const s = 256; const cv = document.createElement('canvas'); cv.width = cv.height = s
    const side = Math.min(img.width, img.height); cv.getContext('2d')!.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, s, s)
    return cv.toDataURL('image/jpeg', 0.85)
  } finally { URL.revokeObjectURL(url) }
}

export default function Profile() {
  const s = useStore()
  const { profile, saveProfile } = s
  const [name, setName] = useState(profile?.name ?? '')
  const [interests, setInterests] = useState<CategoryId[]>(profile?.interests ?? [])
  const [confirm, setConfirm] = useState<null | 'delete' | 'reset' | 'history'>(null)
  const file = useRef<HTMLInputElement>(null)
  const imp = useRef<HTMLInputElement>(null)
  const explored = Object.keys(s.explored).length
  const passed = s.quizzes.filter((q) => q.passed).length

  const exportJson = () => {
    const blob = new Blob([s.exportData()], { type: 'application/json' }); const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = `mindscape-data-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1500); toast('Data exported')
  }
  const onImport = async (f?: File) => {
    if (!f) return
    if (f.size > 20 * 1024 * 1024) return toast('That file is too large to be a MINDSCAPE export')
    const r = s.importData(await f.text()); toast(r.ok ? 'Data imported' : r.error ?? 'Import failed')
    if (imp.current) imp.current.value = ''
  }

  return (
    <div className="wrap page-in">
      <header className="pagehead stack"><p className="eyebrow">Your profile</p><h1>{profile ? profile.name : 'Make it yours'}</h1>
        <p className="lead">Everything here lives only in this browser. No account, no server, no tracking.</p></header>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', alignItems: 'start' }}>
        <section className="card stack" aria-labelledby="prof-h">
          <h2 id="prof-h" style={{ fontSize: 'var(--t-lg)' }}>Profile</h2>
          <div className="row">
            <span className="avatar" style={{ width: 72, height: 72, fontSize: '1.6rem' }}>{profile?.avatar ? <img src={profile.avatar} alt="Your profile picture" /> : (name[0] ?? '?').toUpperCase()}</span>
            <input ref={file} type="file" accept="image/*" className="sr-only" id="avatar" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { saveProfile({ name: name || profile?.name || 'Explorer', avatar: await toAvatar(f) }); toast('Picture saved on this device') } catch (err) { toast((err as Error).message) } }} />
            <label htmlFor="avatar" className="btn btn-sm" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); file.current?.click() } }}>Choose picture</label>
          </div>
          <label htmlFor="pname" className="eyebrow">Display name</label>
          <input id="pname" className="field" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ada" />
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}><legend className="eyebrow" style={{ marginBottom: '.5rem' }}>Interests</legend>
            <div className="row">{CATEGORIES.map((c) => <button key={c.id} type="button" className="chip" aria-pressed={interests.includes(c.id)} onClick={() => setInterests((i) => (i.includes(c.id) ? i.filter((x) => x !== c.id) : [...i, c.id]))}>{c.glyph} {c.name}</button>)}</div></fieldset>
          <div className="row"><button className="btn btn-primary" disabled={!name.trim()} onClick={() => { saveProfile({ name, interests }); toast('Profile saved') }}>Save profile</button></div>
        </section>

        <section className="card stack" aria-labelledby="prog-h">
          <h2 id="prog-h" style={{ fontSize: 'var(--t-lg)' }}>Progress</h2>
          <div className="row" style={{ gap: 'var(--s6)' }}>
            <div><div className="stat">{explored}<span className="dim" style={{ fontSize: '1rem' }}>/{CONCEPTS.length}</span></div><div className="note">concepts explored</div></div>
            <div><div className="stat">{passed}</div><div className="note">challenges passed</div></div>
            <div><div className="stat">{streak(s.activeDays)}</div><div className="note">day streak</div></div>
          </div>
          <div className="progress" aria-hidden="true"><i style={{ width: `${(explored / CONCEPTS.length) * 100}%` }} /></div>
          <Link className="btn btn-sm" to="/cards">{s.cards.length} knowledge card{s.cards.length === 1 ? '' : 's'}</Link>
        </section>
      </div>

      <Heatmap />

      <section className="section" style={{ paddingBottom: 0 }} aria-labelledby="pc-h">
        <div className="hm-head"><h2 id="pc-h" style={{ fontSize: 'var(--t-xl)' }}>Card collection</h2><Link className="btn btn-sm" to="/cards">Open all cards</Link></div>
        {s.cards.length === 0 ? <p className="muted">Finish a quest on any concept page and its card appears here. Pass the full challenge to upgrade it.</p> : (
          <div className="pf-cards">{s.cards.map((c) => (
            <Link key={c.id} to={`/cards/${encodeURIComponent(c.id)}`} aria-label={`${c.title}, ${c.levelName}`}><CardCanvas card={c} />
              <p className="note"><strong>{c.title}</strong><br />{c.levelName} · {fmtDate(c.at)}</p></Link>))}</div>)}
      </section>

      <Scene variant="sky" nested label="Your data stays on your device">
        <h2>Your mind, kept on your device.</h2>
        <p>No account, no server, no tracking. Export it, move it, or delete it whenever you like.</p>
      </Scene>

      <section className="section" style={{ paddingBottom: 0 }} aria-labelledby="bm-h"><h2 id="bm-h" style={{ fontSize: 'var(--t-xl)', marginBottom: 'var(--s4)' }}>Saved knowledge</h2>
        {s.bookmarks.length === 0 ? <p className="muted">Nothing saved yet. Use “Save” on any concept page.</p> : <div className="row">{s.bookmarks.map((id) => CONCEPT_BY_ID[id] && <Link key={id} className="chip" to={`/concept/${id}`}>{CONCEPT_BY_ID[id].title}</Link>)}</div>}</section>

      <section className="section" style={{ paddingBottom: 0 }} aria-labelledby="qh-h"><h2 id="qh-h" style={{ fontSize: 'var(--t-xl)', marginBottom: 'var(--s4)' }}>Quiz history</h2>
        {s.quizzes.length === 0 ? <p className="muted">No attempts yet.</p> : (
          <div style={{ overflowX: 'auto' }}><table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'var(--t-sm)' }}>
            <thead><tr style={{ textAlign: 'left', color: 'var(--text-3)' }}><th scope="col" style={{ padding: '.5rem' }}>Challenge</th><th scope="col">Score</th><th scope="col">Result</th><th scope="col">Date</th></tr></thead>
            <tbody>{s.quizzes.slice(0, 15).map((q) => <tr key={q.id} style={{ borderTop: '1px solid var(--line)' }}><td style={{ padding: '.6rem .5rem' }}>{q.title}</td><td>{q.correct}/{q.total}</td><td style={{ color: q.passed ? 'var(--ok)' : 'var(--text-2)' }}>{q.passed ? 'Passed' : 'Try again'}</td><td className="dim">{fmtDate(q.at)}</td></tr>)}</tbody></table></div>)}</section>

      <section className="section" aria-labelledby="data-h"><h2 id="data-h" style={{ fontSize: 'var(--t-xl)', marginBottom: 'var(--s2)' }}>Your data</h2>
        <p className="muted" style={{ marginBottom: 'var(--s4)', maxWidth: '62ch' }}>Stored in this browser's IndexedDB and localStorage. Back it up or move it between devices with an export file. <Link to="/privacy" style={{ textDecoration: 'underline' }}>Read exactly what is sent over the network.</Link></p>
        <div className="row">
          <button className="btn" onClick={exportJson}>Export data</button>
          <input ref={imp} className="sr-only" id="import" type="file" accept="application/json,.json" onChange={(e) => onImport(e.target.files?.[0])} />
          <label htmlFor="import" className="btn" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); imp.current?.click() } }}>Import data</label>
          <button className="btn btn-danger" onClick={() => setConfirm('history')}>Clear learning history</button>
          <button className="btn btn-danger" onClick={() => setConfirm('reset')}>Reset profile</button>
          <button className="btn btn-danger" onClick={() => setConfirm('delete')}>Delete all my data</button>
        </div></section>

      {confirm && (
        <Modal title={confirm === 'delete' ? 'Delete all personal data?' : confirm === 'reset' ? 'Reset your profile?' : 'Clear learning history?'} onClose={() => setConfirm(null)}>
          <p className="muted">{confirm === 'delete' ? 'This removes your profile, bookmarks, journal, quiz history, cards, preferences and cached content from this browser. It cannot be undone — export first if unsure.'
            : confirm === 'reset' ? 'Your name, picture and interests will be removed. Journal, cards and history stay.' : 'Explored concepts, activity, revision schedule and quiz history are cleared. Cards, journal and bookmarks stay.'}</p>
          <div className="row" style={{ marginTop: 'var(--s5)', justifyContent: 'flex-end' }}>
            <button className="btn" onClick={() => setConfirm(null)}>Cancel</button>
            <button className="btn btn-danger" onClick={async () => { if (confirm === 'delete') { await s.deleteEverything(); setName(''); setInterests([]) } else if (confirm === 'reset') { s.resetProfile(); setName(''); setInterests([]) } else s.clearHistory(); setConfirm(null); toast('Done') }}>Confirm</button>
          </div>
        </Modal>)}
    </div>
  )
}
