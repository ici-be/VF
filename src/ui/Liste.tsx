import { useEffect, useRef, useState } from 'preact/hooks'
import { ArrowRight, ClipboardCheck, Printer, Volume2 } from 'lucide-preact'
import { langueDe, trierMatieres } from '../lib/apparence'
import { derniersAjouts, type Mot, type Vocabulaire } from '../lib/mots'
import { aReviser, bornesPages, chapitreSeul, exercice, motsChoisis, pagesChoisies, questionsChoisies, type ExerciceId, type Reglages } from '../lib/reglages'
import { motsARevoir, type Suivi } from '../lib/progression'
import { construireSerie, type Carte } from '../lib/seance'
import { sansAccents } from '../lib/correction'
import { parler } from '../lib/voix'
import { nomChapitre } from './Accueil'
import { NomMatiere, NomsCote } from './Matieres'
import { Cadre, PucesChapitres, teinteDe } from './Cadre'
import { useChoix } from './choix'
import { Pages } from './ChapitreSeul'
import type { Aller } from './Navigation'
import { useLarge } from '../lib/ecran'
import { SEP } from '../lib/reglages'
import { nombre } from '../lib/texte'
import { estPrimitif, NB_PRIMITIFS, PRIMITIFS, verbe } from '../lib/conjugaison'
import { apparence } from '../lib/apparence'
import { accord } from '../lib/texte'
import { FeuilleInterro } from './FeuilleInterro'
import { Glose } from './Glose'
import { BoutonSignaler, FenetreSignalement } from './Signaler'
import { Dessin, dessinDe } from './Dessin'
import { PhraseATrou } from './exercices/Questions'
import { TROU } from '../lib/mots'

/** « nouveaux » : le dernier envoi, toutes matières (menu) ; « ajouts » : ceux des matières et chapitres choisis (onglet) */
export type Vue = 'tous' | 'revoir' | 'primitifs' | 'nouveaux' | 'ajouts' | 'questions'

interface Props {
  voc: Vocabulaire
  reglages: Reglages
  /** « interro » : la vue des questions, avec la feuille d'interro imprimée tout de suite */
  vueInitiale: Vue | 'interro'
  setReglages: (r: Reglages) => void
  aller: Aller
  nbDuJour: number
  /** la vue change : en sortant d'un exercice lancé d'ici, on y revient */
  surVue?: (v: Vue) => void
  lancer: (serie?: Carte[]) => void
  /** une série avec un autre exercice que celui du menu (questions de cours, temps primitifs) */
  lancerAvec: (exercice: ExerciceId, serie: Carte[]) => void
}

/** « aujourd'hui », « hier », « il y a 5 jours » */
function quand(ms: number): string {
  const jours = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(ms).setHours(0, 0, 0, 0)) / 86_400_000)
  return jours <= 0 ? 'aujourd’hui' : jours === 1 ? 'hier' : `il y a ${jours} jours`
}

type Tri = 'chapitre' | 'nl' | 'fr'
const cmp = (a: string, b: string) => a.localeCompare(b, 'fr', { sensitivity: 'base' })

export function Liste({ voc, reglages, vueInitiale, setReglages, aller, nbDuJour, surVue, lancer, lancerAvec }: Props) {
  const large = useLarge()
  const [cherche, setCherche] = useState('')
  // le mot ou la question signalé (fenêtre « Signaler une erreur » ouverte)
  const [aSignaler, setASignaler] = useState<Mot | null>(null)
  const [tri, setTri] = useState<Tri>('chapitre')
  const [vue, setVue] = useState<Vue>(vueInitiale === 'interro' ? 'questions' : vueInitiale)
  // imprimer la feuille d'interro (questions + lignes, réponses à part) plutôt que la liste
  const [feuille, setFeuille] = useState(vueInitiale === 'interro')
  useEffect(() => { surVue?.(vue) }, [vue])
  // ordinateur : choisir une matière à gauche montre ses mots (depuis « Nouveaux », qui les a toutes, aussi)
  const { combiner, setCombiner, clicMatiere } = useChoix(voc, reglages, setReglages, () => { if (vue === 'nouveaux') aller.mots() })
  // téléphone : la matière choisie est visible dans la rangée, même si elle est au bout
  const rangee = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = rangee.current, b = el?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (el && b) el.scrollLeft = b.offsetLeft - (el.clientWidth - b.offsetWidth) / 2
  }, [large, reglages.matieres.join('|')])
  const seul = chapitreSeul(voc, reglages), bornes = seul && bornesPages(voc, seul.matiere, seul.chapitre)
  useEffect(() => { scrollTo(0, 0) }, [reglages.matieres.join('|')])
  const simple = (s: string) => sansAccents(s.toLowerCase())
  const q = simple(cherche.trim())
  const choisis = motsChoisis(voc, reglages)
  const questions = questionsChoisies(voc, reglages)
  // les mots et les questions de cours ratés (à l'appli ou à une interro en classe)
  const aRevoir = motsARevoir([...choisis, ...questions])
  const suivis = new Map<string, Suivi>(aRevoir.map(x => [x.mot.id, x.suivi]))
  const motsRates = aRevoir.map(x => x.mot).filter(m => !m.vraag)
  const questionsRatees = aRevoir.map(x => x.mot).filter(m => m.vraag)
  // « mots », « questions » ou « mots et questions »
  const quoiRate = [motsRates.length && 'mot', questionsRatees.length && 'question'].filter(Boolean) as string[]
  const ratesNom = quoiRate.length ? quoiRate.map(x => x + 's').join(' et ') : 'mots'
  // rien que des questions : le tableau des questions (Vraag, Antwoord), et les accords au féminin
  const enQuestions = vue === 'questions' || (vue === 'revoir' && questionsRatees.length > 0 && !motsRates.length)
  const e = enQuestions ? 'e' : ''
  // les temps primitifs : les verbes les plus courants du choix, dans l'ordre de fréquence
  const verbesPrimitifs = choisis.filter(m => estPrimitif(m.verbe)).sort((a, b) => verbe(a.verbe!)!.rang - verbe(b.verbe!)!.rang)
  // les mots du dernier envoi /cours : toutes matières confondues, ou seulement dans le choix
  const envoi = derniersAjouts(voc)
  const ajouts = choisis.filter(m => envoi.date && m.ajoute === envoi.date)
  const nouveaux = { date: envoi.date, mots: vue === 'nouveaux' ? envoi.mots : ajouts }
  const enNouveaux = vue === 'nouveaux' || vue === 'ajouts'
  // une vue que la nouvelle matière n'a pas (Temps primitifs, Questions, Nouveaux) : tous les mots
  const vueVide = (vue === 'primitifs' && !verbesPrimitifs.length) || (vue === 'questions' && !questions.length) || (vue === 'ajouts' && !ajouts.length)
  useEffect(() => { if (vueVide) setVue('tous') }, [vueVide])
  const dateNouveaux = nouveaux.date && new Date(nouveaux.date + 'T12:00').toLocaleDateString('fr-BE', { day: 'numeric', month: 'long', year: 'numeric' })
  let mots = (vue === 'revoir' ? aRevoir.map(x => x.mot) : vue === 'primitifs' ? verbesPrimitifs : enNouveaux ? nouveaux.mots : vue === 'questions' ? questions : choisis).filter(m =>
    !q || [m.nl, m.fr, m.definition, m.remarque, m.exemple].some(t => simple(t).includes(q)))
  // « à revoir » : dans l'ordre de priorité, sans regroupement par chapitre
  const trier = vue === 'tous' ? tri : enNouveaux || vue === 'questions' ? 'chapitre' : null
  if (trier === 'chapitre') {
    // dans l'ordre des chapitres du tableau, même si les lignes y sont mélangées
    const rang = new Map(voc.matieres.flatMap((m, i) => m.chapitres.map((c, j) => [`${m.nom}|${c}`, i * 1000 + j] as const)))
    mots = [...mots].sort((a, b) => rang.get(`${a.matiere}|${a.chapitre}`)! - rang.get(`${b.matiere}|${b.chapitre}`)!)
  }
  if (trier === 'nl') mots = [...mots].sort((a, b) => cmp(a.nl, b.nl))
  if (trier === 'fr') mots = [...mots].sort((a, b) => cmp(a.fr.replace(/^(le |la |les |l')/i, ''), b.fr.replace(/^(le |la |les |l')/i, '')))

  // que des matières en français : titres de colonnes en français (Mot, Définition…)
  const toutFr = mots.length > 0 && mots.every(m => langueDe(m) === 'fr')
  const lignes: (Mot | { groupe: string; matiere: string; chapitre: string })[] = []
  let groupe = ''
  for (const m of mots) {
    const g = `${apparence(m.matiere).titre} · ${nomChapitre(m.chapitre)}`
    if (trier === 'chapitre' && g !== groupe) { lignes.push({ groupe: g, matiere: m.matiere, chapitre: m.chapitre }); groupe = g }
    lignes.push(m)
  }
  // les lignes du tableau par blocs : chaque titre de chapitre avec la ligne qui le suit, puis le reste du chapitre
  const blocs: (typeof lignes)[] = [[]]
  for (let i = 0; i < lignes.length; i++) {
    const l = lignes[i]
    if ('groupe' in l) blocs.push(lignes[i + 1] && !('groupe' in lignes[i + 1]) ? [l, lignes[++i]] : [l], [])
    else blocs[blocs.length - 1].push(l)
  }
  const blocsPleins = blocs.filter(b => b.length)

  const ex = exercice(reglages.exercice)
  const serieARevoir = ex.surQuestions ? [] : construireSerie(motsRates, { ...reglages, nombre: 0, ordre: 'hasard' })
  const serieQuestions = construireSerie(questionsRatees, { ...reglages, exercice: 'questions', nombre: 0, ordre: 'hasard' })
  const serieNouveaux = construireSerie(nouveaux.mots, { ...reglages, nombre: 0, ordre: 'hasard' })
  // colonnes imprimées (le titre d'un chapitre les couvre toutes, sans en créer une de trop qui prendrait de la place) :
  // l'article s'il y en a, le mot, la traduction, les détails (sauf cours en français : sous la définition), « Raté »
  const avecDet = mots.some(m => m.det)
  const colonnes = (avecDet ? 1 : 0) + 2 + (toutFr ? 0 : 1) + (vue === 'revoir' ? 1 : 0)

  // titre de la page imprimée : « Biologie / Biologie — 1. De ecosystemen »
  const pages = pagesChoisies(voc, reglages)
  const titreMatieres = reglages.matieres.map(n => {
    const a = apparence(n)
    // dans l'ordre du tableau, pas dans celui où ils ont été cochés
    const ordre = voc.matieres.find(m => m.nom === n)?.chapitres ?? []
    const ch = reglages.chapitres.filter(c => c.startsWith(n + SEP)).map(c => c.split(SEP)[1])
      .sort((x, y) => ordre.indexOf(x) - ordre.indexOf(y)).map(nomChapitre)
    const chapitres = (ch.length ? ch.join(', ') : 'tous les chapitres') + (pages ? `, p. ${pages.de}–${pages.a}` : '')
    return { nom: a.fr && a.fr !== a.titre ? `${a.titre} / ${a.fr}` : a.titre, chapitres }
  })
  const titreImpression = feuille ? `Interro – ${titreMatieres.map(t => `${t.nom} – ${t.chapitres}`).join(' + ')}` : vue === 'nouveaux'
    ? `Nouveaux mots – ${dateNouveaux}`
    : `${vue === 'revoir' ? 'À revoir' : vue === 'primitifs' ? 'Temps primitifs' : vue === 'ajouts' ? 'Nouveaux mots' : vue === 'questions' ? 'Questions de cours' : 'Vocabulaire'} – ${titreMatieres.map(t => `${t.nom} – ${t.chapitres}`).join(' + ')}`
  // le titre du document sert de nom au PDF enregistré depuis la fenêtre d'impression
  useEffect(() => {
    const avant = document.title
    const pendant = () => { document.title = titreImpression }
    const apres = () => { document.title = avant }
    addEventListener('beforeprint', pendant)
    addEventListener('afterprint', apres)
    return () => { removeEventListener('beforeprint', pendant); removeEventListener('afterprint', apres); document.title = avant }
  }, [titreImpression])
  // la feuille est rendue avant d'ouvrir la fenêtre d'impression, puis on revient à la liste
  useEffect(() => {
    if (!feuille) return
    const fini = () => setFeuille(false)
    addEventListener('afterprint', fini)
    print()
    return () => removeEventListener('afterprint', fini)
  }, [feuille])
  const aujourdhui = new Date().toLocaleDateString('fr-BE', { day: 'numeric', month: 'long', year: 'numeric' })

  // « S'entraîner » (ordinateur) : sur ce qui est montré ; une recherche en cours ne garde que ses mots
  const entrainer = !large || vue === 'revoir' || enNouveaux ? null
    : vue === 'tous' && !q ? { n: aReviser(voc, reglages, ex).length, nom: ex.nom, clic: () => lancer() }
    : (() => {
        const id: ExerciceId = vue === 'tous' ? ex.id : vue
        const serie = vue === 'tous' && ex.surQuestions ? [] : construireSerie(mots, { ...reglages, exercice: id })
        return { n: serie.length, nom: exercice(id).nom, clic: () => (id === ex.id ? lancer(serie) : lancerAvec(id, serie)) }
      })()

  // dans le cadre (ordinateur), <main> est celui du cadre
  const Page = large ? 'div' : 'main'
  const contenuPage = (
    <Page class={`page liste ${feuille ? 'mode-feuille' : ''}`}>
      {/* en-tête de la page imprimée (caché à l'écran) */}
      <header class="impression">
        <h1>{vue === 'revoir' ? 'À revoir' : vue === 'primitifs' ? `Temps primitifs – les ${NB_PRIMITIFS} verbes les plus courants` : enNouveaux ? `Nouveaux mots – ajoutés le ${dateNouveaux}` : vue === 'questions' ? 'Questions de cours' : toutFr ? 'Vocabulaire' : 'Vocabulaire néerlandais'}</h1>
        {vue !== 'nouveaux' && titreMatieres.map(t => <p class="sujet"><b>{t.nom}</b> · {t.chapitres}</p>)}
        <p class="meta">{nombre(mots.length, vue === 'primitifs' ? 'verbe' : enQuestions ? 'question' : 'mot')}{q ? ` contenant « ${cherche.trim()} »` : ''} · {aujourdhui}
          {enQuestions && mots.some(m => m.vraag?.interro) && <span class="legende-interro"> · <ClipboardCheck class="icone-interro" size={11} strokeWidth={1.8} aria-hidden="true" /> déjà posée en interro</span>}</p>
      </header>
      <div class="haut-liste">
        <header class="entete">
          {!large && <button class="icone" onClick={aller.accueil} aria-label="Retour au menu">←</button>}
          <h1>{large && vue !== 'nouveaux' ? <NomsCote noms={reglages.matieres} /> : vue === 'revoir' ? 'À revoir' : vue === 'primitifs' ? 'Temps primitifs' : enNouveaux ? 'Nouveaux mots' : vue === 'questions' ? 'Questions de cours' : 'Liste des mots'}</h1>
          {vue === 'questions' && mots.length > 0 && <button class="second" onClick={() => setFeuille(true)} title="Les questions avec des lignes pour répondre, les réponses sur une page à part"><Printer size={19} strokeWidth={2} aria-hidden="true" />Interro</button>}
          <button class="second" onClick={() => print()} title="Imprimer (Ctrl+P)"><Printer size={19} strokeWidth={2} aria-hidden="true" />Imprimer</button>
          {entrainer && <button class="go" disabled={!entrainer.n} onClick={entrainer.clic}
            title={entrainer.n ? undefined : `L’exercice « ${entrainer.nom} » ne convient à aucun de ces mots`}>S’entraîner · {entrainer.nom} <ArrowRight size={19} strokeWidth={2.4} aria-hidden="true" /></button>}
        </header>
      </div>
      {/* téléphone : les matières en une rangée à faire glisser (sur ordinateur, elles sont à gauche dans le cadre) */}
      {!large && (
        <nav class="puces rangee matieres-liste" aria-label="Matières" ref={rangee}>
          {trierMatieres(voc.matieres).map(m => (
            <button class={`puce ${teinteDe([m.nom])}`} key={m.nom} aria-pressed={vue !== 'nouveaux' && reglages.matieres.includes(m.nom)} onClick={() => clicMatiere(m.nom)}>{apparence(m.nom).titre.replace(/ vorming$/i, '')}</button>
          ))}
        </nav>
      )}
      {vue !== 'nouveaux' && (
        <section class="chapitres-liste" aria-label="Chapitres">
          {voc.matieres.filter(m => reglages.matieres.includes(m.nom)).map(m => (
            <div class={`chapitres-matiere ${teinteDe([m.nom])}`} key={m.nom}>
              {reglages.matieres.length > 1 && <p class="sous">{apparence(m.nom).titre}</p>}
              <PucesChapitres voc={voc} matiere={m} r={reglages} setReglages={setReglages} />
              {seul?.matiere === m.nom && bornes && <Pages cle={seul.cle} bornes={bornes} r={reglages} maj={p => setReglages({ ...reglages, ...p })} n={mots.length} unite={enQuestions ? 'question' : 'mot'} />}
            </div>
          ))}
        </section>
      )}
      {vue !== 'nouveaux' && <div class="segment">
        <button aria-pressed={vue === 'tous'} onClick={() => setVue('tous')}>Tous les mots <span class="n">{choisis.length}</span></button>
        <button aria-pressed={vue === 'revoir'} onClick={() => setVue('revoir')}>À revoir <span class="n">{aRevoir.length}</span></button>
        {verbesPrimitifs.length > 0 && (
          <button aria-pressed={vue === 'primitifs'} onClick={() => setVue('primitifs')}>Temps primitifs <span class="n">{verbesPrimitifs.length}</span></button>
        )}
        {questions.length > 0 && (
          <button aria-pressed={vue === 'questions'} onClick={() => setVue('questions')}>Questions <span class="n">{questions.length}</span></button>
        )}
        {ajouts.length > 0 && (
          <button aria-pressed={vue === 'ajouts'} onClick={() => setVue('ajouts')}>Nouveaux <span class="n">{ajouts.length}</span></button>
        )}
      </div>}
      {vue === 'revoir' && (
        <div class="bandeau">
          <p>{aRevoir.length > 1 ? `Les ${aRevoir.length} ${ratesNom} raté${e}s` : aRevoir.length === 1 ? (enQuestions ? 'La question ratée' : 'Le mot raté') : 'Les mots ratés'} ces 30 derniers jours (à l’appli ou à une interro en classe) et pas encore {accord(aRevoir.length, `rattrapé${e}`)}, les plus souvent raté{e}s d’abord (30 au maximum). Ce qui est réussi plusieurs fois de suite sort de la liste.</p>
          {motsRates.length > 0 && (
            serieARevoir.length
              ? <button class="go" onClick={() => lancer(serieARevoir)}>S’entraîner sur {motsRates.length > 1 ? 'ces mots' : 'ce mot'} · {ex.nom} <ArrowRight size={19} strokeWidth={2.4} aria-hidden="true" /></button>
              : <p class="astuce gauche">L’exercice « {ex.nom} » ne convient à aucun de ces mots : choisis-en un autre dans le menu.</p>
          )}
          {serieQuestions.length > 0 && (
            <button class="go" onClick={() => lancerAvec('questions', serieQuestions)}>S’entraîner sur {questionsRatees.length > 1 ? 'ces questions' : 'cette question'} · Questions de cours <ArrowRight size={19} strokeWidth={2.4} aria-hidden="true" /></button>
          )}
        </div>
      )}
      {enNouveaux && (
        <div class="bandeau">
          <p>{nombre(nouveaux.mots.length, 'mot')} {accord(nouveaux.mots.length, 'ajouté')} au tableau le {dateNouveaux}{vue === 'nouveaux' ? ', toutes matières confondues' : ''}, dans l’ordre du cours.</p>
          {serieNouveaux.length
            ? <button class="go" onClick={() => lancer(serieNouveaux)}>S’entraîner sur ces mots · {ex.nom} <ArrowRight size={19} strokeWidth={2.4} aria-hidden="true" /></button>
            : <p class="astuce gauche">L’exercice « {ex.nom} » ne convient à aucun de ces mots : choisis-en un autre dans le menu.</p>}
        </div>
      )}
      <div class="outils">
        <input type="search" id="cherche" placeholder={enQuestions ? 'Chercher une question…' : 'Chercher un mot…'} value={cherche} onInput={e => setCherche((e.target as HTMLInputElement).value)} />
        {vue === 'tous' && (
          <div class="segment">
            <button aria-pressed={tri === 'chapitre'} onClick={() => setTri('chapitre')}>Par chapitre</button>
            <button aria-pressed={tri === 'nl'} onClick={() => setTri('nl')}>{toutFr ? 'A→Z mot' : 'A→Z NL'}</button>
            <button aria-pressed={tri === 'fr'} onClick={() => setTri('fr')}>{toutFr ? 'A→Z définition' : 'A→Z FR'}</button>
          </div>
        )}
      </div>
      {vue === 'primitifs' && mots.length > 0 && (
        <div class="tableau primitifs">
          <table>
            <thead><tr><th>Infinitief</th>{PRIMITIFS.map(p => <th>{p.nom}</th>)}<th>Français</th></tr></thead>
            <tbody>
              {mots.map(m => {
                const v = verbe(m.verbe!)!
                return (
                  <tr>
                    <td class="nl">{v.inf}<button class="ecouter" onClick={() => parler(v.lecturePrimitifs, 'nl')} aria-label={`Écouter ${v.inf}`} title="Écouter"><Volume2 size={18} strokeWidth={2} aria-hidden="true" /></button></td>
                    {PRIMITIFS.map(p => {
                      const formes = p.formes(v)
                      // le participe : une forme par ligne, l'auxiliaire en maigre dans une colonne fixe (les participes s'alignent)
                      return formes.every(f => f.includes(' '))
                        ? <td class="forme participe">{formes.map(f => { const [aux, ...reste] = f.split(' '); return <div><span class="aux">{aux}</span> {reste.join(' ')}</div> })}</td>
                        : <td class="forme">{formes.join(' / ')}</td>
                    })}
                    <td>{v.fr}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      {vue === 'primitifs' ? null : mots.length === 0
        ? <p class="vide">{vue === 'revoir' && !q ? 'Rien de raté récemment dans ce choix. Bravo ! 🎉' : vue === 'questions' ? 'Aucune question ne correspond.' : 'Aucun mot ne correspond.'}</p>
        : (
          <div class={`tableau ${enQuestions ? 'questions' : ''} ${toutFr ? 'tout-fr' : ''} ${avecDet ? '' : 'sans-det'}`}>
            <table>
              <thead><tr><th></th>{enQuestions ? (toutFr ? <><th>Question</th><th>Réponse</th></> : <><th>Vraag</th><th>Antwoord</th></>) : toutFr ? <><th>Mot</th><th>Définition</th></> : <><th>Nederlands</th><th>Français</th></>}<th class="details">{enQuestions ? '' : 'Définition · exemple · remarque'}</th>{vue === 'revoir' && <th>Raté</th>}</tr></thead>
              {/* à l'impression, un titre de chapitre ne reste jamais seul en bas de page : il est dans le même
                  groupe que la ligne qui le suit (insécables ensemble) */}
              {blocsPleins.map(b => (
                <tbody class={'groupe' in b[0] ? 'debut-chapitre' : undefined}>
                  {b.map(l => 'groupe' in l
                  ? <tr class={`chap ${lignes.filter(x => 'groupe' in x).length === 1 ? 'seul' : ''}`}><td colSpan={colonnes}><NomMatiere nom={l.matiere} /> · {nomChapitre(l.chapitre)}</td></tr>
                  : (
                    <tr>
                      <td class="det">{l.det}</td>
                      <td class={`nl ${l.vraag ? 'vraag' : ''}`}>
                        {/* le terme à gauche (il passe à la ligne s'il le faut), écouter et signaler groupés à droite */}
                        <div class="cellule-mot">
                          <span class="terme" lang={langueDe(l)}>
                            {l.det && <span class="det-court">{l.det} </span>}
                            {l.vraag ? (TROU.test(l.nl) ? <PhraseATrou phrase={l.nl} matiere={l.matiere} /> : <Glose texte={l.nl} matiere={l.matiere} />) : l.nl}
                            {/* à l'écran le nom de l'interro ; à l'impression, une petite icône discrète à la place */}
                            {l.vraag?.interro && <span class="tag-interro">{l.vraag.interro}</span>}
                            {l.vraag?.interro && <ClipboardCheck class="icone-interro" size={11} strokeWidth={1.8} aria-hidden="true" />}
                          </span>
                          <span class="actions-mot">
                            <button class="ecouter" onClick={() => parler(l.det ? `${l.det} ${l.nl}` : l.nl, langueDe(l))} aria-label={`Écouter ${l.nl}`} title="Écouter"><Volume2 size={18} strokeWidth={2} aria-hidden="true" /></button>
                            {l.getal === undefined && <BoutonSignaler classe="signaler-ligne" onClick={() => setASignaler(l)} />}
                          </span>
                        </div>
                      </td>
                      <td>
                        {dessinDe(l)
                          ? <div class="def-avec-dessin"><div>{l.fr}<Details m={l} /></div><Dessin m={l} /></div>
                          : <>{l.fr}<Details m={l} /></>}
                      </td>
                      {/* à l'impression, les détails passent dans leur propre colonne (une ligne par mot) */}
                      <td class="details"><Details m={l} /></td>
                      {vue === 'revoir' && (() => {
                        const su = suivis.get(l.id)!
                        return (
                          <td class="rate">{su.rates}×<span class="extra">{quand(su.dernierRate!)}</span>
                            {l.rate && <span class="extra interro-rate" title={l.rate.interro}>{l.rate.interro.replace(/\s*[–-]\s*[\d/]+$/, '')} : {l.rate.reponse ? <>« {l.rate.reponse} »</> : 'pas de réponse'}</span>}
                          </td>
                        )
                      })()}
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
        )}
      {aSignaler && <FenetreSignalement mot={aSignaler} fermer={() => setASignaler(null)} />}
      {vue === 'questions' && feuille && <FeuilleInterro questions={mots} titre="Questions de cours" sujets={titreMatieres} />}
    </Page>
  )
  return large
    ? <Cadre voc={voc} r={reglages} setReglages={setReglages} page={vue === 'nouveaux' ? 'nouveaux' : 'mots'} choisies={vue === 'nouveaux' ? [] : undefined} aller={aller} nbDuJour={nbDuJour}
        clic={clicMatiere} combiner={combiner} setCombiner={vue === 'nouveaux' ? undefined : setCombiner}>{contenuPage}</Cadre>
    : contenuPage
}

function Details({ m }: { m: Mot }) {
  return (
    <>
      {m.definition && m.definition !== m.fr && <span class="extra"><i>Définition :</i> <Glose texte={m.definition} matiere={m.matiere} exclure={[m.nl]} /></span>}
      {m.exemple && <span class="extra"><i>Exemple :</i> {m.exemple.replace(/[\[\]]/g, '')}</span>}
      {m.remarque && <span class="extra"><i>Remarque :</i> {m.remarque}</span>}
    </>
  )
}
