import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Modal } from './Modal'
import { Icon } from './Icon'
import { searchConcepts } from '@/services/search'
import { CATEGORY_BY_ID } from '@/data/categories'

export const PAGES = [
  { to: '/explore', label: 'Explore', hint: 'Open world & shelves' }, { to: '/universe', label: 'Universe', hint: '3D knowledge graph' },
  { to: '/challenges', label: 'Challenges', hint: 'Quizzes & daily challenge' }, { to: '/timeline', label: 'Timeline', hint: 'History, left to right' },
  { to: '/compare', label: 'Compare', hint: 'Two ideas side by side' }, { to: '/journal', label: 'Journal', hint: 'Your curiosity notes' },
  { to: '/cards', label: 'Cards', hint: 'Your Knowledge Cards' }, { to: '/profile', label: 'Profile', hint: 'Activity, cards, data' }, { to: '/privacy', label: 'Privacy & sources', hint: 'What leaves your browser' },
]

/** Quick search + jump (⌘K / Ctrl+K / “/”): concepts and pages from anywhere. */
export function Palette({ onClose }: { onClose: () => void }) {
  const nav = useNavigate(); const [q, setQ] = useState(''); const [i, setI] = useState(0); const list = useRef<HTMLUListElement>(null)
  const items = useMemo(() => {
    const t = q.trim().toLowerCase()
    const pages = PAGES.filter((p) => !t || p.label.toLowerCase().includes(t)).map((p) => ({ key: p.to, to: p.to, title: p.label, sub: p.hint, icon: 'arrow' as const }))
    const concepts = t ? searchConcepts(t, 7).map((h) => ({ key: h.concept.id, to: `/concept/${h.concept.id}`, title: h.concept.title, sub: CATEGORY_BY_ID[h.concept.category].name, icon: 'book' as const })) : []
    return [...concepts, ...pages].slice(0, 9)
  }, [q])
  useEffect(() => { setI(0) }, [q])
  useEffect(() => { list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }) }, [i])
  const go = (to: string) => { onClose(); nav(to) }
  const key = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setI((n) => Math.min(items.length - 1, n + 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setI((n) => Math.max(0, n - 1)) }
    else if (e.key === 'Enter' && items[i]) { e.preventDefault(); go(items[i].to) }
  }
  return (
    <Modal title="Search MINDSCAPE" onClose={onClose}>
      <div className="pal">
        <input className="field" data-autofocus role="combobox" aria-expanded="true" aria-controls="pal-list" aria-activedescendant={items[i] ? `pal-${items[i].key}` : undefined} aria-label="Search concepts and pages"
          placeholder="Search a concept, or jump to a page…" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={key} />
        <ul id="pal-list" role="listbox" ref={list} aria-label="Results">
          {items.map((it, k) => <li key={it.key} id={`pal-${it.key}`} role="option" aria-selected={k === i} onMouseEnter={() => setI(k)} onClick={() => go(it.to)}>
            <Icon name={it.icon} size={16} /><span><b>{it.title}</b><small>{it.sub}</small></span></li>)}
          {q && items.length === 0 && <li className="pal-empty">No matches. Try a broader word.</li>}
        </ul>
        <p className="note pal-hint"><kbd>↑</kbd> <kbd>↓</kbd> to move · <kbd>Enter</kbd> to open · <kbd>Esc</kbd> to close</p>
      </div>
    </Modal>
  )
}
