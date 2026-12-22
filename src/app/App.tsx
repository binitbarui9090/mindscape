import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Layout } from '@/components/Layout'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { useStore } from '@/store'
import Home from '@/features/discovery/Home'

const Explore = lazy(() => import('@/features/categories/Explore'))
const Category = lazy(() => import('@/features/categories/Category'))
const ConceptPage = lazy(() => import('@/features/knowledge/ConceptPage'))
const Universe = lazy(() => import('@/features/graph/Universe'))
const Challenges = lazy(() => import('@/features/challenges/Challenges'))
const Play = lazy(() => import('@/features/challenges/Play'))
const Cards = lazy(() => import('@/features/achievements/Cards'))
const Profile = lazy(() => import('@/features/profile/Profile'))
const Privacy = lazy(() => import('@/features/settings/Privacy'))
const Timeline = lazy(() => import('@/features/tools/Timeline'))
const Compare = lazy(() => import('@/features/tools/Compare'))
const Journal = lazy(() => import('@/features/tools/Journal'))
const NotFound = () => (<div className="wrap-narrow section stack"><p className="eyebrow">404</p><h1 style={{ fontSize: 'var(--t-2xl)' }}>Lost in the mindscape.</h1><a className="btn btn-primary" href="/">Return home</a></div>)

export default function App() {
  const hydrate = useStore((s) => s.hydrate)
  const ready = useStore((s) => s.ready)
  const motion = useStore((s) => s.prefs.motion)
  useEffect(() => { hydrate() }, [hydrate])
  useEffect(() => { document.documentElement.dataset.motion = motion === 'reduce' ? 'reduce' : 'full' }, [motion])
  if (!ready) return <div className="ambient" aria-busy="true" />
  return (
    <ErrorBoundary>
      <Suspense fallback={<div className="wrap section"><div className="skeleton" style={{ height: 40, width: '40%' }} /><div className="skeleton" style={{ height: 200, marginTop: 24 }} /></div>}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="explore" element={<Explore />} />
            <Route path="category/:id" element={<Category />} />
            <Route path="concept/:id" element={<ConceptPage />} />
            <Route path="universe" element={<Universe />} />
            <Route path="challenges" element={<Challenges />} />
            <Route path="play/:kind/:target?" element={<Play />} />
            <Route path="cards" element={<Cards />} />
            <Route path="cards/:id" element={<Cards />} />
            <Route path="profile" element={<Profile />} />
            <Route path="privacy" element={<Privacy />} />
            <Route path="timeline" element={<Timeline />} />
            <Route path="compare" element={<Compare />} />
            <Route path="journal" element={<Journal />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </ErrorBoundary>
  )
}
