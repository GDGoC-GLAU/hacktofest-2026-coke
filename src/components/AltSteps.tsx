import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { createCan, createStage, float, hasWebGL } from '../three/can3d'
import { gsap } from '../three/gsap'
import type { ThemeName } from '../three/label'
import { usePrefersReducedMotion } from './hooks'
import { useTheme } from './theme'

export interface Step {
  title: string
  detail: string
}

const THEMES: ThemeName[] = ['diet', 'zero', 'classic', 'white', 'cherry']
const LIGHT = ['#eef0f2', '#fbe3e7', '#e2e5e9', '#f5eedf', '#f6e1e8']
// the same five tints, as deep tones
const DARK = ['#16191c', '#2a1218', '#1b1e22', '#221d14', '#26141b']

/**
 * One screen per step, text alternating sides. A single can stays pinned in
 * view and swings across to whichever side is empty, changing its label and
 * the section colour as each step arrives.
 */
export default function AltSteps({ steps, numbered = false, label }: { steps: Step[]; numbered?: boolean; label?: string }) {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const backRef = useRef<HTMLDivElement>(null)
  const reduced = usePrefersReducedMotion()
  const COLORS = useTheme() === 'dark' ? DARK : LIGHT

  useEffect(() => {
    const section = sectionRef.current
    const canvas = canvasRef.current
    if (!section || !canvas) return
    const wide = window.matchMedia('(min-width: 860px)').matches

    const stage = createStage(canvas, { fov: 30, z: 6.4 })
    if (!stage) return
    const holder = new THREE.Group()
    const floater = new THREE.Group()
    const can = createCan(THEMES[0])
    floater.add(can.group)
    holder.add(floater)
    stage.scene.add(holder)
    holder.position.x = wide ? 1.25 : 0
    holder.rotation.y = wide ? -0.3 : 0

    let shown = 0
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          onUpdate: (st) => {
            const i = Math.min(steps.length - 1, Math.round(st.progress * (steps.length - 1)))
            if (i !== shown) {
              shown = i
              can.setTheme(THEMES[i % THEMES.length])
            }
          },
        },
      })
      steps.forEach((_, i) => {
        if (i === 0) return
        const odd = i % 2 === 1
        tl.to(holder.position, { x: wide ? (odd ? -1.25 : 1.25) : 0, ease: 'circ.inOut', delay: 0.5 })
          .to(holder.rotation, { y: wide ? (odd ? 0.4 : -0.4) : 0, ease: 'back.inOut' }, '<')
          // only the pinned, screen-sized layer changes colour, not the whole tall section
          .to(backRef.current, { backgroundColor: COLORS[i % COLORS.length] }, '<')
      })
    }, section)

    const stop = stage.start((t) => {
      if (reduced) return
      float(floater, t * 1.5, 0.4)
      can.group.rotation.y = t * 0.35
    })
    return () => {
      ctx.revert()
      stop()
    }
  }, [steps, reduced, COLORS])

  return (
    <section className="alt" ref={sectionRef} style={{ backgroundColor: COLORS[0] }} aria-label={label}>
      {hasWebGL && (
        <div className="stage-wrap" aria-hidden="true">
          <div className="alt-stage" ref={backRef} style={{ backgroundColor: COLORS[0] }}>
            <canvas ref={canvasRef} />
          </div>
        </div>
      )}
      {steps.map((s, i) => (
        <div className={`alt-row ${i % 2 ? 'alt-right' : 'alt-left'}`} key={s.title}>
          <div className="alt-card">
            {numbered && <span className="alt-num">{String(i + 1).padStart(2, '0')}</span>}
            <h2 className="section-title">{s.title}</h2>
            <p className="lead">{s.detail}</p>
          </div>
        </div>
      ))}
    </section>
  )
}
