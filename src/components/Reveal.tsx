import type { CSSProperties, ElementType, ReactNode } from 'react'
import { useInView } from './hooks'

interface Props {
  children: ReactNode
  as?: ElementType
  delay?: number
  className?: string
  variant?: 'up' | 'left' | 'right' | 'zoom'
}

/** Fades/slides children in the first time they scroll into view. */
export default function Reveal({ children, as: Tag = 'div', delay = 0, className = '', variant = 'up' }: Props) {
  const [ref, inView] = useInView<HTMLElement>()
  return (
    <Tag
      ref={ref}
      className={`reveal reveal-${variant} ${inView ? 'is-in' : ''} ${className}`}
      style={{ '--delay': `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  )
}
