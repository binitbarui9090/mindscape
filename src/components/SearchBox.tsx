import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { searchConcepts } from '@/services/search'
import { CATEGORY_BY_ID } from '@/data/categories'
import { Icon } from './Icon'

const ASKS = ['Why do black holes evaporate?', 'How does CRISPR edit a gene?', 'What did Stoics really believe?', 'Where did money come from?', 'Why is the sky not green?', 'How do neurons remember?']

export function SearchBox({ placeholder = 'Search any concept, person or idea…', autoFocus, onPick, variant }: { placeholder?: string; autoFocus?: boolean; onPick?: (id: string) => void; variant?: 'hero' }) {
  const [ask, setAsk] = useState(0)
  const [typed, setTyped] = useState('')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const nav = useNavigate()
  const id = useId()
  const box = useRef<HTMLDivElement>(null)
  const hits = useMemo(() => searchConcepts(q), [q])
  const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  useEffect(() => {
    if (variant !== 'hero' || q || reduce) return
    let i = 0, hold = 0; const full = ASKS[ask]
    const t = setInterval(() => { if (i <= full.length) setTyped(full.slice(0, i++)); else if (++hold > 18) { clearInterval(t); setAsk((a) => (a + 1) % ASKS.length) } }, 55)
    return () => clearInterval(t)
  }, [variant, ask, q, reduce])
  useEffect(() => { setActive(0) }, [q])
  useEffect(() => {
    const h = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h)
  }, [])
  const go = (cid: string) => { setOpen(false); setQ(''); onPick ? onPick(cid) : nav(`/concept/${cid}`) }
  const open_ = open && q.trim().length > 0
  return (
    <div className={`search${variant === 'hero' ? ' search-hero' : ''}`} ref={box} role="search">
      <Icon name="search" className="ico" />
      <label htmlFor={id} className="sr-only">Search MINDSCAPE</label>
      <input id={id} type="search" autoComplete="off" autoFocus={autoFocus} value={q} placeholder={variant === 'hero' ? (reduce ? ASKS[0] : typed || ' ') : placeholder}
        role="combobox" aria-expanded={open_} aria-controls={`${id}-list`} aria-activedescendant={open_ && hits[active] ? `${id}-${active}` : undefined}
        onChange={(e) => { setQ(e.target.value); setOpen(true) }} onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, hits.length - 1)) }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
          else if (e.key === 'Enter' && hits[active]) { e.preventDefault(); go(hits[active].concept.id) }
          else if (e.key === 'Escape') setOpen(false)
        }} />
      {variant === 'hero' && <button type="button" className="search-go" aria-label={hits[0] ? `Open ${hits[0].concept.title}` : 'Explore concepts'} onClick={() => (hits[0] ? go(hits[0].concept.id) : nav('/explore'))}><Icon name="arrow" size={18} style={{ transform: 'rotate(-90deg)' }} /></button>}
      {open_ && (
        <div className="suggest" id={`${id}-list`} role="listbox" aria-label="Search results">
          {hits.length === 0 && <p className="dim" style={{ padding: '.8rem' }}>No match in the curated universe yet. Try a broader word.</p>}
          {hits.map((h, i) => (
            <button key={h.concept.id} id={`${id}-${i}`} role="option" aria-selected={i === active} onMouseEnter={() => setActive(i)} onClick={() => go(h.concept.id)}>
              <span className="dot" style={{ background: `hsl(${CATEGORY_BY_ID[h.concept.category].hue} 75% 65%)` }} />
              <span><strong style={{ fontWeight: 600 }}>{h.concept.title}</strong><br /><span className="dim" style={{ fontSize: 'var(--t-xs)' }}>{CATEGORY_BY_ID[h.concept.category].name}{h.concept.subcategory ? ` · ${h.concept.subcategory}` : ''}</span></span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
