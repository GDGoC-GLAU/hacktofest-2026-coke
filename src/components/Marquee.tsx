export default function Marquee({ items, reverse = false }: { items: readonly string[]; reverse?: boolean }) {
  const row = [...items, ...items]
  return (
    <div className={`marquee ${reverse ? 'marquee-rev' : ''}`} aria-hidden="true">
      <div className="marquee-track">
        {row.map((s, i) => (
          <span key={i}>
            {s} <b aria-hidden="true" />
          </span>
        ))}
      </div>
    </div>
  )
}
