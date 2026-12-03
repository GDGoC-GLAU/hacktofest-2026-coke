import { useEffect, useState } from 'react'

/** One-time intro overlay: "awakening" progress bar, then wipes away. */
export default function Loader() {
  const [pct, setPct] = useState(0)
  const [gone, setGone] = useState(false)
  useEffect(() => {
    const id = setInterval(() => {
      setPct((p) => {
        const next = Math.min(100, p + 4 + Math.random() * 9)
        if (next >= 100) {
          clearInterval(id)
          setTimeout(() => setGone(true), 650)
        }
        return next
      })
    }, 70)
    return () => clearInterval(id)
  }, [])
  if (gone) return null
  return (
    <div className={`loader ${pct >= 100 ? 'loader-out' : ''}`} role="status" aria-live="polite">
      <img className="loader-icon" src="/icon.svg" alt="" width="96" height="96" />
      <p className="loader-title">HACKTOPUS</p>
      <div className="loader-bar">
        <span style={{ width: `${pct}%` }} />
      </div>
      <p className="loader-sub">{pct < 100 ? `Chilling the cans… ${Math.floor(pct)}%` : 'Ice cold'}</p>
    </div>
  )
}
