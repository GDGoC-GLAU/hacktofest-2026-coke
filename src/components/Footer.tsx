import { Link } from 'react-router'
import { CONTACTS, EVENT } from '../data/event'
import Marquee from './Marquee'
import SocialIcon from './SocialIcon'

export default function Footer() {
  return (
    <footer className="footer">
      <Marquee items={['ZERO SUGAR', 'FULL STACK', 'STAY FIZZY', 'SHIP IT', 'CRACK IT OPEN']} reverse />
      <div className="footer-grid">
        <div>
          <p className="footer-brand">
            <img src="/icon.svg" alt="" width="36" height="36" />
            <span>
              HACK<b>TOPUS</b>
            </span>
            <small>{EVENT.edition}</small>
          </p>
          <p className="muted">
            Organised by <strong>{EVENT.organizer}</strong>.
            <br />
            {EVENT.address}
            <br />
            {EVENT.dateLabel}
          </p>
        </div>
        <div>
          <p className="footer-h">Navigate</p>
          <Link to="/#tracks">Tracks</Link>
          <Link to="/schedule">Schedule</Link>
          <Link to="/prizes">Prizes</Link>
          <Link to="/#team">Team</Link>
          <Link to="/#sponsors">Sponsors</Link>
          <Link to="/faq">FAQ</Link>
        </div>
        <div>
          <p className="footer-h">Follow GDG GLA</p>
          <div className="socials">
            {EVENT.socials.map((s) => (
              <a key={s.id} href={s.href} target="_blank" rel="noreferrer" aria-label={`GDG on Campus GLA on ${s.label}`} title={s.label} className="social">
                <SocialIcon id={s.id} />
              </a>
            ))}
          </div>
          <a href={`mailto:${EVENT.contactEmail}`}>{EVENT.contactEmail}</a>
        </div>
        <div>
          <p className="footer-h">Write to us</p>
          {CONTACTS.slice(1).map((c) => (
            <a key={c.email} href={`mailto:${c.email}`}>
              {c.label}
            </a>
          ))}
        </div>
      </div>
      <p className="footer-fine">
        A student event with a soda-can look. Not affiliated with or endorsed by The Coca-Cola Company. Diet Coke is a trademark of The Coca-Cola Company.
      </p>
    </footer>
  )
}
