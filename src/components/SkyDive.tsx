import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { createCan, createStage, float, hasWebGL } from '../three/can3d'
import { gsap } from '../three/gsap'
import { usePrefersReducedMotion } from './hooks'

const ANGLE = (75 * Math.PI) / 180
const xy = (d: number) => ({ x: d * Math.cos(ANGLE), y: -d * Math.sin(ANGLE) })

/** A soft white puff, used for every cloud sprite. */
function puffTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 62)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.55, 'rgba(255,255,255,0.95)')
  grad.addColorStop(0.8, 'rgba(255,255,255,0.4)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 128, 128)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function cloud(tex: THREE.Texture) {
  const g = new THREE.Group()
  // a handful of billows, each a tight bunch of puffs, shaded darker underneath
  for (let b = 0; b < 6; b++) {
    const cx = (Math.random() - 0.5) * 9
    const cy = (Math.random() - 0.5) * 9
    const cz = (Math.random() - 0.5) * 2
    for (let i = 0; i < 9; i++) {
      const low = Math.random()
      const m = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, color: new THREE.Color().setHSL(0.57, 0.25, 0.86 + (1 - low) * 0.14) }),
      )
      const s = 0.9 + Math.random() * 1.4
      m.scale.set(s * 1.3, s, 1)
      m.position.set(cx + (Math.random() - 0.5) * 2.4, cy + (low - 0.5) * 1, cz + Math.random() * 0.3)
      g.add(m)
    }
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

