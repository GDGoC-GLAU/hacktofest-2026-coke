import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { paintLabel, THEMES, type LabelTheme, type ThemeName } from './label'

/*
 * A soda can modelled from scratch: a lathed aluminium shell (domed foot,
 * straight wall, tapered neck, rolled rim, recessed lid), a printed label
 * sleeve, a pull tab and a rivet. Units: radius 0.5, height ~1.95.
 */

const R = 0.5
const LABEL_BOTTOM = 0.2
const LABEL_TOP = 1.62
const LABEL_H = LABEL_TOP - LABEL_BOTTOM

const PROFILE: [number, number][] = [
  [0, 0.06],
  [0.28, 0.05],
  [0.34, 0.01],
  [0.38, 0],
  [0.42, 0.02],
  [0.46, 0.07],
  [0.49, 0.13],
  [R, 0.19],
  [R, 1.63],
  [0.497, 1.67],
  [0.478, 1.73],
  [0.448, 1.8],
  [0.418, 1.86],
  [0.404, 1.895],
  [0.408, 1.91],
  [0.414, 1.927],
  [0.41, 1.942],
  [0.396, 1.946],
  [0.385, 1.934],
  [0.381, 1.905],
  [0, 1.905],
]

const textures = new Map<ThemeName, THREE.CanvasTexture>()

/** One label texture per colourway, shared by every can that uses it. */
export function labelTexture(theme: ThemeName) {
  const hit = textures.get(theme)
  if (hit) return hit
  const w = 2048
  const h = Math.round((w * LABEL_H) / (Math.PI * 2 * R))
  const tex = new THREE.CanvasTexture(paintLabel(w, h, 1, THEMES[theme], 1))
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  textures.set(theme, tex)
  // repaint once the webfonts are in, so the wordmark uses Archivo
  document.fonts?.ready.then(() => {
    tex.image = paintLabel(w, h, 1, THEMES[theme], 1)
    tex.needsUpdate = true
  })
  return tex
}

const metal = new THREE.MeshStandardMaterial({ color: '#c9cdd3', metalness: 1, roughness: 0.28, side: THREE.DoubleSide })
const shellGeo = new THREE.LatheGeometry(
  PROFILE.map(([x, y]) => new THREE.Vector2(x, y)),
  96,
)
const labelGeo = new THREE.CylinderGeometry(R + 0.002, R + 0.002, LABEL_H, 128, 1, true)

function tabGeometry() {
  const len = 0.3
  const wid = 0.15
  const r = wid / 2
  const s = new THREE.Shape()
  s.absarc(0, 0, r, Math.PI, 0, true)
  s.lineTo(r, -len + r)
  s.absarc(0, -len + r, r, 0, Math.PI, true)
  s.lineTo(-r, 0)
  const hole = new THREE.Path()
  const hr = r * 0.55
  const hy = -len * 0.62
  hole.absarc(0, hy + hr * 0.4, hr, Math.PI, 0, true)
  hole.lineTo(hr, hy - hr * 0.4)
  hole.absarc(0, hy - hr * 0.4, hr, 0, Math.PI, true)
  hole.lineTo(-hr, hy + hr * 0.4)
  s.holes.push(hole)
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.003, bevelSegments: 2 })
  g.rotateX(-Math.PI / 2)
  return g
}
const tabGeo = tabGeometry()
const rivetGeo = new THREE.CylinderGeometry(0.03, 0.034, 0.02, 24)
const scoreGeo = new THREE.TorusGeometry(1, 0.012, 6, 48)
const scoreMat = new THREE.MeshStandardMaterial({ color: '#7d838b', metalness: 1, roughness: 0.5 })

/** Build a can. The returned group's origin is the can's centre. */
export function createCan(theme: ThemeName = 'diet', scale = 1) {
  const can = new THREE.Group()
  can.scale.setScalar(scale)
  const body = new THREE.Group()
  body.position.y = -0.975
  can.add(body)

  body.add(new THREE.Mesh(shellGeo, metal))

  // printed aluminium under a clear varnish: the metal stays a little soft, the lacquer gives the sharp highlight
  const labelMat = new THREE.MeshPhysicalMaterial({
    map: labelTexture(theme),
    metalness: 0.6,
    roughness: 0.32,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
  })
  const finish = (t: ThemeName) => {
    const f = (THEMES[t] as LabelTheme).finish
    labelMat.roughness = f?.roughness ?? 0.32
    labelMat.clearcoat = f?.clearcoat ?? 1
  }
  finish(theme)
  const label = new THREE.Mesh(labelGeo, labelMat)
  label.position.y = LABEL_BOTTOM + LABEL_H / 2
  // turn the sleeve so the wordmark and front copy face the camera
  label.rotation.y = -Math.PI * 2 * 0.36
  body.add(label)

  const lid = 1.907
  const tab = new THREE.Mesh(tabGeo, metal)
  tab.position.set(0, lid + 0.004, 0.015)
  body.add(tab)
  const rivet = new THREE.Mesh(rivetGeo, metal)
  rivet.position.set(0, lid + 0.006, 0)
  body.add(rivet)
  // scored opening on the far side of the lid
  const score = new THREE.Mesh(scoreGeo, scoreMat)
  score.rotation.x = Math.PI / 2
  score.scale.set(0.12, 0.085, 1)
  score.position.set(0, lid + 0.002, -0.19)
  body.add(score)

  return {
    group: can,
    setTheme(next: ThemeName) {
      labelMat.map = labelTexture(next)
      finish(next)
      labelMat.needsUpdate = true
    },
  }
}

/** Whether this browser can give us a WebGL context at all. Checked once. */
export const hasWebGL = (() => {
  if (typeof document === 'undefined') return false
  try {
    const c = document.createElement('canvas')
    const gl = c.getContext('webgl2') || c.getContext('webgl')
    // hand the test context straight back: browsers only allow a handful at once
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return !!gl
  } catch {
    return false
  }
})()

// While the intro plays (html[data-intro]), stages wait to start their renderers
// and don't draw, so the loader's animation gets every frame. The canvases keep
// showing their last frame meanwhile, which is all the sliding lid reveals.
const ric = (cb: () => void) => (window.requestIdleCallback ? window.requestIdleCallback(cb, { timeout: 3000 }) : window.setTimeout(cb, 200))
const held = new Set<() => void>()
const introOn = () => !!document.documentElement.dataset.intro
if (typeof window !== 'undefined') {
  window.addEventListener('intro-done', () => {
    const queue = [...held]
    held.clear()
    queue.forEach((boot) => ric(boot))
  })
}

export interface Stage {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  /** Runs fn every frame while the canvas is on screen. Returns dispose. */
  start(fn: (t: number, dt: number) => void): () => void
}

/**
 * A transparent WebGL stage with studio reflections, sized to its canvas.
 * The renderer is only created once the canvas comes near the screen, so the
 * page doesn't open every 3D context at once.
 */
export function createStage(canvas: HTMLCanvasElement, { fov = 30, z = 6 } = {}): Stage | null {
  if (!hasWebGL) return null
  const scene = new THREE.Scene()
  const key = new THREE.DirectionalLight('#ffffff', 2.2)
  key.position.set(2, 3, 4)
  scene.add(key)
  const rim = new THREE.DirectionalLight('#ffd9df', 1.4)
  rim.position.set(-3, 1, -2)
  scene.add(rim)

  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 100)
  camera.position.set(0, 0, z)

  let renderer: THREE.WebGLRenderer | null = null
  let failed = false
  let warm = false
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const boot = () => {
    if (renderer || failed) return
    if (introOn()) {
      held.add(boot)
      return
    }
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
    } catch {
      failed = true
      return
    }
    renderer.setPixelRatio(dpr)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    renderer.outputColorSpace = THREE.SRGBColorSpace
    const pmrem = new THREE.PMREMGenerator(renderer)
    const room = new RoomEnvironment()
    scene.environment = pmrem.fromScene(room, 0.04).texture
    scene.environmentIntensity = 1.1
    room.dispose()
    pmrem.dispose()
    // the canvas may already have been measured before the renderer existed: size it now
    if (w && h) renderer.setSize(w, h, false)
    warm = true
  }

  let w = 0
  let h = 0
  const resize = () => {
    const cw = canvas.clientWidth
    const ch = canvas.clientHeight
    if (!cw || !ch || (cw === w && ch === h)) return
    w = cw
    h = ch
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer?.setSize(w, h, false)
  }
  resize()
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)

  let visible = false
  // start the renderer while the browser is idle, never in the middle of a scroll;
  // coming near the screen first is the fallback
  const cic = window.cancelIdleCallback ?? window.clearTimeout
  const idle = ric(boot)
  const near = new IntersectionObserver(([e]) => e.isIntersecting && boot(), { rootMargin: '150% 0px' })
  near.observe(canvas)
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: '60px 0px' })
  io.observe(canvas)

  return {
    scene,
    camera,
    start(fn) {
      let raf = 0
      let prev = performance.now()
      const t0 = prev
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame)
        const dt = Math.min(0.05, (now - prev) / 1000)
        prev = now
        if (!renderer || introOn()) return
        if (warm) {
          // one render ahead of time so the shaders are compiled before it scrolls in
          warm = false
          fn((now - t0) / 1000, dt)
          renderer.render(scene, camera)
          return
        }
        if (!visible) return
        fn((now - t0) / 1000, dt)
        renderer.render(scene, camera)
      }
      raf = requestAnimationFrame(frame)
      return () => {
        cancelAnimationFrame(raf)
        cic(idle)
        held.delete(boot)
        ro.disconnect()
        near.disconnect()
        io.disconnect()
        renderer?.dispose()
      }
    },
  }
}

/** Gentle bob and sway, like a can hanging in water. */
export function float(obj: THREE.Object3D, t: number, seed = 0, amount = 1) {
  obj.position.y = Math.sin(t * 1.3 + seed) * 0.08 * amount
  obj.rotation.x = Math.sin(t * 0.9 + seed * 2) * 0.08 * amount
  obj.rotation.z = Math.cos(t * 0.8 + seed) * 0.06 * amount
}
