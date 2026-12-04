import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from './hooks'

export interface Member {
  name: string
  role: string
  href: string
  photo?: string
}

const COPIES = 3

/**
 * A row of tall cards that drifts sideways on a loop. Grab it to fling it
 * either way; it carries on with a bit of momentum, then settles back into
 * the slow drift.
 */
export default function TeamSlider({ members }: { members: Member[] }) {
  const viewport = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    const vp = viewport.current
    const tr = track.current
    if (!vp || !tr) return

    let x = 0
    let vel = 0
    let dragging = false
    let hovering = false
    let moved = 0
    let captured = false
    let lastX = 0
    let lastT = 0
    let startX = 0
    let startY = 0
    // touch: don't take the gesture until it's clearly sideways, or a vertical scroll would nudge the row
    let locked = false
    let drifting = 0
    let prev = performance.now()
    let raf = 0
    const drift = reduced ? 0 : -28 // px per second
    // measure once (and on resize), never inside the frame loop
    let setW = tr.scrollWidth / COPIES
    const ro = new ResizeObserver(() => (setW = tr.scrollWidth / COPIES))
    ro.observe(tr)
    let onScreen = true
    const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting))
    io.observe(vp)

    const wrap = () => {
      const w = setW
      if (!w) return
      x = (((x % w) - w) % w) // keep x in (-w, 0]
    }

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000)
      prev = now
      raf = requestAnimationFrame(frame)
      if (!onScreen) return
      if (!dragging) {
        x += vel * dt
        vel *= Math.pow(0.04, dt) // fling decays over about a second
        // ease the drift in and out rather than stopping dead when the pointer passes over
        const want = !hovering && Math.abs(vel) < 40 ? drift : 0
        drifting += (want - drifting) * Math.min(1, dt * 3)
        x += drifting * dt
      }
      wrap()
      tr.style.transform = `translate3d(${x}px,0,0)`
    }
    raf = requestAnimationFrame(frame)

    const down = (e: PointerEvent) => {
      if (e.button !== 0) return
      dragging = true
      captured = false
      moved = 0
      vel = 0
      startX = lastX = e.clientX
      startY = e.clientY
      lastT = performance.now()
      locked = e.pointerType === 'mouse'
    }
    const move = (e: PointerEvent) => {
      if (!dragging) return
      const now = performance.now()
      if (!locked) {
        const ax = Math.abs(e.clientX - startX)
        const ay = Math.abs(e.clientY - startY)
        if (ax < 8 && ay < 8) return
        if (ay >= ax) {
          // a vertical scroll: let the page have it
          dragging = false
          return
        }
        locked = true
        lastX = e.clientX
        lastT = now
        return
      }
      const dx = e.clientX - lastX
      x += dx
      moved += Math.abs(dx)
      // only take over the pointer once it is clearly a drag, so plain clicks still reach the card's link
      if (!captured && moved > 6) {
        captured = true
        vp.setPointerCapture(e.pointerId)
        vp.classList.add('grabbing')
      }
      vel = (dx / Math.max(1, now - lastT)) * 1000
      lastX = e.clientX
      lastT = now
    }
    const up = () => {
      if (!dragging) return
      dragging = false
      vp.classList.remove('grabbing')
      if (performance.now() - lastT > 80) vel = 0
    }
    // the browser took the gesture over (it became a scroll): no fling
    const cancel = () => {
      dragging = false
      vel = 0
      vp.classList.remove('grabbing')
    }
    // a drag shouldn't count as a click on the contact link underneath
    const click = (e: MouseEvent) => {
      if (moved > 6) {
        e.preventDefault()
        e.stopPropagation()
      }
    }
    const enter = () => (hovering = true)
    const leave = () => (hovering = false)
    // keyboard users: bring the focused card into view
    const focus = (e: FocusEvent) => {
      const card = (e.target as HTMLElement).closest<HTMLElement>('.member')
      if (!card) return
      vel = 0
      x = -card.offsetLeft + vp.clientWidth / 2 - card.offsetWidth / 2
    }

    vp.addEventListener('pointerdown', down)
    vp.addEventListener('pointermove', move)
    vp.addEventListener('pointerup', up)
    vp.addEventListener('pointercancel', cancel)
    vp.addEventListener('click', click, true)
    vp.addEventListener('pointerenter', enter)
    vp.addEventListener('pointerleave', leave)
    vp.addEventListener('focusin', focus)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      vp.removeEventListener('pointerdown', down)
      vp.removeEventListener('pointermove', move)
      vp.removeEventListener('pointerup', up)
      vp.removeEventListener('pointercancel', cancel)
      vp.removeEventListener('click', click, true)
      vp.removeEventListener('pointerenter', enter)
      vp.removeEventListener('pointerleave', leave)
      vp.removeEventListener('focusin', focus)
    }
  }, [reduced, members])

  return (
    <div className="team-slider" ref={viewport}>
      <div className="team-track" ref={track}>
        {Array.from({ length: COPIES }, (_, copy) =>
          members.map((m) => (
            <a
              className="member"
              key={`${copy}-${m.name}`}
              href={m.href}
              target="_blank"
              rel="noreferrer"
              draggable={false}
              aria-hidden={copy > 0 || undefined}
              tabIndex={copy > 0 ? -1 : undefined}
              aria-label={copy > 0 ? undefined : `${m.name}, ${m.role}`}
            >
              {m.photo ? (
                <img className="member-photo" src={m.photo} alt="" width={144} height={144} loading="lazy" draggable={false} />
              ) : (
                <span className="member-photo member-initials" aria-hidden="true">
                  {m.name
                    .split(' ')
                    .map((w) => w[0])
                    .join('')}
                </span>
              )}
              <b className="member-name">{m.name}</b>
              <span className="member-role">{m.role}</span>
              <span className="member-contact">{m.href.includes('github.com') ? 'GitHub' : 'LinkedIn'}</span>
            </a>
          )),
        )}
      </div>
    </div>
  )
}
