// Les cartes des matières, sur l'accueil : un clic choisit la matière seule, « + » l'ajoute, « − » la retire.
import { contenu, type Vocabulaire } from '../lib/mots'
import { apparence, langueMatiere } from '../lib/apparence'
import { svgBuste } from '../lib/mascottes'

interface Props {
  voc: Vocabulaire
  choisies: string[]
  choisir: (nom: string) => void
  ajouter: (nom: string) => void
  retirer: (nom: string) => void
}

export function ChoixMatieres({ voc, choisies, choisir, ajouter, retirer }: Props) {
  return (
    <div class="matieres">
      {/* les matières en néerlandais (immersion) d'abord, puis celles données en français */}
      {[...voc.matieres].sort((a, b) => Number(langueMatiere(a.nom) === 'fr') - Number(langueMatiere(b.nom) === 'fr')).map(m => {
        const a = apparence(m.nom)
        const choisie = choisies.includes(m.nom)
        return (
          <div class={`matiere ${choisie ? 'choisie' : ''} ${a.mascotte ? `teinte-${a.mascotte}` : ''}`} data-matiere={m.nom}>
            <button class="matiere-choix" aria-pressed={choisie} onClick={() => choisir(m.nom)}>
              {a.mascotte
                ? <span class="medaillon" aria-hidden="true" dangerouslySetInnerHTML={{ __html: svgBuste(a.mascotte) }} />
                : <span class="ico" aria-hidden="true">{a.icone}</span>}
              <span class="noms"><b>{a.titre}</b><span>{a.fr}</span></span>
              <span class="n">{contenu(m).filter(x => !x.genere).length}</span>
            </button>
            {!choisie
              ? <button class="ajout" onClick={() => ajouter(m.nom)} title="Ajouter aux matières choisies" aria-label={`Ajouter ${a.titre} aux matières choisies`}>+</button>
              : choisies.length > 1 && <button class="ajout" onClick={() => retirer(m.nom)} title="Retirer" aria-label={`Retirer ${a.titre}`}>−</button>}
          </div>
        )
      })}
    </div>
  )
}
