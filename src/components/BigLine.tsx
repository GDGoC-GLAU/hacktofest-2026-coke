import { useEffect, useRef } from 'react'
import CircleText from './CircleText'
import { horizontalScroll } from './hscroll'

// each word its own box: spacing comes from the gap, not from spaces in giant type
const WORDS: [string, boolean][] = [
  ['Code', false],
  ['that', true],
  ['keeps', true],
  ['you', true],
  ['awake', false],
]

/** "Code that keeps you awake" as one giant line that slides past while the section holds still. */
export default function BigLine() {
  const sectionRef = useRef<HTMLElement>(null)
  const stickyRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    const sticky = stickyRef.current
    const track = trackRef.current
    if (!section || !sticky || !track) return
    return horizontalScroll(section, sticky, track)
  }, [])

  return (
    <section className="bigtext bigline" ref={sectionRef} aria-label="Code that keeps you awake">
      <div className="bigline-sticky" ref={stickyRef}>
        <h2 className="bigline-h" ref={trackRef} aria-hidden="true">
          {WORDS.map(([w, ink]) => (
            <span key={w} className={ink ? 'bl-ink' : undefined}>
              {w}
            </span>
          ))}
        </h2>
        <CircleText className="bigtext-badge" />
      </div>
    </section>
  )
}
