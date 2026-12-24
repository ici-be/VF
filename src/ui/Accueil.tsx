import { useEffect, useRef, useState } from 'preact/hooks'
import { contenu, type Vocabulaire } from '../lib/mots'
import { NavHaut } from './Navigation'
import {
  EXERCICES, aReviser, bornesPages, chapitreSeul, cleChapitre, exercice, motsChoisis, SEP, tailleSerie,
  type ExerciceId, type Ordre, type Reglages, type Sens,
} from '../lib/reglages'
import type { Chargement } from './App'
import { apparence, langueMatiere } from '../lib/apparence'
import { recordDeJours, RECOMPENSES } from '../lib/progression'
import { lire, ecrire } from '../lib/stockage'
import { confettis } from '../lib/confettis'
import { SURPRISES, interrompre, surprendre } from '../lib/surprises'
import type { Vue } from './Liste'
import { nombre } from '../lib/texte'
import { interroDe } from '../lib/interro'
import { BoutonUtilisateur } from './Utilisateur'
import { TEMPS } from '../lib/conjugaison'
import { IconeExercice } from './icones'
import { ArrowRight, CalendarCheck, CloudOff, Play, Volume2, VolumeX } from 'lucide-preact'
import { ChoixMatieres } from './ChoixMatieres'
import { DateInterro, Pages } from './ChapitreSeul'
import { CopierLien } from './CopierLien'
import { Scene } from './Scene'
import { sauter } from '../lib/mascottes'
import { Logo, MotExemple } from './Marque'

export { nomChapitre } from './Matieres'
import { nomChapitre, NomsMatieres } from './Matieres'
import { leconsDe } from '../lib/lecons'
import { CasterLecon, Telecommande } from './Telecommande'

// les exercices les plus utiles d'abord ; les jeux, de/het et l'oral à part ; le reste (propre à une matière) dans « Spécial »
const REVISER: ExerciceId[] = ['defilement', 'qcm', 'ecrit', 'definitions', 'questions', 'trous', 'dictee']
const AUTRES: ExerciceId[] = ['motscroises', 'dehet', 'oral']
type Onglet = 'reviser' | 'special' | 'autres'
const ONGLETS: { id: Onglet; nom: string; court: string; ids: ExerciceId[] }[] = [
  { id: 'reviser', nom: 'Réviser', court: 'Réviser', ids: REVISER },
  { id: 'special', nom: 'Spécial', court: 'Spécial', ids: [] },
  { id: 'autres', nom: 'Jeux et autres', court: 'Autres', ids: AUTRES },
]

export const SENS: { id: Sens; nom: string }[] = [
  { id: 'nl-fr', nom: 'NL → FR' },
  { id: 'fr-nl', nom: 'FR → NL' },
  { id: 'mix', nom: 'Mélangé' },
]
/** les nombres : on passe des chiffres aux lettres néerlandaises, ou l'inverse */
const SENS_NOMBRES: Record<Sens, string> = { 'nl-fr': 'Lettres → chiffres', 'fr-nl': 'Chiffres → lettres', mix: 'Mélangé' }
const nomSens = (s: Sens, ex: ExerciceId) => (ex === 'getallen' ? SENS_NOMBRES[s] : SENS.find(x => x.id === s)!.nom)
const NOMBRES = [10, 20, 30, 0]
const ORDRES: { id: Ordre; nom: string; aide: string }[] = [
  { id: 'fragiles', nom: 'À revoir', aide: 'Les mots ratés ou pas encore sus d’abord' },
  { id: 'hasard', nom: 'Au hasard', aide: 'Des mots tirés au hasard' },
  { id: 'tableau', nom: 'Dans l’ordre', aide: 'Dans l’ordre du tableau' },
]

/** Ce qu'on compte : « mot », « question », « calcul »… */
const uniteDe = (ex: ReturnType<typeof exercice>) => ex.unite ?? (ex.surQuestions ? 'question' : 'mot')

/** « NL → FR · 20 mots », sous « Commencer » */
export function resume(voc: Vocabulaire, r: Reglages): string {
  const ex = exercice(r.exercice)
  const dispo = aReviser(voc, r, ex).length
  const n = tailleSerie(ex, r, dispo)
  // le sens (NL → FR…) seulement si une matière en néerlandais est choisie : pas en maths, en français, en religion
  const avecSens = ex.avecSens && r.matieres.some(m => langueMatiere(m) === 'nl')
  return [avecSens ? nomSens(r.sens, ex.id) : '', nombre(n, uniteDe(ex))]
    .filter(Boolean).join(' · ')
}

export function dateCourte(ms: number): string {
  return new Date(ms).toLocaleString('fr-BE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

interface Props {
  voc: Vocabulaire
  chargement: Chargement
  actualiser: () => void
  reglages: Reglages
  setReglages: (r: Reglages) => void
  lancer: () => void
  liste: (vue: Vue | 'interro') => void
  /** la page de suivi */
  suivi: () => void
  /** « Réviser aujourd'hui » : la séance du jour, toutes matières confondues */
  reviserAujourdhui: () => void
  nbDuJour: number
}

function useLarge(): boolean {
  const requete = '(min-width: 1000px)'
  const [large, setLarge] = useState(() => matchMedia(requete).matches)
  useEffect(() => {
    const m = matchMedia(requete)
    const f = () => setLarge(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  return large
}

export function Accueil({ voc, chargement, actualiser, reglages: r, setReglages, lancer, liste, suivi, reviserAujourdhui, nbDuJour }: Props) {
  const large = useLarge()
  const maj = (p: Partial<Reglages>) => setReglages({ ...r, ...p })
  const ex = exercice(r.exercice)
  const choisis = motsChoisis(voc, r)
  const dispo = aReviser(voc, r, ex).length
  const unite = uniteDe(ex)
  // la conjugaison et les nombres n'existent que dans Nederlands : leurs exercices n'apparaissent que si cette matière est choisie
  // le sens NL → FR n'a de sens que pour une matière en néerlandais
  const avecSens = r.matieres.some(n => langueMatiere(n) === 'nl')
  const avecNederlands = voc.matieres.some(m => r.matieres.includes(m.nom) && m.mots.some(x => x.verbe || x.getal !== undefined))
  // un exercice de Nederlands choisi alors que Nederlands ne l'est plus : on passe au QCM
  // un exercice fabriqué pour une matière (Eeuwen, calcul, natures) : seulement si elle est choisie
  const pourLesMatieres = (e: typeof ex) => !e.pourMatiere || r.matieres.some(n => e.pourMatiere!.test(n))
  useEffect(() => { if ((ex.nederlands && !avecNederlands) || !pourLesMatieres(ex)) maj({ exercice: 'qcm' }) }, [ex.nederlands, avecNederlands, ex.id, r.matieres.join('|')])
  // les exercices en trois onglets : Réviser, Spécial (ceux d'une matière, s'il y en a), Jeux et autres
  const proposes = EXERCICES.filter(e => (!e.nederlands || avecNederlands) && pourLesMatieres(e))
  const onglets = ONGLETS
    .map(o => ({ ...o, exercices: o.id === 'special' ? proposes.filter(e => !REVISER.includes(e.id) && !AUTRES.includes(e.id)) : o.ids.map(exercice).filter(e => proposes.includes(e)) }))
    .filter(o => o.exercices.length > 0)
  // « Spécial Nederlands » si une seule matière choisie a des exercices à elle
  const avecSpeciaux = voc.matieres.filter(m => r.matieres.includes(m.nom)
    && proposes.some(e => (e.nederlands && m.mots.some(x => x.verbe || x.getal !== undefined)) || e.pourMatiere?.test(m.nom)))
  const [ongletChoisi, setOnglet] = useState<Onglet | null>(null)
  const ongletActif = onglets.find(o => o.id === ongletChoisi) ?? onglets.find(o => o.exercices.includes(ex)) ?? onglets[0]
  // les onglets au clavier : ← → (et Début, Fin) passent de l'un à l'autre
  const auClavier = (e: KeyboardEvent) => {
    const i = onglets.indexOf(ongletActif), n = onglets.length
    const vers = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key]
    if (vers === undefined) return
    e.preventDefault()
    setOnglet(onglets[vers].id)
    document.getElementById(`onglet-${onglets[vers].id}`)?.focus()
  }
  // une récompense gagnée (série de jours) : annoncée une fois, avec des confettis et la surprise jouée
  const [nouvelle, setNouvelle] = useState<typeof RECOMPENSES[number] | null>(null)
  useEffect(() => {
    const vues = lire<number[]>('recompenses-vues', [])
    const r2 = RECOMPENSES.find(x => recordDeJours() >= x.jours && !vues.includes(x.jours))
    if (!r2) return
    ecrire('recompenses-vues', [...vues, r2.jours])
    setNouvelle(r2)
    confettis(120)
    setTimeout(() => {
      const svg = [...document.querySelectorAll<SVGSVGElement>('.reprendre svg.mascotte')].find(x => x.getBoundingClientRect().width > 0)
      const surprise = SURPRISES.find(x => x.id === r2.surprise)
      if (svg && surprise) { interrompre(svg); surprendre(svg, surprise) }
    }, 1200)
  }, [])

  // la mascotte d'une matière qu'on vient de choisir reçoit le flambeau : petit saut dans son médaillon
  const avant = useRef(r.matieres)
  useEffect(() => {
    const nouvelles = r.matieres.filter(n => !avant.current.includes(n))
    avant.current = r.matieres
    for (const n of nouvelles) {
      const el = [...document.querySelectorAll<HTMLElement>('.matiere')].find(t => t.dataset.matiere === n)?.querySelector('.medaillon')
      if (el) sauter(el, 1, false)
    }
  }, [r.matieres.join('|')])

  // « Commencer » : la mascotte saute de joie, puis la série démarre (pendant la réception)
  const commencer = () => {
    const visibles = [...document.querySelectorAll<HTMLElement>('.reprendre .acteur')].filter(el => el.offsetParent !== null)
    if (!visibles.length || matchMedia('(prefers-reduced-motion: reduce)').matches) { lancer(); return }
    visibles.forEach(el => sauter(el))
    setTimeout(lancer, 600)
  }

  // un nouveau choix de matières ou de chapitres où l'exercice choisi n'a rien (Religion et ses seules questions,
  // Français et le QCM) :
  // on passe au QCM s'il trouve de quoi réviser, sinon au premier exercice qui en trouve
  const avecChoix = (p: Partial<Reglages>) => {
    const r2 = { ...r, ...p }
    if (aReviser(voc, r2).length > 0) return maj(p)
    const ex2 = [exercice('qcm'), ...EXERCICES].find(e => !e.jeu && aReviser(voc, r2, e).length > 0)
    maj(ex2 ? { ...p, exercice: ex2.id } : p)
  }
  // un clic choisit cette matière seule ; « + » l'ajoute aux autres, « − » la retire
  const choisirMatiere = (nom: string) => avecChoix({ matieres: [nom] })
  const ajouterMatiere = (nom: string) => avecChoix({ matieres: [...r.matieres, nom] })
  const retirerMatiere = (nom: string) => { if (r.matieres.length > 1) avecChoix({ matieres: r.matieres.filter(m => m !== nom) }) }
  const basculerChapitre = (cle: string) =>
    avecChoix({ chapitres: r.chapitres.includes(cle) ? r.chapitres.filter(c => c !== cle) : [...r.chapitres, cle] })
  const tousChapitres = (matiere: string) => avecChoix({ chapitres: r.chapitres.filter(c => !c.startsWith(matiere + SEP)) })
  // un seul chapitre choisi : on peut n'en garder que quelques pages (la prochaine interro)
  const seul = chapitreSeul(voc, r)
  const bornes = seul && bornesPages(voc, seul.matiere, seul.chapitre)

  const blocChapitres = (
      <section class="bloc">
        <h2>Chapitres</h2>
        {voc.matieres.filter(m => r.matieres.includes(m.nom)).map(m => {
          const coches = r.chapitres.filter(c => c.startsWith(m.nom + SEP))
          const a = apparence(m.nom)
          // les chapitres d'une matière dans sa couleur (celle de sa carte dans « Matière »)
          return (
            <div class={`chapitres-matiere ${a.mascotte ? `teinte-${a.mascotte}` : ''}`}>
              {r.matieres.length > 1 && <p class="sous">{a.titre}</p>}
              <div class="puces">
                <button class="puce" aria-pressed={coches.length === 0} onClick={() => tousChapitres(m.nom)}>Tous</button>
                {m.chapitres.map(c => {
                  const cle = cleChapitre(m.nom, c)
                  const interro = interroDe(cle)
                  return (
                    <button class="puce" aria-pressed={coches.includes(cle)} onClick={() => basculerChapitre(cle)}>
                      {nomChapitre(c)} {interro && <span class="tag-interro" title="Date de l’interro">{interro.date.slice(8)}/{interro.date.slice(5, 7)}</span>} <span class="n">{contenu(m).filter(x => x.chapitre === c).length}</span>
                    </button>
                  )
                })}
              </div>
              {leconsDe(m.nom).length > 0 && (
                <div class="lecons">
                  {leconsDe(m.nom).map(l => (
                    <a class="lecon" href={l.url}><Play size={16} aria-hidden="true" /> Leçon animée <span class="n">{nomChapitre(l.chapitre)} · p. {l.pages}</span></a>
                  ))}
                  {leconsDe(m.nom).map(l => <CasterLecon key={l.url} url={l.url} />)}
                  <Telecommande />
                </div>
              )}
              {seul?.matiere === m.nom && bornes && <Pages cle={seul.cle} bornes={bornes} r={r} maj={maj} n={dispo} unite={unite} />}
              {seul?.matiere === m.nom && <DateInterro key={seul.cle} cle={seul.cle} pages={r.pages[seul.cle]} change={() => maj({})} />}
            </div>
          )
        })}
      </section>
  )
  const blocReglages = (
      <section class="bloc reglages-bloc">
        <h2>Réglages</h2>
        <div class="reglages">
          {/* combien de mots, et lesquels (avec les chapitres, c'est le choix des mots à réviser) */}
          <div class="reglage">
            <span class="lbl">Combien</span>
            <div class="segment" role="group" aria-label={`Combien de ${unite}s ?`}>
              {/* un exercice fabriqué invente ses questions : pas de « Tous » (20 par défaut) */}
              {NOMBRES.filter(n => n > 0 || !ex.pourMatiere).map(n => <button aria-pressed={r.nombre === n || (!r.nombre && !!ex.pourMatiere && n === 20)} onClick={() => maj({ nombre: n })} title={n ? nombre(n, unite) : `Tous les ${unite}s`}>{n ? nombre(n, unite) : 'Tous'}</button>)}
            </div>
          </div>
          <div class="reglage">
            <span class="lbl">Lesquels</span>
            <div class="segment" role="group" aria-label={`Quels ${unite}s ?`}>
              {ORDRES.map(o => <button aria-pressed={r.ordre === o.id} onClick={() => maj({ ordre: o.id })} title={o.aide}>{o.nom}</button>)}
            </div>
          </div>
          {ex.avecSens && avecSens && (
            <div class="reglage">
              <span class="lbl">Sens</span>
              <div class="segment">
                {SENS.map(s => <button aria-pressed={r.sens === s.id} onClick={() => maj({ sens: s.id })}>{nomSens(s.id, ex.id)}</button>)}
              </div>
            </div>
          )}
          {ex.avecTemps && (
            <div class="reglage">
              <span class="lbl">Temps</span>
              <div class="segment">
                {TEMPS.map(t => <button aria-pressed={r.temps === t.id} onClick={() => maj({ temps: t.id })} title={t.aide}>{t.nom}</button>)}
                <button aria-pressed={r.temps === 'mix'} onClick={() => maj({ temps: 'mix' })}>Mélangés</button>
              </div>
            </div>
          )}
          {ex.avecRepondre && (
            <div class="reglage">
              <span class="lbl">Réponse</span>
              <div class="segment">
                <button aria-pressed={r.repondre === 'choix'} onClick={() => maj({ repondre: 'choix' })}>Choisir parmi 4</button>
                <button aria-pressed={r.repondre === 'ecrit'} onClick={() => maj({ repondre: 'ecrit' })}>{ex.surQuestions ? 'Dans ma tête' : 'Écrire le mot'}</button>
              </div>
            </div>
          )}
          {ex.avecVitesse && (
            <div class="reglage">
              <label for="delai">Réflexion <span class="valeur">{r.delai} s</span></label>
              <input id="delai" type="range" min="1" max="15" step="1" value={r.delai}
                onInput={e => maj({ delai: Number((e.target as HTMLInputElement).value) })} />
            </div>
          )}
          {/* la voix se coupe avec le bouton du son, en haut à droite pendant l'exercice */}
          {(r.exercice === 'ecrit' || r.exercice === 'dictee' || (r.exercice === 'definitions' && r.repondre === 'ecrit')) && (
            <div class="reglage">
              <label class="case"><input id="article" type="checkbox" checked={r.exigerArticle} onChange={e => maj({ exigerArticle: (e.target as HTMLInputElement).checked })} /> Exiger l’article (de / het)</label>
            </div>
          )}
        </div>
      </section>
  )

  return (
    <main class={`page accueil ${nbDuJour > 0 ? 'a-reviser' : ''}`}>
      <div class="haut">
      <header class="entete">
        <Logo />
        <div class="marque">
          <h1>Woord<span class="nl">jes</span></h1>
          <MotExemple mots={choisis} />
        </div>
        <NavHaut voc={voc} nbDuJour={nbDuJour} aller={{ accueil: () => {}, reviser: reviserAujourdhui, nouveaux: () => liste('nouveaux'), mots: () => liste('tous'), suivi }} />
        <div class="ronds-entete">
          {/* l'utilisateur (son initiale) : ses exercices le suivent d'un appareil à l'autre */}
          <BoutonUtilisateur />
          {/* le son des exercices, à couper ou remettre avant de commencer (le même bouton qu'en exercice) */}
          <button class="icone son-accueil" onClick={() => maj({ voix: !r.voix })} aria-pressed={r.voix}
            title={r.voix ? 'Couper le son des exercices' : 'Remettre le son des exercices'} aria-label={r.voix ? 'Couper le son des exercices' : 'Remettre le son des exercices'}>
            {r.voix ? <Volume2 size={20} strokeWidth={2.2} /> : <VolumeX size={20} strokeWidth={2.2} />}
          </button>
        </div>
      </header>
      {/* la mise à jour des mots ne se voit que si elle traîne (fin trait en haut) ou échoue (pastille) ; la date est dans Suivi */}
      {chargement.etat === 'chargement' && <div class="chargement-mots" role="status" aria-label="Mise à jour des mots" />}
      {chargement.etat === 'hors-ligne' && (
        <p class="hors-ligne" role="status" title={`${chargement.message} Copie du ${dateCourte(voc.misAJour)} utilisée.`}>
          <CloudOff size={15} strokeWidth={2} aria-hidden="true" />Hors ligne
          <button onClick={actualiser}>Réessayer</button>
        </p>
      )}
      </div>

      {nouvelle && (
        <div class="bandeau-recompense" role="status">
          <span><b>Nouvelle surprise gagnée : {nouvelle.nom} !</b> {nouvelle.jours} jours de révision d’affilée. {nouvelle.texte}</span>
          <button class="icone" onClick={() => setNouvelle(null)} aria-label="Fermer">✕</button>
        </div>
      )}
      {/* téléphone : la révision du jour est l'action principale tant qu'il en reste (sur ordinateur, elle est dans l'en-tête) */}
      {nbDuJour > 0 && (
        <button class="go jour-accueil" onClick={reviserAujourdhui}>
          <CalendarCheck size={20} strokeWidth={2} aria-hidden="true" />Réviser aujourd’hui <span class="n">{nombre(nbDuJour, 'carte')}</span>
        </button>
      )}
      <section class="reprendre" aria-label="Exercice choisi">
        <Scene matieres={r.matieres} />
        <Scene matieres={r.matieres} petit />
        <div class="resume">
          <p class="titre"><IconeExercice id={ex.id} taille={22} />{ex.nom}{ex.beta && <span class="beta">bêta</span>}<CopierLien r={r} /></p>
          {/* plusieurs matières : une par ligne, sans la description ; le sens et le nombre sont dans le bouton */}
          <p class={`detail ${r.matieres.length > 1 ? 'plusieurs' : ''}`}><NomsMatieres voc={voc} r={r} aLaLigne /></p>
          {/* rien à réviser : l'explication prend la place de la description, sans décaler la page */}
          {dispo === 0
            ? <p class="description-exercice alerte" role="status">Rien à réviser avec ce choix : il faut {{ dehet: 'des noms avec de/het', definitions: 'des mots avec une définition', trous: 'des mots avec un exemple', conjugaison: 'le chapitre Conjugaison de Nederlands', primitifs: 'le chapitre Conjugaison de Nederlands', interrogatif: 'le chapitre Conjugaison de Nederlands', getallen: 'la matière Nederlands', questions: 'des questions de cours (onglet « Vragen » du tableau)' }[ex.id as string] ?? 'des mots'}.</p>
            : r.matieres.length === 1 && <p class="description-exercice">{ex.description}</p>}
        </div>
        <button class="go lancer" onClick={commencer} disabled={dispo === 0}>
          <span class="textes">
            <span class="titre-bouton">Commencer</span>
            <span class="sous-bouton">{resume(voc, r)}</span>
          </span>
          <span class="fleche" aria-hidden="true"><ArrowRight size={20} strokeWidth={2.4} /></span>
        </button>
      </section>

      {/* grand écran : matière à gauche ; exercice, chapitres, mots et réglages à droite ;
          téléphone : dans l'ordre de lecture (matière, chapitres, mots, exercice, réglages) */}
      <div class="accueil-corps">
        <div class="col-choix">
      <section class="bloc">
        <h2>Matière <span class="indice-titre">+ pour en réviser plusieurs</span></h2>
        <ChoixMatieres voc={voc} choisies={r.matieres} choisir={choisirMatiere} ajouter={ajouterMatiere} retirer={retirerMatiere} />
        <p class="astuce gauche astuce-matiere">Un clic choisit la matière. <b>+</b> pour réviser plusieurs matières ensemble.</p>
      </section>
      {!large && blocChapitres}
        </div>
        <div class="col-exercice">
      <section class="bloc">
        <h2>Exercice</h2>
        <div class="onglets" role="tablist" aria-label="Familles d'exercices" onKeyDown={auClavier}>
          {onglets.map(o => (
            <button role="tab" id={`onglet-${o.id}`} class="onglet" aria-selected={o === ongletActif} aria-controls="exercices" tabIndex={o === ongletActif ? 0 : -1} onClick={() => setOnglet(o.id)}>
              {o.id === 'special'
                ? <><span class="long">Spécial{avecSpeciaux.length === 1 && ` ${apparence(avecSpeciaux[0].nom).titre}`}</span><span class="court">Spécial</span></>
                : <><span class="long">{o.nom}</span><span class="court">{o.court}</span></>}
              {o !== ongletActif && o.exercices.includes(ex) && <span class="point" title="L'exercice choisi est ici" />}
            </button>
          ))}
        </div>
        <div class="tuiles" role="tabpanel" id="exercices" aria-labelledby={`onglet-${ongletActif.id}`}>
          {ongletActif.exercices.map(e => {
            const n = aReviser(voc, r, e).length
            return (
              <button class="tuile" aria-pressed={r.exercice === e.id} onClick={() => maj({ exercice: e.id })} disabled={n === 0}
                title={n === 0 ? `${e.description} (rien à réviser avec ce choix de matière et de chapitres)` : e.description}>
                <IconeExercice id={e.id} />
                <b>{e.nom}{e.beta && <span class="beta">bêta</span>}</b>
              </button>
            )
          })}
        </div>
      </section>
      {/* les réglages en bas, sous l'exercice (et les chapitres sur grand écran) */}
      {large && blocChapitres}
      {blocReglages}
        </div>
      </div>
    </main>
  )
}
