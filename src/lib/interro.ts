// « Interro le… » : la date d'une interro sur un chapitre (ou quelques-unes de ses pages). Jusque-là, « Réviser
// aujourd'hui » fait découvrir chaque jour une part de ce qui n'a jamais été vu, et redonne le reste quand sa date
// de révision arrive ; la veille est gardée pour revoir. Les dates restent sur l'appareil.
import type { Mot, Vocabulaire } from './mots'
import { estDu, suivi } from './progression'
import { cleChapitre } from './reglages'
import { lire, ecrire } from './stockage'

export interface Interro {
  /** `${matière}␟${chapitre}` */
  cle: string
  /** AAAA-MM-JJ */
  date: string
  /** les pages retenues ; absent = tout le chapitre */
  pages?: [number, number]
  /** ce qui est à découvrir ce jour-là, choisi une fois par jour (sinon la part grandirait à mesure qu'on avance) */
  plan?: { jour: string; ids: string[] }
}

const CLE = 'interros'
export const jourIso = (ms: number) => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
const midi = (jour: string) => new Date(jour + 'T12:00').getTime()
export const joursAvant = (i: Interro, maintenant = Date.now()) => Math.round((midi(i.date) - midi(jourIso(maintenant))) / 86_400_000)

/** Les interros à venir (aujourd'hui compris), la plus proche d'abord. */
export const interros = (maintenant = Date.now()): Interro[] =>
  lire<Interro[]>(CLE, []).filter(i => joursAvant(i, maintenant) >= 0).sort((a, b) => a.date.localeCompare(b.date))

export const interroDe = (cle: string, maintenant = Date.now()) => interros(maintenant).find(i => i.cle === cle)

/** Note l'interro d'un chapitre (une par chapitre) ; sans date, l'oublie. */
export function planifier(cle: string, date: string, pages?: [number, number], maintenant = Date.now()): void {
  const autres = interros(maintenant).filter(i => i.cle !== cle)
  ecrire(CLE, date ? [...autres, { cle, date, ...(pages && { pages }) }] : autres)
}

/** Les mots et questions sur lesquels porte l'interro, dans l'ordre des pages. */
export function matiereInterro(voc: Vocabulaire, i: Interro): Mot[] {
  return voc.matieres
    .flatMap(m => [...m.mots, ...(m.questions ?? [])])
    .filter(m => cleChapitre(m.matiere, m.chapitre) === i.cle && !m.verbe && m.getal === undefined && !m.genere)
    .filter(m => !i.pages || (m.page !== undefined && m.page >= i.pages[0] && m.page <= i.pages[1]))
    .sort((a, b) => (a.page ?? Infinity) - (b.page ?? Infinity) || 0)
}

/** La part du jour pour les interros à venir : ce qui est à revoir, puis ce qui est à découvrir. */
export function cartesInterro(voc: Vocabulaire, maintenant = Date.now()): Mot[] {
  const toutes = interros(maintenant), jour = jourIso(maintenant)
  const res = new Map<string, Mot>()
  let change = false
  for (const i of toutes) {
    const mots = matiereInterro(voc, i)
    if (i.plan?.jour !== jour) {
      const jamaisVus = mots.filter(m => !suivi(m.id))
      const jours = Math.max(1, joursAvant(i, maintenant) - 1)
      i.plan = { jour, ids: jamaisVus.slice(0, Math.ceil(jamaisVus.length / jours)).map(m => m.id) }
      change = true
    }
    const duJour = new Set(i.plan.ids)
    for (const m of mots) { const s = suivi(m.id); if (s && s.boite < 5 && estDu(s, maintenant)) res.set(m.id, m) }
    for (const m of mots) if (duJour.has(m.id) && !suivi(m.id)) res.set(m.id, m)
  }
  if (change) ecrire(CLE, toutes)
  return [...res.values()]
}
