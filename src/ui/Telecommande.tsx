import { useEffect, useState } from 'preact/hooks'
import type { ComponentChildren } from 'preact'
import { Captions, ChevronLeft, ChevronRight, Cast, Gauge, Play, Square } from 'lucide-preact'
import { arreter, castPret, caster, surSession, touche } from '../lib/cast'

/** Bouton « Caster sur la TV » pour une leçon. N'apparaît que si Cast est prêt (identifiant d'appli renseigné). */
export function CasterLecon({ url }: { url: string }) {
  const [pret, setPret] = useState(false)
  const [erreur, setErreur] = useState(false)
  useEffect(() => { castPret().then(setPret) }, [])
  if (!pret) return null
  return (
    <button class="lecon" type="button" onClick={() => caster(url).catch(() => setErreur(true))}>
      <Cast size={16} aria-hidden="true" /> Caster sur la TV
      {erreur && <span class="n">impossible de caster</span>}
    </button>
  )
}

/** Télécommande affichée pendant qu'une leçon passe sur la TV. */
export function Telecommande() {
  const [active, setActive] = useState(false)
  useEffect(() => surSession(setActive), [])
  if (!active) return null
  const b = (label: string, icone: ComponentChildren, key: string, code = '', shift = false) => (
    <button type="button" class="tv-touche" aria-label={label} title={label} onClick={() => touche(key, code, shift)}>{icone}</button>
  )
  return (
    <div class="telecommande" role="group" aria-label="Télécommande de la TV">
      {b('Pause / lecture', <Play size={22} aria-hidden="true" />, ' ', 'Space')}
      {b('Étape précédente', <ChevronLeft size={22} aria-hidden="true" />, 'ArrowLeft', 'ArrowLeft')}
      {b('Étape suivante', <ChevronRight size={22} aria-hidden="true" />, 'ArrowRight', 'ArrowRight')}
      {b('Plus lent', <Gauge size={22} aria-hidden="true" />, '<', 'Comma')}
      {b('Sous-titres', <Captions size={22} aria-hidden="true" />, 'c', 'KeyC')}
      <button type="button" class="tv-touche" aria-label="Arrêter la diffusion" title="Arrêter la diffusion" onClick={arreter}>
        <Square size={20} aria-hidden="true" />
      </button>
    </div>
  )
}
