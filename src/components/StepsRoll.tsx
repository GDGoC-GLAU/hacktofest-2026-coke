import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { createCan, createStage, hasWebGL } from '../three/can3d'
import { horizontalScroll } from './hscroll'

export interface Step {
  title: string
  detail: string
}

const SCALE = 0.85
const RADIUS = 0.5 * SCALE

/**
 * The steps laid out side by side. Scrolling down slides them across, and a
 * can lying on its side rolls along the floor underneath, turning exactly as
 * far as it travels.
 */
export default function StepsRoll({ steps, title }: { steps: Step[]; title: string }) {
  const sectionRef = useRef<HTMLElement>(null)
  const stickyRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    const sticky = stickyRef.current
    const track = trackRef.current
    if (!section || !sticky || !track) return

    // the can: lying down with its end towards you, angled so the label shows
    let roll: ((p: number) => void) | undefined
    let stop = () => {}
    const canvas = canvasRef.current
    const stage = canvas && createStage(canvas, { fov: 30, z: window.innerWidth < 700 ? 13 : 9 })
    if (stage) {
      const holder = new THREE.Group()
      const lie = new THREE.Group()
      const spin = new THREE.Group()
      const can = createCan('diet', SCALE)
      spin.add(can.group)
      lie.add(spin)
      holder.add(lie)
      lie.rotation.x = Math.PI / 2
      holder.rotation.y = 0.75
      holder.rotation.x = -0.18
      stage.scene.add(holder)

      // a soft contact shadow on the floor: it stays flat under the can and doesn't roll with it
      const sc = document.createElement('canvas')
      sc.width = sc.height = 128
      const sg = sc.getContext('2d')!
      const grad = sg.createRadialGradient(64, 64, 0, 64, 64, 64)
      grad.addColorStop(0, 'rgba(0,0,0,0.42)')
      grad.addColorStop(0.45, 'rgba(0,0,0,0.2)')
      grad.addColorStop(1, 'rgba(0,0,0,0)')
      sg.fillStyle = grad
      sg.fillRect(0, 0, 128, 128)
      const shadowTex = new THREE.CanvasTexture(sc)
      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, toneMapped: false }),
      )
      shadow.rotation.x = -Math.PI / 2
      shadow.rotation.z = -holder.rotation.y // lie along the can's length
      shadow.scale.set(RADIUS * 2.6, 1.95 * SCALE * 1.15, 1)
      stage.scene.add(shadow)

      // the floor sits 16% up from the bottom of the screen
      const half = () => Math.tan(((stage.camera.fov / 2) * Math.PI) / 180) * stage.camera.position.z
      let target = 0
      let x = 0
      roll = (p) => (target = p)
      stop = stage.start((_t, dt) => {
        const hh = half()
        const hw = hh * stage.camera.aspect
        x += (target - x) * Math.min(1, dt * 10)
        const px = -hw * 0.78 + x * hw * 1.56
        const floor = -hh + hh * 2 * 0.16
        holder.position.set(px, floor + RADIUS * 1.05, 0)
        shadow.position.set(px, floor + 0.01, 0)
        // rolling without slipping: distance travelled / radius
        spin.rotation.y = -px / RADIUS
      })
    }

    const kill = horizontalScroll(section, sticky, track, roll)
    return () => {
      kill()
      stop()
    }
  }, [steps])

  return (
    <section className="hroll" ref={sectionRef} aria-label={title}>
      <div className="hroll-sticky" ref={stickyRef}>
        <div className="hroll-track" ref={trackRef}>
          <div className="hroll-panel hroll-intro">
            <h2 className="section-title">{title}</h2>
          </div>
          {steps.map((s, i) => (
            <div className="hroll-panel" key={s.title}>
              <span className="hroll-num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="hroll-title">{s.title}</h3>
              <p className="lead">{s.detail}</p>
            </div>
          ))}
        </div>
        <span className="hroll-floor" aria-hidden="true" />
        {hasWebGL && <canvas className="hroll-can" ref={canvasRef} aria-hidden="true" />}
      </div>
    </section>
  )
}
