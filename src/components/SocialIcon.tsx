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
    case 'discord':
      return (
        <svg {...common} aria-hidden="true">
          <path d="M8.5 7.5a13 13 0 0 1 7 0M7 16.5c3.2 1.5 6.8 1.5 10 0M8.6 5.6 7.9 4.5A15 15 0 0 0 4 6c-2 3.2-2.4 6.6-2 10a15 15 0 0 0 4.6 2.4l1-1.6M15.4 5.6l.7-1.1A15 15 0 0 1 20 6c2 3.2 2.4 6.6 2 10a15 15 0 0 1-4.6 2.4l-1-1.6" />
          <circle cx="9" cy="12.5" r="1.3" />
          <circle cx="15" cy="12.5" r="1.3" />
        </svg>
      )
  }
}
