import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { EVENT } from '../data/event'
import RegisterButton from './RegisterButton'
import { setTheme, useTheme } from './theme'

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
  const theme = useTheme()
  const dark = theme === 'dark'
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
          <button
            className="theme-toggle"
            type="button"
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={dark}
            onClick={() => setTheme(dark ? 'light' : 'dark')}
          >
            {dark ? (
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <circle cx="12" cy="12" r="4.2" fill="currentColor" />
                <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
                </g>
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a8.6 8.6 0 1 0 11.1 11.1Z" fill="currentColor" />
              </svg>
            )}
          </button>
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
