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

/** Colourways: the silver original, a black one, a red one and a gold one. */
export const THEMES = {
  diet: {
    base: ['#eceef1', '#dcdfe3'],
    brush: ['#ffffff', '#b9bec4'],
    band: '#e4002b',
    wordA: '#e4002b',
    wordB: '#111214',
    ink: '#111214',
    accent: '#e4002b',
    soft: '#4a4f56',
    panel: '#2a2d31',
  },
  zero: {
    base: ['#1b1c1f', '#0d0e10'],
    brush: ['#3a3d42', '#000000'],
    band: '#e4002b',
    wordA: '#e4002b',
    wordB: '#ffffff',
    ink: '#ffffff',
    accent: '#e4002b',
    soft: '#a9aeb5',
    panel: '#d9dce0',
  },
  classic: {
    base: ['#e8062f', '#c8001f'],
    brush: ['#ff5a73', '#9e0018'],
    band: '#ffffff',
    wordA: '#ffffff',
    wordB: '#111214',
    ink: '#ffffff',
    accent: '#111214',
    soft: '#ffd6dd',
    panel: '#ffffff',
  },
  gold: {
    base: ['#f0c95c', '#b8862a'],
    brush: ['#ffe9a8', '#94661a'],
    band: '#111214',
    wordA: '#111214',
    wordB: '#5a3f0a',
    ink: '#111214',
    accent: '#7a1020',
    soft: '#4b3a14',
    panel: '#2b2108',
  },
} satisfies Record<string, LabelTheme>

