// Mémoire de l'appli sur cet appareil (réglages, progression, copie du tableau).
// localStorage peut être indisponible (navigation privée) : l'appli marche quand même.
const PREFIXE = 'vocab-nl.'

export function oublier(cle: string): void {
  try { localStorage.removeItem(PREFIXE + cle) } catch { /* pas de mémoire : rien à oublier */ }
}

export function lire<T>(cle: string, defaut: T): T {
  try {
    const v = localStorage.getItem(PREFIXE + cle)
    return v === null ? defaut : (JSON.parse(v) as T)
  } catch {
    return defaut
  }
}

let prevenir: (cle: string) => void = () => {}
/** Prévenu quand une écriture échoue (mémoire pleine, navigation privée) : ce qui suit serait perdu à la fermeture. */
export const surEchec = (f: (cle: string) => void) => { prevenir = f }

export function ecrire(cle: string, valeur: unknown): void {
  try {
    localStorage.setItem(PREFIXE + cle, JSON.stringify(valeur))
  } catch {
    prevenir(cle)   // plein ou interdit : la valeur reste en mémoire jusqu'à la fermeture
  }
}
