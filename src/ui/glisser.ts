// Téléphone : glisser le bandeau de la matière vers la gauche ou la droite passe à la matière suivante ou précédente.
// Le titre et la mascotte suivent le doigt (--glisse, voir ecrans.css) ; le disque et les réglages restent en place.
import { useRef } from 'preact/hooks'

const BORD = 24      // un geste parti du bord de l'écran, c'est le « retour » du téléphone
const DECIDE = 10    // à partir de là, on sait si le doigt glisse ou fait défiler la page
const ASSEZ = 55     // en dessous, le bandeau revient en place
const SORTIE = 150, ENTREE = 240

const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Les gestes à poser sur le bandeau. changer(1) : la suivante ; changer(-1) : la précédente. */
export function useGlisser(changer: (pas: 1 | -1) => void) {
  const geste = useRef<{ x: number; y: number; glisse: boolean } | null>(null)
  const occupe = useRef(false)

  const placer = (el: HTMLElement, x: number, mode: 'suit' | 'anime') => {
    el.dataset.glisse = mode
    el.style.setProperty('--glisse', `${x}px`)
  }
  const ranger = (el: HTMLElement) => { delete el.dataset.glisse; el.style.removeProperty('--glisse'); occupe.current = false }
  const revenir = (el: HTMLElement) => {
    occupe.current = true
    placer(el, 0, 'anime')
    setTimeout(() => ranger(el), ENTREE)
  }

  return {
    onTouchStart: (e: TouchEvent) => {
      // un deuxième doigt : ce n'est plus un glissement
      if (e.touches.length !== 1) { if (geste.current?.glisse) revenir(e.currentTarget as HTMLElement); geste.current = null; return }
      const { clientX: x, clientY: y } = e.touches[0]
      geste.current = occupe.current || x < BORD || x > innerWidth - BORD ? null : { x, y, glisse: false }
    },
    onTouchMove: (e: TouchEvent) => {
      const g = geste.current
      if (!g) return
      const dx = e.touches[0].clientX - g.x, dy = e.touches[0].clientY - g.y
      if (!g.glisse) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < DECIDE) return
        if (Math.abs(dx) < Math.abs(dy) * 1.5) { geste.current = null; return }
        g.glisse = true
      }
      if (!calme()) placer(e.currentTarget as HTMLElement, dx, 'suit')
    },
    onTouchEnd: (e: TouchEvent) => {
      const g = geste.current, el = e.currentTarget as HTMLElement
      geste.current = null
      if (!g?.glisse) return
      const dx = e.changedTouches[0].clientX - g.x, pas = dx < 0 ? 1 : -1
      if (Math.abs(dx) < ASSEZ) { revenir(el); return }
      if (calme()) { changer(pas); return }
      occupe.current = true
      placer(el, -pas * innerWidth, 'anime')
      setTimeout(() => {
        placer(el, pas * innerWidth, 'suit')
        changer(pas)
        // le temps que la nouvelle mascotte soit dessinée, hors de l'écran
        setTimeout(() => revenir(el), 60)
      }, SORTIE)
    },
    onTouchCancel: (e: TouchEvent) => {
      if (geste.current?.glisse) revenir(e.currentTarget as HTMLElement)
      geste.current = null
    },
  }
}
