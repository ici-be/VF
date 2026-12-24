import { useEffect, useRef, useState } from 'preact/hooks'
import { contenu, type Vocabulaire } from '../lib/mots'
import { NavHaut } from './Navigation'
import {
  EXERCICES, aReviser, bornesPages, chapitreSeul, cleChapitre, exercice, SEP, tailleSerie,
  type ExerciceId, type Ordre, type Reglages, type Sens,
} from '../lib/reglages'
import type { Chargement } from './App'
import type { ComponentChildren } from 'preact'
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
import { ArrowLeft, ArrowRight, CalendarCheck, CloudOff, Play, Volume2, VolumeX } from 'lucide-preact'
import { ChoixMatieres } from './ChoixMatieres'
import { DateInterro, Pages } from './ChapitreSeul'
import { CopierLien } from './CopierLien'
import { Scene } from './Scene'
import { sauter } from '../lib/mascottes'
import { Logo } from './Marque'
import { Semaine } from './Semaine'
import { useLarge } from '../lib/ecran'

export { nomChapitre } from './Matieres'
import { nomChapitre } from './Matieres'
import { leconsDe } from '../lib/lecons'
import { CasterLecon, Telecommande } from './Telecommande'

// les exercices les plus utiles d'abord ; les jeux, de/het et l'oral à part ; le reste (propre à une matière) dans « Spécial »
const REVISER: ExerciceId[] = ['defilement', 'qcm', 'ecrit', 'definitions', 'questions', 'trous', 'dictee']
const AUTRES: ExerciceId[] = ['motscroises', 'dehet', 'oral']
/** Sous le nom de l'exercice, sur ordinateur : en quoi il consiste, en quelques mots (la description complète est dans l'infobulle). */
const AIDES: Record<ExerciceId, string> = {
  defilement: 'Je réponds dans ma tête', qcm: 'Une réponse parmi quatre', ecrit: 'Je tape la traduction', definitions: 'De la définition au mot',
  questions: 'Comme à l’interro', trous: 'Je complète la phrase', dictee: 'J’écoute et j’écris',
  motscroises: 'La grille à remplir', dehet: 'Trouver l’article', oral: 'Je réponds au micro',
  conjugaison: 'À toutes les personnes', primitifs: 'komen, kwam, gekomen', interrogatif: 'Slaap jij?', getallen: 'En lettres ou en chiffres',
  eeuwen: 'De l’année au siècle', bronnen: 'Classer une source', calcul: 'Toujours de nouveaux calculs', natures: 'Nom, verbe, pronom…',
  voornaamwoorden: 'hij of hem, zijn of haar', aimer: 'houden van, lusten, graag', woordvolgorde: 'L’ordre dans la phrase', meervoud: 'Mettre au pluriel',
}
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
  /** téléphone : 'matiere' (choisir la matière) puis 'exercice' (l'exercice et les chapitres) ; sur ordinateur, tout est sur une page */
  etape?: 'matiere' | 'exercice'
  versExercice?: () => void
  versMatieres?: () => void
}

/** Un réglage : une liste déroulante, dans le bandeau de la matière. */
function Choisir({ nom, valeur, options, change }: { nom: string; valeur: string | number; options: { v: string | number; t: string; aide?: string }[]; change: (v: string) => void }) {
  return (
    <select class="reglage" aria-label={nom} title={nom} value={String(valeur)} onChange={e => change((e.target as HTMLSelectElement).value)}>
      {options.map(o => <option value={String(o.v)} title={o.aide}>{o.t}</option>)}
    </select>
  )
}

export function Accueil({ voc, chargement, actualiser, reglages: r, setReglages, lancer, liste, suivi, reviserAujourdhui, nbDuJour, etape = 'matiere', versExercice = () => {}, versMatieres = () => {} }: Props) {
  const large = useLarge()
  // « Combiner » : chaque clic ajoute ou retire une matière, au lieu d'en changer
  const [combiner, setCombiner] = useState(false)
  const maj = (p: Partial<Reglages>) => setReglages({ ...r, ...p })
  const ex = exercice(r.exercice)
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
  // un clic choisit cette matière seule (et passe à l'exercice, sur téléphone) ; en combinant, il l'ajoute ou la retire
  const clicMatiere = (nom: string) => {
    if (!combiner) {
      avecChoix({ matieres: [nom] })
      if (!large) versExercice()
    } else if (!r.matieres.includes(nom)) avecChoix({ matieres: [...r.matieres, nom] })
    else if (r.matieres.length > 1) avecChoix({ matieres: r.matieres.filter(m => m !== nom) })
  }
  const basculerChapitre = (cle: string) =>
    avecChoix({ chapitres: r.chapitres.includes(cle) ? r.chapitres.filter(c => c !== cle) : [...r.chapitres, cle] })
  const tousChapitres = (matiere: string) => avecChoix({ chapitres: r.chapitres.filter(c => !c.startsWith(matiere + SEP)) })
  // un seul chapitre choisi : on peut n'en garder que quelques pages (la prochaine interro)
  const seul = chapitreSeul(voc, r)
  const bornes = seul && bornesPages(voc, seul.matiere, seul.chapitre)

  const blocChapitres = (
      <section class="bloc chapitres">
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
  // les réglages de l'exercice, dans le bandeau de la matière
  const nombres = NOMBRES.filter(n => n > 0 || !ex.pourMatiere)   // un exercice fabriqué invente ses questions : pas de « Tous » (20 par défaut)
  const reglages = (
    <div class="reglages" role="group" aria-label="Réglages">
      <Choisir nom={`Combien de ${unite}s`} valeur={!r.nombre && ex.pourMatiere ? 20 : r.nombre} options={nombres.map(n => ({ v: n, t: n ? nombre(n, unite) : 'Tous' }))} change={v => maj({ nombre: Number(v) })} />
      <Choisir nom={`Quels ${unite}s`} valeur={r.ordre} options={ORDRES.map(o => ({ v: o.id, t: o.nom, aide: o.aide }))} change={v => maj({ ordre: v as Ordre })} />
      {ex.avecSens && avecSens && <Choisir nom="Sens" valeur={r.sens} options={SENS.map(x => ({ v: x.id, t: nomSens(x.id, ex.id) }))} change={v => maj({ sens: v as Sens })} />}
      {ex.avecTemps && <Choisir nom="Temps" valeur={r.temps} options={[...TEMPS.map(t => ({ v: t.id, t: t.nom, aide: t.aide })), { v: 'mix', t: 'Temps mélangés' }]} change={v => maj({ temps: v as Reglages['temps'] })} />}
      {ex.avecRepondre && <Choisir nom="Réponse" valeur={r.repondre} options={[{ v: 'choix', t: 'Choisir parmi 4' }, { v: 'ecrit', t: ex.surQuestions ? 'Dans ma tête' : 'Écrire le mot' }]} change={v => maj({ repondre: v as Reglages['repondre'] })} />}
      {ex.avecVitesse && <Choisir nom="Temps de réflexion" valeur={r.delai} options={Array.from({ length: 15 }, (_, i) => ({ v: i + 1, t: `${i + 1} s de réflexion` }))} change={v => maj({ delai: Number(v) })} />}
      {/* la voix se coupe avec le bouton du son, en haut à droite pendant l'exercice */}
      {(r.exercice === 'ecrit' || r.exercice === 'dictee' || (r.exercice === 'definitions' && r.repondre === 'ecrit')) && (
        <label class="reglage case"><input id="article" type="checkbox" checked={r.exigerArticle} onChange={e => maj({ exigerArticle: (e.target as HTMLInputElement).checked })} /> Exiger de / het</label>
      )}
    </div>
  )

  // la matière choisie, en grand : une par son nom, deux par leurs deux noms, davantage par leur nombre
  const noms = r.matieres.map(n => apparence(n))
  const teinte = noms[0]?.mascotte ? `teinte-${noms[0].mascotte}` : ''
  const titre = noms.length > 2 ? `${noms.length} matières` : noms.map(a => a.titre).join(' + ')
  const chapitresChoisis = voc.matieres.filter(m => r.matieres.includes(m.nom)).flatMap(m => m.chapitres.filter(c => r.chapitres.includes(cleChapitre(m.nom, c)))).map(nomChapitre)
  const precision = chapitresChoisis.length === 1 ? chapitresChoisis[0] : chapitresChoisis.length > 1 ? `${chapitresChoisis.length} chapitres`
    : noms.length > 1 ? noms.map(a => a.titre).join(', ') : ''
  const rien = dispo === 0 && (
    <p class="alerte" role="status">Rien à réviser avec ce choix : il faut {{ dehet: 'des noms avec de/het', definitions: 'des mots avec une définition', trous: 'des mots avec un exemple', conjugaison: 'le chapitre Conjugaison de Nederlands', primitifs: 'le chapitre Conjugaison de Nederlands', interrogatif: 'le chapitre Conjugaison de Nederlands', getallen: 'la matière Nederlands', questions: 'des questions de cours (onglet « Vragen » du tableau)' }[ex.id as string] ?? 'des mots'}.</p>
  )
  const boutonCommencer = (
    <button class="go lancer" onClick={commencer} disabled={dispo === 0} title={resume(voc, r)}>Commencer<ArrowRight size={24} strokeWidth={2.4} aria-hidden="true" /></button>
  )
  const bandeau = (
    <section class={`reprendre ${teinte}`} aria-label="Série choisie">
      {!large && <button class="rond retour" onClick={versMatieres} aria-label="Retour aux matières"><ArrowLeft size={22} aria-hidden="true" /></button>}
      <div class="resume">
        <h2>{titre}</h2>
        <p class="detail"><b>{ex.nom}</b>{ex.beta && <span class="beta">bêta</span>}{precision && <span class="precision">{precision}</span>}<CopierLien r={r} /></p>
        {rien}
      </div>
      <Scene matieres={r.matieres} petit={!large} />
      {reglages}
      {large && boutonCommencer}
    </section>
  )
  const blocExercices = (
    <section class="bloc exercices">
      <div class="titre-onglets">
        <h2>Exercice</h2>
        <div class="onglets" role="tablist" aria-label="Familles d'exercices" onKeyDown={auClavier}>
          {onglets.map(o => (
            <button role="tab" id={`onglet-${o.id}`} class="onglet" aria-selected={o === ongletActif} aria-controls="exercices" tabIndex={o === ongletActif ? 0 : -1} onClick={() => setOnglet(o.id)}>
              {!large ? o.court : o.id === 'special' && avecSpeciaux.length === 1 ? `Spécial ${apparence(avecSpeciaux[0].nom).titre}` : o.nom}
              {o !== ongletActif && o.exercices.includes(ex) && <span class="point" title="L'exercice choisi est ici" />}
            </button>
          ))}
        </div>
      </div>
      <div class="tuiles" role="tabpanel" id="exercices" aria-labelledby={`onglet-${ongletActif.id}`}>
        {ongletActif.exercices.map(e => {
          const n = aReviser(voc, r, e).length
          return (
            <button class="tuile" aria-pressed={r.exercice === e.id} onClick={() => maj({ exercice: e.id })} disabled={n === 0}
              title={n === 0 ? `${e.description} (rien à réviser avec ce choix de matière et de chapitres)` : e.description}>
              <IconeExercice id={e.id} taille={26} />
              <span><b>{e.nom}{e.beta && <span class="beta">bêta</span>}</b><span class="aide">{AIDES[e.id]}</span></span>
            </button>
          )
        })}
      </div>
    </section>
  )

  const marque = (enfants?: ComponentChildren) => <header class="marque"><Logo /><h1>Woordjes</h1>{enfants}</header>
  const ronds = (
    <div class="ronds">
      {/* le son des exercices, à couper ou remettre avant de commencer (le même bouton qu'en exercice) */}
      <button class="rond son-accueil" onClick={() => maj({ voix: !r.voix })} aria-pressed={r.voix}
        title={r.voix ? 'Couper le son des exercices' : 'Remettre le son des exercices'} aria-label={r.voix ? 'Couper le son des exercices' : 'Remettre le son des exercices'}>
        {r.voix ? <Volume2 size={21} aria-hidden="true" /> : <VolumeX size={21} aria-hidden="true" />}
      </button>
      {/* l'utilisateur (son initiale) : ses exercices le suivent d'un appareil à l'autre */}
      <BoutonUtilisateur />
    </div>
  )
  const messages = <>
    {/* la mise à jour des mots ne se voit que si elle traîne (fin trait en haut) ou échoue (pastille) ; la date est dans Suivi */}
    {chargement.etat === 'chargement' && <div class="chargement-mots" role="status" aria-label="Mise à jour des mots" />}
    {chargement.etat === 'hors-ligne' && (
      <p class="hors-ligne" role="status" title={`${chargement.message} Copie du ${dateCourte(voc.misAJour)} utilisée.`}>
        <CloudOff size={15} strokeWidth={2} aria-hidden="true" />Hors ligne
        <button onClick={actualiser}>Réessayer</button>
      </p>
    )}
    {nouvelle && (
      <div class="bandeau-recompense" role="status">
        <span><b>Nouvelle surprise gagnée : {nouvelle.nom} !</b> {nouvelle.jours} jours de révision d’affilée. {nouvelle.texte}</span>
        <button class="icone" onClick={() => setNouvelle(null)} aria-label="Fermer">✕</button>
      </div>
    )}
  </>
  const matieres = (montrerChoix: boolean) => <ChoixMatieres voc={voc} choisies={r.matieres} montrerChoix={montrerChoix} clic={clicMatiere} />

  // ordinateur : les matières à gauche ; à droite, la série choisie, l'exercice et les chapitres
  if (large) return (
    <div class={`accueil large ${teinte}`}>
      <aside>
        {marque()}
        <nav aria-label="Matières">{matieres(true)}</nav>
        <button class="combiner" aria-pressed={combiner} onClick={() => setCombiner(c => !c)}>{combiner ? 'Terminé' : 'Combiner des matières'}</button>
        <Semaine />
      </aside>
      <main>
        <div class="haut">
          {nbDuJour > 0 && (
            <button class="jour-accueil" onClick={reviserAujourdhui} title="Une séance courte, toutes matières : ce qui est à revoir aujourd’hui et les erreurs récentes">
              <CalendarCheck size={20} strokeWidth={2} aria-hidden="true" />Réviser aujourd’hui, {nombre(nbDuJour, 'carte')}
            </button>
          )}
          <NavHaut voc={voc} aller={{ nouveaux: () => liste('nouveaux'), mots: () => liste('tous'), suivi }} />
          {ronds}
        </div>
        {messages}
        {bandeau}
        {blocExercices}
        {blocChapitres}
      </main>
    </div>
  )

  // téléphone, deuxième écran : l'exercice et les chapitres, « Commencer » toujours en bas
  if (etape === 'exercice') return (
    <main class={`accueil preparer ${teinte}`}>
      {bandeau}
      {blocExercices}
      {blocChapitres}
      <div class="bas-commencer">{boutonCommencer}</div>
    </main>
  )

  // téléphone, premier écran : la révision du jour (ou reprendre où on en était), la semaine, les matières
  return (
    <main class="accueil matieres-accueil">
      {marque(ronds)}
      {messages}
      <section class="jour-carte reprendre" aria-label={nbDuJour > 0 ? 'Aujourd’hui' : 'Reprendre'}>
        <Scene matieres={r.matieres.slice(0, 1)} petit />
        {nbDuJour > 0
          ? <><h2>Aujourd’hui</h2><p>{nombre(nbDuJour, 'carte')} à revoir</p>
              <button class="go jour-accueil" onClick={reviserAujourdhui} aria-label={`Réviser aujourd’hui, ${nombre(nbDuJour, 'carte')}`}>Réviser<ArrowRight size={21} strokeWidth={2.4} aria-hidden="true" /></button></>
          : <><h2>Reprendre</h2><p>{ex.nom}, {titre}</p>
              <button class="go" onClick={commencer} disabled={dispo === 0}>Commencer<ArrowRight size={21} strokeWidth={2.4} aria-hidden="true" /></button></>}
      </section>
      <Semaine />
      <section class="bloc">
        <div class="titre-onglets">
          <h2>Choisir une matière</h2>
          <button class="combiner" aria-pressed={combiner} onClick={() => { setCombiner(c => !c); if (combiner) versExercice() }}>{combiner ? 'Continuer' : 'Combiner'}</button>
        </div>
        {matieres(combiner)}
      </section>
    </main>
  )
}
