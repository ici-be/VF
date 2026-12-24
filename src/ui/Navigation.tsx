import { useLayoutEffect, useRef } from 'preact/hooks'
import { CalendarCheck, ChartColumn, Dumbbell, House, List, Sparkles } from 'lucide-preact'
import { derniersAjouts, type Vocabulaire } from '../lib/mots'

// La navigation entre les pages : sur ordinateur, le menu en haut du cadre (Cadre.tsx), la page ouverte mise en évidence ;
// sur téléphone, une barre d'onglets en bas de l'écran (accueil, liste des mots, suivi).
// « À revoir » et les questions de cours (feuille d'interro) sont des onglets de la liste des mots.

export type Page = 'accueil' | 'mots' | 'nouveaux' | 'suivi'

export interface Aller {
  accueil: () => void
  reviser: () => void
  nouveaux: () => void
  mots: () => void
  suivi: () => void
}

/** Le nombre de mots du dernier envoi (/cours), signalés deux semaines ; 0 ensuite. */
export function nouveauxRecents(voc: Vocabulaire): number {
  const n = derniersAjouts(voc)
  return n.mots.length > 0 && Date.now() - new Date(n.date + 'T00:00').getTime() < 14 * 86_400_000 ? n.mots.length : 0
}

const TITRE_REVISER = 'Une séance courte, toutes matières : ce qui est à revoir aujourd’hui et les erreurs récentes'
const TITRE_SUIVI = 'Régularité, récompenses, ce qui est su, erreurs qui reviennent, changer d’appareil'

/** En haut du cadre (ordinateur). Les nouveaux mots, toutes matières : un lien à part, pour ne pas les croire tous dans la matière choisie. */
export function NavHaut({ voc, aller, page }: { voc: Vocabulaire; aller: Aller; page: Page }) {
  const nouveaux = nouveauxRecents(voc)
  const onglet = (p: Page) => (page === p ? { 'aria-current': 'page' as const } : {})
  // chaque lien arrondi au pixel entier : sinon icônes et textes tombent entre deux pixels (flous dans Firefox)
  const nav = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const arrondir = () => nav.current?.querySelectorAll<HTMLElement>('button').forEach(b => {
      b.style.width = ''
      b.style.width = `${Math.ceil(b.getBoundingClientRect().width)}px`
    })
    arrondir()
    document.fonts?.ready.then(arrondir)
    // la fenêtre élargie, la tablette tournée : les liens cachés jusque-là avaient une largeur nulle
    addEventListener('resize', arrondir)
    return () => removeEventListener('resize', arrondir)
  }, [nouveaux])
  return (
    <nav class="nav-haut" aria-label="Pages" ref={nav}>
      <button class="lien-nav" {...onglet('accueil')} onClick={aller.accueil}><Dumbbell size={20} strokeWidth={1.8} aria-hidden="true" />Exercices</button>
      <button class="lien-nav" {...onglet('mots')} onClick={aller.mots}><List size={20} strokeWidth={1.8} aria-hidden="true" />Mots</button>
      {nouveaux > 0 && <button class="lien-nav" {...onglet('nouveaux')} onClick={aller.nouveaux} title={`${nouveaux} nouveaux mots, toutes matières`}><Sparkles size={20} strokeWidth={1.8} aria-hidden="true" />Nouveaux <span class="n">{nouveaux}</span></button>}
      <button class="lien-nav" {...onglet('suivi')} onClick={aller.suivi} title={TITRE_SUIVI}><ChartColumn size={20} strokeWidth={1.8} aria-hidden="true" />Suivi</button>
    </nav>
  )
}

/** En bas de l'écran (téléphone), sur l'accueil, la liste des mots et le suivi. */
export function NavBas({ voc, aller, nbDuJour, page }: { voc: Vocabulaire; aller: Aller; nbDuJour: number; page: Page }) {
  const nouveaux = nouveauxRecents(voc)
  const onglet = (p: Page) => (page === p ? { 'aria-current': 'page' as const } : {})
  return (
    <>
      <div class="espace-nav-bas" aria-hidden="true" />
      <nav class="nav-bas" aria-label="Pages">
        <button {...onglet('accueil')} onClick={aller.accueil}><span class="ic"><House size={22} strokeWidth={2} aria-hidden="true" /></span>Accueil</button>
        <button class="reviser" onClick={aller.reviser} disabled={nbDuJour === 0} title={nbDuJour ? TITRE_REVISER : 'Rien à réviser aujourd’hui'}>
          <span class="ic"><CalendarCheck size={22} strokeWidth={2} aria-hidden="true" />{nbDuJour > 0 && <span class="badge">{nbDuJour}</span>}</span>Réviser
        </button>
        {nouveaux > 0 && (
          <button {...onglet('nouveaux')} onClick={aller.nouveaux}>
            <span class="ic"><Sparkles size={22} strokeWidth={2} aria-hidden="true" /><span class="badge bleu">{nouveaux}</span></span>Nouveaux
          </button>
        )}
        <button {...onglet('mots')} onClick={aller.mots}><span class="ic"><List size={22} strokeWidth={2} aria-hidden="true" /></span>Mots</button>
        <button {...onglet('suivi')} onClick={aller.suivi}><span class="ic"><ChartColumn size={22} strokeWidth={2} aria-hidden="true" /></span>Suivi</button>
      </nav>
    </>
  )
}
