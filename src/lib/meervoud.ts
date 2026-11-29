// Meervoud (Nederlands, chapitre 11 « Het meervoud », Grammatica Oefenboek p. 37-40) : des mots et des phrases
// toujours nouveaux à mettre au pluriel, comme dans le cours : + en (spellingregels), + s (el-em-en-er, vreemde woorden,
// verkleinwoorden), + 's (a-o-u-i-y, afkortingen), f → ven et s → zen (alleen na lange klanken), -um → a of s,
// onregelmatige meervouden, de / deze / die, et les phrases des exercices (p. 39-40).
import type { QuestionAimer } from './aimer'

type Hasard = () => number
const un = <T,>(t: readonly T[], h: Hasard): T => t[Math.floor(h() * t.length)]
function melange<T>(t: T[], h: Hasard): T[] {
  const r = [...t]
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(h() * (i + 1)); [r[i], r[j]] = [r[j], r[i]] }
  return r
}
const hoofd = (s: string) => s[0].toUpperCase() + s.slice(1)

export interface QuestionMeervoud extends QuestionAimer {
  /** l'explication en français, sous le néerlandais */
  uitlegFr: string
  /** seulement en choisissant (« + 's » ne s'écrit pas bien au clavier) */
  choixSeul?: boolean
}

// ------------------------------------------------------------ les mots
/** en : + en ; s : + s ; apo : + 's ; ven / zen : f → v, s → z après un son long ; kort : f ou s après un son court
 *  (la consonne double) ; um : -um → a of s ; onr : onregelmatig */
export type Regel = 'en' | 's' | 'apo' | 'ven' | 'zen' | 'kort' | 'um' | 'onr'
/** p : une personne, d : un animal, t : une durée, x : pas dans les phrases « … is groot », sinon une chose */
type Soort = 'p' | 'd' | 't' | 'x' | ''
export interface Naamwoord { det: 'de' | 'het'; ev: string; mv: string[]; fr: string; regel: Regel; soort: Soort; noot?: string; noteFr?: string; boek?: boolean }

/** « het raam|ramen|les fenêtres|soort » ; plusieurs pluriels séparés par « / » ; « * » : seulement dans les mots du livre */
function lijst(regel: Regel, tekst: string): Naamwoord[] {
  return tekst.trim().split('\n').map(l => {
    const [dw, mv, fr, soort = '', noot, noteFr] = l.trim().split('|')
    const boek = dw.startsWith('*')
    const [det, ...ev] = dw.replace('*', '').split(' ')
    return { det: det as 'de' | 'het', ev: ev.join(' '), mv: mv.split('/'), fr, regel, soort: soort as Soort, noot, noteFr, boek }
  })
}

const EN = lijst('en', `
  de vriend|vrienden|les amis|p
  het boek|boeken|les livres|
  de fiets|fietsen|les vélos|
  het raam|ramen|les fenêtres|
  de leerling|leerlingen|les élèves|p
  de leraar|leraren|les professeurs|p
  de zus|zussen|les sœurs|p
  het bord|borden|les assiettes|
  de toets|toetsen|les interros|x
  de pennenzak|pennenzakken|les plumiers|
  de nicht|nichten|les cousines|p
  de man|mannen|les hommes|p
  de vraag|vragen|les questions|x
  de boom|bomen|les arbres|
  de deur|deuren|les portes|
  de hond|honden|les chiens|d
  de kat|katten|les chats|d
  de pen|pennen|les stylos|
  de maand|maanden|les mois|t
  het jaar|jaren|les années|t
  de week|weken|les semaines|t
  het uur|uren|les heures|t
  de boot|boten|les bateaux|
  de muur|muren|les murs|
  de stoel|stoelen|les chaises|
  het bed|bedden|les lits|
  de zoon|zonen/zoons|les fils|p
  de plaat|platen|les disques|
  de straat|straten|les rues|
  de schoen|schoenen|les chaussures|
  de krant|kranten|les journaux|
  de bank|banken|les bancs|
  de kast|kasten|les armoires|
  het paard|paarden|les chevaux|d
  het schaap|schapen|les moutons|d
  de koning|koningen|les rois|p
  de boer|boeren|les fermiers|p
  het woord|woorden|les mots|x
  het lidwoord|lidwoorden|les articles|x
  de zin|zinnen|les phrases|x
  het beeld|beelden|les statues|
  de taart|taarten|les gâteaux|
  de bril|brillen|les lunettes|
  de pop|poppen|les poupées|
  de bal|ballen|les ballons|
  de kip|kippen|les poules|d
  de boterham|boterhammen|les tartines|
  het oor|oren|les oreilles|x
  de school|scholen|les écoles|
  de tuin|tuinen|les jardins|
`)
const S = lijst('s', `
  de haven|havens|les ports|
  de postzegel|postzegels|les timbres|
  de trainer|trainers|les entraîneurs|p
  het meisje|meisjes|les filles|p
  de bodem|bodems|les fonds|x
  het café|cafés|les cafés|
  de jongen|jongens|les garçons|p
  de tafel|tafels|les tables|
  de appel|appels/appelen|les pommes|
  de lepel|lepels|les cuillères|
  de vogel|vogels|les oiseaux|d
  de deken|dekens|les couvertures|
  de kamer|kamers|les chambres|
  de bakker|bakkers|les boulangers|p
  de zanger|zangers|les chanteurs|p
  de computer|computers|les ordinateurs|
  het station|stations|les gares|
  het drankje|drankjes|les boissons|
  het snoepje|snoepjes|les bonbons|
  het broodje|broodjes|les petits pains|
  het huisje|huisjes|les maisonnettes|
  het koekje|koekjes|les biscuits|
  het konijntje|konijntjes|les petits lapins|d
  de film|films|les films|x
  het hotel|hotels|les hôtels|
  de tram|trams|les trams|
  de bezem|bezems|les balais|
  de vinger|vingers|les doigts|x
  de sleutel|sleutels|les clés|
  de emmer|emmers|les seaux|
  de koffer|koffers|les valises|
  de wekker|wekkers|les réveils|
  de spiegel|spiegels|les miroirs|
  de winkel|winkels|les magasins|
  *de perforator|perforators/perforatoren|les perforatrices|
`)
const S_OK = S
const EN_ALL = [...EN, ...lijst('en', `
  de tekening|tekeningen|les dessins|
  de oefening|oefeningen|les exercices|x
`)]
const APO = lijst('apo', `
  de hobby|hobby's|les hobbys|x
  de auto|auto's|les voitures|
  de kassa|kassa's|les caisses|
  de taxi|taxi's|les taxis|
  de paraplu|paraplu's|les parapluies|
  de dvd|dvd's|les DVD|
  de cd|cd's|les CD|
  de foto|foto's|les photos|
  de agenda|agenda's|les journaux de classe|
  de baby|baby's|les bébés|
  de pizza|pizza's|les pizzas|
  de radio|radio's|les radios|
  de opa|opa's|les grands-pères|p
  de oma|oma's|les grands-mères|p
  de tv|tv's|les télés|
  de pc|pc's|les PC|
  de wc|wc's|les toilettes|
  de kiwi|kiwi's|les kiwis|
  de euro|euro's|les euros|x
  het menu|menu's|les menus|
  de camera|camera's|les caméras|
  de piano|piano's|les pianos|
  de gsm|gsm's|les GSM|
  de cola|cola's|les colas|
`)
const VEN = lijst('ven', `
  de brief|brieven|les lettres|
  de neef|neven|les cousins|p
  de duif|duiven|les pigeons|d
  de dief|dieven|les voleurs|p
  de druif|druiven|les raisins|
  de schijf|schijven|les tranches|
  de staaf|staven|les barres|
  het lijf|lijven|les corps|x
`)
const ZEN = lijst('zen', `
  het huis|huizen|les maisons|
  de reis|reizen|les voyages|x
  de prijs|prijzen|les prix|x
  de doos|dozen|les boîtes|
  de muis|muizen|les souris|d
  de neus|neuzen|les nez|x
  de kaas|kazen|les fromages|
  de roos|rozen|les roses|
  de vaas|vazen|les vases|
  de baas|bazen|les patrons|p
  de buis|buizen|les tuyaux|
  de reus|reuzen|les géants|p
`)
const KORT = lijst('kort', `
  de bus|bussen|les bus|
  de jas|jassen|les manteaux|
  de fles|flessen|les bouteilles|
  de les|lessen|les leçons|x
  het adres|adressen|les adresses|x
  de kus|kussen|les bisous|x
  de das|dassen|les écharpes|
  de klas|klassen|les classes|
  de vis|vissen|les poissons|d
  de straf|straffen|les punitions|x
  de stof|stoffen|les tissus|
  het bos|bossen|les bois|
  de tas|tassen|les sacs|
  de boekentas|boekentassen|les cartables|
`)
const UM = lijst('um', `
  het museum|musea/museums|les musées|
  het centrum|centra/centrums|les centres|
  de datum|data/datums|les dates|x
  het aquarium|aquaria/aquariums|les aquariums|
  het podium|podia/podiums|les scènes|
  het laboratorium|laboratoria/laboratoriums|les laboratoires|
  het maximum|maxima/maximums|les maximums|x
  het minimum|minima/minimums|les minimums|x
`)
const ONR = lijst('onr', `
  het glas|glazen|les verres||korte a → lange a, en de s wordt z|le a court devient long, et le s devient z
  het schip|schepen|les navires||de i wordt een lange e|le i devient un e long
  de dag|dagen|les jours|t|geen dubbele g: da-gen|pas de double g : da-gen
  de weg|wegen|les chemins||geen dubbele g: we-gen|pas de double g : we-gen
  de stad|steden|les villes||de a wordt een lange e|le a devient un e long
  het spel|spelen|les jeux||geen dubbele l: spe-len|pas de double l : spe-len
  het kind|kinderen|les enfants|p|+ eren|+ eren
  het ei|eieren|les œufs||+ eren|+ eren
  de fotograaf|fotografen|les photographes|p|de f blijft een f (geen v)|le f reste un f (pas de v)
  het idee|ideeën|les idées|x|+ ën, met een trema|+ ën, avec un tréma
  de zee|zeeën|les mers||+ ën, met een trema|+ ën, avec un tréma
  het gat|gaten|les trous|x|geen dubbele t: ga-ten|pas de double t : ga-ten
  het pad|paden|les sentiers||geen dubbele d: pa-den|pas de double d : pa-den
  het dak|daken|les toits||geen dubbele k: da-ken|pas de double k : da-ken
  het bad|baden|les bains||geen dubbele d: ba-den|pas de double d : ba-den
  het slot|sloten|les serrures||geen dubbele t: slo-ten|pas de double t : slo-ten
  het lid|leden|les membres|p|de i wordt een lange e|le i devient un e long
  het kalf|kalveren|les veaux|d|+ eren, en de f wordt v|+ eren, et le f devient v
  het lam|lammeren|les agneaux|d|+ eren|+ eren
  de koe|koeien|les vaches|d|+ ien|+ ien
`)

export const NAAMWOORDEN: Naamwoord[] = [...EN_ALL, ...S_OK, ...APO, ...VEN, ...ZEN, ...KORT, ...UM, ...ONR]
const vind = (ev: string) => {
  const n = NAAMWOORDEN.find(x => x.ev === ev)
  if (!n) throw new Error(`meervoud : ${ev} manque`)
  return n
}

const AFKORTING = (w: string) => /^(cd|dvd|tv|pc|wc|gsm)$/.test(w)
const LANG = /(aa|ee|oo|uu)([^aeiou]+)$/

/** L'explication de la règle d'un mot (néerlandais, français). */
export function uitlegVan(n: Naamwoord): [string, string] {
  const mv = n.mv.join(' of ')
  const v = `${n.ev} → ${mv}`
  switch (n.regel) {
    case 'en': {
      if (n.mv[0] === n.ev + n.ev.slice(-1) + 'en') return [`De meeste woorden: + en. Korte klank: de medeklinker wordt dubbel: ${v}.`, `La plupart des mots : + en. Son court : la consonne est doublée.`]
      if (LANG.test(n.ev) && n.mv[0].length < n.ev.length + 2) return [`De meeste woorden: + en. Lange klank aan het eind van de lettergreep: maar één klinker: ${v}.`, `La plupart des mots : + en. Son long en fin de syllabe : une seule voyelle (${n.ev} → ${n.mv[0]}).`]
      return [`De meeste woorden: + en: ${v}.`, 'La plupart des mots : + en.']
    }
    case 's':
      if (/je$/.test(n.ev)) return [`Verkleinwoorden (-je): + s: ${v}.`, 'Les diminutifs (-je) : + s.']
      if (/e[lmnr]$/.test(n.ev)) return [`Woorden op -el, -em, -en, -er: + s: ${v}.`, 'Les mots en -el, -em, -en, -er : + s.']
      if (n.ev === 'perforator') return [`Vreemd woord: + s (of + en): ${v}.`, 'Un mot étranger : + s (ou + en).']
      return [`Vreemde woorden: + s: ${v}.`, 'Les mots étrangers : + s.']
    case 'apo':
      if (AFKORTING(n.ev)) return [`Afkortingen: + 's (met een afkappingsteken): ${v}.`, 'Les abréviations : + ’s (avec une apostrophe).']
      return [`Woorden op a, o, u, i, y: + 's (met een afkappingsteken): ${v}.`, 'Les mots en a, o, u, i, y : + ’s (avec une apostrophe).']
    case 'ven': return [`Woorden op f, na een lange klank: f → v + en: ${v}.`, 'Les mots en f, après un son long : le f devient v, + en.']
    case 'zen': return [`Woorden op s, na een lange klank: s → z + en: ${v}.`, 'Les mots en s, après un son long : le s devient z, + en.']
    case 'kort': return [`Korte klank: geen v of z (alleen na lange klanken!), de medeklinker wordt dubbel: ${v}.`, 'Son court : pas de v ni de z (seulement après un son long !), la consonne est doublée.']
    case 'um': return [`Woorden op -um: -um → a, of + s: ${v}.`, 'Les mots en -um : -um devient a, ou + s.']
    case 'onr': return [`Onregelmatig: ${v} (${n.noot}).`, `Irrégulier : ${n.noteFr}.`]
  }
}

/** De fautes que fait un élève : sans la règle d'orthographe, la mauvaise terminaison, f/s non changés… */
export function fouten(n: Naamwoord): string[] {
  const ev = n.ev, l = ev.slice(-1), klinker = /[aeiouy]$/.test(ev)
  const kort = LANG.test(ev) ? ev.replace(LANG, (_, k: string, m: string) => k[0] + m) : null
  const c: string[] = []
  const add = (...t: (string | null | false)[]) => t.forEach(x => { if (x) c.push(x) })
  switch (n.regel) {
    case 'en': add(ev + 'en', !klinker && ev + l + 'en', kort && kort + l + 'en', ev + 's', ev + "'s"); break
    case 's': add(...(/e$/.test(ev) ? [ev + 'n', ev + "'s", ev + 'ns'] : [ev + 'en', ev + l + 'en', ev + "'s", ev + 'ens'])); break
    case 'apo': add(ev + 's', ev + 'en', ev + "'en", ev + 'ss'); break
    case 'ven': add(ev + 'en', ev + 's', ev.slice(0, -1) + 'ffen', kort && kort.slice(0, -1) + 'ven', ev.slice(0, -1) + 'ven'); break
    case 'zen': add(ev + 'en', ev + 'sen', ev + 's', kort && kort.slice(0, -1) + 'zen', ev.slice(0, -1) + 'zen'); break
    case 'kort': add(ev.slice(0, -1) + (l === 's' ? 'zen' : 'ven'), ev + 'en', ev.slice(0, -1) + (l === 's' ? 'zzen' : 'vven'), ev + "'s"); break
    case 'um': add(ev + 'en', ev + "'s", ev.slice(0, -2) + 'ums', ev.slice(0, -2) + 'as', ev.slice(0, -2) + 'en'); break
    case 'onr': add(ev + 'en', !klinker && ev + l + 'en', ev + 's', ev + "'s", n.mv[0].replace(/eren$/, 'ers'), n.mv[0].replace('ën', 'en'), klinker && ev + 'n'); break
  }
  const sans = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '')
  return [...new Set(c)].filter(x => x !== ev && !n.mv.some(m => m === x || sans(m) === sans(x)))
}

/** La bonne réponse et trois pièges (les plus proches d'abord, un peu mélangés). */
function opties(bonne: string, pieges: string[], h: Hasard, n = 4): string[] {
  const p = [...new Set(pieges)].filter(x => x !== bonne)
  const eerste = melange(p.slice(0, n), h).slice(0, n - 1)
  return melange([bonne, ...eerste], h)
}

/** Un mot à mettre au pluriel : « het raam → de … ». */
function woord(n: Naamwoord, h: Hasard): QuestionMeervoud {
  const bonnes = melange(n.mv, h)
  const [uitleg, uitlegFr] = uitlegVan(n)
  return { boven: n.fr, avant: `${n.det} ${n.ev} → de `, apres: '', bonnes, options: opties(bonnes[0], fouten(n), h), uitleg, uitlegFr, astuce: 'Zet in het meervoud.' }
}
const uit = (lijst: Naamwoord[]) => (h: Hasard) => woord(un(lijst.filter(n => !n.boek), h), h)

// ------------------------------------------------------------ welke regel?
const REGELS: Record<string, [string, Naamwoord[]]> = {
  '+ en': ['', [...EN_ALL, ...KORT]],
  '+ s': ['', S_OK.filter(n => !n.boek)],
  "+ 's": ['', APO],
  'f → v + en': ['', VEN],
  's → z + en': ['', ZEN],
  '-um → a of + s': ['', UM],
}
function welkeRegel(h: Hasard): QuestionMeervoud {
  const regel = un(Object.keys(REGELS), h)
  const n = un(REGELS[regel][1], h)
  const [uitleg, uitlegFr] = uitlegVan(n)
  const andere = melange(Object.keys(REGELS).filter(r => r !== regel), h)
  // la règle voisine d'abord : + en ↔ s → z, + s ↔ + 's
  const buur: Record<string, string> = { '+ en': n.ev.endsWith('s') ? 's → z + en' : n.ev.endsWith('f') ? 'f → v + en' : '+ s', '+ s': "+ 's", "+ 's": '+ s', 'f → v + en': '+ en', 's → z + en': '+ en', '-um → a of + s': '+ en' }
  return { boven: n.fr, avant: `${n.det} ${n.ev} → `, apres: '', bonnes: [regel], options: opties(regel, [buur[regel], ...andere], h), uitleg, uitlegFr,
    astuce: 'Welke regel geldt voor het meervoud?', choixSeul: true }
}

// ------------------------------------------------------------ de, deze, die
const AANWIJZEND = [
  { ev: { de: 'de', het: 'het' }, mv: 'de' },
  { ev: { de: 'deze', het: 'dit' }, mv: 'deze' },
  { ev: { de: 'die', het: 'dat' }, mv: 'die' },
] as const
const UITLEG_LW: [string, string] = ['In het meervoud: altijd de (de en het → de), dit en deze → deze, dat en die → die. Een → geen lidwoord: een boek → boeken.',
  'Au pluriel : toujours de (de et het → de), dit et deze → deze, dat et die → die. Een → pas d’article : een boek → boeken.']
function lidwoord(h: Hasard): QuestionMeervoud {
  const n = un(NAAMWOORDEN.filter(x => !x.boek && (x.det === 'het' || h() < .35)), h)
  const a = un(AANWIJZEND, h)
  const ev = a.ev[n.det]
  const pieges = [ev, ...(['de', 'het', 'deze', 'die', 'dit', 'dat'] as const).filter(x => x !== a.mv && x !== ev)]
  return { boven: n.fr, avant: `${ev} ${n.ev} → `, apres: ` ${n.mv[0]}`, bonnes: [a.mv], options: opties(a.mv, pieges, h), uitleg: UITLEG_LW[0], uitlegFr: UITLEG_LW[1],
    astuce: 'Welk woord komt voor het meervoud?' }
}

// ------------------------------------------------------------ des phrases au pluriel
/** Une phrase : du texte et des morceaux qui changent au pluriel (« (ev|mv1/mv2|piège,piège) ») ;
 *  sans pièges, le morceau est un nom (pièges calculés) ou un lidwoord. */
type Stuk = string | { ev: string; mv: string[]; pieges?: string[] }
function ontleed(zin: string): Stuk[] {
  return zin.split(/(\([^)]*\))/).filter(Boolean).map(s => {
    if (!s.startsWith('(')) return s
    const [ev, mv, pieges] = s.slice(1, -1).split('|')
    return { ev, mv: mv.split('/'), pieges: pieges ? pieges.split(',') : undefined }
  })
}
const LW = ['de', 'het', 'deze', 'die', 'dit', 'dat']
const UITLEG_WW: [string, string] = ['Een onderwerp in het meervoud → de persoonsvorm in het meervoud: is → zijn, loopt → lopen.',
  'Un sujet au pluriel → le verbe au pluriel : is → zijn, loopt → lopen.']
const UITLEG_VNW: [string, string] = ['In het meervoud: ik → wij (we), jij/je → jullie, hij/zij → zij (ze); mijn → ons/onze, zijn/haar → hun.',
  'Au pluriel : je → wij (we), tu → jullie, il/elle → zij (ze) ; mon → ons/onze, son/sa → hun.']

/** Le trou dans une phrase : un morceau qui change, les autres déjà au pluriel. */
function zinMetGat(zin: string, h: Hasard, boven: 'enkelvoud' | 'haakjes'): QuestionMeervoud {
  const stukken = ontleed(zin)
  const gaten = stukken.map((s, i) => (typeof s === 'string' ? -1 : i)).filter(i => i >= 0)
  const g = un(gaten, h)
  const st = stukken[g] as Exclude<Stuk, string>
  const mv = (s: Stuk) => (typeof s === 'string' ? s : s.mv[0])
  const avant = stukken.slice(0, g).map(mv).join('') + (boven === 'haakjes' ? `(${st.ev}) ` : '')
  const apres = stukken.slice(g + 1).map(mv).join('')
  const bonnes = melange(st.mv, h)
  let pieges: string[], uitleg: [string, string]
  if (st.pieges) {
    pieges = [st.ev, ...st.pieges]
    uitleg = /^(ik|jij|je|hij|zij|ze|mijn|zijn|haar)$/i.test(st.ev) ? UITLEG_VNW : UITLEG_WW
  } else if (LW.includes(st.ev.toLowerCase())) {
    pieges = [st.ev.toLowerCase(), ...LW]
    uitleg = UITLEG_LW
  } else {
    const n = vind(st.ev.replace(/^een /, ''))
    pieges = fouten(n)
    uitleg = uitlegVan(n)
  }
  const avantNet = avant.replace(/ +$/, ' ')
  return {
    boven: boven === 'enkelvoud' ? stukken.map(s => (typeof s === 'string' ? s : s.ev)).join('') : undefined,
    avant: avantNet, apres, bonnes: bonnes.map(b => b.toLowerCase()), options: opties(bonnes[0].toLowerCase(), pieges.map(p => p.toLowerCase()), h),
    uitleg: uitleg[0], uitlegFr: uitleg[1], astuce: boven === 'enkelvoud' ? 'Zet de zin in het meervoud.' : 'Zet het woord tussen haakjes in het meervoud.',
  }
}

const BIJV = ['nieuw', 'oud', 'groot', 'klein', 'mooi', 'duur']
const MENSEN_WW = [
  ['speelt', 'spelen', 'speel,speelen,spellen', 'in de tuin'], ['loopt', 'lopen', 'loop,loopen,loppen', 'naar school'], ['zingt', 'zingen', 'zing,zingte,zinggen', 'een liedje'],
  ['leest', 'lezen', 'lees,leesen,lessen', 'een boek'], ['slaapt', 'slapen', 'slaap,slaapen,slappen', 'nog'], ['eet', 'eten', 'eeten,et,etten', 'een appel'],
  ['woont', 'wonen', 'woon,woonen,wonnen', 'in Brussel'], ['werkt', 'werken', 'werk,werkte,werkken', 'hard'], ['komt', 'komen', 'kom,kommen,komten', 'morgen'],
]
const DIEREN_WW = [['slaapt', 'slapen', 'slaap,slaapen,slappen', 'in de tuin'], ['eet', 'eten', 'eeten,et,etten', 'veel'], ['loopt', 'lopen', 'loop,loopen,loppen', 'in de tuin'], ['speelt', 'spelen', 'speel,speelen,spellen', 'graag']]

/** Une phrase nouvelle : « Dat huis is groot. » → « Die huizen zijn groot. », « De leerling speelt in de tuin. »… */
function nieuweZin(h: Hasard): QuestionMeervoud {
  const n = un(NAAMWOORDEN.filter(x => !x.boek && x.soort !== 'x' && x.soort !== 't'), h)
  const a = un(AANWIJZEND, h)
  const lw = hoofd(a.ev[n.det]), lwMv = hoofd(a.mv)
  const naam = `(${lw}|${lwMv}) (${n.ev}|${n.mv.join('/')})`
  let zin: string
  if ((n.soort === 'p' || n.soort === 'd') && h() < .75) {
    const [ev, mv, p, rest] = un(n.soort === 'p' ? MENSEN_WW : DIEREN_WW, h)
    zin = `${naam} (${ev}|${mv}|${p}) ${rest}.`
  } else if (h() < .3) {
    zin = `Waar (is|zijn|ben,bent) ${naam.replace(`(${lw}|${lwMv})`, `(${a.ev[n.det]}|${a.mv})`)}?`
  } else {
    zin = `${naam} (is|zijn|ben,bent) ${un(BIJV, h)}.`
  }
  return zinMetGat(zin, h, 'enkelvoud')
}

// ------------------------------------------------------------ le livre (p. 37-40)
const BOEK_WOORDEN = ['vriend', 'boek', 'fiets', 'raam', 'jas', 'fles', 'haven', 'postzegel', 'trainer', 'meisje', 'bodem', 'café', 'hobby', 'auto',
  'kassa', 'taxi', 'paraplu', 'dvd', 'brief', 'neef', 'huis', 'reis', 'prijs', 'doos', 'museum', 'centrum', 'datum', 'glas', 'schip', 'dag', 'weg',
  'stad', 'spel', 'kind', 'ei', 'fotograaf',
  // oefening I (p. 39)
  'leerling', 'station', 'leraar', 'drankje', 'idee', 'zus', 'bord', 'perforator', 'cd', 'toets', 'pennenzak', 'adres']
/** oefening II (p. 40) : le mot entre parenthèses */
const OEF_II = [
  'In mijn nieuwe huis wil ik grote (raam|ramen).',
  'Veel (jongen|jongens) lopen in de (bos|bossen).',
  'Ik heb drie (neef|neven) en twee (nicht|nichten).',
  'Brussel en Gent zijn twee grote (stad|steden).',
  'Die (man|mannen) drinken telkens twee (glas|glazen) bier.',
  'Alle (weg|wegen) leiden naar Rome.',
  'De lerares stelt ons veel (vraag|vragen).',
  'Moeder gaat straks de (foto|foto\'s) halen.',
  'In de winter zijn de (dag|dagen) kort.',
  'Neem jullie (agenda|agenda\'s).',
  'De (kind|kinderen) vragen de (doos|dozen) (snoepje|snoepjes).',
  'De (bakker|bakkers) maken \'s morgens veel (broodje|broodjes).',
]
/** oefening III (p. 40) : toute la phrase au pluriel */
const OEF_III = [
  'De (boekentas|boekentassen) van (het|de) (meisje|meisjes) (is|zijn|ben,bent) zeer duur.',
  '(Hij|Zij/Ze|hij,wij,jullie) (loopt|lopen|loop,loopen) met (zijn|hun|zijn,hen,haar) (vriend|vrienden) naar school.',
  'Mijn (zoon|zonen/zoons) (koopt|kopen|koop,koopen) (een plaat|platen|plaats,plaaten,platten) van die (zanger|zangers).',
  'De (zee|zeeën) (is|zijn|ben,bent) blauw.',
  'Hoe groot (is|zijn|ben,bent) (dat|die) (huis|huizen)?',
  'Waar (staat|staan|staat,sta,staen) (het|de) (kind|kinderen)?',
  '(Ik|Wij/We|ik,jullie,zij) (lees|lezen|leest,leesen,lees) (dit|deze) (boek|boeken) niet.',
  '(Hij|Zij/Ze|hij,wij,jullie) (heeft|hebben|heeft,heb,hebt) (zijn|hun|zijn,hen,haar) (paraplu|paraplu\'s).',
  '(Ken|Kennen|ken,kent,kenen) (je|jullie|je,jij,u) deze (jongen|jongens)?',
]
function boek(h: Hasard): QuestionMeervoud {
  const r = h()
  if (r < .45) return woord(vind(un(BOEK_WOORDEN, h)), h)
  if (r < .75) return zinMetGat(un(OEF_II, h), h, 'haakjes')
  return zinMetGat(un(OEF_III, h), h, 'enkelvoud')
}

export const MEERVOUD = [
  { id: 'en', nl: '+ en (de meeste woorden)', fr: 'la plupart des mots : + en (vriend → vrienden, jas → jassen, raam → ramen)', faire: uit([...EN_ALL, ...KORT]) },
  { id: 's', nl: '+ s (el, em, en, er, vreemde woorden, verkleinwoorden)', fr: '+ s (haven → havens, café → cafés, meisje → meisjes)', faire: uit(S_OK) },
  { id: 'apo', nl: "+ 's (a, o, u, i, y, afkortingen)", fr: '+ ’s (auto → auto’s, dvd → dvd’s)', faire: uit(APO) },
  { id: 'fs', nl: 'f → ven, s → zen (alleen na lange klanken)', fr: 'brief → brieven, huis → huizen, mais bus → bussen', faire: (h: Hasard) => woord(un(h() < .5 ? [...VEN, ...ZEN] : KORT, h), h) },
  { id: 'um', nl: '-um → a of s', fr: 'museum → musea ou museums', faire: uit(UM) },
  { id: 'onr', nl: 'onregelmatige meervouden', fr: 'les pluriels irréguliers (glas → glazen, kind → kinderen)', faire: uit(ONR) },
  { id: 'regel', nl: 'welke regel?', fr: 'quelle règle pour le pluriel ?', faire: welkeRegel },
  { id: 'lidwoord', nl: 'de, deze, die in het meervoud', fr: 'het → de, dit → deze, dat → die', faire: lidwoord },
  { id: 'zinnen', nl: 'zinnen in het meervoud', fr: 'mettre une phrase au pluriel (Dat huis is groot → Die huizen zijn groot)', faire: nieuweZin },
  { id: 'boek', nl: 'de woorden en zinnen van het boek', fr: 'les mots et les phrases du cours (p. 37-40)', faire: boek },
] as const
export const questionMeervoud = (i: number, h: Hasard = Math.random): QuestionMeervoud => MEERVOUD[i].faire(h)
