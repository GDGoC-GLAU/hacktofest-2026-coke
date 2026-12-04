import { useEffect, useRef } from 'react'
import Can from './Can'
import { usePrefersReducedMotion } from './hooks'

const MOODS = ['Flat', 'Fizzy', 'Lively', 'Volatile', 'About to blow']
const RESULT = ['Pssst.', 'A little fizz.', 'Nice spray.', 'Geyser!', 'Absolute eruption.']

interface Drop {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  age: number
  life: number
  foam: boolean
  tint: string
}

const TINTS = ['#ffffff', '#ffffff', '#f6efe4', '#efe3cf']
const GRAVITY = 1900 // px/s²

/**
 * The shakeable can on a dark stage. Shake it to build pressure, tap to crack
 * it: a geyser of foam shoots out of the top, as high and as long as the
 * pressure you built. The can reseals a moment later so you can go again.
 */
export default function ShakeStage() {
  const root = useRef<HTMLElement>(null)
  const spray = useRef<HTMLCanvasElement>(null)
  const num = useRef<HTMLSpanElement>(null)
  const mood = useRef<HTMLSpanElement>(null)
  const last = useRef(-1)
  const burst = useRef<(x: number, y: number, power: number) => void>(() => {})
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    const section = root.current
    const canvas = spray.current
    if (!section || !canvas) return
    const ctx = canvas.getContext('2d')!
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let W = 0
    let H = 0
    const size = () => {
      W = section.clientWidth
      H = section.clientHeight
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    size()
    const ro = new ResizeObserver(size)
    ro.observe(section)

    const drops: Drop[] = []
    // emitters keep pouring for a while after the crack: the bigger the pressure, the longer
    let emit: { x: number; y: number; power: number; left: number; total: number } | null = null
    let raf = 0
    let prev = 0

    const spawn = (x: number, y: number, p: number, n: number) => {
      // a tight, tall jet at high pressure; a lazy wide spill at low
      const spread = 0.55 - p * 0.4
      const height = 60 + p * H * 0.95
      const v = Math.sqrt(2 * GRAVITY * height)
      for (let i = 0; i < n; i++) {
        const foam = Math.random() < 0.3
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 2 * spread
        const sp = foam ? v * (0.15 + Math.random() * 0.25) : v * (0.55 + Math.random() * 0.5)
        drops.push({
          x: x + (Math.random() - 0.5) * (10 + p * 26),
          y,
          vx: Math.cos(a) * sp + (Math.random() - 0.5) * 40,
          vy: Math.sin(a) * sp,
          r: foam ? 8 + Math.random() * (10 + p * 16) : 1.5 + Math.random() * (3 + p * 3),
          age: 0,
          life: foam ? 0.9 + Math.random() * 0.8 : 1.6 + Math.random() * 1.2,
          foam,
          tint: TINTS[(Math.random() * TINTS.length) | 0],
        })
      }
    }

    const frame = (now: number) => {
      const dt = prev ? Math.min(0.033, (now - prev) / 1000) : 0.016
      prev = now
      if (emit) {
        const rate = emit.total / (0.25 + emit.power * 1.3) // drops per second
        spawn(emit.x, emit.y, emit.power * (0.75 + 0.25 * (emit.left / (0.25 + emit.power * 1.3))), Math.ceil(rate * dt))
        emit.left -= dt
        if (emit.left <= 0) emit = null
      }
      ctx.clearRect(0, 0, W, H)
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i]
        d.age += dt
        if (d.foam) {
          // foam is light: it floats up a little, drifts and puffs out
          d.vx *= 0.9
          d.vy = d.vy * 0.9 - 30 * dt
          d.r += 6 * dt
        } else {
          d.vy += GRAVITY * dt
          d.vx *= 0.995
        }
        d.x += d.vx * dt
        d.y += d.vy * dt
        if (d.age > d.life || d.y > H + 30) {
          drops.splice(i, 1)
          continue
        }
        const fade = Math.min(1, (d.life - d.age) / 0.4)
        ctx.globalAlpha = (d.foam ? 0.55 : 0.95) * fade
        ctx.fillStyle = d.tint
        ctx.beginPath()
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2)
        ctx.fill()
        if (!d.foam && d.r > 2.4) {
          // a glint on the bigger drops
          ctx.globalAlpha = 0.6 * fade
          ctx.fillStyle = '#ffffff'
          ctx.beginPath()
          ctx.arc(d.x - d.r * 0.35, d.y - d.r * 0.35, d.r * 0.3, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.globalAlpha = 1
      raf = drops.length || emit ? requestAnimationFrame(frame) : 0
      if (!raf) prev = 0
    }

    burst.current = (cx, cy, power) => {
      const r = section.getBoundingClientRect()
      const x = cx - r.left
      const y = cy - r.top
      const p = Math.max(0.05, power)
      // a puff of foam right at the mouth, then the jet
      spawn(x, y, 0.05, 24 + p * 70)
      emit = { x, y, power: p, left: 0.25 + p * 1.3, total: 50 + p * 1500 }
      if (!raf) raf = requestAnimationFrame(frame)
      if (!reduced) {
        section.classList.remove('jolt')
        void section.offsetWidth
        section.style.setProperty('--jolt', `${2 + p * 12}px`)
        section.classList.add('jolt')
      }
      navigator.vibrate?.(Math.round(40 + p * 260))
    }

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [reduced])

  const onPressure = (p: number) => {
    const el = root.current
    if (!el) return
    el.style.setProperty('--p', p.toFixed(3))
    const pct = Math.round(p * 100)
    if (pct === last.current) return
    last.current = pct
    if (num.current) num.current.textContent = String(pct)
    if (mood.current && pct > 0) mood.current.textContent = MOODS[Math.min(MOODS.length - 1, Math.floor(p * MOODS.length))]
  }

  const onCrack = ({ x, y, power }: { x: number; y: number; power: number }) => {
    burst.current(x, y, power)
    if (mood.current) mood.current.textContent = `${RESULT[Math.min(RESULT.length - 1, Math.floor(power * RESULT.length))]} ${Math.round(power * 100)}% released`
  }

  return (
    <section className="shake-stage" ref={root} aria-labelledby="shake-title">
      <div className="shake-head">
        <h2 className="section-title" id="shake-title">
          Shake it. <span className="red-text">Crack it.</span>
        </h2>
        <p className="shake-hint">
          <b>Drag</b> the can side to side, fast. Then <b>tap</b> it open.
        </p>
      </div>

      <div className="shake-can">
        <Can width={210} onPressure={onPressure} onCrack={onCrack} />
      </div>

      <div className="shake-meter" aria-hidden="true">
        <div className="meter-top">
          <span className="meter-num">
            <span ref={num}>0</span>%
          </span>
          <span className="meter-mood" ref={mood}>
            Flat
          </span>
        </div>
        <span className="meter-bar">
          <span className="meter-fill" />
        </span>
      </div>

      <canvas className="shake-spray" ref={spray} aria-hidden="true" />
    </section>
  )
}
