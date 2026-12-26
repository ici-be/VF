// La semaine en cours : une flamme par jour de révision (au moins 10 réponses), et la série de jours d'affilée.
import { journal, REPONSES_PAR_JOUR, serieDeJours } from '../lib/progression'
import { jourIso } from '../lib/interro'
import { nombre } from '../lib/texte'

const Flamme = () => (
  <svg class="flamme-jour" viewBox="81 17 22 25" aria-hidden="true">
    <path d="M92 18 C101.5 28 100.5 37 92 41 C83.5 37 82.5 28 92 18 Z" fill="#e8730f" /><path d="M92 26 C96.5 31 96 36 92 38.5 C88 36 87.5 31 92 26 Z" fill="#ffd66b" />
  </svg>
)

export function Semaine({ maintenant = Date.now(), j = journal() }: { maintenant?: number; j?: Record<string, number> }) {
  const serie = serieDeJours(maintenant, j), auj = jourIso(maintenant)
  const lundi = new Date(maintenant)
  lundi.setHours(12, 0, 0, 0)
  lundi.setDate(lundi.getDate() - ((lundi.getDay() + 6) % 7))
  const jours = Array.from({ length: 7 }, (_, i) => { const d = new Date(lundi); d.setDate(lundi.getDate() + i); return d })
  return (
    <section class="semaine" aria-label="Cette semaine">
      <p class={serie > 1 ? '' : 'sans-serie'}>{serie > 1 ? `${serie} jours d’affilée` : 'Cette semaine'}</p>
      <ol>
        {jours.map(d => {
          const cle = jourIso(d.getTime()), n = j[cle] ?? 0, fait = n >= REPONSES_PAR_JOUR
          const dire = `${d.toLocaleDateString('fr-BE', { weekday: 'long' })} : ${nombre(n, 'réponse')}`
          return <li class={`${fait ? 'fait' : ''} ${cle === auj ? 'aujourdhui' : ''}`} title={dire} aria-label={dire}><Flamme /><span aria-hidden="true">{'DLMMJVS'[d.getDay()]}</span></li>
        })}
      </ol>
    </section>
  )
}
