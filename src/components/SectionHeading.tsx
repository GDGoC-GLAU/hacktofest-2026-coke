import Reveal from './Reveal'

export default function SectionHeading({ title, sub }: { title: string; sub?: string }) {
  return (
    <Reveal className="section-heading">
      <h2 className="section-title">{title}</h2>
      {sub && <p className="section-sub">{sub}</p>}
    </Reveal>
  )
}
