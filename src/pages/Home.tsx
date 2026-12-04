import { useEffect } from 'react'
import AltSteps from '../components/AltSteps'
import Can from '../components/Can'
import CircleText from '../components/CircleText'
import CountUp from '../components/CountUp'
import Fridge from '../components/Fridge'
import Hero from '../components/Hero'
import Marquee from '../components/Marquee'
import RegisterButton from '../components/RegisterButton'
import Reveal from '../components/Reveal'
import SectionHeading from '../components/SectionHeading'
import SkyDive from '../components/SkyDive'
import { EVENT, MARQUEE, SPONSORS, STATS, TEAM, TRACKS } from '../data/event'
import { ScrollTrigger } from '../three/gsap'

const STEPS = [
  { title: 'Register', detail: 'Sign up on Devfolio once registration opens. Go solo or bring a team of up to 4. Only 600 seats.' },
  { title: 'Arrive', detail: 'Check in at GLA University on the morning of 15 February with your Devfolio confirmation. Grab your pass, find your table.' },
  { title: 'Build for 36 hours', detail: 'Pick one of five tracks, any stack. Mentors through the night, meals covered, sleep on campus.' },
  { title: 'Pitch', detail: 'Demo to the judges on 16 February and take home a share of the ₹50,000 prize pool.' },
]

export default function Home() {
  // the page fades in and fonts swap after mount; re-measure the scroll scenes once things settle
  useEffect(() => {
    const id = setTimeout(() => ScrollTrigger.refresh(), 900)
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
    return () => clearTimeout(id)
  }, [])

  return (
    <>
      <Hero />

      <Marquee items={MARQUEE} />

      <section className="section">
        <div className="stats stats-row">
          {STATS.map((s, i) => (
            <Reveal key={s.label} delay={i * 100} variant="zoom" className="stat">
              <span className="stat-num">
                <CountUp value={s.value} prefix={s.prefix} suffix={s.suffix} />
              </span>
              <span className="stat-label">{s.label}</span>
            </Reveal>
          ))}
        </div>
      </section>

      <AltSteps steps={STEPS} />

      <section className="section tracks-head">
        <SectionHeading title="Five tracks" sub="One can per track. Pick your flavour." />
      </section>
      <AltSteps steps={TRACKS.map((t) => ({ title: t.name, detail: t.detail, tags: t.ideas }))} numbered label="Tracks" />

      <section className="bigtext" aria-label="Code that keeps you awake">
        <h2 className="bigtext-h">
          <span className="bt-1">Code</span>
          <span className="bt-row">
            <span>that</span>
            <span>keeps</span>
            <span>you</span>
          </span>
          <span className="bt-3">Awake</span>
        </h2>
        <CircleText className="bigtext-badge" />
      </section>

      <section className="section shake">
        <div className="shake-copy">
          <SectionHeading title="Build the pressure" />
          <ol className="shake-steps">
            <li>
              <b>Drag</b> the can left and right, fast, to shake it.
            </li>
            <li>
              Watch the <b>pressure</b> climb.
            </li>
            <li>
              <b>Tap</b> to crack it open. The harder you shook, the bigger the spray.
            </li>
          </ol>
        </div>
        <Reveal variant="zoom" className="shake-can">
          <Can width={200} showGauge />
        </Reveal>
      </section>

      <Fridge />

      <SkyDive sentence="Crack it open on 15 Feb" />

      <section className="section">
        <SectionHeading title="Sponsors" sub="Want your brand in front of 600+ builders? Reach out." />
        <div className="sponsors">
          {(SPONSORS.length ? SPONSORS : Array.from({ length: 6 }, () => null)).map((s, i) => (
            <Reveal key={i} delay={i * 60} className="sponsor">
              {s ? (
                <a href={s.href} target="_blank" rel="noreferrer">
                  {s.name}
                </a>
              ) : (
                'Your brand here'
              )}
            </Reveal>
          ))}
        </div>
        <p className="center">
          <a className="btn btn-ghost" href={`mailto:${EVENT.sponsorEmail}`}>
            Sponsor us
          </a>
        </p>
      </section>

      <section className="section">
        <SectionHeading title="Who's pouring" sub={`Organised by ${EVENT.organizer}.`} />
        <div className="team-grid">
          {TEAM.map((m, i) => (
            <Reveal key={m.name} delay={i * 50} className="team-card">
              <a href={m.href} target="_blank" rel="noreferrer">
                {m.photo ? (
                  <img className="team-photo" src={m.photo} alt="" width={72} height={72} loading="lazy" />
                ) : (
                  <span className="team-photo team-initials" aria-hidden="true">
                    {m.name
                      .split(' ')
                      .map((w) => w[0])
                      .join('')}
                  </span>
                )}
                <b>{m.name}</b>
                <span>{m.role}</span>
              </a>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section final-cta">
        <Reveal variant="zoom">
          <div className="final-mega">
            <h2 className="mega">
              STAY
              <br />
              <span className="red-text">FIZZY</span>
            </h2>
            <CircleText className="final-badge" />
          </div>
          <p className="lead">Sign-ups open soon. Keep it chilled until then.</p>
          <div className="final-ctas">
            <RegisterButton>Claim your seat</RegisterButton>
            {EVENT.brochure ? (
              <a className="btn btn-ghost" href={EVENT.brochure} target="_blank" rel="noreferrer">
                Download the brochure
              </a>
            ) : (
              <span className="btn btn-ghost btn-soon" aria-disabled="true">
                Brochure coming soon
              </span>
            )}
          </div>
        </Reveal>
      </section>
    </>
  )
}
