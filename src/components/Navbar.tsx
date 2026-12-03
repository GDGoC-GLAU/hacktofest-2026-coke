import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { EVENT } from '../data/event'
import RegisterButton from './RegisterButton'

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/schedule', label: 'Schedule' },
  { to: '/prizes', label: 'Prizes' },
  { to: '/faq', label: 'FAQ' },
]

export default function Navbar() {
  const { pathname } = useLocation()
  // Menu is "open for a path": navigating anywhere closes it automatically.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === pathname
  const [scrolled, setScrolled] = useState(false)
  const linksRef = useRef<HTMLDivElement>(null)
  const pillRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 30)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  // Slide the highlight pill under a link (hovered, else the active one).
  const movePill = (el: HTMLElement | null) => {
    const pill = pillRef.current
    if (!pill) return
    if (!el) {
      pill.style.opacity = '0'
      return
    }
    pill.style.opacity = '1'
    pill.style.width = `${el.offsetWidth}px`
    pill.style.transform = `translateX(${el.offsetLeft}px)`
  }
  const activeLink = () => linksRef.current?.querySelector<HTMLElement>('.nav-link.active') ?? null

  useLayoutEffect(() => {
    movePill(activeLink())
    const onResize = () => movePill(activeLink())
    window.addEventListener('resize', onResize)
    document.fonts?.ready.then(onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [pathname])

  return (
    <header className={`nav ${scrolled ? 'nav-scrolled' : ''} ${open ? 'nav-open' : ''}`}>
      <div className="nav-bar">
        <Link to="/" className="brand" aria-label={`${EVENT.name} home`}>
          <img className="brand-icon" src="/icon.svg" alt="" width="34" height="34" />
          <span className="brand-text">
            HACK<b>TOPUS</b>
          </span>
        </Link>

        <nav id="primary-nav" aria-label="Primary" className="nav-links" ref={linksRef} onMouseLeave={() => movePill(activeLink())}>
          <span className="nav-pill" ref={pillRef} aria-hidden="true" />
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onMouseEnter={(e) => movePill(e.currentTarget)}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="nav-end">
          <span className="nav-date">{EVENT.dateLabel}</span>
          <RegisterButton className="nav-cta" compact>
            Register
          </RegisterButton>
        </div>

        <button
          className="burger"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpenOn(open ? null : pathname)}
        >
          <span />
          <span />
        </button>
      </div>

      <nav id="mobile-nav" className="nav-mobile" aria-label="Mobile" hidden={!open}>
        {LINKS.map((l, i) => (
          <NavLink key={l.to} to={l.to} end={l.to === '/'} className={({ isActive }) => `m-link ${isActive ? 'active' : ''}`} style={{ animationDelay: `${i * 50}ms` }}>
            <span>{l.label}</span>
            <i aria-hidden="true">→</i>
          </NavLink>
        ))}
        <RegisterButton className="btn-block">Register</RegisterButton>
      </nav>
    </header>
  )
}
