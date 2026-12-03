import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { fizz } from './fizz'
import { usePrefersReducedMotion } from './hooks'

interface Drop {
  u: number // around the can, 0..1
  v: number // down the body, 0..1
  r: number
  speed: number // > 0 while sliding
}

interface Props {
  width?: number
  showGauge?: boolean
}

const TAU = Math.PI * 2
const K = 0.2 // ellipse squash: we look at the can from slightly above

type Ctx = CanvasRenderingContext2D
const stretch = (g: Ctx, v: string) => {
  if ('fontStretch' in g) (g as unknown as { fontStretch: string }).fontStretch = v
}

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16)
  const f = (c: number) => Math.round(c * (1 - amt))
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`
}

/** Brushed-aluminium gradient across a cylinder spanning x0..x1. */
function metal(ctx: Ctx, x0: number, x1: number, dark = 0) {
  const g = ctx.createLinearGradient(x0, 0, x1, 0)
  const stops: [number, string][] = [
    [0, '#5f656d'],
    [0.1, '#9ba1a9'],
    [0.28, '#f6f7f9'],
    [0.4, '#d9dde1'],
    [0.66, '#b3b9c0'],
    [0.8, '#e6e9ec'],
    [0.93, '#8e949c'],
    [1, '#565c64'],
  ]
  for (const [o, c] of stops) g.addColorStop(o, dark ? shade(c, dark) : c)
  return g
}

/** Paint the flat label artwork once; it gets wrapped around the cylinder every frame. */
function paintLabel(w: number, h: number, scale: number) {
  const c = document.createElement('canvas')
  c.width = Math.ceil(w * 2 * scale) // two copies side by side so a sample never has to wrap
  c.height = Math.ceil(h * scale)
  const g = c.getContext('2d')!
  g.scale(scale, scale)
  for (let copy = 0; copy < 2; copy++) {
    g.save()
    g.translate(copy * w, 0)

    // aluminium, brushed around the circumference
    const base = g.createLinearGradient(0, 0, 0, h)
    base.addColorStop(0, '#eceef1')
    base.addColorStop(1, '#dcdfe3')
    g.fillStyle = base
    g.fillRect(0, 0, w + 1, h)
    // faint, irregular brushing so it reads as metal, not ribbing
    for (let y = 0; y < h; y += 1) {
      g.globalAlpha = 0.04 + ((Math.sin(y * 12.9898) * 43758.5453) % 1 + 1) % 1 * 0.06
      g.fillStyle = y % 2 ? '#ffffff' : '#b9bec4'
      g.fillRect(0, y, w + 1, 1)
    }
    g.globalAlpha = 1

    // red band with a curved trailing edge, plus a pinstripe that follows it
    g.fillStyle = '#e4002b'
    g.beginPath()
    g.moveTo(w * 0.03, 0)
    g.lineTo(w * 0.12, 0)
    g.bezierCurveTo(w * 0.16, h * 0.35, w * 0.09, h * 0.65, w * 0.14, h)
    g.lineTo(w * 0.03, h)
    g.closePath()
    g.fill()
    g.strokeStyle = '#e4002b'
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(w * 0.145, 0)
    g.bezierCurveTo(w * 0.185, h * 0.35, w * 0.115, h * 0.65, w * 0.165, h)
    g.stroke()

    // vertical wordmark, reading bottom to top: HACK in red, TOPUS in black
    g.save()
    g.translate(w * 0.27, h * 0.5)
    g.rotate(-Math.PI / 2)
    let size = 100
    const setFont = () => {
      g.font = `900 ${size}px Archivo, "Arial Narrow", sans-serif`
      stretch(g, 'extra-condensed')
    }
    setFont()
    size *= (h * 0.86) / g.measureText('HACKTOPUS').width
    setFont()
    const wHack = g.measureText('HACK').width
    const wAll = g.measureText('HACKTOPUS').width
    g.textBaseline = 'middle'
    g.fillStyle = '#e4002b'
    g.fillText('HACK', -wAll / 2, 0)
    g.fillStyle = '#111214'
    g.fillText('TOPUS', -wAll / 2 + wHack, 0)
    g.restore()

    // front copy
    const left = w * 0.4
    g.textBaseline = 'alphabetic'
    const text = (s: string, x: number, y: number, px: number, color: string, weight = 900, family = 'Archivo') => {
      g.font = `${weight} ${px}px ${family}, "Arial Narrow", sans-serif`
      stretch(g, family === 'Archivo' ? 'condensed' : 'normal')
      g.fillStyle = color
      g.fillText(s, x, y)
    }
    text('ZERO', left, h * 0.28, h * 0.085, '#111214')
    text('SUGAR', left, h * 0.36, h * 0.085, '#111214')
    text('FULL', left, h * 0.46, h * 0.085, '#e4002b')
    text('STACK', left, h * 0.54, h * 0.085, '#e4002b')
    g.fillStyle = '#111214'
    g.fillRect(left, h * 0.575, w * 0.09, 2)
    text('15 · 02 · 2027', left, h * 0.62, h * 0.032, '#4a4f56', 700, 'Inter')

    // back panel: a "nutrition" box and the organisers
    const bx = w * 0.66
    const bw = w * 0.17
    g.strokeStyle = '#2a2d31'
    g.lineWidth = 1
    g.strokeRect(bx, h * 0.2, bw, h * 0.34)
    text('NUTRITION', bx + 6, h * 0.25, h * 0.034, '#2a2d31', 900)
    g.fillStyle = '#2a2d31'
    g.fillRect(bx + 6, h * 0.265, bw - 12, 2)
    ;[
      ['Sugar', '0 g'],
      ['Ideas', '100%'],
      ['Caffeine', 'yes'],
      ['Sleep', '0 h'],
      ['Bugs', 'some'],
    ].forEach(([k, v], i) => {
      const y = h * 0.305 + i * h * 0.045
      g.font = `500 ${h * 0.022}px Inter, sans-serif`
      stretch(g, 'normal')
      g.fillStyle = '#2a2d31'
      g.fillText(k, bx + 6, y)
      g.fillText(v, bx + bw - 6 - g.measureText(v).width, y)
      g.fillRect(bx + 6, y + h * 0.013, bw - 12, 0.6)
    })
    ;['GDG on Campus', 'GLA University', 'Mathura'].forEach((s, i) => text(s, bx, h * 0.72 + i * h * 0.038, h * 0.027, '#2a2d31', 700, 'Inter'))
    g.restore()
  }
  return c
}

/**
 * A chilled soda can drawn as a real cylinder: the label wraps around it and
 * squeezes toward the edges, with a tapered neck, rolled rim, recessed lid,
 * pull tab and a tapered base.
 * - drag sideways to spin it
 * - shake it (fast back-and-forth drags) to build pressure
 * - tap to crack it open: the spray scales with the pressure
 */
export default function Can({ width = 200, showGauge = false }: Props) {
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const gaugeRef = useRef<HTMLSpanElement>(null)
  const [pssst, setPssst] = useState(0)
  const reduced = usePrefersReducedMotion()
  const height = Math.round(width * 2.05)

  useEffect(() => {
    const stage = stageRef.current
    const canvas = canvasRef.current
    if (!stage || !canvas) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    const ctx = canvas.getContext('2d')!
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    // geometry, in CSS px
    const cx = width / 2
    const R = width * 0.46
    const lidR = R * 0.8
    const topY = lidR * K + 4
    const neckY = topY + R * 0.4
    const baseY = height - R * K - 8
    const bodyBottom = baseY - R * 0.2
    const bodyTop = neckY - R * K // the label starts behind the neck seam
    const bodyH = bodyBottom + R * K - bodyTop
    const circ = TAU * R
    let label = paintLabel(circ, bodyH, dpr)
    let alive = true
    document.fonts?.ready.then(() => {
      if (alive) label = paintLabel(circ, bodyH, dpr)
    })

    let angle = 0.27 // turns; this shows the wordmark facing front
    let vel = 0
    let pressure = 0
    let opened = 0 // eases 0 -> 1 when cracked
    let isOpen = false
    let dragging = false
    let moved = 0
    let lastX = 0
    let lastDir = 0
    const drops: Drop[] = Array.from({ length: 150 }, () => ({
      u: Math.random(),
      v: 0.03 + Math.random() * 0.94,
      r: 0.7 + Math.pow(Math.random(), 3) * 3.4,
      speed: 0,
    }))

    const crack = () => {
      const r = canvas.getBoundingClientRect()
      fizz({ x: r.left + r.width / 2, y: r.top + topY, power: 1.2 + pressure * 5 })
      isOpen = true
      setPssst((n) => n + 1)
      pressure = 0
    }
    const onDown = (e: PointerEvent) => {
      dragging = true
      moved = 0
      lastX = e.clientX
      stage.setPointerCapture(e.pointerId)
    }
    const onMove = (e: PointerEvent) => {
      if (!dragging) return
      const dx = e.clientX - lastX
      lastX = e.clientX
      moved += Math.abs(dx)
      angle -= dx / circ
      vel = -dx / circ
      const dir = Math.sign(dx)
      if (dir && dir !== lastDir && Math.abs(dx) > 3) pressure = Math.min(1, pressure + 0.06)
      if (dir) lastDir = dir
      pressure = Math.min(1, pressure + Math.abs(dx) * 0.0006)
    }
    const onUp = () => {
      if (!dragging) return
      dragging = false
      if (moved < 6) crack()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        crack()
      } else if (e.key === 'ArrowLeft') angle -= 0.04
      else if (e.key === 'ArrowRight') angle += 0.04
    }
    stage.addEventListener('pointerdown', onDown)
    stage.addEventListener('pointermove', onMove)
    stage.addEventListener('pointerup', onUp)
    stage.addEventListener('pointercancel', onUp)
    stage.addEventListener('keydown', onKey)

    const oval = (y: number, rx: number) => {
      ctx.beginPath()
      ctx.ellipse(cx, y, rx, rx * K, 0, 0, TAU)
    }

    const draw = () => {
      const a = ((angle % 1) + 1) % 1
      ctx.clearRect(0, 0, width, height)

      // ground shadow
      ctx.save()
      ctx.translate(cx, baseY + 3)
      ctx.scale(1, 0.22)
      const sh = ctx.createRadialGradient(0, 0, 2, 0, 0, R * 1.15)
      sh.addColorStop(0, 'rgba(17,18,20,0.4)')
      sh.addColorStop(1, 'rgba(17,18,20,0)')
      ctx.fillStyle = sh
      ctx.beginPath()
      ctx.arc(0, 0, R * 1.15, 0, TAU)
      ctx.fill()
      ctx.restore()

      // base: the wall curves in to a narrower foot
      const footR = R * 0.82
      ctx.beginPath()
      ctx.moveTo(cx - R, bodyBottom)
      ctx.bezierCurveTo(cx - R, bodyBottom + R * 0.12, cx - footR, baseY - R * 0.1, cx - footR, baseY)
      ctx.ellipse(cx, baseY, footR, footR * K, 0, Math.PI, 0, true)
      ctx.bezierCurveTo(cx + footR, baseY - R * 0.1, cx + R, bodyBottom + R * 0.12, cx + R, bodyBottom)
      ctx.ellipse(cx, bodyBottom, R, R * K, 0, 0, Math.PI, false)
      ctx.closePath()
      ctx.fillStyle = metal(ctx, cx - R, cx + R, 0.1)
      ctx.fill()

      // printed body, clipped to the cylinder
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(cx - R, neckY)
      ctx.lineTo(cx - R, bodyBottom)
      ctx.ellipse(cx, bodyBottom, R, R * K, 0, Math.PI, 0, true)
      ctx.lineTo(cx + R, neckY)
      ctx.ellipse(cx, neckY, R, R * K, 0, 0, Math.PI, true)
      ctx.closePath()
      ctx.clip()

      // wrap the label: each screen column is a slice of the cylinder at angle asin(x / R)
      const s = label.width / 2 / circ
      for (let x0 = -R; x0 < R; x0 += 1) {
        const x1 = Math.min(R, x0 + 1)
        const t0 = Math.asin(Math.max(-1, x0 / R))
        const t1 = Math.asin(Math.min(1, x1 / R))
        const u = (((a + t0 / TAU) % 1) + 1) % 1
        const sw = Math.max(0.3, ((t1 - t0) / TAU) * circ * s)
        // follow the elliptical curvature: columns near the edge sit slightly higher
        const dy = (Math.sqrt(Math.max(0, 1 - (x0 / R) ** 2)) - 1) * R * K
        ctx.drawImage(label, u * circ * s, 0, sw, label.height, cx + x0, bodyTop + R * K + dy, x1 - x0 + 0.5, bodyH)
      }

      // condensation, mapped onto the same surface
      for (const d of drops) {
        let du = d.u - a
        du -= Math.round(du)
        const th = du * TAU
        if (Math.abs(th) > Math.PI / 2 - 0.05) continue
        const sq = Math.cos(th)
        const x = cx + Math.sin(th) * R
        const y = neckY + d.v * (bodyBottom - neckY) + (sq - 1) * R * K
        const r = d.r
        if (d.speed > 0) {
          ctx.globalAlpha = 0.28 * sq
          ctx.fillStyle = '#ffffff'
          const len = 46 * d.speed * 140
          ctx.fillRect(x - r * 0.35 * sq, y - len, r * 0.7 * sq, len)
        }
        ctx.globalAlpha = 0.4 + 0.6 * sq
        ctx.fillStyle = 'rgba(70,76,84,0.4)'
        ctx.beginPath()
        ctx.ellipse(x + r * 0.12 * sq, y + r * 0.18, r * sq, r * 1.1, 0, 0, TAU)
        ctx.fill()
        ctx.fillStyle = 'rgba(255,255,255,0.9)'
        ctx.beginPath()
        ctx.ellipse(x - r * 0.08 * sq, y - r * 0.08, r * 0.82 * sq, r * 0.9, 0, 0, TAU)
        ctx.fill()
        ctx.fillStyle = '#ffffff'
        ctx.beginPath()
        ctx.arc(x - r * 0.3 * sq, y - r * 0.38, r * 0.24, 0, TAU)
        ctx.fill()
      }
      ctx.globalAlpha = 1

      // cylindrical lighting over the print: dark limbs, a hot specular strip, a soft fill
      const light = ctx.createLinearGradient(cx - R, 0, cx + R, 0)
      light.addColorStop(0, 'rgba(20,22,26,0.6)')
      light.addColorStop(0.09, 'rgba(20,22,26,0.2)')
      light.addColorStop(0.22, 'rgba(255,255,255,0)')
      light.addColorStop(0.29, 'rgba(255,255,255,0.55)')
      light.addColorStop(0.36, 'rgba(255,255,255,0)')
      light.addColorStop(0.68, 'rgba(20,22,26,0.05)')
      light.addColorStop(0.8, 'rgba(255,255,255,0.22)')
      light.addColorStop(0.91, 'rgba(20,22,26,0.25)')
      light.addColorStop(1, 'rgba(20,22,26,0.62)')
      ctx.fillStyle = light
      ctx.fillRect(cx - R, bodyTop - R, R * 2, bodyH + R * 2)
      ctx.restore()

      // neck: unprinted metal tapering up to the lid, with rolled ridges
      ctx.beginPath()
      ctx.moveTo(cx - R, neckY)
      ctx.bezierCurveTo(cx - R, neckY - R * 0.22, cx - lidR, topY + R * 0.18, cx - lidR, topY)
      ctx.lineTo(cx + lidR, topY)
      ctx.bezierCurveTo(cx + lidR, topY + R * 0.18, cx + R, neckY - R * 0.22, cx + R, neckY)
      ctx.ellipse(cx, neckY, R, R * K, 0, 0, Math.PI, false)
      ctx.closePath()
      ctx.fillStyle = metal(ctx, cx - R, cx + R)
      ctx.fill()
      ctx.lineWidth = 1
      for (const f of [0.3, 0.55]) {
        const y = topY + (neckY - topY) * f
        const rx = lidR + (R - lidR) * Math.pow(f, 1.5)
        ctx.strokeStyle = 'rgba(40,44,50,0.28)'
        ctx.beginPath()
        ctx.ellipse(cx, y, rx, rx * K, 0, 0.08, Math.PI - 0.08)
        ctx.stroke()
        ctx.strokeStyle = 'rgba(255,255,255,0.6)'
        ctx.beginPath()
        ctx.ellipse(cx, y + 1.2, rx, rx * K, 0, 0.08, Math.PI - 0.08)
        ctx.stroke()
      }
      ctx.strokeStyle = 'rgba(40,44,50,0.3)'
      ctx.beginPath()
      ctx.ellipse(cx, neckY, R, R * K, 0, 0, Math.PI)
      ctx.stroke()

      // lid: rolled rim with a dark lip under it, then the recessed panel
      oval(topY + 2.5, lidR)
      ctx.fillStyle = '#767c84'
      ctx.fill()
      oval(topY, lidR)
      const rim = ctx.createLinearGradient(cx - lidR, topY, cx + lidR, topY)
      rim.addColorStop(0, '#8d939b')
      rim.addColorStop(0.3, '#ffffff')
      rim.addColorStop(0.7, '#c4c9cf')
      rim.addColorStop(1, '#8d939b')
      ctx.fillStyle = rim
      ctx.fill()
      const pR = lidR * 0.84
      const py = topY + 1.4
      oval(py, pR)
      const panel = ctx.createLinearGradient(cx, py - pR * K, cx, py + pR * K)
      panel.addColorStop(0, '#8f959c')
      panel.addColorStop(0.3, '#c3c8ce')
      panel.addColorStop(1, '#eceef1')
      ctx.fillStyle = panel
      ctx.fill()

      // everything on the lid is drawn in the lid's own plane, then squashed by K
      ctx.save()
      ctx.translate(cx, py)
      ctx.scale(1, K)
      // the scored opening on the far side; dark once cracked
      ctx.beginPath()
      ctx.ellipse(0, -pR * 0.42, pR * 0.34, pR * 0.24, 0, 0, TAU)
      if (opened > 0.05) {
        ctx.fillStyle = `rgba(18,20,23,${Math.min(1, opened * 1.2)})`
        ctx.fill()
      }
      ctx.strokeStyle = 'rgba(60,65,72,0.55)'
      ctx.lineWidth = 1 / K
      ctx.stroke()
      // rivet
      ctx.fillStyle = '#aeb4bb'
      ctx.beginPath()
      ctx.arc(0, 0, pR * 0.08, 0, TAU)
      ctx.fill()
      // pull tab, lying flat toward the viewer
      const tw = pR * 0.24
      const tl = pR * 0.72
      if (opened < 0.5) {
        ctx.beginPath()
        ctx.roundRect(-tw, -tl * 0.18, tw * 2, tl, tw)
        const tg = ctx.createLinearGradient(-tw, 0, tw, 0)
        tg.addColorStop(0, '#a3a9b0')
        tg.addColorStop(0.5, '#f7f8fa')
        tg.addColorStop(1, '#9aa0a7')
        ctx.fillStyle = tg
        ctx.fill()
        ctx.strokeStyle = '#7e858d'
        ctx.stroke()
        ctx.fillStyle = '#9aa0a7'
        ctx.beginPath()
        ctx.roundRect(-tw * 0.55, tl * 0.3, tw * 1.1, tl * 0.38, tw * 0.55)
        ctx.fill()
      }
      ctx.restore()

      // once open, the tab stands up over the rivet
      if (opened >= 0.5) {
        const tw = pR * 0.24
        const th = pR * 0.72 * 0.55
        ctx.save()
        ctx.translate(cx, py)
        const tg = ctx.createLinearGradient(-tw, 0, tw, 0)
        tg.addColorStop(0, '#a3a9b0')
        tg.addColorStop(0.5, '#f7f8fa')
        tg.addColorStop(1, '#9aa0a7')
        ctx.fillStyle = tg
        ctx.strokeStyle = '#7e858d'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.roundRect(-tw, -th, tw * 2, th + 2, [tw, tw, 3, 3])
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = '#868c94'
        ctx.beginPath()
        ctx.roundRect(-tw * 0.55, -th * 0.85, tw * 1.1, th * 0.45, tw * 0.5)
        ctx.fill()
        ctx.restore()
      }
    }

    let raf = 0
    let prev = performance.now()
    const frame = (now: number) => {
      const dt = Math.min(2.5, (now - prev) / 16.67)
      prev = now
      if (!dragging) {
        angle += (vel + 0.0008) * dt
        vel *= Math.pow(0.95, dt)
        pressure = Math.max(0, pressure - 0.0015 * dt)
      }
      opened += ((isOpen ? 1 : 0) - opened) * 0.2 * dt
      for (const d of drops) {
        if (d.speed === 0 && d.r > 2.6 && Math.random() < 0.002 * dt) d.speed = 0.002 + Math.random() * 0.004
        if (d.speed > 0) {
          d.v += d.speed * dt
          d.r = Math.max(1.2, d.r - 0.004 * dt)
          if (d.v > 1) {
            d.v = 0.03 + Math.random() * 0.3
            d.speed = 0
            d.r = 0.7 + Math.pow(Math.random(), 3) * 3.4
          }
        }
      }
      const j = pressure * 3
      canvas.style.transform = j
        ? `rotate(${(Math.random() - 0.5) * j}deg) translate(${(Math.random() - 0.5) * j}px, ${(Math.random() - 0.5) * j}px)`
        : ''
      if (gaugeRef.current) gaugeRef.current.style.width = `${pressure * 100}%`
      draw()
      raf = requestAnimationFrame(frame)
    }
    if (reduced) draw()
    else raf = requestAnimationFrame(frame)

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      stage.removeEventListener('pointerdown', onDown)
      stage.removeEventListener('pointermove', onMove)
      stage.removeEventListener('pointerup', onUp)
      stage.removeEventListener('pointercancel', onUp)
      stage.removeEventListener('keydown', onKey)
    }
  }, [width, height, reduced])

  return (
    <div
      className="can-stage"
      ref={stageRef}
      role="button"
      tabIndex={0}
      aria-label="Soda can. Drag to spin or shake, press Enter to crack it open."
      style={{ '--cw': `${width}px` } as CSSProperties}
    >
      <canvas className="can" ref={canvasRef} style={{ width, height }} />
      {pssst > 0 && (
        <span className="pssst" key={pssst} aria-hidden="true">
          PSSST
        </span>
      )}
      {showGauge && (
        <div className="gauge" aria-hidden="true">
          <span className="gauge-label">Pressure</span>
          <span className="gauge-track">
            <span className="gauge-fill" ref={gaugeRef} />
          </span>
        </div>
      )}
    </div>
  )
}
