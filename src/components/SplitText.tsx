import { Fragment, type CSSProperties } from 'react'
import { useInView } from './hooks'

/** Words rise out from behind their own baseline, one after another, when scrolled into view. */
export default function SplitText({ text, className = '', start = 0 }: { text: string; className?: string; start?: number }) {
  const [ref, inView] = useInView<HTMLSpanElement>(0.3)
  return (
    <span ref={ref} className={`splittext ${inView ? 'is-in' : ''} ${className}`} aria-label={text}>
      {text.split(' ').map((word, w) => (
        <Fragment key={w}>
          {w > 0 && ' '}
          <span className="split-word" aria-hidden="true">
            <span className="split-inner" style={{ '--i': start + w } as CSSProperties}>
              {word}
            </span>
          </span>
        </Fragment>
      ))}
    </span>
  )
}
