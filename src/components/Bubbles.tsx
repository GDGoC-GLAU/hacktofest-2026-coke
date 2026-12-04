import { useEffect, useRef } from 'react'
import type { FizzDetail } from './fizz'
import { fitCanvas, usePrefersReducedMotion } from './hooks'

interface Bubble {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  rise: number
  phase: number
  wobble: number
}

interface Pop {
  x: number
  y: number
  r: number
  t: number
}


const SKIP = 'input, textarea, select, label, .can-stage'

/**
 * Full-screen carbonation.
 * - bubbles rise and wobble; the cursor pops any bubble it touches
 * - click: a spray of fresh fizz
 * - press and hold: foam gathers under the pointer, release to burst it
 * - scrolling shakes things up; opening a can sprays fizz across the page
 */
export default function Bubbles() {
  const ref = useRef<HTMLCanvasElement>(null)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    let w = 0
    let h = 0
    let bubbles: Bubble[] = []
    const pops: Pop[] = []
    const MAX = 900

    const make = (x: number, y: number, r: number, vx = 0, vy = 0): Bubble => ({
      x,
      y,
      vx,
      vy,
      r,
      rise: 0.35 + Math.random() * 0.9 + r * 0.06,
      phase: Math.random() * Math.PI * 2,
      wobble: 0.3 + Math.random() * 0.8,
    })
    const ambient = (anywhere: boolean) =>
      make(Math.random() * w, anywhere ? Math.random() * h : h + 10 + Math.random() * 40, 1.2 + Math.pow(Math.random(), 2.2) * 9)

    const baseCount = () => Math.min(260, Math.floor((w * h) / 7000))
    const { ctx, dispose } = fitCanvas(canvas, (cw, ch) => {
      w = cw
      h = ch
      bubbles = Array.from({ length: baseCount() }, () => ambient(true))
    })

    const pointer = { x: -9999, y: -9999, down: false, downAt: 0 }
    let scrollBoost = 0
    let lastScroll = window.scrollY

    const spray = (x: number, y: number, power: number, upward = false) => {
      const n = Math.round(30 * power)
      for (let i = 0; i < n && bubbles.length < MAX; i++) {
        const a = upward ? -Math.PI / 2 + (Math.random() - 0.5) * 1.4 : Math.random() * Math.PI * 2
        const s = (1 + Math.random() * 6) * Math.sqrt(power)
        bubbles.push(make(x, y, 1 + Math.random() * (3 + power), Math.cos(a) * s, Math.sin(a) * s))
      }
    }

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX
      pointer.y = e.clientY
    }
    const onDown = (e: PointerEvent) => {
      if ((e.target as Element).closest?.(SKIP)) return
      pointer.down = true
      pointer.downAt = performance.now()
    }
    const onUp = (e: PointerEvent) => {
      if (!pointer.down) return
      pointer.down = false
      const held = Math.min(2500, performance.now() - pointer.downAt)
      spray(e.clientX, e.clientY, 1 + held / 600)
      pops.push({ x: e.clientX, y: e.clientY, r: 30 + held / 30, t: 0 })
    }
    const onScroll = () => {
      const d = window.scrollY - lastScroll
      lastScroll = window.scrollY
      scrollBoost = Math.min(5, scrollBoost + Math.abs(d) * 0.03)
      for (const b of bubbles) b.y -= d * 0.08 * b.rise
    }
    const onFizz = (e: Event) => {
      const { x, y, power } = (e as CustomEvent<FizzDetail>).detail
      spray(x, y, power, true)
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('fizz', onFizz)

    // every bubble is the same picture at a different size: draw it once, then stamp it.
    // On the dark theme the shadowed rim turns pale, or the bubbles read as specks of dirt.
    const paint = (dark: boolean) => {
      const S = 64
      const r = S / 2 - 2
      const c = S / 2
      const sprite = document.createElement('canvas')
      sprite.width = sprite.height = S
      const g = sprite.getContext('2d')!
      g.globalAlpha = dark ? 0.2 : 0.55
      g.fillStyle = 'rgba(255,255,255,0.35)'
      g.beginPath()
      g.arc(c, c, r, 0, Math.PI * 2)
      g.fill()
      g.lineWidth = r * 0.12
      g.globalAlpha = dark ? 0.35 : 0.5
      g.strokeStyle = dark ? '#c3c8ce' : '#7b828b'
      g.beginPath()
      g.arc(c, c, r, -0.2, Math.PI * 0.9)
      g.stroke()
      g.globalAlpha = dark ? 0.7 : 0.9
      g.strokeStyle = '#ffffff'
      g.beginPath()
      g.arc(c, c, r, Math.PI, Math.PI * 1.75)
      g.stroke()
      g.globalAlpha = dark ? 0.8 : 0.95
      g.fillStyle = '#ffffff'
      g.beginPath()
      g.arc(c - r * 0.38, c - r * 0.38, r * 0.2, 0, Math.PI * 2)
      g.fill()
      return sprite
    }
    const sprites = { light: paint(false), dark: paint(true) }
    let sprite = sprites.light
    const drawBubble = (b: Bubble) => {
      const d = b.r * 2 * (32 / 30)
      ctx.drawImage(sprite, b.x - d / 2, b.y - d / 2, d, d)
    }

    let raf = 0
    let t = 0
    let prev = performance.now()
    const frame = (now: number) => {
      const dt = Math.min(2.5, (now - prev) / 16.67)
      prev = now
      t += 0.016 * dt
      scrollBoost *= Math.pow(0.95, dt)
      // while the intro plays, leave every frame to the loader
      if (document.documentElement.dataset.intro) {
        raf = requestAnimationFrame(frame)
        return
      }
      ctx.clearRect(0, 0, w, h)
      ctx.globalAlpha = 1
      sprite = document.documentElement.dataset.theme === 'dark' ? sprites.dark : sprites.light

      const holding = pointer.down && now - pointer.downAt > 120
      const charge = holding ? Math.min(1, (now - pointer.downAt - 120) / 1500) : 0
      if (holding && Math.random() < 0.7 * dt && bubbles.length < MAX) {
        const a = Math.random() * Math.PI * 2
        const d = 60 + Math.random() * 80
        bubbles.push(make(pointer.x + Math.cos(a) * d, pointer.y + Math.sin(a) * d, 1 + Math.random() * 3))
      }

      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i]
        const dx = b.x - pointer.x
        const dy = b.y - pointer.y
        const d = Math.hypot(dx, dy) || 1

        if (holding && d < 260) {
          // foam gathers: pull in and orbit
          const f = (1 - d / 260) * charge
          b.vx += (-dx / d) * 0.5 * f + (-dy / d) * 0.6 * f
          b.vy += (-dy / d) * 0.5 * f + (dx / d) * 0.6 * f
        } else if (d < b.r + 14 && b.r > 2.2) {
          // the cursor pops bubbles it touches, leaving a few tiny ones
          pops.push({ x: b.x, y: b.y, r: b.r, t: 0 })
          for (let k = 0; k < 3 && bubbles.length < MAX; k++) {
            const a = Math.random() * Math.PI * 2
            bubbles.push(make(b.x, b.y, 0.8 + Math.random() * 1.2, Math.cos(a) * 2, Math.sin(a) * 2))
          }
          bubbles.splice(i, 1)
          continue
        }

        b.vx *= Math.pow(0.94, dt)
        b.vy *= Math.pow(0.94, dt)
        b.x += (b.vx + Math.sin(t * 3 * b.wobble + b.phase) * 0.35 * b.wobble) * dt
        b.y += (b.vy - b.rise * (1 + scrollBoost)) * dt

        if (b.y < -20 || b.x < -30 || b.x > w + 30 || b.y > h + 80) {
          if (bubbles.length > baseCount()) bubbles.splice(i, 1)
          else Object.assign(b, ambient(false))
          continue
        }
        drawBubble(b)
      }

      // pop rings
      for (let i = pops.length - 1; i >= 0; i--) {
        const p = pops[i]
        p.t += 0.08 * dt
        if (p.t >= 1) {
          pops.splice(i, 1)
          continue
        }
        ctx.globalAlpha = (1 - p.t) * 0.8
        ctx.strokeStyle = '#e4002b'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r * (1 + p.t * 1.6), 0, Math.PI * 2)
        ctx.stroke()
      }

      if (holding) {
        ctx.globalAlpha = 0.6 * charge
        ctx.strokeStyle = '#e4002b'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.arc(pointer.x, pointer.y, 24, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * charge)
        ctx.stroke()
      }
      ctx.globalAlpha = 1
      raf = requestAnimationFrame(frame)
    }

    if (reduced) {
      frame(performance.now())
      cancelAnimationFrame(raf)
    } else {
      raf = requestAnimationFrame(frame)
    }
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('fizz', onFizz)
      dispose()
    }
  }, [reduced])

  return <canvas ref={ref} className="bubbles" aria-hidden="true" />
}
