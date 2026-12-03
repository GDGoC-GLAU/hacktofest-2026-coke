import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { fizz } from './fizz'
import { fitCanvas, usePrefersReducedMotion } from './hooks'

interface Drop {
  u: number // position around the can, 0..1
  v: number // height, 0..1
  r: number
  speed: number // > 0 means it's sliding down
}

interface Props {
  width?: number
  showGauge?: boolean
}

/**
 * A chilled aluminium can.
 * - drag sideways to spin it (the label and droplets turn with it)
 * - shake it (fast back-and-forth drags) to build pressure
 * - tap to crack it open: the spray scales with the pressure
 */
export default function Can({ width = 200, showGauge = false }: Props) {
  const stageRef = useRef<HTMLDivElement>(null)
  const canRef = useRef<HTMLDivElement>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const dropsRef = useRef<HTMLCanvasElement>(null)
  const gaugeRef = useRef<HTMLSpanElement>(null)
  const [open, setOpen] = useState(false)
  const [pssst, setPssst] = useState(0)
  const reduced = usePrefersReducedMotion()
  const height = width * 2.2
  const stripW = Math.round(width * Math.PI)

  useEffect(() => {
    const stage = stageRef.current
    const can = canRef.current
    const strip = stripRef.current
    const dropsCanvas = dropsRef.current
    if (!stage || !can || !strip || !dropsCanvas) return

    let angle = 0.08 // 0..1 turns
    let vel = 0
    let pressure = 0
    let dragging = false
    let moved = 0
    let lastX = 0
    let lastDir = 0
    let cw = 0
    let ch = 0
    const { ctx, dispose } = fitCanvas(dropsCanvas, (w, h) => {
      cw = w
      ch = h
    })
    const drops: Drop[] = Array.from({ length: 140 }, () => ({
      u: Math.random(),
      v: 0.04 + Math.random() * 0.92,
      r: 0.8 + Math.pow(Math.random(), 3) * 4.5,
      speed: 0,
    }))

    const crack = () => {
      const r = can.getBoundingClientRect()
      fizz({ x: r.left + r.width / 2, y: r.top + 6, power: 1.2 + pressure * 5 })
      setOpen(true)
      setPssst((n) => n + 1)
      pressure = 0
    }

    const onDown = (e: PointerEvent) => {
      dragging = true
      moved = 0
      lastX = e.clientX
      stage.setPointerCapture(e.pointerId)
    }
    const onMove = (e: PointerEvent) => {
      if (!dragging) return
      const dx = e.clientX - lastX
      lastX = e.clientX
      moved += Math.abs(dx)
      angle -= dx / stripW
      vel = -dx / stripW
      const dir = Math.sign(dx)
      if (dir && dir !== lastDir && Math.abs(dx) > 3) pressure = Math.min(1, pressure + 0.06)
      if (dir) lastDir = dir
      pressure = Math.min(1, pressure + Math.abs(dx) * 0.0006)
    }
    const onUp = () => {
      if (!dragging) return
      dragging = false
      if (moved < 6) crack()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        crack()
      } else if (e.key === 'ArrowLeft') angle -= 0.04
      else if (e.key === 'ArrowRight') angle += 0.04
    }
    stage.addEventListener('pointerdown', onDown)
    stage.addEventListener('pointermove', onMove)
    stage.addEventListener('pointerup', onUp)
    stage.addEventListener('pointercancel', onUp)
    stage.addEventListener('keydown', onKey)

    let raf = 0
    let t = 0
    let prev = performance.now()
    const frame = (now: number) => {
      const dt = Math.min(2.5, (now - prev) / 16.67)
      prev = now
      t += 0.016 * dt
      if (!dragging) {
        angle += (vel + 0.0009) * dt // inertia + slow idle spin
        vel *= Math.pow(0.95, dt)
        pressure = Math.max(0, pressure - 0.0015 * dt)
      }
      const a = ((angle % 1) + 1) % 1
      strip.style.transform = `translateX(${-a * stripW}px)`
      const jitter = pressure * 3
      can.style.transform = `rotate(${(Math.random() - 0.5) * jitter}deg) translate(${(Math.random() - 0.5) * jitter}px, ${(Math.random() - 0.5) * jitter}px)`
      if (gaugeRef.current) gaugeRef.current.style.width = `${pressure * 100}%`

      // condensation, mapped onto the same surface as the label
      ctx.clearRect(0, 0, cw, ch)
      for (const d of drops) {
        if (d.speed === 0 && d.r > 3.4 && Math.random() < 0.002 * dt) d.speed = 0.002 + Math.random() * 0.004
        if (d.speed > 0) {
          d.v += d.speed * dt
          d.r = Math.max(1.5, d.r - 0.004 * dt)
          if (d.v > 1.02) {
            d.v = 0.04 + Math.random() * 0.3
            d.speed = 0
            d.r = 0.8 + Math.pow(Math.random(), 3) * 4.5
          }
        }
        let du = d.u - a
        du -= Math.round(du)
        const x = cw / 2 + du * stripW
        if (x < -6 || x > cw + 6) continue
        const y = d.v * ch
        const facing = 1 - Math.min(1, Math.abs(du) * Math.PI * 0.9)
        if (d.speed > 0) {
          ctx.globalAlpha = 0.25 * facing
          ctx.strokeStyle = '#ffffff'
          ctx.lineWidth = d.r * 0.9
          ctx.beginPath()
          ctx.moveTo(x, y)
          ctx.lineTo(x, y - 40 * d.speed * 200)
          ctx.stroke()
        }
        ctx.globalAlpha = 0.75 * facing + 0.1
        ctx.fillStyle = 'rgba(60,66,74,0.35)'
        ctx.beginPath()
        ctx.ellipse(x + d.r * 0.15, y + d.r * 0.2, d.r, d.r * 1.12, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = 'rgba(255,255,255,0.85)'
        ctx.beginPath()
        ctx.ellipse(x - d.r * 0.1, y - d.r * 0.1, d.r * 0.82, d.r * 0.9, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#ffffff'
        ctx.beginPath()
        ctx.arc(x - d.r * 0.35, y - d.r * 0.4, d.r * 0.25, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      raf = requestAnimationFrame(frame)
    }
    if (reduced) frame(performance.now())
    else raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      stage.removeEventListener('pointerdown', onDown)
      stage.removeEventListener('pointermove', onMove)
      stage.removeEventListener('pointerup', onUp)
      stage.removeEventListener('pointercancel', onUp)
      stage.removeEventListener('keydown', onKey)
      dispose()
    }
  }, [stripW, reduced])

  const label = (
    <div className="can-label" style={{ width: stripW }}>
      <span className="can-band" />
      <span className="can-word">HACKTOPUS</span>
      <span className="can-small">
        <b>ZERO</b> SUGAR
        <br />
        FULL <b>STACK</b>
        <br />
        <i>15 · 02 · 2027</i>
      </span>
      <span className="can-band can-band-thin" />
      <span className="can-gdg">GDG on Campus · GLA University</span>
    </div>
  )

  return (
    <div
      className="can-stage"
      ref={stageRef}
      role="button"
      tabIndex={0}
      aria-label="Soda can. Drag to spin or shake, press Enter to crack it open."
      style={{ '--cw': `${width}px`, '--ch': `${height}px` } as CSSProperties}
    >
      <div className="can" ref={canRef}>
        <div className={`can-top ${open ? 'is-open' : ''}`}>
          <svg className="can-tab" viewBox="0 0 60 80" aria-hidden="true">
            <path
              d="M30 2C14 2 6 12 6 26v24c0 16 10 28 24 28s24-12 24-28V26C54 12 46 2 30 2Z"
              fill="url(#tabMetal)"
              stroke="#8a9098"
              strokeWidth="1.5"
            />
            <rect x="15" y="10" width="30" height="26" rx="13" fill="#9aa1a9" />
            <circle cx="30" cy="56" r="7" fill="#c5cad0" stroke="#8a9098" strokeWidth="1.5" />
            <defs>
              <linearGradient id="tabMetal" x1="0" x2="1">
                <stop offset="0" stopColor="#c9ced4" />
                <stop offset="0.45" stopColor="#f4f6f8" />
                <stop offset="1" stopColor="#aab0b7" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <div className="can-body">
          <div className="can-strip" ref={stripRef}>
            {label}
            {label}
          </div>
          <canvas className="can-drops" ref={dropsRef} />
          <div className="can-shade" />
        </div>
        <div className="can-bottom" />
      </div>
      {pssst > 0 && (
        <span className="pssst" key={pssst} aria-hidden="true">
          PSSST
        </span>
      )}
      {showGauge && (
        <div className="gauge" aria-hidden="true">
          <span className="gauge-label">Pressure</span>
          <span className="gauge-track">
            <span className="gauge-fill" ref={gaugeRef} />
          </span>
        </div>
      )}
    </div>
  )
}
