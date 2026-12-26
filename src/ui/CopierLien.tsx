import { useState } from 'preact/hooks'
import { Check, Link } from 'lucide-preact'
import { lienReglages, type Reglages } from '../lib/reglages'
import { copierBientot, raccourcir } from '../lib/liens'

/** Tout en bas de la page, discret : copie le permalien de ces réglages. */
export function CopierLien({ r }: { r: Reglages }) {
  const [copie, setCopie] = useState(false)
  const copier = async () => {
    // le lien court (ici.be/VF/z/G8T9), ou le long si le script du tableau n'est pas joignable
    const lien = raccourcir(lienReglages(r))
    if (await copierBientot(lien)) {
      setCopie(true)
      setTimeout(() => setCopie(false), 2000)
    } else prompt('Copier le lien :', await lien)
  }
  return (
    <button class={`copier-lien ${copie ? 'copie' : ''}`} onClick={copier} title={copie ? 'Lien copié' : 'Copier le lien vers ces réglages (matière, chapitres, pages, exercice…)'} aria-label="Copier le lien vers ces réglages">
      {copie ? <Check size={15} strokeWidth={2.4} /> : <Link size={15} strokeWidth={2} />}
      <span>{copie ? 'Lien copié' : 'Copier le lien'}</span>
    </button>
  )
}
