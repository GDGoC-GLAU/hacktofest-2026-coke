/**
 * A round badge with its text running around the edge, turning slowly.
 * The turning ring is its own element so the browser can spin it on the GPU
 * instead of repainting the badge every frame.
 */
export default function CircleText({ text = '36 HOURS · ZERO SUGAR · FULL STACK · ', className = '' }: { text?: string; className?: string }) {
  const r = 76
  const len = 2 * Math.PI * r
  return (
    <span className={`circle-text ${className}`} role="img" aria-label={text.replaceAll('·', '').trim()}>
      <svg className="ct-face" viewBox="0 0 200 200" aria-hidden="true">
        <circle cx="100" cy="100" r="98" className="ct-bg" />
        <text x="100" y="112" textAnchor="middle" className="ct-num">
          36
        </text>
        <text x="100" y="134" textAnchor="middle" className="ct-sub">
          HRS
        </text>
      </svg>
      <svg className="ct-spin" viewBox="0 0 200 200" aria-hidden="true">
        <defs>
          <path id="ct-path" d={`M100,100 m-${r},0 a${r},${r} 0 1,1 ${r * 2},0 a${r},${r} 0 1,1 -${r * 2},0`} />
        </defs>
        <text className="ct-text" textLength={len - 4} lengthAdjust="spacing">
          <textPath href="#ct-path">{text}</textPath>
        </text>
      </svg>
    </span>
  )
}
