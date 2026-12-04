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

