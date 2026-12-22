// Un seul chapitre choisi sur l'accueil : ses pages, et la date de l'interro qui porte dessus.
import { useEffect } from 'preact/hooks'
import { CalendarClock } from 'lucide-preact'
import type { Reglages } from '../lib/reglages'
import { interroDe, joursAvant, jourIso, planifier } from '../lib/interro'
import { nombre } from '../lib/texte'

/** Les pages du chapitre choisi sur lesquelles porte l'exercice : « Pages [5] à [12] ». */
export function Pages({ cle, bornes, r, maj, n, unite }: {
  cle: string
  bornes: [number, number]
  r: Reglages
  maj: (p: Partial<Reglages>) => void
  n: number
  unite: string
}) {
  const [min, max] = bornes
  const [de, a] = r.pages[cle] ?? bornes
  const limite = !!r.pages[cle]
  const changer = (i: 0 | 1, champ: HTMLInputElement) => {
    const p: [number, number] = [de, a]
    p[i] = Math.min(max, Math.max(min, Math.round(Number(champ.value)) || bornes[i]))
    if (p[0] > p[1]) p.reverse()
    champ.value = String(p[i])   // une page hors du chapitre est ramenée dans ses bornes
    const pages = { ...r.pages }
    // tout le chapitre : rien à retenir
    if (p[0] <= min && p[1] >= max) delete pages[cle]
    else pages[cle] = p
    maj({ pages })
  }
  return (
    <div class={`pages-chapitre ${limite ? 'limite' : ''}`}>
      <label for="page-de">Pages</label>
      <input id="page-de" type="number" inputMode="numeric" min={min} max={max} value={de} onChange={e => changer(0, e.target as HTMLInputElement)} aria-label="Première page" />
      <span>à</span>
      <input type="number" inputMode="numeric" min={min} max={max} value={a} onChange={e => changer(1, e.target as HTMLInputElement)} aria-label="Dernière page" />
      {limite
        ? <button class="lien" onClick={() => { const pages = { ...r.pages }; delete pages[cle]; maj({ pages }) }}>tout le chapitre (p. {min}–{max})</button>
        : <span class="astuce-pages">tout le chapitre</span>}
      {limite && <span class="astuce-pages">{nombre(n, unite)}</span>}
    </div>
  )
}

/** « Interro le [date] » : « Réviser aujourd'hui » répartit alors ce chapitre jusqu'à ce jour-là. */
export function DateInterro({ cle, pages, change }: { cle: string; pages?: [number, number]; change: () => void }) {
  const i = interroDe(cle)
  // d'autres pages choisies ensuite : l'interro les suit
  useEffect(() => {
    if (i && String(i.pages) !== String(pages)) { planifier(cle, i.date, pages); change() }
  }, [cle, String(pages)])
  const choisir = (date: string) => { planifier(cle, date, pages); change() }
  const jours = i ? joursAvant(i) : 0
  return (
    <div class={`pages-chapitre date-interro ${i ? 'limite' : ''}`}>
      <CalendarClock size={16} strokeWidth={2} aria-hidden="true" />
      <label for="date-interro">Interro le</label>
      <input id="date-interro" type="date" min={jourIso(Date.now())} value={i?.date ?? ''}
        onChange={e => { const v = (e.target as HTMLInputElement).value; if (!v || v >= jourIso(Date.now())) choisir(v) }} />
      {i
        ? <>
            <span class="astuce-pages">{jours === 0 ? 'c’est aujourd’hui' : jours === 1 ? 'c’est demain' : `dans ${nombre(jours, 'jour')}`} : sa part de chaque jour est dans « Réviser aujourd’hui »</span>
            <button class="lien" onClick={() => choisir('')}>oublier</button>
          </>
        : <span class="astuce-pages">pour répartir les révisions jusque-là</span>}
    </div>
  )
}
