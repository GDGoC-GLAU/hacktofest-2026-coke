import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { createCan, createStage, float, hasWebGL } from '../three/can3d'
import { gsap, SCRUB } from '../three/gsap'
import { usePrefersReducedMotion } from './hooks'
import { useTheme } from './theme'

const ANGLE = (75 * Math.PI) / 180
const xy = (d: number) => ({ x: d * Math.cos(ANGLE), y: -d * Math.sin(ANGLE) })

// small value-noise, enough to give the puffs a billowy, uneven edge
function noise2(seed: number) {
  const N = 64
  const v = Array.from({ length: N * N }, (_, k) => {
    const x = Math.sin(k * 127.1 + seed * 311.7) * 43758.5453
    return x - Math.floor(x)
  })
  const at = (x: number, y: number) => v[(((y % N) + N) % N) * N + (((x % N) + N) % N)]
  return (x: number, y: number) => {
    const xi = Math.floor(x)
    const yi = Math.floor(y)
    const fx = x - xi
    const fy = y - yi
    const sx = fx * fx * (3 - 2 * fx)
    const sy = fy * fy * (3 - 2 * fy)
    const a = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * sx
    const b = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * sx
    return a + (b - a) * sy
  }
}

/**
 * One cloud puff: a round body with a lumpy, noisy edge, lit from above
 * (bright crown, soft grey underside). Each seed gives a different lump.
 */
function puffTexture(seed: number) {
  const S = 128
  const c = document.createElement('canvas')
  c.width = c.height = S
  const g = c.getContext('2d')!
  const img = g.createImageData(S, S)
  const n = noise2(seed)
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const u = (x / S) * 2 - 1
      const w = (y / S) * 2 - 1
      const r = Math.hypot(u, w)
      let f = 0
      let amp = 0.5
      let fr = 3
      for (let o = 0; o < 4; o++) {
        f += n(u * fr + 9, w * fr + 9) * amp
        amp *= 0.5
        fr *= 2
      }
      // fade to nothing at the rim, with the noise biting into the edge
      const edge = 1 - r + (f - 0.45) * 0.55
      // ...but always inside a round mask, so a lump never reaches the square's edge
      const mask = Math.max(0, Math.min(1, (0.97 - r) / 0.3))
      const a = Math.max(0, Math.min(1, edge * 4.2)) * mask
      // shading: top lit, underside a cool grey, darker in the noise's hollows
      const shade = 1 - 0.13 * Math.max(0, Math.min(1, (w + 0.2) / 1.1)) - (0.5 - f) * 0.05
      const k = (y * S + x) * 4
      img.data[k] = img.data[k + 1] = img.data[k + 2] = Math.round(255 * Math.max(0, Math.min(1, shade)))
      img.data[k + 3] = Math.round(255 * a * a * (3 - 2 * a))
    }
  }
  g.putImageData(img, 0, 0)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

/**
 * A cumulus: a wide, flat, slightly darker base with cauliflower billows
 * heaped on top, thinning towards the crown.
 */
function cloud(tex: THREE.Texture[], tint: THREE.Color, under: THREE.Color) {
  const g = new THREE.Group()
  const sprite = (x: number, y: number, z: number, s: number, low: number, opacity = 1) => {
    const m = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: tex[(Math.random() * tex.length) | 0],
        transparent: true,
        depthWrite: false,
        toneMapped: false, // keep the whites white; the scene's film curve greys them
        opacity,
        rotation: Math.random() * Math.PI * 2,
        color: under.clone().lerp(tint, 1 - low),
      }),
    )
    m.scale.set(s * (1.05 + Math.random() * 0.25), s, 1)
    m.position.set(x, y, z)
    m.userData.opacity = opacity
    g.add(m)
  }
  const width = 7 + Math.random() * 3
  // base: a row of broad, flattened puffs
  for (let i = 0; i < 12; i++) {
    const x = (i / 11 - 0.5) * width + (Math.random() - 0.5) * 0.6
    sprite(x, -1.6 + (Math.random() - 0.5) * 0.3, Math.random() * 0.4, 2.2 + Math.random() * 0.8, 1)
  }
  // billows: heaped higher in the middle, smaller towards the top
  for (let i = 0; i < 30; i++) {
    const x = (Math.random() - 0.5) * width * 0.8
    const hump = 1 - Math.abs(x) / (width * 0.45)
    const y = -1.2 + Math.random() * 3.4 * Math.max(0.2, hump)
    const low = Math.max(0, Math.min(1, 1 - (y + 1.6) / 3.6))
    sprite(x, y, 0.2 + Math.random() * 0.8, 1.2 + (1 - low) * 0.2 + Math.random() * 1.1 * (0.5 + low), low)
  }
  // a couple of thin wisps trailing off the sides
  for (let i = 0; i < 4; i++) {
    const side = i % 2 ? 1 : -1
    sprite(side * (width * 0.55 + Math.random() * 1.5), -1.2 + Math.random(), -0.3, 1.6 + Math.random(), 0.5, 0.45)
  }
  return g
}

function word(text: string, scale: number) {
  const c = document.createElement('canvas')
  const g = c.getContext('2d')!
  const px = 220
  const font = `900 ${px}px Archivo, "Arial Narrow", sans-serif`
  g.font = font
  if ('fontStretch' in g) (g as unknown as { fontStretch: string }).fontStretch = 'condensed'
  c.width = Math.ceil(g.measureText(text).width + 40)
  c.height = Math.ceil(px * 1.1)
  g.font = font
  if ('fontStretch' in g) (g as unknown as { fontStretch: string }).fontStretch = 'condensed'
  g.fillStyle = '#e4002b'
  g.textBaseline = 'middle'
  g.fillText(text, 20, c.height / 2)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  const h = 0.95 * scale
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry((h * c.width) / c.height, h),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false }),
  )
  return mesh
}

/**
 * Pinned for a few screens: a spinning can drops through drifting clouds
 * along a steep diagonal while the sentence flies past it word by word.
 */
export default function SkyDive({ sentence }: { sentence: string }) {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduced = usePrefersReducedMotion()
  const dark = useTheme() === 'dark'

  useEffect(() => {
    const section = sectionRef.current
    const canvas = canvasRef.current
    if (!section || !canvas) return
    const stage = createStage(canvas, { fov: 35, z: 6 })
    if (!stage) return
    stage.scene.add(new THREE.AmbientLight('#cfe7f5', 1.6))

    const tilt = new THREE.Group()
    tilt.rotation.z = 0.5
    const holder = new THREE.Group()
    const floater = new THREE.Group()
    const can = createCan('diet', window.innerWidth < 860 ? 0.7 : 1)
    floater.add(can.group)
    holder.add(floater)
    tilt.add(holder)
    stage.scene.add(tilt)
    const glow = new THREE.PointLight('#e4002b', 12, 6, 0.8)
    glow.position.set(0, 0, 1.2)
    holder.add(glow)
    holder.position.set(xy(-4).x, xy(-4).y, 0)

    const tex = [1, 2, 3, 4].map(puffTexture)
    // daylight: bright tops, blue-grey bellies; at night the same clouds, moonlit
    const tint = new THREE.Color(dark ? '#8d99a8' : '#ffffff')
    const under = new THREE.Color(dark ? '#3a4656' : '#c9d7e4')
    const clouds = new THREE.Group()
    const c1 = cloud(tex, tint, under)
    const c2 = cloud(tex, tint, under)
    clouds.add(c1, c2)
    clouds.position.z = 10
    stage.scene.add(clouds)

    const narrow = window.innerWidth < 860
    const words = new THREE.Group()
    sentence
      .toUpperCase()
      .split(' ')
      .forEach((w) => {
        const m = word(w, narrow ? 0.55 : 1)
        m.position.set(xy(7).x, xy(7).y, 2)
        words.add(m)
      })
    stage.scene.add(words)
    // repaint words once Archivo has loaded
    document.fonts?.ready.then(() => {
      words.children.forEach((m, i) => {
        const fresh = word(sentence.toUpperCase().split(' ')[i], narrow ? 0.55 : 1)
        const mesh = m as THREE.Mesh
        ;(mesh.material as THREE.MeshBasicMaterial).map = (fresh.material as THREE.MeshBasicMaterial).map
        mesh.geometry = fresh.geometry
      })
    })

    const ctx = gsap.context(() => {
      gsap
        .timeline({ scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: SCRUB } })
        .to(section, { backgroundColor: dark ? '#0d1a26' : '#cfe2ec', duration: 0.1 })
        .to(clouds.position, { z: 0, duration: 0.3 }, 0)
        .to(holder.position, { x: 0, y: 0, duration: 0.3, ease: 'back.out(1.7)' })
        .to(
          words.children.map((w) => w.position),
          {
            keyframes: [
              { x: 0, y: 0, z: -1 },
              { ...xy(-7), z: -7 },
            ],
            stagger: 0.3,
          },
          0,
        )
        .to(holder.position, { ...xy(4), duration: 0.5, ease: 'back.in(1.7)' })
        .to(clouds.position, { z: 7, duration: 0.5 })
    }, section)

    const D = 15
    const stop = stage.start((t) => {
      // clouds stream up past the can on the same diagonal, on a loop
      ;[c1, c2].forEach((c, i) => {
        const p = (t / 6 + i * 0.5) % 1
        c.position.set(xy(D).x - Math.cos(ANGLE) * D * 2 * p, xy(D).y + Math.sin(ANGLE) * D * 2 * p, 0)
      })
      // puffs that reach the camera fade out instead of being sliced flat by it
      for (const c of [c1, c2])
        for (const m of c.children as THREE.Sprite[]) {
          const z = clouds.position.z + m.position.z
          m.material.opacity = m.userData.opacity * Math.max(0, Math.min(1, (stage.camera.position.z - 1 - z) / 2))
        }
      if (reduced) return
      can.group.rotation.y = (t / 1.7) * Math.PI * 2
      float(floater, t * 3, 2, 1.6)
    })
    return () => {
      ctx.revert()
      stop()
      tex.forEach((t) => t.dispose())
    }
  }, [sentence, reduced, dark])

  if (!hasWebGL) {
    return (
      <section className="skydive skydive-flat">
        <h2 className="mega red-text">{sentence}</h2>
      </section>
    )
  }

  return (
    <section className="skydive" ref={sectionRef}>
      <h2 className="sr-only">{sentence}</h2>
      <div className="skydive-stage" aria-hidden="true">
        <canvas ref={canvasRef} />
      </div>
    </section>
  )
}
