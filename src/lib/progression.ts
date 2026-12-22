// Suivi de chaque mot (système de Leitner) : une bonne réponse fait monter le
// mot d'une boîte, une erreur le renvoie à la première. Plus la boîte est
// haute, plus le mot est su et plus on attend avant de le reproposer. Une bonne
// réponse donnée avant cette date ne fait pas monter : trois fois juste dans la
// même soirée, ce n'est pas encore su.
import { lire, ecrire } from './stockage'
import { appareil } from './signalements'
import type { Resultat } from './correction'
import type { Mot } from './mots'

export interface Suivi {
  boite: number        // 0 (jamais su) … 5 (bien su)
  vus: number
  justes: number
  dernier: number      // date de la dernière réponse (ms)
  rates: number        // nombre de réponses fausses
  depuis?: number      // début de l'attente en cours (ms) : dernier changement de boîte ; absent (ancien suivi) = dernier
  dernierRate?: number // date de la dernière réponse fausse (ms)
}

/** Jours d'attente avant de revoir un mot, selon sa boîte (pour la séance du jour). */
export const INTERVALLES = [0, 1, 2, 4, 8, 16]
const JOUR = 86_400_000

const minuit = (ms: number) => new Date(ms).setHours(0, 0, 0, 0)
/** La date de révision est-elle arrivée ? En jours du calendrier : appris hier soir, à revoir dès aujourd'hui. */
export const estDu = (s: Suivi, maintenant = Date.now()) =>
  Math.round((minuit(maintenant) - minuit(s.depuis ?? s.dernier)) / JOUR) >= INTERVALLES[s.boite]

let cache: Record<string, Suivi> | null = null
// prévenu à chaque réponse (et erreur d'interro) : la progression de l'utilisateur part vers le tableau (utilisateur.ts)
const ecouteurs: (() => void)[] = []
export const surChangement = (f: () => void) => { ecouteurs.push(f) }
const changee = () => ecouteurs.forEach(f => f())
const tout = () => (cache ??= lire<Record<string, Suivi>>('progression', {}))

export function suivi(id: string): Suivi | undefined {
  const s = tout()[id]
  // suivis enregistrés avant qu'on compte les échecs : on les estime
  if (s && s.rates === undefined) {
    s.rates = s.vus - s.justes
    if (s.rates > 0) s.dernierRate = s.dernier
  }
  return s
}

/** contexte : l'exercice et la matière, pour le détail montré aux parents (absent : la réponse compte sans détail). */
export function noter(id: string, resultat: Resultat, maintenant = Date.now(), contexte?: { exercice: string; matiere: string }): Suivi {
  const s = { ...(suivi(id) ?? { boite: 0, vus: 0, justes: 0, dernier: 0, rates: 0 }) }
  s.vus++
  const du = estDu(s, maintenant)
  // avant la date : l'attente en cours continue, sans repartir de zéro
  s.depuis ??= s.dernier
  if (resultat === 'juste') { s.justes++; if (du) { s.boite = Math.min(5, s.boite + 1); s.depuis = maintenant } }
  else if (resultat === 'presque') { s.justes++; if (du) s.depuis = maintenant }      // ni monté ni descendu
  else { s.boite = 0; s.rates++; s.dernierRate = s.depuis = maintenant }
  s.dernier = maintenant
  tout()[id] = s
  ecrire('progression', tout())
  compterDansLeJournal(maintenant)
  if (contexte) compterResultat(contexte.exercice, contexte.matiere, resultat, maintenant)
  changee()
  return s
}

// ---------- le journal : combien de réponses chaque jour (régularité, séries de jours, récompenses) ----------

/** Une journée compte comme « jour de révision » à partir de ce nombre de réponses. */
export const REPONSES_PAR_JOUR = 10
const jour = (ms: number) => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
let cacheJournal: Record<string, number> | null = null
/** Les réponses données, jour par jour (AAAA-MM-JJ, heure locale). */
export const journal = () => (cacheJournal ??= separerJournal(lire<Record<string, number>>('journal', {})).journal)
function compterDansLeJournal(maintenant: number) {
  const j = jour(maintenant)
  journal()[j] = (journal()[j] ?? 0) + 1
  ecrire('journal', journal())
}

// Le détail pour les parents : combien de réponses justes, presque, fausses (ou de mots vus, au Défilement) par jour,
// exercice et matière. Chaque appareil a ses propres compteurs (la fin de la clé) : réunis, ils s'additionnent.
// Pour voyager (script du tableau, lien de transfert), ils sont mis dans le journal, que le script réunit clé par
// clé en gardant le plus grand nombre : le script n'a pas à les connaître.
export type ResultatCompte = Resultat | 'vu'
const RESULTATS: ResultatCompte[] = ['juste', 'presque', 'faux', 'vu']
let cacheResultats: Record<string, number> | null = null
const resultats = () => (cacheResultats ??= lire<Record<string, number>>('resultats', {}))

/** « 2026-12-22|qcm|NW Chemie|juste|1a2b3c4d » */
export function lireCleResultat(cle: string): { jour: string; exercice: string; matiere: string; resultat: ResultatCompte } | null {
  const [jour, exercice, matiere, r] = cle.split('|')
  return RESULTATS.includes(r as ResultatCompte) ? { jour, exercice, matiere, resultat: r as ResultatCompte } : null
}
/** Le journal seul (un nombre par jour), et les compteurs détaillés qui voyagent avec lui. */
export function separerJournal(tout: Record<string, number>): { journal: Record<string, number>; resultats: Record<string, number> } {
  const e = Object.entries(tout)
  return { journal: Object.fromEntries(e.filter(([k]) => !k.includes('|'))), resultats: Object.fromEntries(e.filter(([k]) => k.includes('|'))) }
}
function compterResultat(exercice: string, matiere: string, r: ResultatCompte, maintenant: number) {
  const cle = [jour(maintenant), exercice, matiere.replace(/\|/g, ' '), r, appareil().slice(0, 8)].join('|')
  resultats()[cle] = (resultats()[cle] ?? 0) + 1
  ecrire('resultats', resultats())
}
/** Un mot vu sans réponse à noter (Défilement) : ne change rien à ce qui est su, mais les parents le voient. */
export function compterVu(exercice: string, matiere: string, maintenant = Date.now()): void {
  compterResultat(exercice, matiere, 'vu', maintenant)
  changee()
}

const actif = (j: string, dans = journal()) => (dans[j] ?? 0) >= REPONSES_PAR_JOUR
const veille = (ms: number) => ms - 86_400_000

/** La série en cours : jours de révision d'affilée jusqu'à aujourd'hui (ou hier, si aujourd'hui n'est pas encore fait). */
export function serieDeJours(maintenant = Date.now(), dans = journal()): number {
  let t = actif(jour(maintenant), dans) ? maintenant : veille(maintenant), n = 0
  while (actif(jour(t), dans)) { n++; t = veille(t) }
  return n
}

/** La plus longue série jamais faite (elle débloque les récompenses, qui restent acquises). */
export function recordDeJours(): number {
  const jours = Object.keys(journal()).filter(j => actif(j)).sort()
  let record = 0, n = 0, avant = ''
  for (const j of jours) {
    n = avant && jour(veille(new Date(j + 'T12:00').getTime())) === avant ? n + 1 : 1
    record = Math.max(record, n)
    avant = j
  }
  return record
}

/** Les récompenses : une surprise de mascotte de plus à chaque palier de jours de révision d'affilée. */
export const RECOMPENSES = [
  { jours: 3, surprise: 'confettis', nom: 'Les confettis', texte: 'La mascotte lance des confettis à pleines mains.' },
  { jours: 7, surprise: 'feu-artifice', nom: 'Le feu d’artifice', texte: 'Le flambeau tire une fusée qui éclate en étoiles.' },
  { jours: 14, surprise: 'couronne', nom: 'La couronne', texte: 'Une couronne dorée descend sur sa tête, toute fière.' },
  { jours: 30, surprise: 'arc-trefles', nom: 'L’arc-en-ciel de trèfles', texte: 'Un grand saut sous une arche de trèfles et d’étoiles.' },
] as const
/** La surprise est-elle débloquée ? (celles qui ne sont pas des récompenses le sont toujours) */
export const debloquee = (surprise: string) => {
  const r = RECOMPENSES.find(x => x.surprise === surprise)
  return !r || recordDeJours() >= r.jours
}

/** Plus c'est petit, plus le mot a besoin d'être revu (jamais vu = au milieu). */
export function fragilite(id: string, maintenant = Date.now()): number {
  const s = suivi(id)
  if (!s) return 1.5
  return s.boite + (estDu(s, maintenant) ? 0 : 3)
}

/** Ce qui est su d'un mot : 0 (jamais réussi) … 1 (su : 3 bonnes réponses espacées, sans erreur depuis). */
export const maitrise = (id: string) => Math.min(3, suivi(id)?.boite ?? 0) / 3

export const RECEMMENT = 30 * JOUR
/** Un mot réussi assez de fois depuis son dernier échec (boîte 3) n'est plus « à revoir ». */
const SU = 3

export interface ARevoir {
  mot: Mot
  suivi: Suivi
}

/**
 * Les mots ratés récemment et pas encore rattrapés : d'abord les plus fragiles
 * (boîte basse), puis les plus souvent ratés, puis les plus récemment ratés.
 */
export function motsARevoir(mots: Mot[], max = 30, maintenant = Date.now()): ARevoir[] {
  return mots
    .map(mot => ({ mot, suivi: suivi(mot.id) }))
    .filter((x): x is ARevoir => !!x.suivi?.dernierRate && maintenant - x.suivi.dernierRate < RECEMMENT && x.suivi.boite < SU)
    .sort((a, b) => a.suivi.boite - b.suivi.boite || b.suivi.rates - a.suivi.rates || b.suivi.dernierRate! - a.suivi.dernierRate!)
    .slice(0, max)
}

/**
 * Les erreurs des interros en classe (colonne « Raté » du tableau) comptent comme des
 * réponses fausses, le jour de l'interro, une seule fois par appareil. Si l'élève a déjà
 * retravaillé le mot depuis l'interro, ce qu'il a fait après garde la main (sa boîte reste).
 * Renvoie le nombre d'erreurs nouvellement prises en compte.
 */
export function appliquerRates(mots: Mot[]): number {
  const faits = new Set(lire<string[]>('rates-interro', []))
  let n = 0
  for (const m of mots) {
    if (!m.rate) continue
    const cle = `${m.id}|${m.rate.date}`
    if (faits.has(cle)) continue
    faits.add(cle)
    const date = new Date(m.rate.date + 'T12:00').getTime()
    const avant = suivi(m.id)
    const s = { ...(avant ?? { boite: 0, vus: 0, justes: 0, dernier: 0, rates: 0 }) }
    s.vus++
    s.rates++
    s.dernierRate = Math.max(s.dernierRate ?? 0, date)
    if (s.dernier < date) { s.boite = 0; s.dernier = s.depuis = date }
    tout()[m.id] = s
    n++
  }
  if (n) {
    ecrire('progression', tout())
    ecrire('rates-interro', [...faits])
    changee()
  }
  return n
}

/** Pour les tests : oublier la copie en mémoire. */
export function _reinitialiser(): void {
  cache = null
  cacheJournal = null
  cacheResultats = null
}

/** Pour le transfert entre appareils : tout ce qui fait la progression, et sa fusion avec celle d'un autre appareil. */
export interface Sauvegarde { progression: Record<string, Suivi>; journal: Record<string, number>; ratesInterro: string[] }
export const sauvegarde = (): Sauvegarde => ({ progression: tout(), journal: { ...journal(), ...resultats() }, ratesInterro: lire<string[]>('rates-interro', []) })
/**
 * Fusionne la progression d'un autre appareil : pour chaque mot, le suivi le plus récent l'emporte ;
 * le journal garde, pour chaque jour, le plus grand nombre de réponses. Renvoie le nombre de mots repris.
 */
export function fusionner(s: Sauvegarde): number {
  let n = 0
  for (const [id, autre] of Object.entries(s.progression ?? {})) {
    const ici = suivi(id)
    if (!ici || autre.dernier > ici.dernier) { tout()[id] = autre; n++ }
  }
  const autre = separerJournal(s.journal ?? {})
  for (const [j, k] of Object.entries(autre.journal)) journal()[j] = Math.max(journal()[j] ?? 0, k)
  for (const [c, k] of Object.entries(autre.resultats)) resultats()[c] = Math.max(resultats()[c] ?? 0, k)
  ecrire('resultats', resultats())
  ecrire('progression', tout())
  ecrire('journal', journal())
  ecrire('rates-interro', [...new Set([...lire<string[]>('rates-interro', []), ...(s.ratesInterro ?? [])])])
  return n
}

/** Remplace toute la progression de l'appareil (un autre utilisateur : la sienne, ou rien pour un prénom nouveau). */
export function remplacer(s: Sauvegarde): void {
  cache = { ...(s.progression ?? {}) }
  const autre = separerJournal(s.journal ?? {})
  cacheJournal = autre.journal
  cacheResultats = autre.resultats
  ecrire('resultats', cacheResultats)
  ecrire('progression', cache)
  ecrire('journal', cacheJournal)
  ecrire('rates-interro', s.ratesInterro ?? [])
}
