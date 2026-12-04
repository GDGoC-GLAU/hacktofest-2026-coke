import { useRef } from 'react'
import Can from './Can'

const MOODS = ['Flat', 'Fizzy', 'Lively', 'Volatile', 'About to blow']

/**
 * A dark stage for the shakeable can: steps on the left, the can in the
 * middle and a big pressure readout on the right. The giant word behind it
 * fills with red and starts to rattle as the pressure builds.
 */
export default function ShakeStage() {
  const root = useRef<HTMLElement>(null)
  const num = useRef<HTMLSpanElement>(null)
  const mood = useRef<HTMLSpanElement>(null)
  const last = useRef(-1)

  const onPressure = (p: number) => {
    const el = root.current
    if (!el) return
    el.style.setProperty('--p', p.toFixed(3))
    el.style.setProperty('--jx', p > 0.02 ? (Math.random() * 2 - 1).toFixed(2) : '0')
    const pct = Math.round(p * 100)
    if (pct === last.current) return
    last.current = pct
    if (num.current) num.current.textContent = String(pct).padStart(2, '0')
    if (mood.current) mood.current.textContent = MOODS[Math.min(MOODS.length - 1, Math.floor(p * MOODS.length))]
  }

  return (
    <section className="shake-stage" ref={root} aria-labelledby="shake-title">
      <p className="shake-word" aria-hidden="true">
        <span>SHAKE</span>
        <span className="shake-word-fill">SHAKE</span>
      </p>

      <div className="shake-copy">
        <h2 className="section-title" id="shake-title">
          Build the <span className="red-text">pressure</span>
        </h2>
        <ol className="shake-steps">
          <li>
            <b>Drag</b> the can left and right, fast.
          </li>
          <li>
            Watch the <b>pressure</b> climb.
          </li>
          <li>
            <b>Tap</b> it open. More pressure, bigger spray.
          </li>
        </ol>
      </div>

      <div className="shake-can">
        <Can width={210} onPressure={onPressure} />
      </div>

      <div className="shake-meter" aria-hidden="true">
        <span className="meter-bar">
          <span className="meter-fill" />
        </span>
        <span className="meter-read">
          <span className="meter-num">
            <span ref={num}>00</span>
            <small>%</small>
          </span>
          <span className="meter-mood" ref={mood}>
            Flat
          </span>
        </span>
      </div>
    </section>
  )
}
