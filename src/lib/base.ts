// La copie du tableau : dans IndexedDB plutôt que localStorage (5 Mo en tout), pour laisser la place à la progression.
const BASE = 'woordjes', MAGASIN = 'copies'

function ouvrir(): Promise<IDBDatabase> {
  return new Promise((ok, non) => {
    if (typeof indexedDB === 'undefined') return non(new Error('pas d’IndexedDB'))
    const r = indexedDB.open(BASE, 1)
    r.onupgradeneeded = () => r.result.createObjectStore(MAGASIN)
    r.onsuccess = () => ok(r.result)
    r.onerror = () => non(r.error)
    r.onblocked = () => non(new Error('base occupée'))
  })
}

export async function lireBase<T>(cle: string): Promise<T | null> {
  try {
    const base = await ouvrir()
    return await new Promise<T | null>((ok, non) => {
      const r = base.transaction(MAGASIN).objectStore(MAGASIN).get(cle)
      r.onsuccess = () => { base.close(); ok((r.result as T) ?? null) }
      r.onerror = () => { base.close(); non(r.error) }
    })
  } catch {
    return null
  }
}

/** Vrai si la copie est bien enregistrée. */
export async function ecrireBase(cle: string, valeur: unknown): Promise<boolean> {
  try {
    const base = await ouvrir()
    return await new Promise<boolean>(ok => {
      const t = base.transaction(MAGASIN, 'readwrite')
      t.objectStore(MAGASIN).put(valeur, cle)
      t.oncomplete = () => { base.close(); ok(true) }
      t.onerror = t.onabort = () => { base.close(); ok(false) }
    })
  } catch {
    return false
  }
}
