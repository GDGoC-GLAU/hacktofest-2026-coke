import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import * as THREE from 'three'
import { PRIZES } from '../data/event'
import { createCan, createStage, float, hasWebGL } from '../three/can3d'
import { gsap } from '../three/gsap'
import type { ThemeName } from '../three/label'
import Can from './Can'
import { usePrefersReducedMotion } from './hooks'

// richest room for 1st, cooling off down the podium
const SHELF: { theme: ThemeName; color: string; glow: string }[] = [
  { theme: 'white', color: '#b8001f', glow: 'rgba(255, 236, 214, 0.38)' },
  { theme: 'diet', color: '#2a2d31', glow: 'rgba(255, 255, 255, 0.24)' },
  { theme: 'zero', color: '#4a4f56', glow: 'rgba(255, 255, 255, 0.14)' },
]
const SPINS = 6

/**
 * The prize shelf: the prize on the left, its can under a spotlight on the
 * right. Picking another place whips the can round several turns, swaps its
 * label mid-spin and changes the room colour with it.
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
          .to(section, { backgroundColor: SHELF[next].color, '--glow': SHELF[next].glow, ease: 'power2.inOut', duration: 1 }, 0)
          .to(textRef.current, { y: -14, opacity: 0, duration: 0.2 }, 0)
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

  const goTo = (next: number) => {
    if (busy.current || next === idx) return
    if (api.current) api.current.spin(next > idx ? 1 : -1, next)
    else setIdx(next)
  }
  const prize = PRIZES[idx]

  return (
    <section className="fridge" ref={bgRef} style={{ backgroundColor: SHELF[0].color, '--glow': SHELF[0].glow } as CSSProperties} aria-roledescription="carousel" aria-label="Prizes">
      <div className="fridge-info">
        <h2 className="section-title">What's in the fridge</h2>
        <div className="fridge-tabs" role="tablist" aria-label="Prize">
          {PRIZES.map((p, i) => (
            <button key={p.place} role="tab" aria-selected={i === idx} className={i === idx ? 'on' : ''} onClick={() => goTo(i)}>
              <b>{p.place}</b>
              <span>{p.amount}</span>
            </button>
          ))}
        </div>
        <div className="fridge-text" ref={textRef} aria-live="polite">
          <p className="fridge-amt">{prize.amount}</p>
          <p className="fridge-rank">
            {prize.rank} <span>· {prize.place} place</span>
          </p>
          <ul className="fridge-perks">
            {prize.perks.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
        <Link to="/prizes" className="btn btn-light">
          See all prizes
        </Link>
      </div>
      <div className="fridge-shelf">
        {hasWebGL ? (
          <canvas className="fridge-can" data-cursor="SPIN" ref={canvasRef} aria-label="Prize can. Drag to turn it." role="img" />
        ) : (
          <div className="fridge-can fridge-can-2d">
            <Can width={190} />
          </div>
        )}
      </div>
    </section>
  )
}
