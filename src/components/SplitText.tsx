import { Fragment, type CSSProperties } from 'react'
import { useInView } from './hooks'

/** Letters drop and swing into place, one after another, when scrolled into view. */
export default function SplitText({ text, className = '', start = 0 }: { text: string; className?: string; start?: number }) {
  const [ref, inView] = useInView<HTMLSpanElement>(0.3)
  let i = start
  return (
    <span ref={ref} className={`splittext ${inView ? 'is-in' : ''} ${className}`} aria-label={text}>
      {text.split(' ').map((word, w) => (
        <Fragment key={w}>
          {w > 0 && ' '}
          <span className="split-word" aria-hidden="true">
            {[...word].map((ch, c) => (
              <span className="split-char" key={c} style={{ '--i': i++ } as CSSProperties}>
                {ch}
              </span>
            ))}
          </span>
        </Fragment>
      ))}
    </span>
  )
}
