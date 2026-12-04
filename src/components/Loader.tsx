import { useEffect, useState, type CSSProperties } from 'react'
import { EVENT } from '../data/event'

// the logo's own drawing: the opening and the pull tab, rivet at (50, 47)
const SCORE = 'M50 14C61.5 14 67 20.5 65.4 28.2C64.1 34.4 57.8 38 50 38C42.2 38 35.9 34.4 34.6 28.2C33 20.5 38.5 14 50 14Z'
const TAB = 'M50.0 33H50.0A14.5 14.5 0 0 1 64.5 47.5V70.5A14.5 14.5 0 0 1 50.0 85H50.0A14.5 14.5 0 0 1 35.5 70.5V47.5A14.5 14.5 0 0 1 50.0 33ZM50 59H50A9 9 0 0 1 59 68V71A9 9 0 0 1 50 80H50A9 9 0 0 1 41 71V68A9 9 0 0 1 50 59ZM45.7 47A4.3 4.3 0 1 0 54.3 47A4.3 4.3 0 1 0 45.7 47Z'

// fizz that escapes when the tab cracks the can: [dx, dy, radius, delay ms]
const FIZZ: [number, number, number, number][] = [
  [-14, -30, 2.2, 0],
  [-5, -38, 1.6, 40],
  [6, -34, 2.6, 10],
  [15, -26, 1.8, 70],
  [-20, -16, 1.4, 90],
  [21, -14, 1.5, 50],
  [-9, -24, 1.2, 120],
  [10, -44, 1.3, 100],
  [1, -52, 1.9, 30],
]

type Phase = 'shut' | 'crack' | 'out' | 'gone'

/**
 * The intro: the screen is the can's lid. Once the page has really loaded
 * (fonts and all), the tab lifts, the can cracks with a puff of fizz, and the
 * lid slides away.
 */
export default function Loader() {
  const [phase, setPhase] = useState<Phase>('shut')

  useEffect(() => {
    document.getElementById('boot')?.remove()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const loaded = new Promise<void>((res) => (document.readyState === 'complete' ? res() : window.addEventListener('load', () => res(), { once: true })))
    const ready = Promise.all([loaded, document.fonts?.ready, new Promise((r) => setTimeout(r, reduced ? 0 : 700))])
    const cap = new Promise((r) => setTimeout(r, 3500)) // never hold the page hostage
    const timers: number[] = []
    let alive = true
    Promise.race([ready, cap]).then(() => {
      if (!alive) return
      if (reduced) {
        setPhase('out')
        timers.push(window.setTimeout(() => setPhase('gone'), 400))
        return
      }
      setPhase('crack')
      timers.push(window.setTimeout(() => setPhase('out'), 850))
      timers.push(window.setTimeout(() => setPhase('gone'), 1700))
    })
    return () => {
      alive = false
      timers.forEach(clearTimeout)
    }
  }, [])

  if (phase === 'gone') return null
  return (
    <div className={`loader loader-${phase}`} role="status" aria-label="Loading">
      <svg className="ld-mark" viewBox="18 6 64 88" aria-hidden="true">
        <g transform="rotate(-22 50 50)">
          <path className="ld-score" d={SCORE} />
          <g className="ld-fizz">
            {FIZZ.map(([dx, dy, r, d], i) => (
              <circle key={i} cx="50" cy="26" r={r} style={{ '--dx': `${dx}px`, '--dy': `${dy}px`, animationDelay: `${d}ms` } as CSSProperties} />
            ))}
          </g>
          <path className="ld-tab" d={TAB} fillRule="evenodd" />
        </g>
      </svg>
      <p className="ld-word" aria-hidden="true">
        HACK<b>TOPUS</b>
      </p>
      <p className="ld-sub" aria-hidden="true">
        {EVENT.dateLabel} · {EVENT.venue}
      </p>
    </div>
  )
}
