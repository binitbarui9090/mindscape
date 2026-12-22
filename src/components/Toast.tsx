import { useEffect, useState } from 'react'

const listeners = new Set<(m: string) => void>()
export const toast = (m: string) => listeners.forEach((l) => l(m))

export function Toaster() {
  const [msg, setMsg] = useState<string | null>(null)
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>
    const l = (m: string) => { setMsg(m); clearTimeout(t); t = setTimeout(() => setMsg(null), 2600) }
    listeners.add(l)
    return () => { listeners.delete(l); clearTimeout(t) }
  }, [])
  return <div aria-live="polite" role="status">{msg && <div className="toast">{msg}</div>}</div>
}
