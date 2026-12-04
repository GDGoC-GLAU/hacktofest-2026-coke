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
import { MARQUEE, SPONSORS, STATS } from '../data/event'
import { ScrollTrigger } from '../three/gsap'

const STEPS = [
  { title: 'Register', detail: 'Get a team of 2 to 4 together and sign up once sign-ups open. Solo? We will help you find a crew.' },
  { title: 'Arrive', detail: 'Check in at GLA on the morning of 15 February. Grab your kit, find your table, crack a cold one.' },
  { title: 'Build for 36 hours', detail: 'Any idea, any stack. Mentors on the floor through the night, food on the hour, naps optional.' },
  { title: 'Pitch', detail: 'Demo to the judges on the evening of 16 February and take home the prizes.' },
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
          <SectionHeading kicker="Shake it up" title="Build the pressure" />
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
        <SectionHeading kicker="Partners" title="Sponsors" sub="Want your logo on HACKTOPUS? Reach out." />
        <div className="sponsors">
          {SPONSORS.map((s, i) => (
            <Reveal key={i} delay={i * 60} className="sponsor">
              {s}
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section final-cta">
        <Reveal variant="zoom">
          <p className="kicker">Don't let it go flat</p>
          <div className="final-mega">
            <h2 className="mega">
              STAY
              <br />
              <span className="red-text">FIZZY</span>
            </h2>
            <CircleText className="final-badge" />
          </div>
          <p className="lead">Sign-ups open soon. Keep it chilled until then.</p>
          <RegisterButton>Claim your seat</RegisterButton>
        </Reveal>
      </section>
    </>
  )
}
