import type { Reglages } from '../lib/reglages'
import { exercice } from '../lib/reglages'
import { nlComplet, type Carte } from '../lib/seance'
import { noteSerie, type Bilan } from './Seance'
import { useEffect } from 'preact/hooks'
import { confettis } from '../lib/confettis'
import { useRef } from 'preact/hooks'
import { apparence } from '../lib/apparence'
import { sauter, svgMascotte } from '../lib/mascottes'
import { accord, nombre } from '../lib/texte'

interface Props {
  bilan: Bilan
  reglages: Reglages
  rejouer: (serie?: Carte[]) => void
  accueil: () => void
  /** après « Réviser aujourd'hui » : ce qu'il reste à réviser aujourd'hui (absent pour une série ordinaire) */
  duJour?: number
}

export function Fin({ bilan, reglages, rejouer, accueil, duJour }: Props) {
  const sur20 = noteSerie(bilan)
  const parfait = bilan.notee && bilan.faux === 0 && bilan.juste + bilan.presque > 0
  const bravo = parfait ? 'Parfait !' : sur20 >= 16 ? 'Très bien !' : sur20 >= 10 ? 'Pas mal, continue !' : 'Il faut encore s’entraîner.'
  // la mascotte de la matière ; à 20/20, elle saute de joie au milieu des confettis
  const mascotte = bilan.serie.map(c => apparence(c.mot.matiere).mascotte).find(Boolean)
  const scene = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!parfait) return
    confettis()
    if (scene.current) sauter(scene.current, 3)
  }, [])
  const aRevoir = bilan.serie.filter(c => bilan.aRevoir.includes(c.mot)).map(c => ({ ...c, reprise: false }))
  const questions = bilan.serie.some(c => c.mot.vraag)
  // la révision du jour mélange mots et questions
  const nomRates = duJour !== undefined ? 'cartes' : questions ? 'questions' : 'mots'

  return (
    <main class={`fin ${mascotte ? `teinte-${mascotte}` : ''}`}>
      <div class="fin-scene" aria-hidden="true">
        {mascotte && <div class="mascotte-fin" ref={scene} dangerouslySetInnerHTML={{ __html: svgMascotte(mascotte) }} />}
      </div>
      <div class="fin-corps">
      <div class="fin-titre">
        <h1>{bilan.notee ? bravo : 'Série terminée'}</h1>
        <p>{duJour !== undefined ? <>Révision du jour · {nombre(bilan.serie.length, 'carte')}</> : <>{exercice(reglages.exercice).nom} · {nombre(bilan.serie.length, questions ? 'question' : 'mot')}</>}</p>
      </div>
      {bilan.notee && (
        <div class="score">
          <div class="j"><b>{bilan.juste}</b>{accord(bilan.juste, 'juste')}</div>
          {bilan.presque > 0 && <div class="p"><b>{bilan.presque}</b>presque</div>}
          <div class="f"><b>{bilan.faux}</b>{accord(bilan.faux, 'raté')}</div>
          {bilan.meilleurCombo >= 3 && <div class="c"><b>🔥 ×{bilan.meilleurCombo}</b>meilleur combo</div>}
        </div>
      )}
      {bilan.aRevoir.length > 0 && (
        <section class="rates">
          <h2>À revoir</h2>
          <ul>
            {bilan.aRevoir.map(m => <li><strong>{nlComplet(m)}</strong><span>{m.fr}</span></li>)}
          </ul>
        </section>
      )}
      <div class="actions">
        {aRevoir.length > 0 && <button class="go" onClick={() => rejouer(aRevoir)}>{nomRates !== 'mots'
          ? (aRevoir.length > 1 ? `Revoir les ${aRevoir.length} ${nomRates} ratées` : `Revoir la ${nomRates.slice(0, -1)} ratée`)
          : (aRevoir.length > 1 ? `Revoir les ${aRevoir.length} mots ratés` : 'Revoir le mot raté')}</button>}
        {duJour !== 0 && <button class={aRevoir.length ? 'second' : 'go'} onClick={() => rejouer()}>{duJour ? `Continuer la révision · ${nombre(duJour, 'carte')}` : 'Nouvelle série'}</button>}
        <button class="second" onClick={accueil}>Accueil</button>
      </div>
      </div>
    </main>
  )
}
