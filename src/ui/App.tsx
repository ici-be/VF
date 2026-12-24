import { useEffect, useRef, useState } from 'preact/hooks'
import { telechargerVocabulaire, vocabulaireEnCache, type Vocabulaire } from '../lib/mots'
import { appliquerRates } from '../lib/progression'
import { glossaire } from '../lib/glossaire'
import { surveillerEnvois } from '../lib/signalements'
import { estUnTransfert, importerTransfert } from '../lib/transfert'
import { deplier, estUnRaccourci } from '../lib/liens'
import { choisirUtilisateur, demarrerSynchro, estUnUtilisateur, nomDuLien, nomUtilisateur } from '../lib/utilisateur'
import { aReviserAujourdhui } from '../lib/revision'
import { surEchec } from '../lib/stockage'
import { chargerDessins } from './Dessin'
import { estPageParents, prenomParents } from '../lib/parents'
import { Parents } from './Parents'
import { Suivi } from './Suivi'
import { NavBas, type Page } from './Navigation'
import { aReviser, chargerReglages, enregistrerReglages, reglagesDuLien, type Reglages } from '../lib/reglages'
import { construireSerie, type Carte } from '../lib/seance'
import { Accueil } from './Accueil'
import { Seance, type Bilan } from './Seance'
import { Fin } from './Fin'
import { Liste, type Vue } from './Liste'
import { MotsCroises } from './MotsCroises'
import { exercice } from '../lib/reglages'
import { estLarge } from '../lib/ecran'
import type { Mot } from '../lib/mots'

export type Chargement =
  | { etat: 'chargement' }
  | { etat: 'ok' }
  | { etat: 'hors-ligne'; message: string }

type Ecran =
  | { nom: 'accueil' }
  /** téléphone : la matière est choisie, on choisit l'exercice et les chapitres (sur ordinateur, tout est sur l'accueil) */
  | { nom: 'preparer' }
  /** jour : la séance « Réviser aujourd'hui » (chaque carte a son exercice) */
  | { nom: 'seance'; serie: Carte[]; cle: number; jour?: boolean }
  | { nom: 'fin'; bilan: Bilan; jour?: boolean }
  | { nom: 'liste'; vue: Vue | 'interro' }
  | { nom: 'jeu'; mots: Mot[]; cle: number }
  | { nom: 'suivi' }
  /** la page des parents, avec le prénom de l'adresse (#parents=Emma) s'il y en a un */
  | { nom: 'parents'; prenom: string; cle: number }

/** Les erreurs des interros en classe (colonne « Raté ») rejoignent les mots « à revoir », seulement si un prénom est
 *  choisi sur l'appareil : quelqu'un qui ouvre l'appli par un lien partagé n'hérite pas des erreurs de l'élève. */
function avecRates(voc: Vocabulaire | null): Vocabulaire | null {
  if (voc && nomUtilisateur()) appliquerRates(voc.matieres.flatMap(m => [...m.mots, ...(m.questions ?? [])]))
  return voc
}

/** Un permalien (#r=…) ouvre ses réglages : sur téléphone, directement l'écran où ils se voient. */
const ecranDuLien = (): Ecran => ({ nom: estLarge() ? 'accueil' : 'preparer' })

export function App() {
  const [voc, setVoc] = useState<Vocabulaire | null>(null)
  const [chargement, setChargement] = useState<Chargement>({ etat: 'chargement' })
  // avant chargerReglages, qui nettoie l'adresse
  const [ecran, setEcran] = useState<Ecran>(() => (reglagesDuLien(location.hash) ? ecranDuLien() : { nom: 'accueil' }))
  const [reglages, setReglagesBruts] = useState<Reglages>(() => chargerReglages(null))

  // les traductions montrées au survol des mots néerlandais (questions, définitions)
  if (voc) glossaire(voc)

  const setReglages = (r: Reglages) => { setReglagesBruts(r); enregistrerReglages(r) }

  const actualiser = async () => {
    setChargement({ etat: 'chargement' })
    try {
      const v = await telechargerVocabulaire()
      setVoc(avecRates(v))
      // les réglages enregistrés, nettoyés de ce qui n'existe plus dans le tableau
      setReglagesBruts(chargerReglages(v))
      setChargement({ etat: 'ok' })
    } catch (e) {
      setChargement({ etat: 'hors-ligne', message: e instanceof Error && !/fetch/i.test(e.message) ? e.message : 'Pas de connexion internet.' })
    }
  }
  // la dernière copie d'abord (tout de suite, même hors ligne), puis le tableau
  useEffect(() => {
    vocabulaireEnCache().catch(() => null).then(v => {
      if (v) { setVoc(avecRates(v)); setReglagesBruts(chargerReglages(v)) }
      actualiser()
    })
    chargerDessins()
  }, [])
  // les signalements restés sur l'appareil (pas de réseau) partent dès que possible
  useEffect(() => { surveillerEnvois() }, [])
  // un petit bandeau en haut de l'écran (lien de transfert importé…), qui s'efface tout seul
  const [annonce, setAnnonce] = useState<string | null>(null)
  // la mémoire de l'appareil refuse la progression : le dire une fois, plutôt que la perdre sans prévenir
  useEffect(() => {
    let dit = false
    surEchec(cle => {
      if (dit || cle !== 'progression') return
      dit = true
      setAnnonce('Cet appareil n’arrive pas à enregistrer tes réponses (mémoire pleine ou navigation privée) : elles seront perdues à la fermeture.')
    })
  }, [])
  useEffect(() => {
    if (!annonce) return
    const t = setTimeout(() => setAnnonce(null), 7000)
    return () => clearTimeout(t)
  }, [annonce])
  // un lien de transfert (progression d'un autre appareil) : à l'ouverture, ou collé dans l'onglet ouvert
  useEffect(() => {
    const importer = async () => {
      if (!estUnTransfert(location.hash)) return
      const n = await importerTransfert(location.hash)
      history.replaceState(null, '', location.pathname + location.search)
      setAnnonce(n === null ? 'Ce lien de transfert est illisible (incomplet ?) : rien n’a changé.' : `Progression de l’autre appareil réunie avec celle-ci : ${n} ${n > 1 ? 'mots repris' : 'mot repris'}.`)
      setReglagesBruts(r => ({ ...r }))
    }
    importer()
    addEventListener('hashchange', importer)
    return () => removeEventListener('hashchange', importer)
  }, [])

  // l'utilisateur (prénom) : sa progression part vers le tableau et revient des autres appareils ;
  // ce qui arrive d'ailleurs est aussitôt montré
  const vocActuel = useRef(voc)
  vocActuel.current = voc
  useEffect(() => { demarrerSynchro(() => {
    avecRates(vocActuel.current)   // un prénom vient peut-être d'être choisi
    setReglagesBruts(r => ({ ...r }))
  }) }, [])
  // les liens courts : …/z/G8T9 (devenu #z=G8T9) cache un permalien ou un lien de transfert, ouvert comme s'il
  // avait été collé ; …/u/Emma (devenu #u=Emma) choisit l'utilisateur de cet appareil
  useEffect(() => {
    const ouvrir = async () => {
      const hash = location.hash
      if (estUnRaccourci(hash)) {
        try {
          // seule la fin de l'adresse change : les écoutes de « hashchange » (permalien, transfert) s'en chargent
          location.replace(location.pathname + location.search + await deplier(hash))
        } catch (e) {
          history.replaceState(null, '', location.pathname + location.search)
          setAnnonce((e as Error).message)
        }
      } else if (estUnUtilisateur(hash)) {
        history.replaceState(null, '', location.pathname + location.search)
        const nom = nomDuLien(hash)
        if (!nom) return
        try {
          const c = await choisirUtilisateur(nom)
          setAnnonce({
            meme: null,
            premier: `Bonjour ${c.nom} ! Les exercices faits ici sont maintenant enregistrés à ton nom, sur tous tes appareils.`,
            repris: `Bonjour ${c.nom} ! Ton historique est repris sur cet appareil.`,
            nouveau: `Bonjour ${c.nom} ! Les exercices faits ici seront enregistrés à ton nom.`,
          }[c.etat])
          setEcran({ nom: 'accueil' })
        } catch (e) {
          setAnnonce((e as Error).message)
        }
      }
    }
    ouvrir()
    addEventListener('hashchange', ouvrir)
    return () => removeEventListener('hashchange', ouvrir)
  }, [])

  // …/#parents ou …/#parents=Emma : la page des parents
  useEffect(() => {
    const ouvrir = () => {
      if (!estPageParents(location.hash)) return
      const prenom = prenomParents(location.hash)
      history.replaceState(null, '', location.pathname + location.search)
      setEcran({ nom: 'parents', prenom, cle: Date.now() })
    }
    ouvrir()
    addEventListener('hashchange', ouvrir)
    return () => removeEventListener('hashchange', ouvrir)
  }, [])

  // le geste « retour » du téléphone (ou le bouton ← du navigateur) ramène à l'accueil au lieu
  // de quitter le site : hors de l'accueil, une entrée est ajoutée à l'historique ; le retour la
  // consomme. Revenu à l'accueil par un bouton de l'appli, on la retire pour ne pas la laisser traîner.
  const empile = useRef(false)
  useEffect(() => {
    if (ecran.nom !== 'accueil' && !empile.current) {
      history.pushState({ woordjes: 'ecran' }, '')
      empile.current = true
    } else if (ecran.nom === 'accueil' && empile.current) {
      empile.current = false
      history.back()
    }
  }, [ecran.nom])
  useEffect(() => {
    const retour = () => {
      if (!empile.current) return
      empile.current = false
      setEcran({ nom: 'accueil' })
    }
    addEventListener('popstate', retour)
    return () => removeEventListener('popstate', retour)
  }, [])
  // un permalien collé dans l'onglet déjà ouvert : seule la fin de l'adresse (#r=…) change,
  // la page ne se recharge pas ; on applique ses réglages et on revient à l'accueil
  useEffect(() => {
    const lien = () => {
      if (!reglagesDuLien(location.hash)) return
      setReglagesBruts(chargerReglages(voc))
      setEcran(ecranDuLien())
    }
    addEventListener('hashchange', lien)
    return () => removeEventListener('hashchange', lien)
  }, [voc])

  // quitter une série ramène là d'où elle est partie (téléphone : l'écran de l'exercice ; ordinateur : la page Mots aussi)
  const depart = useRef<'accueil' | 'preparer' | 'liste'>('accueil')
  const vueListe = useRef<Vue>('tous')
  const quitter = () => setEcran(depart.current === 'liste' ? { nom: 'liste', vue: vueListe.current } : { nom: depart.current })
  const lancer = (serie?: Carte[]) => {
    if (!voc) return
    if (ecran.nom === 'preparer' || ecran.nom === 'accueil') depart.current = ecran.nom
    else if (ecran.nom === 'liste' && estLarge()) depart.current = 'liste'
    if (exercice(reglages.exercice).jeu) {
      // une trentaine de mots (les plus utiles d'abord, selon « Quels mots ? ») parmi lesquels la grille choisit
      const cartes = serie ?? construireSerie(aReviser(voc, reglages), { ...reglages, nombre: 30 })
      setEcran({ nom: 'jeu', mots: cartes.map(c => c.mot), cle: Date.now() })
      return
    }
    setEcran({ nom: 'seance', serie: serie ?? construireSerie(aReviser(voc, reglages), reglages), cle: Date.now() })
  }

  if (!voc) {
    return (
      <main class="page">
        <div class="vide">
          {chargement.etat === 'chargement'
            ? <p>Chargement du vocabulaire…</p>
            : <>
                <p>Le vocabulaire n’a pas pu être chargé : {chargement.etat === 'hors-ligne' ? chargement.message : ''}</p>
                <p>Il faut une connexion internet la première fois.</p>
                <button class="go" onClick={actualiser}>Réessayer</button>
              </>}
        </div>
      </main>
    )
  }

  // « Réviser aujourd'hui » : la séance du jour, toutes matières confondues
  const nbDuJour = aReviserAujourdhui(voc).length
  const reviserAujourdhui = (serie?: Carte[]) => {
    depart.current = 'accueil'
    setEcran({ nom: 'seance', serie: serie ?? aReviserAujourdhui(voc), cle: Date.now(), jour: true })
  }

  const aller = {
    accueil: () => setEcran({ nom: 'accueil' }), reviser: () => reviserAujourdhui(), suivi: () => setEcran({ nom: 'suivi' }),
    nouveaux: () => setEcran({ nom: 'liste', vue: 'nouveaux' }), mots: () => setEcran({ nom: 'liste', vue: 'tous' }),
  }

  const vue = (() => {
  switch (ecran.nom) {
    case 'suivi':
      return <Suivi voc={voc} reglages={reglages} setReglages={setReglages} aller={aller} nbDuJour={nbDuJour}
        parents={() => setEcran({ nom: 'parents', prenom: '', cle: Date.now() })} />
    case 'parents':
      return <Parents key={ecran.cle} voc={voc} prenom={ecran.prenom} reglages={reglages} setReglages={setReglages} aller={aller} nbDuJour={nbDuJour} />
    case 'seance':
      return (
        <Seance
          key={ecran.cle}
          serie={ecran.serie}
          voc={voc}
          reglages={reglages}
          setReglages={setReglages}
          quitter={quitter}
          terminer={bilan => setEcran({ nom: 'fin', bilan, jour: ecran.jour })}
        />
      )
    case 'jeu':
      return <MotsCroises key={ecran.cle} mots={ecran.mots} reglages={reglages} quitter={quitter} rejouer={() => lancer()} />
    case 'fin':
      return (
        <Fin
          bilan={ecran.bilan}
          reglages={reglages}
          rejouer={ecran.jour ? reviserAujourdhui : lancer}
          duJour={ecran.jour ? nbDuJour : undefined}
          accueil={() => setEcran({ nom: 'accueil' })}
        />
      )
    case 'liste':
      return <Liste key={ecran.vue} voc={voc} reglages={reglages} vueInitiale={ecran.vue} setReglages={setReglages} aller={aller} nbDuJour={nbDuJour}
        surVue={v => { vueListe.current = v }} lancer={lancer}
        lancerAvec={(id, serie) => {
          depart.current = estLarge() ? 'liste' : 'accueil'
          setReglages({ ...reglages, exercice: id })
          setEcran({ nom: 'seance', serie, cle: Date.now() })
        }} />
    default:
      return (
        <Accueil
          voc={voc}
          chargement={chargement}
          actualiser={actualiser}
          reglages={reglages}
          setReglages={setReglages}
          lancer={() => lancer()}
          aller={aller}
          nbDuJour={nbDuJour}
          etape={ecran.nom === 'preparer' ? 'exercice' : 'matiere'}
          versExercice={() => { setEcran({ nom: 'preparer' }); scrollTo(0, 0) }}
          versMatieres={() => setEcran({ nom: 'accueil' })}
        />
      )
  }
  })()
  // la barre d'onglets du téléphone : sur l'accueil, la liste des mots et le suivi (pas pendant un exercice)
  const page: Page | null = ecran.nom === 'accueil' ? 'accueil' : ecran.nom === 'suivi' || ecran.nom === 'parents' ? 'suivi'
    : ecran.nom === 'liste' ? (ecran.vue === 'nouveaux' ? 'nouveaux' : 'mots') : null
  return <>
    {annonce && <div class="annonce-app" role="status"><span>{annonce}</span><button class="icone" onClick={() => setAnnonce(null)} aria-label="Fermer">✕</button></div>}
    {vue}
    {page && <NavBas voc={voc} aller={aller} nbDuJour={nbDuJour} page={page} />}
  </>
}

