// Grand écran (ordinateur) : l'accueil tient en une page. En dessous (téléphone, tablette) : la matière d'abord, puis l'exercice.
import { useEffect, useState } from 'preact/hooks'

const REQUETE = '(min-width: 1000px)'
export const estLarge = () => matchMedia(REQUETE).matches

export function useLarge(): boolean {
  const [large, setLarge] = useState(estLarge)
  useEffect(() => {
    const m = matchMedia(REQUETE)
    // à l'impression, la « fenêtre » prend la largeur du papier : on garde la mise en page de l'écran
    const f = () => { if (!matchMedia('print').matches) setLarge(m.matches) }
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  return large
}
