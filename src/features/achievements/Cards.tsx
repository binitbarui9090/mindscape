import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useStore } from '@/store'
import { CardCanvas, useHolder } from './CardCanvas'
import { cardFileName, cardToBlob } from './renderCard'
import { Icon } from '@/components/Icon'
import { toast } from '@/components/Toast'
import { LEVELS } from '../challenges/engine'
import { fmtDate } from '@/utils/format'
import type { EarnedCard } from '@/store/types'

async function download(card: EarnedCard) {
  const blob = await cardToBlob(card); const url = URL.createObjectURL(blob)
  const a = document.createElement('a'); a.href = url; a.download = cardFileName(card); document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000); toast('PNG downloaded')
}
async function share(card: EarnedCard) {
  const blob = await cardToBlob(card); const file = new File([blob], cardFileName(card), { type: 'image/png' })
  const data = { files: [file], title: `${card.title} — MINDSCAPE`, text: `I earned “${card.levelName}” in ${card.title} on MINDSCAPE.` }
  if (navigator.canShare?.(data)) { try { await navigator.share(data) } catch { /* cancelled */ } }
  else { await download(card); toast('Sharing is not supported here — saved as a PNG instead') }
}

export default function Cards() {
  const { id } = useParams(); const nav = useNavigate()
  const cards = useStore((s) => s.cards)
  const profileName = useHolder(); const saveProfile = useStore((s) => s.saveProfile)
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const current = id ? cards.find((c) => c.id === decodeURIComponent(id)) : null

  if (id && !current) return <div className="wrap-narrow section stack"><h1>Card not found</h1><p className="muted">It may have been deleted, or it lives on another device — cards are stored only in your browser.</p><Link className="btn" to="/cards">All cards</Link></div>

  if (current) {
    const shown = { ...current, holder: profileName || current.holder }
    const act = (f: (c: EarnedCard) => Promise<void>) => async () => { setBusy(true); try { await f(shown) } finally { setBusy(false) } }
    return (
      <div className="wrap section page-in" style={{ display: 'grid', gap: 'var(--s7)', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', alignItems: 'start' }}>
        <div style={{ maxWidth: 460, width: '100%', justifySelf: 'center' }}><CardCanvas card={current} tilt /></div>
        <div className="stack">
          <button className="btn btn-ghost btn-sm" onClick={() => nav('/cards')}>← All cards</button>
          <p className="eyebrow">{current.levelName}</p>
          <h1 style={{ fontSize: 'var(--t-2xl)' }}>{current.title}</h1>
          <p className="muted">Earned by <strong>{shown.holder}</strong> on {fmtDate(current.at)} {current.kind === 'quest' ? <>with {current.correct} of {current.total} quest XP. This tier is not challenge-verified.</> : <>with {current.correct}/{current.total} ({Math.round(current.correct / current.total * 100)}%).</>}</p>
          <div className="row">
            <button className="btn btn-primary" disabled={busy} onClick={act(download)}><Icon name="download" size={18} /> Download PNG</button>
            <button className="btn" disabled={busy} onClick={act(share)}><Icon name="share" size={18} /> Share</button>
            {current.conceptId && <Link className="btn btn-ghost" to={`/play/topic/${current.conceptId}`}>{current.kind === 'quest' ? 'Take the challenge' : 'Improve score'}</Link>}
          </div>
          {!profileName && (
            <form className="row" onSubmit={(e) => { e.preventDefault(); if (draft.trim()) { saveProfile({ name: draft }); toast('Name added to your cards') } }}>
              <label htmlFor="cname" className="sr-only">Your name on the card</label>
              <input id="cname" className="field" style={{ maxWidth: 260 }} maxLength={40} placeholder="Add your name to the card" value={draft} onChange={(e) => setDraft(e.target.value)} />
              <button className="btn" disabled={!draft.trim()}>Put my name on it</button>
            </form>)}
          <p className="note">Cards are generated on your device. This is a MINDSCAPE learning achievement and is not an official academic qualification or accredited certificate.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="wrap page-in">
      <header className="pagehead stack"><p className="eyebrow">Collection</p><h1>Knowledge Cards</h1>
        <p className="lead">Finish a topic's quest to add its card, then pass the challenge with 80% or more to upgrade it. Four levels, each with its own finish.</p></header>
      <div className="row" style={{ marginBottom: 'var(--s5)' }}><span className="chip">Quest Complete · unscored</span>{LEVELS.map((l) => <span key={l.id} className="chip">{l.name} · {Math.round(l.min * 100)}%+</span>)}</div>
      {cards.length === 0 ? (
        <div className="card stack" style={{ textAlign: 'center', padding: 'var(--s8) var(--s5)' }}><Icon name="lock" size={32} style={{ margin: '0 auto' }} /><h2>No cards yet</h2><p className="muted">Finish the quest on any concept, or score 80% on a challenge, to unlock your first card.</p><div className="row" style={{ justifyContent: 'center' }}><Link className="btn btn-primary" to="/explore">Start exploring</Link><Link className="btn" to="/challenges">Browse challenges</Link></div></div>
      ) : (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
          {cards.map((c) => (
            <Link key={c.id} to={`/cards/${encodeURIComponent(c.id)}`} aria-label={`${c.title}, ${c.levelName}`} style={{ display: 'block' }}><CardCanvas card={c} tilt />
              <p style={{ marginTop: '.6rem' }}><strong>{c.title}</strong></p><p className="note">{c.levelName} · {c.kind === 'quest' ? `${c.correct} XP` : `${c.correct}/${c.total}`} · {fmtDate(c.at)}</p></Link>))}
        </div>)}
    </div>
  )
}
