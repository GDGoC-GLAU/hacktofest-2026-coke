import type { SocialId } from '../data/event'

/** Simple line icons for the social links. */
export default function SocialIcon({ id }: { id: SocialId }) {
  const common = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  switch (id) {
    case 'instagram':
      return (
        <svg {...common} aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
        </svg>
      )
    case 'linkedin':
      return (
        <svg {...common} aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <path d="M8 10.5V16M8 7.6v.1M11.5 16v-3.2a2.2 2.2 0 0 1 4.4 0V16M11.5 10.5V16" />
        </svg>
      )
    case 'x':
      return (
        <svg {...common} aria-hidden="true">
          <path d="M4 4l16 16M20 4L4 20" />
        </svg>
      )
    case 'youtube':
      return (
        <svg {...common} aria-hidden="true">
          <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
          <path d="M10.5 9.5v5l4-2.5z" fill="currentColor" />
        </svg>
      )
    case 'facebook':
      return (
        <svg {...common} aria-hidden="true">
          <path d="M14.5 21v-8h2.6l.4-3h-3V8.2c0-.9.3-1.5 1.6-1.5h1.6V4.1A21 21 0 0 0 15.4 4c-2.3 0-3.9 1.4-3.9 4v2H9v3h2.5v8" />
        </svg>
      )
  }
}
