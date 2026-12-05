import PageHero from './PageHero'
import Reveal from '../components/Reveal'
import { PRIZES, SPECIAL_PRIZES } from '../data/event'

export default function Prizes() {
  return (
    <>
      <PageHero title="What's in the Fridge" sub="Ice-cold rewards for the teams that ship." />
      <section className="section">
        <div className="prize-grid">
          {PRIZES.map((p, i) => (
            <Reveal key={p.place} delay={i * 130} variant="zoom">
              <div className={`prize-big prize-big-${p.place}`}>
                <span className="prize-place">{p.place}</span>
                <span className="prize-rank">{p.rank}</span>
                <span className="prize-amt">{p.amount}</span>
                <ul>
                  {p.perks.map((perk) => (
                    <li key={perk}>{perk}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
        <h2 className="section-title center small-gap">Special honours</h2>
        <div className="special-grid">
          {SPECIAL_PRIZES.map((s, i) => (
            <Reveal key={s.title} delay={i * 90} className="special">
              <h3>{s.title}</h3>
              <p className="muted">{s.detail}</p>
            </Reveal>
          ))}
        </div>
        <p className="fine center">A prize pool of ₹2,00,000 and up. Everyone who completes the 36 hours gets an official GDG certificate.</p>
      </section>
    </>
  )
}
