import { useEffect, useState } from 'react'
import { usePrefersReducedMotion } from './hooks'

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

/** Text that "decodes" from alien glyphs into its final value. */
export default function ScrambleText({ text, delay = 0, className = '' }: { text: string; delay?: number; className?: string }) {
  const reduced = usePrefersReducedMotion()
  const [out, setOut] = useState(() => text.replace(/\S/g, ' '))
  useEffect(() => {
    if (reduced) return
    // Time-based (not frame-based) so it always settles on time, even on slow devices.
    const STEP = 50 // ms per letter
    const SETTLE = 240 // ms each letter scrambles before locking in
    const total = text.length * STEP + SETTLE
    let raf = 0
    let start = 0
    const timeout = setTimeout(() => {
      const tick = (now: number) => {
        if (!start) start = now
        const t = now - start
        setOut(
          text
            .split('')
            .map((ch, i) => {
              if (ch === ' ' || t >= i * STEP + SETTLE) return ch
              if (t < i * STEP * 0.4) return ' '
              return GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
            })
            .join(''),
        )
        if (t < total) raf = requestAnimationFrame(tick)
        else setOut(text)
      }
      raf = requestAnimationFrame(tick)
    }, delay)
    return () => {
      clearTimeout(timeout)
      cancelAnimationFrame(raf)
    }
  }, [text, delay, reduced])
  return (
    <span className={className} aria-label={text}>
      <span aria-hidden="true">{reduced ? text : out}</span>
    </span>
  )
}
