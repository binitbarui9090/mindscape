import { Component, type ReactNode } from 'react'

export class ErrorBoundary extends Component<{ children: ReactNode }, { err: Error | null }> {
  state = { err: null as Error | null }
  static getDerivedStateFromError(err: Error) { return { err } }
  componentDidCatch(err: Error) { console.error('[MINDSCAPE] render error', err) }
  render() {
    if (!this.state.err) return this.props.children
    return (
      <div className="wrap-narrow section stack" role="alert">
        <p className="eyebrow">Something went wrong</p>
        <h1 style={{ fontSize: 'var(--t-2xl)' }}>This page hit a snag.</h1>
        <p className="muted">Your data is safe on your device. Try reloading or heading back home.</p>
        <div className="row"><button className="btn btn-primary" onClick={() => location.reload()}>Reload</button><a className="btn" href="/">Home</a></div>
      </div>
    )
  }
}
