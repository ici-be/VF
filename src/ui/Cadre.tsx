// Le cadre des pages sur ordinateur (accueil, Mots, Suivi) : les matières à gauche, le menu en haut ; seul le centre change.
// Et ce que ces pages partagent : les chapitres à cocher, le bouton du son et celui de l'utilisateur.
import type { ComponentChildren } from 'preact'
import { CalendarCheck, Volume2, VolumeX } from 'lucide-preact'
import { contenu, type Matiere, type Vocabulaire } from '../lib/mots'
import { cleChapitre, SEP, type Reglages } from '../lib/reglages'
import { separerJournal, type Sauvegarde } from '../lib/progression'
import { apparence } from '../lib/apparence'
import { interroDe } from '../lib/interro'
import { nombre } from '../lib/texte'
import { basculerChapitre, tousChapitres } from './choix'
import { ChoixMatieres } from './ChoixMatieres'
import { nomChapitre } from './Matieres'
import { Logo } from './Marque'
import { NavHaut, type Aller, type Page } from './Navigation'
import { Semaine } from './Semaine'
import { BoutonUtilisateur } from './Utilisateur'

/** La couleur de la page : celle de la première matière choisie. */
export const teinteDe = (matieres: string[]) => {
  const m = matieres[0] && apparence(matieres[0]).mascotte
  return m ? `teinte-${m}` : ''
}

export function Ronds({ r, setReglages }: { r: Reglages; setReglages: (r: Reglages) => void }) {
  const dire = r.voix ? 'Couper le son des exercices' : 'Remettre le son des exercices'
  return (
    <div class="ronds">
      {/* le son des exercices, à couper ou remettre avant de commencer (le même bouton qu'en exercice) */}
      <button class="rond son-accueil" onClick={() => setReglages({ ...r, voix: !r.voix })} aria-pressed={r.voix} title={dire} aria-label={dire}>
        {r.voix ? <Volume2 size={21} aria-hidden="true" /> : <VolumeX size={21} aria-hidden="true" />}
      </button>
      {/* l'utilisateur (son initiale) : ses exercices le suivent d'un appareil à l'autre */}
      <BoutonUtilisateur />
    </div>
  )
}

/** Les chapitres d'une matière, à cocher (aucun coché : tous). */
export function PucesChapitres({ voc, matiere: m, r, setReglages }: { voc: Vocabulaire; matiere: Matiere; r: Reglages; setReglages: (r: Reglages) => void }) {
  return (
    <div class="puces">
      <button class="puce" aria-pressed={!r.chapitres.some(c => c.startsWith(m.nom + SEP))} onClick={() => setReglages(tousChapitres(voc, r, m.nom))}>Tous</button>
      {m.chapitres.map(c => {
        const cle = cleChapitre(m.nom, c)
        const interro = interroDe(cle)
        return (
          <button class="puce" aria-pressed={r.chapitres.includes(cle)} onClick={() => setReglages(basculerChapitre(voc, r, cle))}>
            {nomChapitre(c)} {interro && <span class="tag-interro" title="Date de l’interro">{interro.date.slice(8)}/{interro.date.slice(5, 7)}</span>} <span class="n">{contenu(m).filter(x => x.chapitre === c).length}</span>
          </button>
        )
      })}
    </div>
  )
}

interface Props {
  voc: Vocabulaire
  r: Reglages
  setReglages: (r: Reglages) => void
  page: Page
  aller: Aller
  nbDuJour: number
  /** un clic sur une matière */
  clic: (nom: string) => void
  /** sans « combiner » (Suivi) : les matières ne montrent pas de choix */
  combiner?: boolean
  setCombiner?: (c: boolean) => void
  /** page des parents : la matière montrée, et la progression de l'enfant au lieu de celle de l'appareil */
  choisies?: string[]
  donnees?: Sauvegarde
  children: ComponentChildren
}

export function Cadre({ voc, r, setReglages, page, aller, nbDuJour, clic, combiner, setCombiner, choisies, donnees, children }: Props) {
  return (
    <div class={`accueil large cadre-${page === 'nouveaux' ? 'mots' : page} ${teinteDe(r.matieres)}`}>
      <aside>
        <header class="marque"><Logo />{page === 'accueil' ? <h1>Woordjes</h1> : <p class="nom-appli">Woordjes</p>}</header>
        <nav aria-label="Matières"><ChoixMatieres voc={voc} choisies={choisies ?? r.matieres} montrerChoix={!!setCombiner || !!choisies} clic={clic} donnees={donnees} /></nav>
        {setCombiner && <button class="combiner" aria-pressed={combiner} onClick={() => setCombiner(!combiner)}>{combiner ? 'Terminé' : 'Combiner des matières'}</button>}
        <Semaine j={donnees && separerJournal(donnees.journal ?? {}).journal} />
      </aside>
      <main>
        <div class="haut">
          <NavHaut voc={voc} aller={aller} page={page} />
          {nbDuJour > 0 && (
            <button class="jour-accueil" onClick={aller.reviser} title="Une séance courte, toutes matières : ce qui est à revoir aujourd’hui et les erreurs récentes">
              <CalendarCheck size={20} strokeWidth={2} aria-hidden="true" />Réviser aujourd’hui, {nombre(nbDuJour, 'carte')}
            </button>
          )}
          <Ronds r={r} setReglages={setReglages} />
        </div>
        {children}
      </main>
    </div>
  )
}
