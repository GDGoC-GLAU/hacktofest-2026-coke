import ScrambleText from '../components/ScrambleText'

export default function PageHero({ kicker, title, sub }: { kicker: string; title: string; sub?: string }) {
  return (
    <section className="page-hero">
      <p className="kicker">{kicker}</p>
      <h1 className="page-title">
        <ScrambleText text={title} delay={250} />
      </h1>
      {sub && <p className="lead">{sub}</p>}
      <div className="page-hero-line" />
    </section>
  )
}
