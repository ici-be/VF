// Les matières, sur l'accueil : une liste avec la progression (ordinateur), des vignettes (téléphone).
// Un clic choisit la matière seule ; après « Combiner », il l'ajoute aux autres ou la retire.
import type { Vocabulaire } from '../lib/mots'
import { apparence, trierMatieres } from '../lib/apparence'
import { svgBuste } from '../lib/mascottes'
import { bilanDe, suivis } from '../lib/bilan'
import { suivi, type Sauvegarde } from '../lib/progression'
import { useLarge } from '../lib/ecran'

interface Props {
  voc: Vocabulaire
  choisies: string[]
  /** montrer les matières choisies (sur téléphone, seulement quand on en combine) */
  montrerChoix: boolean
  clic: (nom: string) => void
  /** la progression d'un enfant (page des parents) ; sinon celle de l'appareil */
  donnees?: Sauvegarde
}

export function ChoixMatieres({ voc, choisies, montrerChoix, clic, donnees }: Props) {
  const large = useLarge()
  return (
    <div class="matieres">
      {/* les matières en néerlandais (immersion) d'abord, puis celles données en français */}
      {trierMatieres(voc.matieres).map(m => {
        const a = apparence(m.nom)
        const choisie = montrerChoix && choisies.includes(m.nom)
        const b = bilanDe(suivis([...m.mots, ...(m.questions ?? [])]), donnees ? id => donnees.progression?.[id] : suivi)
        const pc = (n: number) => `${b.total ? (n / b.total) * 100 : 0}%`
        const ou = `${b.su} su${b.su > 1 ? 's' : ''}, ${b.enCours} en cours, sur ${b.total}`
        return (
          <button class={`matiere ${choisie ? 'choisie' : ''} ${a.mascotte ? `teinte-${a.mascotte}` : ''}`} data-matiere={m.nom}
            aria-pressed={montrerChoix ? choisie : undefined} title={[a.fr, ou].filter(Boolean).join(' · ')} onClick={() => clic(m.nom)}>
            {a.mascotte
              ? <span class="medaillon" aria-hidden="true" dangerouslySetInnerHTML={{ __html: svgBuste(a.mascotte) }} />
              : <span class="medaillon ico" aria-hidden="true">{a.icone}</span>}
            <span class="noms"><b>{large ? a.titre.replace(/ vorming$/i, '') : a.court}</b><span class="n" aria-label={ou}>{b.su}/{b.total}</span></span>
            <span class="jauge" aria-hidden="true"><span class="su" style={{ width: pc(b.su) }} /><span class="en-cours" style={{ width: pc(b.enCours) }} /></span>
          </button>
        )
      })}
    </div>
  )
}
