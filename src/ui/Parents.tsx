import { useEffect, useState } from 'preact/hooks'
import { Check, Search, Users } from 'lucide-preact'
import { TROU, type Vocabulaire } from '../lib/mots'
import { consulter, erreursDe, joursDe, lienParents, noteSur20, parExercice, type Eleve, type Ligne } from '../lib/parents'
import { serieDeJours, separerJournal } from '../lib/progression'
import { jourIso } from '../lib/interro'
import { EXERCICES } from '../lib/reglages'
import { apparence } from '../lib/apparence'
import { copierBientot } from '../lib/liens'
import { lire, ecrire } from '../lib/stockage'
import { accord, nombre } from '../lib/texte'
import { NomMatiere, nomChapitre } from './Matieres'
import { Calendrier } from './Suivi'

// La page des parents : un prénom à taper, puis ce que l'enfant a fait, jour par jour et par exercice.

const PERIODES = [{ jours: 7, nom: '7 jours' }, { jours: 30, nom: '30 jours' }, { jours: 0, nom: 'Tout' }]
const nomExercice = (id: string) => EXERCICES.find(e => e.id === id)?.nom ?? id

function dateLongue(jour: string): string {
  const ecart = Math.round((new Date(jourIso(Date.now()) + 'T12:00').getTime() - new Date(jour + 'T12:00').getTime()) / 86_400_000)
  if (ecart === 0) return 'aujourd’hui'
  if (ecart === 1) return 'hier'
  return new Date(jour + 'T12:00').toLocaleDateString('fr-BE', { weekday: 'long', day: 'numeric', month: 'long' })
}

/** « 14 justes · 2 presque · 4 ratés », ou « 20 mots vus » pour le Défilement, qui ne note rien. */
function Resultats({ l }: { l: Ligne }) {
  const note = noteSur20(l)
  return (
    <>
      <span class="detail-resultats">{note === null
        ? nombre(l.vu, 'mot vu', 'mots vus')
        : [`${l.juste} ${accord(l.juste, 'juste')}`, l.presque && `${l.presque} presque`, `${l.faux} ${accord(l.faux, 'raté')}`].filter(Boolean).join(' · ')}</span>
      <b class={`note ${note === null ? '' : note >= 16 ? 'bien' : note >= 10 ? 'moyen' : 'faible'}`}>{note === null ? 'non noté' : `${String(note).replace('.', ',')}/20`}</b>
    </>
  )
}

function Lignes({ lignes }: { lignes: Ligne[] }) {
  return (
    <ul class="resultats-eleve">
      {lignes.map(l => <li><span class="quoi"><b>{nomExercice(l.exercice)}</b> · <NomMatiere nom={l.matiere} /></span><Resultats l={l} /></li>)}
    </ul>
  )
}

export function Parents({ voc, prenom, retour }: { voc: Vocabulaire; prenom: string; retour: () => void }) {
  const [saisie, setSaisie] = useState(() => prenom || lire<string>('parents-prenom', ''))
  const [etat, setEtat] = useState<{ quoi: 'rien' | 'attente' } | { quoi: 'inconnu' | 'erreur'; nom: string } | { quoi: 'vu'; eleve: Eleve }>({ quoi: 'rien' })
  const chercher = async (nom: string) => {
    if (!nom.trim()) return
    setEtat({ quoi: 'attente' })
    try {
      const eleve = await consulter(nom)
      if (eleve) ecrire('parents-prenom', eleve.nom)   // proposé la prochaine fois
      setEtat(eleve ? { quoi: 'vu', eleve } : { quoi: 'inconnu', nom: nom.trim() })
    } catch {
      setEtat({ quoi: 'erreur', nom })
    }
  }
  useEffect(() => { scrollTo(0, 0); if (prenom) chercher(prenom) }, [])

  return (
    <main class="page suivi parents">
      <header class="entete">
        <button class="icone" onClick={retour} aria-label="Retour au menu">←</button>
        <h1>Parents</h1>
      </header>
      <form class="chercher-eleve" onSubmit={e => { e.preventDefault(); chercher(saisie) }}>
        <label for="eleve">Prénom de l’enfant</label>
        <div>
          <input id="eleve" type="text" maxLength={30} autoComplete="off" placeholder="Prénom" value={saisie} onInput={e => setSaisie((e.target as HTMLInputElement).value)} />
          <button class="go" type="submit" disabled={!saisie.trim() || etat.quoi === 'attente'}><Search size={18} strokeWidth={2.4} aria-hidden="true" />{etat.quoi === 'attente' ? 'Un instant…' : 'Voir'}</button>
        </div>
      </form>
      {etat.quoi === 'inconnu' && <p role="status">Rien n’est enregistré au prénom <b>{etat.nom}</b>. Il doit être écrit comme dans l’appli de l’enfant : bouton rond en haut de l’accueil. S’il n’y en a pas encore, choisissez-le là, sur son appareil.</p>}
      {etat.quoi === 'erreur' && <p class="etat erreur" role="alert">Les résultats n’ont pas pu être lus. Vérifiez la connexion, puis réessayez.</p>}
      {etat.quoi === 'vu' && <Resume key={etat.eleve.nom} eleve={etat.eleve} voc={voc} />}
    </main>
  )
}

function Resume({ eleve, voc }: { eleve: Eleve; voc: Vocabulaire }) {
  const [periode, setPeriode] = useState(7)
  const [copie, setCopie] = useState(false)
  const s = eleve.donnees
  const { journal } = separerJournal(s.journal ?? {})
  const debut = periode ? jourIso(new Date().setHours(12, 0, 0, 0) - (periode - 1) * 86_400_000) : ''
  const tous = joursDe(s), jours = joursDe(s, debut)
  const exercices = parExercice(jours), erreurs = erreursDe(s, voc, debut)
  const reponses = jours.reduce((t, j) => t + j.reponses, 0)
  const sansDetail = jours.some(j => !j.lignes.length)
  const serie = serieDeJours(Date.now(), journal)
  const copier = async () => {
    const lien = lienParents(eleve.nom)
    if (await copierBientot(Promise.resolve(lien))) { setCopie(true); setTimeout(() => setCopie(false), 2000) } else prompt('Copier le lien :', lien)
  }
  return (
    <>
      <section class="bloc" aria-live="polite">
        <h2>{eleve.nom}</h2>
        <p class="dernier-jour">{tous.length ? <>Dernière utilisation : <b>{dateLongue(tous[0].jour)}</b>{serie > 1 && <> · {serie} jours de révision d’affilée</>}</> : 'Pas encore de réponse enregistrée.'}</p>
        <Calendrier j={Object.fromEntries(tous.map(x => [x.jour, x.reponses]))} />
      </section>
      <div class="segment" role="group" aria-label="Période">
        {PERIODES.map(p => <button aria-pressed={periode === p.jours} onClick={() => setPeriode(p.jours)}>{p.nom}</button>)}
      </div>
      <section class="bloc">
        <h2>Exercices</h2>
        {jours.length === 0
          ? <p class="astuce gauche">Pas d’utilisation {periode ? `ces ${periode} derniers jours` : 'enregistrée'}.</p>
          : <p class="astuce gauche">{nombre(reponses, 'réponse')} en {nombre(jours.length, 'jour')}.</p>}
        {exercices.length > 0 && <Lignes lignes={exercices} />}
      </section>
      {jours.length > 0 && (
        <section class="bloc">
          <h2>Jour par jour</h2>
          {jours.map((j, i) => (
            <details class="jour-eleve" open={i === 0}>
              <summary><b>{dateLongue(j.jour)}</b> <span>{nombre(j.reponses, 'réponse')}</span></summary>
              {j.lignes.length ? <Lignes lignes={j.lignes} /> : <p class="astuce gauche">Le détail de ce jour-là n’a pas été enregistré.</p>}
            </details>
          ))}
          {sansDetail && <p class="astuce gauche">Le détail par exercice n’existe que depuis la mise à jour de l’appli ; avant, seul le nombre de réponses était compté.</p>}
        </section>
      )}
      <section class="bloc">
        <h2>Encore à revoir</h2>
        {erreurs.length
          ? <ul class="erreurs-suivi">
              {erreurs.map(({ mot: m, suivi }) => (
                <li><span class="combien">{suivi.rates ?? 1}×</span><span class="quoi"><b>{m.det ? `${m.det} ${m.nl}` : m.nl.replace(TROU, '…')}</b> → {m.fr}</span><span class="ou">{apparence(m.matiere).titre} · {nomChapitre(m.chapitre)}</span></li>
              ))}
            </ul>
          : <p class="astuce gauche">Aucune erreur en attente sur cette période.</p>}
      </section>
      <p class="astuce gauche">Les réponses arrivent ici moins d’une minute après l’exercice, si l’appareil de l’enfant est connecté.</p>
      <button class="second copier-parents" onClick={copier}>{copie ? <><Check size={16} strokeWidth={2.4} aria-hidden="true" /> Lien copié</> : <><Users size={16} strokeWidth={2} aria-hidden="true" /> Copier le lien de cette page</>}</button>
    </>
  )
}
