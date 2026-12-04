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
  /** Lacquer: glossy unless a colourway says otherwise (zero is satin). */
  finish?: { roughness: number; clearcoat: number }
}

/** Colourways, after the Coke family: classic red, diet silver, zero black, cherry and the white holiday can. */
export const THEMES = {
  diet: {
    base: ['#e6e8eb', '#b9bdc3'],
    brush: ['#ffffff', '#9fa4ab'],
    band: '#cc0019',
    wordA: '#cc0019',
    wordB: '#111214',
    ink: '#111214',
    accent: '#cc0019',
    soft: '#4a4f56',
    panel: '#2a2d31',
  },
  zero: {
    base: ['#141414', '#050505'],
    brush: ['#2b2b2b', '#000000'],
    band: '#cc0019',
    wordA: '#cc0019',
    wordB: '#ffffff',
    ink: '#ffffff',
    accent: '#cc0019',
    soft: '#9a9a9a',
    panel: '#d0d0d0',
    finish: { roughness: 0.5, clearcoat: 0.35 },
  },
  classic: {
    base: ['#cc0019', '#c4000a'],
    brush: ['#ff3b3f', '#a00008'],
    band: '#ffffff',
    wordA: '#ffffff',
    wordB: '#ffffff',
    ink: '#ffffff',
    accent: '#ffffff',
    soft: '#ffd0d2',
    panel: '#ffffff',
  },
  white: {
    base: ['#ffffff', '#e9e9e6'],
    brush: ['#ffffff', '#d6d6d2'],
    band: '#cc0019',
    wordA: '#cc0019',
    wordB: '#cc0019',
    ink: '#cc0019',
    accent: '#cc0019',
    soft: '#c2121c',
    panel: '#cc0019',
  },
  cherry: {
    base: ['#5c0d2d', '#320517'],
    brush: ['#7e1a41', '#1d020c'],
    band: '#e8336a',
    wordA: '#ffffff',
    wordB: '#f25d8b',
    ink: '#ffffff',
    accent: '#f25d8b',
    soft: '#e9b6c6',
    panel: '#f7dde6',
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
