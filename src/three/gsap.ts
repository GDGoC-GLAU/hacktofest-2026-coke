import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// The mobile address bar showing and hiding resizes the viewport; re-measuring
// every pinned scene on each of those makes things jump, so ignore it.
ScrollTrigger.config({ ignoreMobileResize: true })

const touch = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches

/**
 * How far scroll-driven scenes trail behind the scroll. Touch scrolling is
 * already smoothed by the browser's own momentum, so a long trail on top of it
 * makes things look like they sit in the wrong place: keep it short there.
 */
export const SCRUB = touch ? 0.4 : 1.5

export { gsap, ScrollTrigger }
