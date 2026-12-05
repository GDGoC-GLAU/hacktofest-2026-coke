import { useEffect, useState, type CSSProperties } from 'react'
import { EVENT } from '../data/event'
import { finishIntro } from './intro'

// the logo's own drawing (unrotated): the opening and the pull tab, rivet at (50, 47)
const SCORE = 'M50 14C61.5 14 67 20.5 65.4 28.2C64.1 34.4 57.8 38 50 38C42.2 38 35.9 34.4 34.6 28.2C33 20.5 38.5 14 50 14Z'
const TAB = 'M50.0 33H50.0A14.5 14.5 0 0 1 64.5 47.5V70.5A14.5 14.5 0 0 1 50.0 85H50.0A14.5 14.5 0 0 1 35.5 70.5V47.5A14.5 14.5 0 0 1 50.0 33ZM50 59H50A9 9 0 0 1 59 68V71A9 9 0 0 1 50 80H50A9 9 0 0 1 41 71V68A9 9 0 0 1 50 59ZM45.7 47A4.3 4.3 0 1 0 54.3 47A4.3 4.3 0 1 0 45.7 47Z'
const VIEW = '18 6 64 88'

// fizz that escapes the opening, in px: [dx, dy, size, delay ms]
const FIZZ: [number, number, number, number][] = [
  [-18, -46, 7, 0],
  [-6, -60, 5, 40],
  [8, -54, 8, 10],
  [20, -40, 5, 70],
  [-28, -24, 4, 90],
  [28, -22, 5, 50],
  [-12, -34, 4, 120],
  [14, -70, 4, 100],
  [2, -80, 6, 30],
]

type Phase = 'shut' | 'crack' | 'out' | 'gone'

const setIntro = (v: string | null) => {
  const d = document.documentElement.dataset
  if (v) d.intro = v
  else {
    delete d.intro
    window.dispatchEvent(new Event('intro-done'))
    finishIntro()
  }
}

/**
 * The intro: the screen is the can's lid. Once the page has really loaded
 * (fonts and all), the tab presses down, lifts towards you on its rivet, the
 * can cracks with a puff of fizz, and the lid fades off the page.
 *
 * Everything that moves is a transform or opacity on its own layer, so the
 * graphics card animates it even while the page is still busy underneath;
 * the 3D scenes hold off starting up until the intro is over.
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
    // then wait for a quiet moment, so no leftover page work lands mid-animation
    const quiet = () => new Promise<void>((r) => (window.requestIdleCallback ? window.requestIdleCallback(() => r(), { timeout: 800 }) : setTimeout(r, 100)))
    Promise.race([ready, cap])
      .then(quiet)
      .then(() => {
        if (!alive) return
        // give the browser a clean frame before the first move
        requestAnimationFrame(() => {
          if (!alive) return
          if (reduced) {
            setPhase('out')
            timers.push(window.setTimeout(() => (setPhase('gone'), setIntro(null)), 500))
            return
          }
          setIntro('crack')
          setPhase('crack')
          timers.push(window.setTimeout(() => (setIntro('out'), setPhase('out')), 1000))
          timers.push(window.setTimeout(() => (setPhase('gone'), setIntro(null)), 1700))
        })
      })
    return () => {
      alive = false
      timers.forEach(clearTimeout)
    }
  }, [])

  if (phase === 'gone') return null
  return (
    <div className={`loader loader-${phase}`} role="status" aria-label="Loading">
      <div className="ld-mark" aria-hidden="true">
        <div className="ld-turn">
          <svg className="ld-layer" viewBox={VIEW}>
            <path className="ld-score" d={SCORE} />
          </svg>
          <svg className="ld-layer ld-hole" viewBox={VIEW}>
            <path d={SCORE} />
          </svg>
          <div className="ld-fizz">
            {FIZZ.map(([dx, dy, size, d], i) => (
              <i key={i} style={{ '--dx': `${dx}px`, '--dy': `${dy}px`, width: size, height: size, animationDelay: `${d + 380}ms` } as CSSProperties} />
            ))}
          </div>
          <svg className="ld-layer ld-tab" viewBox={VIEW}>
            <path d={TAB} fillRule="evenodd" />
          </svg>
        </div>
      </div>
      <p className="ld-word" aria-hidden="true">
        HACK<b>TOPUS</b>
      </p>
      <p className="ld-sub" aria-hidden="true">
        {EVENT.dateLabel} · {EVENT.venue}
      </p>
    </div>
  )
}
