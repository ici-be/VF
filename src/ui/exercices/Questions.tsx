import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import { leurres, melanger } from '../../lib/seance'
import { corriger, corrigerListe, differences, type CorrectionListe, type Resultat } from '../../lib/correction'
import { nomChapitre } from '../Accueil'
import type { PropsExercice } from '../Seance'
import { dire, EntreeSuivant, Langue } from './commun'
import { Actions, Choix, Saisie } from './Reponses'
import { TROU } from '../../lib/mots'
import { Glose } from '../Glose'
import { langueDe, questionMuette } from '../../lib/apparence'

// Une question du cours (onglet « Vragen ») : choisir la bonne réponse parmi 4,
// ou y répondre dans sa tête, voir la réponse et dire honnêtement si on la savait.
// Une énumération (« Noem drie … ») se répond toujours en écrivant chaque élément, une phrase
// à compléter (« … noemen we een ___. », comme à l'interro) en écrivant le mot qui manque.
export function Questions({ carte, tous, reglages, pause, suivant, annoncer }: PropsExercice) {
  const m = carte.mot
  const vraag = m.vraag!
  const trou = TROU.test(m.nl)
  // néerlandais (immersion), ou français (Français, Religion)
  const langue = langueDe(m)
  // les mauvaises réponses écrites avec la question ; s'il en manque, les réponses d'autres questions
  const options = useMemo(() => {
    const propres = vraag.leurres.filter(l => l !== m.fr).slice(0, 3)
    return melanger([m.fr, ...propres, ...leurres({ mot: m, sens: 'nl-fr' }, tous, 3 - propres.length)])
  }, [])
  // la phrase complétée en néerlandais (pour l'entendre en entier) ; en français, seulement le mot qui manque
  const premiere = m.fr.split(/\s*\/\s*/)[0]
  // une phrase à compléter, une fois validée : la bonne réponse prend la place du « ? »
  const [repondu, setRepondu] = useState<Resultat | null>(null)
  const lire = (texte: string) => questionMuette(m) ? Promise.resolve() : dire(reglages, texte, langue)
  const lireReponse = () => lire(trou ? (langue === 'fr' ? premiere : m.nl.replace(TROU, premiere)) : m.fr)

  useEffect(() => { lire(m.nl) }, [])

  return (
    <>
      <div class="carte">
        <Langue l={langue} />
        <p class="mot petit">{trou ? <PhraseATrou phrase={m.nl} matiere={m.matiere} reponse={repondu ? { texte: premiere, resultat: repondu } : undefined} /> : <Glose texte={m.nl} matiere={m.matiere} />}</p>
        <p class="astuce">{nomChapitre(m.chapitre)}{vraag.page && ` · p. ${vraag.page}`}{vraag.interro && <> · <span class="tag-interro">{vraag.interro}</span></>}</p>
      </div>
      {trou
        ? <Saisie langue={langue} attendu={m.fr} mot={m} pause={pause} lire={lireReponse} suivant={suivant} annoncer={r => { setRepondu(r); annoncer(r) }}
            corriger={t => corriger(t, m.fr, langue)} placeholder="Le mot qui manque" />
        : vraag.nombre > 0
        ? <Enumeration langue={langue} elements={vraag.elements} nombre={vraag.nombre} pause={pause} lire={lireReponse} suivant={suivant} annoncer={annoncer} />
        : reglages.repondre === 'choix'
        ? <Choix options={options} bonne={m.fr} mot={m} pause={pause} lire={lireReponse} suivant={suivant} annoncer={annoncer} longues />
        : <DansMaTete reponse={m.fr} matiere={m.matiere} pause={pause} lire={lireReponse} suivant={suivant} annoncer={annoncer} />}
    </>
  )
}

/** La phrase avec son trou bien visible. */
export function PhraseATrou({ phrase, matiere, reponse }: { phrase: string; matiere?: string; reponse?: { texte: string; resultat: Resultat } }) {
  const [avant, ...apres] = phrase.split(TROU)
  return (
    <>
      <Glose texte={avant} matiere={matiere} />
      {reponse
        ? <span class={`trou-corrige ${reponse.resultat}`}>{reponse.texte}</span>
        : <span class="trou" aria-label="mot qui manque">?</span>}
      <Glose texte={apres.join('…')} matiere={matiere} />
    </>
  )
}

const AUTO = [
  { r: 'faux', nom: 'Pas encore', classe: 'mauvais' },
  { r: 'presque', nom: 'À peu près', classe: '' },
  { r: 'juste', nom: 'Je savais', classe: 'bon' },
] as const

function DansMaTete({ reponse, matiere, pause, lire, suivant, annoncer }: {
  reponse: string
  matiere: string
  pause: boolean
  lire: () => Promise<void>
  suivant: PropsExercice['suivant']
  annoncer: PropsExercice['annoncer']
}) {
  const [vue, setVue] = useState(false)
  const voir = () => { if (!vue) { setVue(true); lire() } }
  const noter = (k: number) => { annoncer(AUTO[k].r); suivant(AUTO[k].r) }

  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if (pause || !vue) return
      const n = Number(e.key)
      if (n >= 1 && n <= AUTO.length) noter(n - 1)
    }
    addEventListener('keydown', touche)
    return () => removeEventListener('keydown', touche)
  })

  if (!vue) {
    return (
      <>
        <p class="astuce">Réponds dans ta tête (ou à voix haute), puis regarde la réponse.</p>
        <button class="go" autoFocus onClick={voir}>Voir la réponse ⏎</button>
        <EntreeSuivant onEntree={voir} pause={pause} />
      </>
    )
  }
  return (
    <>
      <div class="info reponse-modele"><b>Réponse :</b> <span><Glose texte={reponse} matiere={matiere} /></span></div>
      <p class="astuce">Ta réponse disait-elle l’essentiel ?</p>
      <div class="choix auto-eval">
        {AUTO.map((a, k) => (
          <button class={a.classe} onClick={() => noter(k)}><span class="k">{k + 1}</span><span>{a.nom}</span></button>
        ))}
      </div>
    </>
  )
}

const CLASSE = { juste: 'ok', presque: 'presque', faux: 'ko' }

// Ce que montre un champ après correction : la réponse tapée si elle est juste, sinon la
// correction écrite dans le champ même (lettres en trop barrées, attendu en vert).
function ChampCorrige({ langue, tape, champ, attendu }: {
  langue: 'fr' | 'nl'
  tape: string
  champ: CorrectionListe['champs'][number]
  /** l'élément à montrer dans un champ faux ou vide (un de ceux qui manquent) */
  attendu?: string
}) {
  if (champ.resultat === 'juste') return <span class="champ-corrige">{tape}</span>
  if (champ.resultat === 'presque' && champ.element) {
    // la variante (« Stille Oceaan / Grote Oceaan ») que l'élève visait
    const variantes = champ.element.split(/\s*\/\s*/)
    const v = variantes.find(x => corriger(tape, x, langue).resultat !== 'faux') ?? variantes[0]
    return (
      <span class="champ-corrige lettres-diff" aria-label={`Ta réponse : ${tape}. Attendu : ${v}`}>
        {differences(tape.trim(), v).map(seg => <span class={seg.etat}>{seg.texte}</span>)}
      </span>
    )
  }
  return (
    <span class="champ-corrige" aria-label={tape.trim() ? `Ta réponse : ${tape}. Attendu : ${attendu ?? ''}` : `Attendu : ${attendu ?? ''}`}>
      {tape.trim() && <><s class="tape-faux">{tape.trim()}</s> </>}
      {attendu && <span class="attendu-champ">{attendu}</span>}
    </span>
  )
}

function Enumeration({ langue, elements, nombre, pause, lire, suivant, annoncer }: {
  langue: 'fr' | 'nl'
  elements: string[]
  nombre: number
  pause: boolean
  lire: () => Promise<void>
  suivant: PropsExercice['suivant']
  annoncer: PropsExercice['annoncer']
}) {
  const [textes, setTextes] = useState<string[]>(() => new Array(nombre).fill(''))
  const [c, setC] = useState<CorrectionListe | null>(null)
  const champs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => { if (!pause && !c) champs.current[0]?.focus() }, [pause])

  const valider = (abandon = false) => {
    if (c) { suivant(c.resultat); return }
    const res = corrigerListe(abandon ? textes.map(() => '') : textes, elements, langue)
    setC(res)
    annoncer(res.resultat)
    lire()
  }
  // Entrée : champ suivant, puis « Vérifier » au dernier (ensuite, EntreeSuivant prend le relais)
  const entree = (i: number) => {
    if (i + 1 < nombre) champs.current[i + 1]?.focus()
    else valider()
  }

  // les éléments manquants vont, dans l'ordre, dans les champs faux ou vides ; le reste (quand
  // on n'en demandait que quelques-uns) est cité sous les champs
  const places: (string | undefined)[] = []
  let reste: string[] = []
  if (c) {
    const manquants = [...c.manquants]
    c.champs.forEach((ch, i) => { places[i] = ch.resultat === 'faux' ? manquants.shift() : undefined })
    reste = manquants
  }

  return (
    <>
      <p class="astuce">{nombre < elements.length ? `Donne-en ${nombre} (n’importe lesquels, dans n’importe quel ordre).` : `${nombre} réponses, dans n’importe quel ordre.`}</p>
      <div class="enumeration">
        {textes.map((t, i) => (
          <label class={c ? CLASSE[c.champs[i].resultat] : ''}>
            <span class="k">{i + 1}</span>
            {c
              ? <ChampCorrige langue={langue} tape={t} champ={c.champs[i]} attendu={places[i]} />
              : <input
                  ref={el => { champs.current[i] = el }} value={t} lang={langue}
                  autocomplete="off" autocapitalize="off" spellcheck={false} aria-label={`Réponse ${i + 1}`}
                  onInput={e => { const v = (e.target as HTMLInputElement).value; setTextes(ts => ts.map((x, j) => (j === i ? v : x))) }}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); entree(i) } }}
                />}
            {c && c.champs[i].resultat === 'faux' && t.trim() && c.champs[i].message && <span class="corrige">{c.champs[i].message}</span>}
          </label>
        ))}
      </div>
      {c && (
        <div class={`verdict ${c.resultat}`} role="status">
          <b>{{ juste: 'Juste !', presque: 'Presque !', faux: 'Raté' }[c.resultat]}</b>
          {reste.length > 0 && (
            <span class="attendu">Tu pouvais aussi citer : <strong>{reste.join(' · ')}</strong></span>
          )}
        </div>
      )}
      <Actions correction={c && { resultat: c.resultat, message: '' }} vide={textes.every(t => !t.trim())} valider={valider} />
      {c && <EntreeSuivant onEntree={() => valider()} pause={pause} />}
    </>
  )
}
