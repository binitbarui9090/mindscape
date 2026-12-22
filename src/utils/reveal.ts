/** Scroll-reveal: tags content blocks inside <main> and fades/lifts them in as they enter the viewport. */
const SELECTOR = [
  '[data-reveal]', '.pagehead', '.section > h2', '.section > .eyebrow', '.card', '.fact', '.person', 'details.acc',
  '.cat-tile', '.stamp', '.ticket', '.stat', '.callout', '.prose > *', '.sources', '.loop', '.lead', '.shelf',
].join(',')
const SKIP = '.hero2, .h-obj, .w-card, .uni, .tlh, [class*="tlh-"], .stage, .fo-pop, .modal, .notebook, [data-no-reveal]'

export function startReveal(root: HTMLElement): () => void {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 })
  const seen = new WeakSet<Element>()
  const tag = () => {
    const groups = new Map<Element, number>()
    root.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
      if (seen.has(el) || el.closest(SKIP) || el.closest('.reveal') && el.closest('.reveal') !== el && el.parentElement?.closest('.reveal')) return
      seen.add(el)
      const p = el.parentElement!, i = groups.get(p) ?? 0; groups.set(p, i + 1)
      el.style.setProperty('--i', String(Math.min(i, 6)))
      el.classList.add('reveal'); io.observe(el)
    })
  }
  tag()
  let t = 0
  const mo = new MutationObserver(() => { cancelAnimationFrame(t); t = requestAnimationFrame(tag) })
  mo.observe(root, { childList: true, subtree: true })
  return () => { mo.disconnect(); io.disconnect(); cancelAnimationFrame(t) }
}
