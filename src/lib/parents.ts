// La page des parents : taper le prénom d'un enfant montre s'il a utilisé l'appli, pour quels exercices et avec quels
// résultats. Sa progression est lue dans le classeur privé (action « profil » du script, sans rien envoyer) : l'appareil
// du parent ne change pas d'utilisateur, et rien n'est modifié.
import type { Mot, Vocabulaire } from './mots'
import { lireCleResultat, separerJournal, type Sauvegarde, type Suivi } from './progression'
import { appeler, decompresser, racine } from './script'
import { ecrire, lire } from './stockage'
import { memeNom, nettoyerNom, nomUtilisateur, synchroniser } from './utilisateur'

const PREFIXE = '#parents'
export const estPageParents = (hash: string) => hash === PREFIXE || hash.startsWith(PREFIXE + '=')
/** Le prénom de « #parents=Emma » ; vide s'il n'y en a pas, ou s'il est illisible. */
export function prenomParents(hash: string): string {
  try { return nettoyerNom(decodeURIComponent(hash.slice(PREFIXE.length + 1))) } catch { return '' }
}
export const lienParents = (nom: string, base = racine()) => `${base}${PREFIXE}=${encodeURIComponent(nettoyerNom(nom))}`

/** L'enfant à montrer d'office : le dernier consulté ici, sinon l'utilisateur de cet appareil ; vide si aucun. */
export const eleveEnMemoire = () => lire<string>('parents-prenom', '') || nomUtilisateur()
export const retenirEleve = (nom: string) => ecrire('parents-prenom', nom)

export interface Eleve { nom: string; donnees: Sauvegarde }

/** La progression enregistrée à ce prénom ; null s'il est inconnu ; une erreur sans réseau. */
export async function consulter(prenom: string): Promise<Eleve | null> {
  const nom = nettoyerNom(prenom)
  // l'enfant utilise cet appareil-ci : ses dernières réponses partent d'abord
  if (memeNom(nom, nomUtilisateur())) await synchroniser()
  const res = await appeler<{ nom: string; existe: boolean; donnees: string }>({ action: 'profil', nom })
  if (!res.existe || !res.donnees) return null
  return { nom: res.nom || nom, donnees: await decompresser<Sauvegarde>(res.donnees) }
}

export interface Compte { juste: number; presque: number; faux: number; vu: number }
export interface Ligne extends Compte { exercice: string; matiere: string }
export interface Jour { jour: string; reponses: number; lignes: Ligne[] }

/** Note sur 20, au demi-point (un « presque » vaut un demi) ; null si rien n'est noté (Défilement). */
export function noteSur20(c: Compte): number | null {
  const n = c.juste + c.presque + c.faux
  return n ? Math.round(((c.juste + c.presque / 2) / n) * 40) / 2 : null
}

const ajouter = (lignes: Ligne[], exercice: string, matiere: string, c: Partial<Compte>) => {
  let l = lignes.find(x => x.exercice === exercice && x.matiere === matiere)
  if (!l) lignes.push(l = { exercice, matiere, juste: 0, presque: 0, faux: 0, vu: 0 })
  for (const k of ['juste', 'presque', 'faux', 'vu'] as const) l[k] += c[k] ?? 0
}
const total = (c: Compte) => c.juste + c.presque + c.faux + c.vu

/** Les jours d'utilisation depuis « debut » (AAAA-MM-JJ), le plus récent d'abord, tous appareils réunis. */
export function joursDe(s: Sauvegarde, debut = ''): Jour[] {
  const { journal, resultats } = separerJournal(s.journal ?? {})
  const jours = new Map<string, Jour>()
  const duJour = (jour: string) => jours.get(jour) ?? jours.set(jour, { jour, reponses: 0, lignes: [] }).get(jour)!
  for (const [cle, n] of Object.entries(resultats)) {
    const r = lireCleResultat(cle)
    if (r && r.jour >= debut) ajouter(duJour(r.jour).lignes, r.exercice, r.matiere, { [r.resultat]: n })
  }
  // avant que le détail existe, il n'y a que le nombre de réponses
  for (const [jour, n] of Object.entries(journal)) if (jour >= debut && n > 0) duJour(jour).reponses = n
  for (const j of jours.values()) {
    j.reponses = Math.max(j.reponses, j.lignes.reduce((t, l) => t + total(l), 0))
    j.lignes.sort((a, b) => total(b) - total(a))
  }
  return [...jours.values()].sort((a, b) => b.jour.localeCompare(a.jour))
}

/** Tous les jours réunis : une ligne par exercice et matière, le plus pratiqué d'abord. */
export function parExercice(jours: Jour[]): Ligne[] {
  const lignes: Ligne[] = []
  for (const j of jours) for (const l of j.lignes) ajouter(lignes, l.exercice, l.matiere, l)
  return lignes.sort((a, b) => total(b) - total(a))
}

/** Les mots et questions ratés depuis « debut » et pas encore sus, le plus récent d'abord. */
export function erreursDe(s: Sauvegarde, voc: Vocabulaire, debut = '', max = 15): { mot: Mot; suivi: Suivi }[] {
  const depuis = debut ? new Date(debut + 'T00:00').getTime() : 0
  return voc.matieres.flatMap(m => [...m.mots, ...(m.questions ?? [])])
    .map(mot => ({ mot, suivi: s.progression?.[mot.id] }))
    .filter((x): x is { mot: Mot; suivi: Suivi } => !!x.suivi?.dernierRate && x.suivi.dernierRate >= depuis && x.suivi.boite < 3)
    .sort((a, b) => b.suivi.dernierRate! - a.suivi.dernierRate!)
    .slice(0, max)
}
