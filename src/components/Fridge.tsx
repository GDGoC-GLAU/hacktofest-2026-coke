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

