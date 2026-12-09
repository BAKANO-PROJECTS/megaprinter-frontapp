import { nextTick, onBeforeUnmount, onMounted, type Ref } from 'vue'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * Scroll horizontal fijado de la sección de historia: mueve la pista mientras
 * la sección queda pineada y avanza la barra de progreso.
 */
export function useHorizontalStory(
  section: Ref<HTMLElement | undefined>,
  track: Ref<HTMLElement | undefined>,
  progress: Ref<HTMLElement | undefined>,
) {
  let context: gsap.Context | undefined

  onMounted(async () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    await nextTick()

    const sectionEl = section.value
    const trackEl = track.value
    const progressEl = progress.value
    if (!sectionEl || !trackEl || !progressEl) return

    context = gsap.context(() => {
      const media = gsap.matchMedia()
      const buildSequence = (durationMultiplier: number) => {
        const distance = () => Math.max(0, trackEl.scrollWidth - sectionEl.clientWidth)
        const tween = gsap.to(trackEl, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: sectionEl,
            start: 'top top',
            end: () => `+=${distance() * durationMultiplier}`,
            pin: true,
            scrub: 1.25,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) =>
              gsap.set(progressEl, { scaleX: self.progress, transformOrigin: 'left center' }),
          },
        })
        return () => tween.scrollTrigger?.kill()
      }
      media.add('(max-width: 799px)', () => buildSequence(1.8))
      media.add('(min-width: 800px)', () => buildSequence(1.45))
    }, sectionEl)
  })

  onBeforeUnmount(() => context?.revert())
}
