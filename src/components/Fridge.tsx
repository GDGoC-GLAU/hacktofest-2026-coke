import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import * as THREE from 'three'
import { PRIZES } from '../data/event'
import { createCan, createStage, float, hasWebGL } from '../three/can3d'
import { gsap } from '../three/gsap'
import type { ThemeName } from '../three/label'
import Can from './Can'
import { usePrefersReducedMotion } from './hooks'

const SHELF: { theme: ThemeName; color: string }[] = [
  { theme: 'gold', color: '#b8001f' },
  { theme: 'diet', color: '#4f555d' },
  { theme: 'zero', color: '#141518' },
]
const SPINS = 6

/** Rings with a soft ripple in their outline, drawn as one SVG path each. */
function wavyRing(r: number, waves: number, amp: number) {
  const pts: string[] = []
  for (let i = 0; i <= 360; i += 2) {
    const a = (i * Math.PI) / 180
    const rr = r + Math.sin(a * waves) * amp
    pts.push(`${(100 + Math.cos(a) * rr).toFixed(2)},${(100 + Math.sin(a) * rr).toFixed(2)}`)
  }
  return `M${pts.join('L')}Z`
}
const OUTER = wavyRing(92, 12, 3.5)
const INNER = wavyRing(66, 9, 3)

/**
 * The prize shelf: one big can in the middle. Arrows (or drag) change the
 * prize; the can whips round several turns, swaps its label mid-spin, and
 * the room changes colour with it.
 */
export default function Fridge() {
  const bgRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const textRef = useRef<HTMLDivElement>(null)
  const api = useRef<{ spin: (dir: number, next: number) => void } | null>(null)
  const [idx, setIdx] = useState(0)
  const busy = useRef(false)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    const section = bgRef.current
    if (!canvas || !section) return
    const stage = createStage(canvas, { fov: 30, z: 4.6 })
    if (!stage) return
    const spinner = new THREE.Group()
    const floater = new THREE.Group()
    const can = createCan(SHELF[0].theme)
    floater.add(can.group)
    spinner.add(floater)
    spinner.rotation.x = 0.12
    stage.scene.add(spinner)
    const fill = new THREE.PointLight('#ffffff', 6, 8, 1)
    fill.position.set(0, 0.6, 2.4)
    stage.scene.add(fill)

    // drag to turn it by hand
    let dragging = false
    let lastX = 0
    let vel = 0
    const down = (e: PointerEvent) => {
      dragging = true
      lastX = e.clientX
      canvas.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      if (!dragging) return
      vel = (e.clientX - lastX) * 0.012
      lastX = e.clientX
      spinner.rotation.y += vel
    }
    const up = () => (dragging = false)
    canvas.addEventListener('pointerdown', down)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerup', up)
    canvas.addEventListener('pointercancel', up)

    api.current = {
      spin(dir, next) {
        busy.current = true
        gsap
          .timeline({ onComplete: () => (busy.current = false) })
          .to(spinner.rotation, { y: `${dir > 0 ? '-' : '+'}=${Math.PI * 2 * SPINS}`, ease: 'power2.inOut', duration: 1 }, 0)
          .to(section, { backgroundColor: SHELF[next].color, ease: 'power2.inOut', duration: 1 }, 0)
          .to(textRef.current, { y: -10, opacity: 0, duration: 0.2 }, 0)
          .call(
            () => {
              setIdx(next)
              can.setTheme(SHELF[next].theme)
            },
            [],
            0.5,
          )
          .to(textRef.current, { y: 0, opacity: 1, duration: 0.2 }, 0.7)
      },
    }

    const stop = stage.start((t, dt) => {
      if (!dragging) {
        spinner.rotation.y += vel
        vel *= 0.94
      }
      if (reduced) return
      float(floater, t * 1.2, 1, 0.5)
      can.group.rotation.y += dt * 0.5
    })
    return () => {
      stop()
      api.current = null
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointercancel', up)
    }
  }, [reduced])

  const go = (dir: number) => {
    if (busy.current) return
    const next = (idx + dir + SHELF.length) % SHELF.length
    if (api.current) api.current.spin(dir, next)
    else setIdx(next)
  }
  const prize = PRIZES[idx]

  return (
    <section className="fridge" ref={bgRef} style={{ backgroundColor: SHELF[0].color }} aria-roledescription="carousel">
      <svg className="fridge-rings" viewBox="0 0 200 200" aria-hidden="true">
        <path className="ring-outer" d={OUTER} />
        <path className="ring-inner" d={INNER} />
      </svg>
      <div className="fridge-head">
        <p className="kicker kicker-light">The prizes</p>
        <h2 className="section-title">What's in the fridge</h2>
      </div>
      <div className="fridge-row">
        <button className="fridge-arrow" onClick={() => go(-1)} aria-label="Previous prize">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        {hasWebGL ? (
          <canvas className="fridge-can" ref={canvasRef} aria-label="Prize can. Drag to turn it." role="img" />
        ) : (
          <div className="fridge-can fridge-can-2d">
            <Can width={190} />
          </div>
        )}
        <button className="fridge-arrow" onClick={() => go(1)} aria-label="Next prize">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
      <div className="fridge-text" ref={textRef} aria-live="polite">
        <p className="fridge-rank">{prize.rank}</p>
        <p className="fridge-amt">
          {prize.place} place · {prize.amount}
        </p>
        <p className="fridge-perks">{prize.perks.join(' · ')}</p>
      </div>
      <Link to="/prizes" className="btn btn-light">
        See all prizes
      </Link>
    </section>
  )
}
