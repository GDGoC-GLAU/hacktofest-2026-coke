import { Link } from 'react-router'
import { EVENT } from '../data/event'

interface Props {
  children?: string
  className?: string
  /** Short label for tight spots like the navbar. */
  compact?: boolean
}

export default function RegisterButton({ children = 'Answer the call', className = '', compact = false }: Props) {
  if (!EVENT.registrationOpen) {
    return (
      <span className={`btn btn-closed ${className}`} aria-disabled="true" title="Sign-ups are not open yet">
        <span className="closed-dot" aria-hidden="true" />
        <span>{compact ? 'Sign-ups soon' : 'Sign-ups opening soon'}</span>
      </span>
    )
  }
  const cls = `btn btn-red ${className}`
  const inner = (
    <>
      <span>{children}</span>
      <i aria-hidden="true">→</i>
    </>
  )
  return EVENT.registerUrl ? (
    <a className={cls} href={EVENT.registerUrl} target="_blank" rel="noreferrer">
      {inner}
    </a>
  ) : (
    <Link className={cls} to="/register">
      {inner}
    </Link>
  )
}
