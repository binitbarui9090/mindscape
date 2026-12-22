import { HeroStage } from './HeroStage'

/**
 * The landing page is just the search. The earlier sections (daily discovery, domain slider, ideas that cross borders,
 * recent arc, space picture, "the loop") still exist as components in this folder, so they can be put back.
 */
export default function Home() {
  return (
    <div className="page-in">
      <HeroStage />
    </div>
  )
}
