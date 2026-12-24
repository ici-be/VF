// Le choix des matières et des chapitres : le même sur l'accueil et sur la page « Mots » (ce qu'on regarde est ce qu'on révise).
import { useEffect, useRef, useState } from 'preact/hooks'
import type { Vocabulaire } from '../lib/mots'
import { aReviser, EXERCICES, exercice, SEP, type Reglages } from '../lib/reglages'
import { sauter } from '../lib/mascottes'

/** Un nouveau choix où l'exercice choisi n'a rien (Religion et ses seules questions, Français et le QCM) :
 *  on passe au QCM s'il trouve de quoi réviser, sinon au premier exercice qui en trouve. */
export function avecChoix(voc: Vocabulaire, r: Reglages, p: Partial<Reglages>): Reglages {
  const r2 = { ...r, ...p }
  if (aReviser(voc, r2).length > 0) return r2
  const ex2 = [exercice('qcm'), ...EXERCICES].find(e => !e.jeu && aReviser(voc, r2, e).length > 0)
  return ex2 ? { ...r2, exercice: ex2.id } : r2
}

export const basculerChapitre = (voc: Vocabulaire, r: Reglages, cle: string) =>
  avecChoix(voc, r, { chapitres: r.chapitres.includes(cle) ? r.chapitres.filter(c => c !== cle) : [...r.chapitres, cle] })
export const tousChapitres = (voc: Vocabulaire, r: Reglages, matiere: string) =>
  avecChoix(voc, r, { chapitres: r.chapitres.filter(c => !c.startsWith(matiere + SEP)) })

/** Un clic choisit une matière seule ; après « Combiner », il l'ajoute aux autres ou la retire.
 *  apres : ce qui suit le choix d'une matière seule (téléphone : l'écran de l'exercice). */
export function useChoix(voc: Vocabulaire, r: Reglages, setReglages: (r: Reglages) => void, apres: () => void = () => {}) {
  const [combiner, setCombiner] = useState(false)
  // la mascotte d'une matière qu'on vient de choisir reçoit le flambeau : petit saut dans son médaillon
  const avant = useRef(r.matieres)
  useEffect(() => {
    const nouvelles = r.matieres.filter(n => !avant.current.includes(n))
    avant.current = r.matieres
    for (const n of nouvelles) {
      const el = [...document.querySelectorAll<HTMLElement>('.matiere')].find(t => t.dataset.matiere === n)?.querySelector('.medaillon')
      if (el) sauter(el, 1, false)
    }
  }, [r.matieres.join('|')])
  const clicMatiere = (nom: string) => {
    if (!combiner) {
      setReglages(avecChoix(voc, r, { matieres: [nom] }))
      apres()
    } else if (!r.matieres.includes(nom)) setReglages(avecChoix(voc, r, { matieres: [...r.matieres, nom] }))
    else if (r.matieres.length > 1) setReglages(avecChoix(voc, r, { matieres: r.matieres.filter(m => m !== nom) }))
  }
  return { combiner, setCombiner, clicMatiere }
}
