import { useEffect, useMemo, useRef } from 'react'
import type { EarnedCard } from '@/store/types'
import { renderCard, CARD_W, CARD_H } from './renderCard'
import { useStore } from '@/store'

/** The card shows the learner's current profile name (so renaming updates every card), falling back to the name it was issued with. */
export const useHolder = () => useStore((s) => s.profile?.name)

export function CardCanvas({ card: issued, className, tilt }: { card: EarnedCard; className?: string; tilt?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const name = useHolder()
  const card = useMemo(() => ({ ...issued, holder: name || issued.holder }), [issued, name])
  useEffect(() => { let live = true; renderCard(ref.current!, card).catch(() => { if (live) console.warn('card render failed') }); return () => { live = false } }, [card])
  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!tilt || e.pointerType === 'touch') return
    const b = e.currentTarget.getBoundingClientRect(); const x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5
    e.currentTarget.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`
  }
  return <canvas ref={ref} className={className} width={CARD_W} height={CARD_H} role="img" onPointerMove={onMove} onPointerLeave={(e) => { e.currentTarget.style.transform = '' }}
    aria-label={`Knowledge card: ${card.title}, ${card.levelName}, ${card.kind === 'quest' ? `${card.correct} XP` : `score ${card.correct} of ${card.total}`}, earned by ${card.holder}`}
    style={{ width: '100%', height: 'auto', aspectRatio: `${CARD_W}/${CARD_H}`, borderRadius: 28, transition: 'transform .2s ease-out', boxShadow: '0 30px 80px -30px #000' }} />
}
