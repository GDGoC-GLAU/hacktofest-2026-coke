import { useEffect, useRef, type CSSProperties } from 'react'
import { Link } from 'react-router'
import * as THREE from 'three'
import { createCan, createStage, float, hasWebGL } from '../three/can3d'
import { gsap, SCRUB } from '../three/gsap'
import type { ThemeName } from '../three/label'
import { EVENT } from '../data/event'
import Can from './Can'
import Countdown from './Countdown'
import RegisterButton from './RegisterButton'
import SplitText from './SplitText'
import { usePrefersReducedMotion } from './hooks'
import { introDone } from './intro'

const CANS: ThemeName[] = ['diet', 'zero', 'classic', 'cherry']

/**
 * Two screens tall. A sticky WebGL layer holds four cans: two fly in beside
 * the title, and as you scroll the whole set spins round, gathers into a
 * cluster and drifts right to sit beside the second screen's copy.
 */
export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const tintRef = useRef<HTMLDivElement>(null)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    const section = sectionRef.current
    const canvas = canvasRef.current
    if (!section || !canvas || !canvas.clientWidth) return

    const stage = createStage(canvas, { fov: 30, z: 7 })
    if (!stage) return
    const tilt = new THREE.Group()
    const group = new THREE.Group()
    tilt.add(group)
    stage.scene.add(tilt)

    const cans = CANS.map((theme) => {
      const intro = new THREE.Group()
      const holder = new THREE.Group()
      const floater = new THREE.Group()
      floater.add(createCan(theme, 0.8).group)
      holder.add(floater)
      intro.add(holder)
      group.add(intro)
      return { intro, holder, floater }
    })
    const [a, b, c, d] = cans

    // where everything starts: two cans flank the title, two wait off-screen
    a.holder.position.set(-2.6, -0.1, 0)
    a.holder.rotation.z = -0.5
    b.holder.position.set(2.6, 0.1, 0)
    b.holder.rotation.z = 0.5
    c.holder.position.set(0, 5, 2)
    d.holder.position.set(2, -5, 1)

    const ctx = gsap.context(() => {
      if (!reduced && window.scrollY < 20) {
        // the two cans fly in as the loading screen clears, not behind it
        const fly = gsap
          .timeline({ defaults: { duration: 2.4, ease: 'back.out(1.4)' }, paused: true })
          .from(a.intro.position, { y: -5, x: 1 }, 0)
          .from(a.intro.rotation, { z: 3 }, 0)
          .from(b.intro.position, { y: 5, x: 1 }, 0)
          .from(b.intro.rotation, { z: 3 }, 0)
        introDone.then(() => fly.play())
      }

      gsap
        .timeline({
          defaults: { duration: 2 },
          scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: SCRUB },
        })
        .to(group.rotation, { y: Math.PI * 2 })
        .to(a.holder.position, { x: -0.35, y: -0.55, z: -1.6 }, 0)
        .to(a.holder.rotation, { z: 0.3 }, 0)
        .to(b.holder.position, { x: 0.95, y: -0.15, z: -0.9 }, 0)
        .to(b.holder.rotation, { z: 0 }, 0)
        .to(c.holder.position, { x: -0.45, y: 0.55, z: -0.7 }, 0)
        .to(c.holder.rotation, { z: -0.12 }, 0)
        .to(d.holder.position, { x: 0.2, y: -0.25, z: 0.7 }, 0)
        .to(d.holder.rotation, { z: 0.28 }, 0)
        .to(group.position, { x: 1.55, duration: 3, ease: 'sine.inOut' }, 1.3)
        // fading a tint layer in is a GPU job; recolouring the section repainted it every frame
        .fromTo(tintRef.current, { opacity: 0 }, { opacity: 1, duration: 3 }, 0)
    }, section)

    // the set leans gently toward the pointer
    const pointer = { x: 0, y: 0 }
    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX / window.innerWidth - 0.5
      pointer.y = e.clientY / window.innerHeight - 0.5
    }
    window.addEventListener('pointermove', onMove)

    const stop = stage.start((t) => {
      tilt.rotation.y += (pointer.x * 0.35 - tilt.rotation.y) * 0.05
      tilt.rotation.x += (pointer.y * 0.18 - tilt.rotation.x) * 0.05
      if (!reduced) cans.forEach((k, i) => float(k.floater, t * 1.5, i * 1.7))
    })

    return () => {
      ctx.revert()
      window.removeEventListener('pointermove', onMove)
      stop()
    }
  }, [reduced])

  return (
    <section className={`hero3d ${hasWebGL ? '' : 'no-webgl'}`} ref={sectionRef}>
      <div className="hero3d-tint" ref={tintRef} aria-hidden="true" />
      {hasWebGL && (
        <div className="stage-wrap hero3d-wrap" aria-hidden="true">
          <div className="hero3d-stage">
            <canvas ref={canvasRef} />
          </div>
        </div>
      )}

      <div className="hero3d-intro">
        <p className="hero-meta">
          <span className="tag">{EVENT.dateLabel}</span>
          <span>{EVENT.hours} hours</span>
          <span>{EVENT.venue}</span>
        </p>
        <h1 className="hero-title" aria-label={EVENT.name}>
          {[...EVENT.name].map((ch, i) => (
            <span className="hl" key={i} style={{ '--i': i } as CSSProperties} aria-hidden="true">
              {ch}
            </span>
          ))}
        </h1>
        <p className="hero-tag">
          Zero sugar. <span className="red-text">Full stack.</span>
        </p>
        <Countdown to={EVENT.startsAt} ends={EVENT.endsAt} />
        <div className="hero-ctas">
          <RegisterButton />
          <Link className="btn btn-ghost" to="/schedule">
            See the schedule
          </Link>
        </div>
        <p className="hero-hint">
          <kbd>Click</kbd> anywhere for fizz · <kbd>Hold</kbd> to build foam · <kbd>Scroll</kbd> to stir the cans
        </p>
      </div>

      <div className="hero3d-side">
        <div className="hero3d-copy">
          <h2 className="section-title hero3d-heading">
            <SplitText text="36 hours." /> <SplitText text="Ice cold." start={9} />
            <br />
            <SplitText className="red-text" text="Totally carbonated." start={17} />
          </h2>
          <p className="lead">
            From 8 AM on 15 February to 8 PM on the 16th, 600+ developers, designers and AI builders take over GLA University.
            Grab a team of up to four, pick a track and ship something crisp before the fizz runs out.
          </p>
          <p className="muted">
            Five tracks, any stack. Mentors on the floor through the night, workshops, meals, a place to sleep and enough caffeine
            to keep every build sharp. First hackathon or fiftieth, you'll leave buzzing.
          </p>
        </div>
        <div className="hero3d-mobile-can">
          <Can width={170} />
        </div>
      </div>
    </section>
  )
}
