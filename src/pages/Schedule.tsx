import { useState } from 'react'
import PageHero from './PageHero'
import Reveal from '../components/Reveal'
import { SCHEDULE } from '../data/event'

export default function Schedule() {
  const [day, setDay] = useState(0)
  const current = SCHEDULE[day]
  return (
    <>
      <PageHero kicker="Schedule" title="The Pour" sub="48 hours from noon on 14 October to noon on the 16th, sip by sip. All times IST." />
      <section className="section">
        {SCHEDULE.length > 1 && (
        <div className="tabs" role="tablist" aria-label="Event day">
          {SCHEDULE.map((d, i) => (
            <button
              key={d.day}
              role="tab"
              aria-selected={day === i}
              className={`tab ${day === i ? 'tab-on' : ''}`}
              onClick={() => setDay(i)}
            >
              <b>{d.day}</b>
              <small>{d.subtitle}</small>
            </button>
          ))}
        </div>
        )}
        <ol className="timeline" key={day}>
          {current.items.map((it, i) => (
            <Reveal as="li" key={it.time + it.title} delay={i * 90} variant={i % 2 ? 'right' : 'left'} className="tl-item">
              <span className="tl-dot" />
              <div className="tl-card">
                <time className="tl-time">{it.time}</time>
                <h3 className="tl-title">{it.title}</h3>
                <p className="muted">{it.detail}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </section>
    </>
  )
}
