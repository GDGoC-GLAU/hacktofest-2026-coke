import { gsap, ScrollTrigger, SCRUB } from '../three/gsap'

/**
 * Turns a stretch of vertical scrolling into sideways travel. The section is
 * made exactly as tall as the track is wide (plus one screen), its sticky
 * child stays pinned, and the track slides left as you scroll down.
 * Sticky rather than a GSAP pin: no layout jump when it locks or lets go.
 */
export function horizontalScroll(section: HTMLElement, sticky: HTMLElement, track: HTMLElement, onProgress?: (p: number) => void) {
  const distance = () => Math.max(0, track.scrollWidth - sticky.clientWidth)
  const size = () => {
    section.style.height = `${distance() + sticky.clientHeight}px`
  }
  size()
  const tween = gsap.to(track, {
    x: () => -distance(),
    ease: 'none',
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: () => `+=${distance()}`,
      scrub: Math.min(SCRUB, 0.6),
      invalidateOnRefresh: true,
      onRefreshInit: size,
    },
    onUpdate() {
      onProgress?.(this.progress())
    },
  })
  // fonts and images change the track's width after first paint
  const ro = new ResizeObserver(() => ScrollTrigger.refresh())
  ro.observe(track)
  return () => {
    ro.disconnect()
    tween.scrollTrigger?.kill()
    tween.kill()
    section.style.height = ''
  }
}
