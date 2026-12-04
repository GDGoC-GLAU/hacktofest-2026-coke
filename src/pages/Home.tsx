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
      <section className="hero">
        <div className="hero-copy">
          <p className="hero-meta">
            <span className="tag">{EVENT.dateLabel}</span>
            <span>{EVENT.venue}</span>
          </p>
          <h1 className="hero-title">
            <ScrambleText text={EVENT.name} delay={1200} />
          </h1>
          <p className="hero-tag">
            Zero sugar. <span className="red-text">Full stack.</span>
          </p>
          <Countdown to={EVENT.startsAt} />
          <div className="hero-ctas">
            <RegisterButton />
            <Link className="btn btn-ghost" to="/schedule">
              See the schedule
            </Link>
          </div>
          <p className="hero-hint">
            <kbd>Click</kbd> anywhere for fizz · <kbd>Hold</kbd> to build foam · <kbd>Drag</kbd> the can
          </p>
        </div>
        <div className="hero-can">
          <Can width={180} />
        </div>
      </section>

      <Marquee items={MARQUEE} />

      <section className="section">
        <div className="split">
          <Reveal variant="left">
            <p className="kicker">The formula</p>
            <h2 className="section-title">
              One day. Ice cold.
              <br />
              <span className="red-text">Totally carbonated.</span>
            </h2>
            <p className="lead">
              On 15 February, GLA University turns into a fridge full of ideas. Grab a team, crack open a problem and ship something
              crisp before the fizz runs out.
            </p>
            <p className="muted">
              No themes, no restrictions on stack. Mentors on the floor, workshops through the day, and enough caffeine to keep every
              build sharp. First hackathon or fiftieth, you'll leave buzzing.
            </p>
          </Reveal>
          <div className="stats">
            {STATS.map((s, i) => (
              <Reveal key={s.label} delay={i * 100} variant="zoom" className="stat">
                <span className="stat-num">
                  <CountUp value={s.value} prefix={s.prefix} suffix={s.suffix} />
                </span>
                <span className="stat-label">{s.label}</span>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <SectionHeading kicker="How it works" title="From idea to pour" sub="Build anything. No fixed themes, no restrictions on stack." />
        <ol className="steps">
          {STEPS.map((step, i) => (
            <Reveal as="li" key={step.title} delay={i * 100} className="step">
              <span className="step-n">{String(i + 1).padStart(2, '0')}</span>
              <h3>{step.title}</h3>
              <p className="muted">{step.detail}</p>
            </Reveal>
          ))}
        </ol>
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

      <section className="section">
        <SectionHeading kicker="The prizes" title="What's in the fridge" />
        <div className="podium">
          {[PRIZES[1], PRIZES[0], PRIZES[2]].map((p, i) => (
            <Reveal key={p.place} delay={i * 120} className={`podium-col podium-${p.place}`}>
              <div className="prize-card">
                <span className="prize-place">{p.place}</span>
                <span className="prize-amt">{p.amount}</span>
                <span className="prize-rank">{p.rank}</span>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="center">
          <Link to="/prizes" className="btn btn-ghost">
            See all prizes
          </Link>
        </Reveal>
      </section>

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
          <h2 className="mega">
            STAY
            <br />
            <span className="red-text">FIZZY</span>
          </h2>
          <p className="lead">Sign-ups open soon. Keep it chilled until then.</p>
          <RegisterButton>Claim your seat</RegisterButton>
        </Reveal>
      </section>
    </>
  )
}
