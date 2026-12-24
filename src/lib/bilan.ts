// Où en est une matière ou un chapitre : ce qui est su, en cours, jamais vu (page de suivi et menu des matières).
import type { Mot } from './mots'
import { suivi, type Suivi } from './progression'

export interface BilanMots { su: number; enCours: number; jamais: number; total: number }

/** Ce qu'on suit : les mots et les questions, sans les formes conjuguées, les nombres ni les cartes fabriquées. */
export const suivis = (mots: Mot[]) => mots.filter(m => !m.verbe && m.getal === undefined && !m.genere)

/** su (3 bonnes réponses espacées, sans erreur depuis), en cours (déjà vu), jamais vu */
export function bilanDe(mots: Mot[], de: (id: string) => Suivi | undefined = suivi): BilanMots {
  let su = 0, enCours = 0
  for (const m of mots) {
    const s = de(m.id)
    if (!s) continue
    if (s.boite >= 3) su++
    else enCours++
  }
  return { su, enCours, jamais: mots.length - su - enCours, total: mots.length }
}
