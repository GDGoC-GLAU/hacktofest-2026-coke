import { useEffect, useRef } from 'react'

/**
 * A red dot that trails the mouse. It grows a little over links and buttons,
 * and over anything you can grab it swells into a bubble that tells you what
 * to do ("PULL" by default, or the element's data-cursor text).
 * Mouse only: touch screens never see it.
 */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = dot.current
    const text = label.current
    if (!el || !text || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

    const target = { x: -100, y: -100 }
    const pos = { x: -100, y: -100 }
    let size = 12
    let shown = 0
    let pressed = false
    let visible = false
    let current = ''
    let raf = 0

    const frame = () => {
      const under = document.elementFromPoint(target.x, target.y) as HTMLElement | null
      const tagged = under?.closest<HTMLElement>('[data-cursor]')
      const kind = under ? getComputedStyle(under).cursor : 'default'
      const word = tagged?.dataset.cursor || (kind === 'grab' || kind === 'grabbing' ? 'PULL' : '')
      const goal = word ? (pressed ? 58 : 72) : kind === 'pointer' ? 26 : 12

      pos.x += (target.x - pos.x) * 0.3
      pos.y += (target.y - pos.y) * 0.3
      size += (goal - size) * 0.3
      shown += ((word ? 1 : 0) - shown) * 0.35

      if (word !== current) {
        current = word
        if (word) text.textContent = word
      }
      el.style.transform = `translate3d(${pos.x - size / 2}px, ${pos.y - size / 2}px, 0)`
      el.style.width = el.style.height = `${size}px`
      el.style.opacity = visible ? '1' : '0'
      el.classList.toggle('cursor-big', !!word)
      text.style.opacity = shown.toFixed(3)
      raf = requestAnimationFrame(frame)
    }

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      target.x = e.clientX
      target.y = e.clientY
      if (!visible) {
        visible = true
        pos.x = target.x
        pos.y = target.y
      }
    }
    const down = () => (pressed = true)
    const up = () => (pressed = false)
    const out = (e: MouseEvent) => {
      if (!e.relatedTarget) visible = false
    }

    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    document.addEventListener('mouseout', out)
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      document.removeEventListener('mouseout', out)
    }
  }, [])

  return (
    <div className="cursor" ref={dot} aria-hidden="true">
      <span ref={label} />
    </div>
  )
}
