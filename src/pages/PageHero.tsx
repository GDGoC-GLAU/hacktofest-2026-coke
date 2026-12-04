import ScrambleText from '../components/ScrambleText'

export default function PageHero({ title, sub }: { title: string; sub?: string }) {
  return (
    <section className="page-hero">
      <h1 className="page-title">
        <ScrambleText text={title} delay={250} />
      </h1>
      {sub && <p className="lead">{sub}</p>}
      <div className="page-hero-line" />
    </section>
  )
}
