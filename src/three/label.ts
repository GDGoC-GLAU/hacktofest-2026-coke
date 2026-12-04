type Ctx = CanvasRenderingContext2D
const stretch = (g: Ctx, v: string) => {
  if ('fontStretch' in g) (g as unknown as { fontStretch: string }).fontStretch = v
}

export interface LabelTheme {
  base: [string, string]
  brush: [string, string]
  band: string
  wordA: string
  wordB: string
  ink: string
  accent: string
  soft: string
  panel: string
}

/** Colourways: pearl silver, matte black, deep crimson, champagne gold and cherry wine. */
export const THEMES = {
  diet: {
    base: ['#f3f2ef', '#d8d6d1'],
    brush: ['#ffffff', '#c2bfb8'],
    band: '#d1001f',
    wordA: '#d1001f',
    wordB: '#16171a',
    ink: '#16171a',
    accent: '#d1001f',
    soft: '#5b5e64',
    panel: '#2b2d31',
  },
  zero: {
    base: ['#161618', '#0a0a0b'],
    brush: ['#2a2b2e', '#000000'],
    band: '#e10f2f',
    wordA: '#e10f2f',
    wordB: '#f4f4f2',
    ink: '#f4f4f2',
    accent: '#e10f2f',
    soft: '#8d9097',
    panel: '#c9cbcf',
  },
  classic: {
    base: ['#c40021', '#8a0014'],
    brush: ['#e8334f', '#6a000f'],
    band: '#f6f1ea',
    wordA: '#f6f1ea',
    wordB: '#1a0a0d',
    ink: '#f6f1ea',
    accent: '#1a0a0d',
    soft: '#f3c7cf',
    panel: '#f6f1ea',
  },
  gold: {
    base: ['#e6c47c', '#a87e36'],
    brush: ['#f8e4b0', '#7a5720'],
    band: '#5b0e1c',
    wordA: '#5b0e1c',
    wordB: '#1f1608',
    ink: '#1f1608',
    accent: '#5b0e1c',
    soft: '#5c4a22',
    panel: '#3a2d12',
  },
  cherry: {
    base: ['#4d0a1f', '#260310'],
    brush: ['#7d1838', '#14020a'],
    band: '#ff5c7c',
    wordA: '#ff5c7c',
    wordB: '#fbeff2',
    ink: '#fbeff2',
    accent: '#ff8aa3',
    soft: '#e7b3c0',
    panel: '#f7dfe6',
  },
} satisfies Record<string, LabelTheme>

export type ThemeName = keyof typeof THEMES

/** Paint the flat label artwork once; it gets wrapped around the cylinder every frame. */
export function paintLabel(w: number, h: number, scale: number, theme: LabelTheme = THEMES.diet, copies = 2) {
  const c = document.createElement('canvas')
  c.width = Math.ceil(w * copies * scale) // two copies side by side so a 2D sample never has to wrap
  c.height = Math.ceil(h * scale)
  const g = c.getContext('2d')!
  g.scale(scale, scale)
  for (let copy = 0; copy < copies; copy++) {
    g.save()
    g.translate(copy * w, 0)

    // aluminium, brushed around the circumference
    const base = g.createLinearGradient(0, 0, 0, h)
    base.addColorStop(0, theme.base[0])
    base.addColorStop(1, theme.base[1])
    g.fillStyle = base
    g.fillRect(0, 0, w + 1, h)
    // faint, irregular brushing so it reads as metal, not ribbing
    for (let y = 0; y < h; y += 1) {
      g.globalAlpha = 0.04 + ((Math.sin(y * 12.9898) * 43758.5453) % 1 + 1) % 1 * 0.06
      g.fillStyle = y % 2 ? theme.brush[0] : theme.brush[1]
      g.fillRect(0, y, w + 1, 1)
    }
    g.globalAlpha = 1

    // rims: a band of colour top and bottom with a hairline inside it
    g.fillStyle = theme.band
    g.fillRect(0, 0, w + 1, h * 0.045)
    g.fillRect(0, h * 0.955, w + 1, h * 0.045)
    g.fillRect(0, h * 0.058, w + 1, Math.max(1, h * 0.003))
    g.fillRect(0, h * 0.939, w + 1, Math.max(1, h * 0.003))

    // a trail of rising bubbles down the left edge: dense at the bottom, sparse at the top
    let seed = 7
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
    g.strokeStyle = theme.band
    g.fillStyle = theme.band
    for (let k = 0; k < 46; k++) {
      const t = Math.pow(rnd(), 0.55) // more near 1 = bottom
      const y = h * (0.09 + t * 0.83)
      const x = w * (0.04 + rnd() * 0.12)
      const r = h * (0.004 + (1 - t) * 0.02 * rnd() + 0.004 * rnd())
      g.lineWidth = Math.max(1, r * 0.28)
      g.beginPath()
      g.arc(x, y, r, 0, Math.PI * 2)
      if (rnd() > 0.55) g.fill()
      else g.stroke()
    }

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
    g.fillStyle = theme.wordA
    g.fillText('HACK', -wAll / 2, 0)
    g.fillStyle = theme.wordB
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
    text('ZERO', left, h * 0.28, h * 0.085, theme.ink)
    text('SUGAR', left, h * 0.36, h * 0.085, theme.ink)
    text('FULL', left, h * 0.46, h * 0.085, theme.accent)
    text('STACK', left, h * 0.54, h * 0.085, theme.accent)
    g.fillStyle = theme.ink
    g.fillRect(left, h * 0.575, w * 0.09, 2)
    text('15–16 · 02 · 2027', left, h * 0.62, h * 0.032, theme.soft, 700, 'Inter')
    // a big outlined 36, the hours
    g.font = `900 ${h * 0.2}px Archivo, "Arial Narrow", sans-serif`
    stretch(g, 'condensed')
    g.lineWidth = Math.max(1.5, h * 0.004)
    g.strokeStyle = theme.accent
    g.strokeText('36', left - h * 0.005, h * 0.84)
    text('HRS', left + g.measureText('36').width + h * 0.012, h * 0.84, h * 0.04, theme.accent, 900)

    // back panel: a "nutrition" box and the organisers
    const bx = w * 0.66
    const bw = w * 0.17
    g.strokeStyle = theme.panel
    g.lineWidth = Math.max(1, h * 0.002)
    g.strokeRect(bx, h * 0.2, bw, h * 0.385)
    text('NUTRITION', bx + 6, h * 0.25, h * 0.034, theme.panel, 900)
    g.fillStyle = theme.panel
    g.fillRect(bx + 6, h * 0.265, bw - 12, 2)
    ;[
      ['Sugar', '0 g'],
      ['Ideas', '100%'],
      ['Caffeine', 'yes'],
      ['Sleep', '0 h'],
      ['Hours', '36'],
      ['Bugs', 'some'],
    ].forEach(([k, v], i) => {
      const y = h * 0.305 + i * h * 0.045
      g.font = `500 ${h * 0.022}px Inter, sans-serif`
      stretch(g, 'normal')
      g.fillStyle = theme.panel
      g.fillText(k, bx + 6, y)
      g.fillText(v, bx + bw - 6 - g.measureText(v).width, y)
      g.fillRect(bx + 6, y + h * 0.013, bw - 12, 0.6)
    })
    ;['GDG on Campus', 'GLA University', 'Mathura'].forEach((s, i) => text(s, bx, h * 0.72 + i * h * 0.038, h * 0.027, theme.panel, 700, 'Inter'))
    g.restore()
  }
  return c
}
