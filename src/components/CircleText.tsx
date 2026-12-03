/** A round badge with its text running around the edge, turning slowly. */
export default function CircleText({ text = '36 HOURS · ZERO SUGAR · FULL STACK · ', className = '' }: { text?: string; className?: string }) {
  const r = 76
  const len = 2 * Math.PI * r
  return (
    <svg className={`circle-text ${className}`} viewBox="0 0 200 200" role="img" aria-label={text.replaceAll('·', '').trim()}>
      <defs>
        <path id="ct-path" d={`M100,100 m-${r},0 a${r},${r} 0 1,1 ${r * 2},0 a${r},${r} 0 1,1 -${r * 2},0`} />
      </defs>
      <circle cx="100" cy="100" r="98" className="ct-bg" />
      <g className="ct-spin">
        <text className="ct-text" textLength={len - 4} lengthAdjust="spacing">
          <textPath href="#ct-path">{text}</textPath>
        </text>
      </g>
      <text x="100" y="112" textAnchor="middle" className="ct-num">
        36
      </text>
      <text x="100" y="134" textAnchor="middle" className="ct-sub">
        HRS
      </text>
    </svg>
  )
}
