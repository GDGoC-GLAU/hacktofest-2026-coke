import { useState, type FormEvent } from 'react'
import PageHero from './PageHero'
import Countdown from '../components/Countdown'
import Reveal from '../components/Reveal'
import SocialIcon from '../components/SocialIcon'
import { EVENT } from '../data/event'

interface Form {
  team: string
  lead: string
  email: string
  phone: string
  college: string
  size: string
}

const EMPTY: Form = { team: '', lead: '', email: '', phone: '', college: 'GLA University', size: '4' }

/**
 * Registration form. There is no backend: submitting composes an email to the
 * organisers with the details. Set EVENT.registerUrl to send people to an
 * external portal (Devfolio, Google Forms…) instead.
 */
export default function Register() {
  const [form, setForm] = useState<Form>(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({})
  const [sent, setSent] = useState(false)

  const set = (k: keyof Form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const errs: typeof errors = {}
    if (!form.team.trim()) errs.team = 'Every team needs a name'
    if (!form.lead.trim()) errs.lead = 'Who leads the expedition?'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Enter a valid email'
    if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\D/g, '').slice(-10))) errs.phone = 'Enter a 10-digit mobile number'
    if (!form.college.trim()) errs.college = 'Which college are you from?'
    setErrors(errs)
    if (Object.keys(errs).length) return

    const body = [
      `Team: ${form.team}`,
      `Team lead: ${form.lead}`,
      `Email: ${form.email}`,
      `Phone: ${form.phone}`,
      `College: ${form.college}`,
      `Team size: ${form.size}`,
    ].join('\n')
    window.location.href = `mailto:${EVENT.contactEmail}?subject=${encodeURIComponent(
      `${EVENT.name} registration — ${form.team}`,
    )}&body=${encodeURIComponent(body)}`
    setSent(true)
  }

  const field = (k: keyof Form, label: string, type = 'text', autoComplete?: string) => (
    <label className={`field ${errors[k] ? 'field-err' : ''}`}>
      <span>{label}</span>
      <input type={type} value={form[k]} onChange={set(k)} autoComplete={autoComplete} aria-invalid={!!errors[k]} />
      {errors[k] && <small role="alert">{errors[k]}</small>}
    </label>
  )

  if (!EVENT.registrationOpen) {
    return (
      <>
        <PageHero kicker="Register" title="Sign-ups are closed" sub="Registration opens soon on Devfolio. Only 600 seats, first come first served." />
        <section className="section narrow">
          <Reveal variant="zoom" className="form-card closed-card">
            <p className="closed-label">Hacking begins in</p>
            <Countdown to={EVENT.startsAt} />
            <p className="muted">
              Registration happens on Devfolio and opens before {EVENT.dateLabel}. Questions? Write to{' '}
              <a href={`mailto:${EVENT.contactEmail}`}>{EVENT.contactEmail}</a>.
            </p>
            <div className="socials socials-center">
              {EVENT.socials.map((s) => (
                <a key={s.id} href={s.href} target="_blank" rel="noreferrer" aria-label={`GDG on Campus GLA on ${s.label}`} className="social">
                  <SocialIcon id={s.id} />
                </a>
              ))}
            </div>
          </Reveal>
        </section>
      </>
    )
  }

  return (
    <>
      <PageHero kicker="Register" title="Answer the Call" sub="Solo or teams of up to 4. Free entry. Food, stay and glory included." />
      <section className="section narrow">
        <Reveal variant="zoom" className="form-card">
          {sent ? (
            <div className="sent">
              <h2 className="section-title">Your email is ready</h2>
              <p className="muted">
                Your mail app should have opened with the registration details for <b>{form.team}</b>. Hit send to reach{' '}
                {EVENT.contactEmail}. Nothing opened? Email us the details directly.
              </p>
              <button className="btn btn-ghost" onClick={() => setSent(false)}>
                Edit details
              </button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <div className="form-grid">
                {field('team', 'Team name')}
                {field('lead', 'Team lead', 'text', 'name')}
                {field('email', 'Email', 'email', 'email')}
                {field('phone', 'Phone', 'tel', 'tel')}
                {field('college', 'College', 'text', 'organization')}
                <label className="field">
                  <span>Team size</span>
                  <select value={form.size} onChange={set('size')}>
                    {['2', '3', '4'].map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                </label>
              </div>
              <button className="btn btn-red btn-block" type="submit">
                <span>Send registration</span>
                <i aria-hidden="true">→</i>
              </button>
              <p className="fine center">Submitting opens your email app with these details addressed to the organisers.</p>
            </form>
          )}
        </Reveal>
      </section>
    </>
  )
}
