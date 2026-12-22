export const fmtYear = (y: number) => (y < 0 ? `${Math.abs(y)} BC` : `${y}`)
export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
export const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n))
