import { useEffect, useState } from 'react'

function diff(target: number, end: number) {
  const now = Date.now()
  const ms = Math.max(0, target - now)
  return {
    days: Math.floor(ms / 86_400_000),
    hours: Math.floor(ms / 3_600_000) % 24,
    mins: Math.floor(ms / 60_000) % 60,
    secs: Math.floor(ms / 1000) % 60,
    done: ms === 0,
    over: now > end,
  }
}

export default function Countdown({ to, ends }: { to: string; ends?: string }) {
  const target = new Date(to).getTime()
  const end = ends ? new Date(ends).getTime() : Infinity
  const [left, setLeft] = useState(() => diff(target, end))
  useEffect(() => {
    const id = setInterval(() => setLeft(diff(target, end)), 1000)
    return () => clearInterval(id)
  }, [target, end])

  if (left.done) {
    return <p className="countdown-live">{left.over ? "That's a wrap. See you next year." : 'The can is open. Hacking is live.'}</p>
  }

  const cells: [number, string][] = [
    [left.days, 'days'],
    [left.hours, 'hrs'],
    [left.mins, 'min'],
    [left.secs, 'sec'],
  ]
  return (
    <div className="countdown" role="timer" aria-label={`${left.days} days, ${left.hours} hours and ${left.mins} minutes to go`}>
      {cells.map(([v, unit], i) => (
        <div className="cd-group" key={unit} aria-hidden="true">
          {i > 0 && <span className="cd-sep">:</span>}
          <span className="cd-cell">
            <span className="cd-num">
              {[...String(v).padStart(2, '0')].map((d, j, all) => (
                // keyed on the digit so only the ones that change roll in
                <span className="cd-digit" key={`${all.length - j}-${d}`}>
                  {d}
                </span>
              ))}
            </span>
            <span className="cd-unit">{unit}</span>
          </span>
        </div>
      ))}
    </div>
  )
}
