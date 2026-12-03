import { useState } from 'react'
import PageHero from './PageHero'
import Reveal from '../components/Reveal'
import { EVENT, FAQS } from '../data/event'

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <>
      <PageHero kicker="FAQ" title="Fine Print" sub="Everything you want to know before you crack one open." />
      <section className="section narrow">
        {FAQS.map((f, i) => {
          const isOpen = open === i
          return (
            <Reveal key={f.q} delay={i * 70} className={`faq ${isOpen ? 'faq-open' : ''}`}>
              <button className="faq-q" aria-expanded={isOpen} aria-controls={`faq-${i}`} onClick={() => setOpen(isOpen ? null : i)}>
                <span>{f.q}</span>
                <i aria-hidden="true">+</i>
              </button>
              <div className="faq-a" id={`faq-${i}`} role="region">
                <div>
                  <p>{f.a}</p>
                </div>
              </div>
            </Reveal>
          )
        })}
        <p className="center muted">
          Still have questions? Write to <a href={`mailto:${EVENT.contactEmail}`}>{EVENT.contactEmail}</a>
        </p>
      </section>
    </>
  )
}
