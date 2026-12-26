// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'preact'
import { act } from 'preact/test-utils'
import { Fin } from '../src/ui/Fin'
import { Suivi } from '../src/ui/Suivi'
import { Seance, type Bilan } from '../src/ui/Seance'
import { Accueil } from '../src/ui/Accueil'
import { Liste } from '../src/ui/Liste'
import { chargerReglages, type Reglages } from '../src/lib/reglages'
import { _reinitialiser, suivi } from '../src/lib/progression'
import { ecrire, surEchec } from '../src/lib/stockage'
import type { Carte } from '../src/lib/seance'
import type { Mot, Vocabulaire } from '../src/lib/mots'

const mot = (nl: string, fr: string): Mot => ({ id: nl, matiere: 'NW Biologie', chapitre: '1', nl, det: '', fr, definition: '', exemple: '', remarque: '' })
const mots = [mot('boom', 'arbre'), mot('vis', 'poisson'), mot('zee', 'mer'), mot('blad', 'feuille')]
const voc: Vocabulaire = { misAJour: 0, matieres: [{ nom: 'NW Biologie', chapitres: ['1', '2'], mots }, { nom: 'Religion', chapitres: ['1'], mots: [{ ...mot('autel', 'table'), matiere: 'Religion' }] }] }
const reglages = (p: Partial<Reglages> = {}): Reglages => ({ ...chargerReglages(voc), voix: false, ...p })
let racine: HTMLElement
const monter = (v: preact.ComponentChild) => act(() => render(v, racine))
const boutons = () => [...racine.querySelectorAll('button')]
const bouton = (t: string | RegExp) => boutons().find(b => (typeof t === 'string' ? b.textContent!.includes(t) : t.test(b.textContent!)))

beforeEach(() => {
  localStorage.clear(); _reinitialiser()
  racine = document.body.appendChild(document.createElement('div'))
  vi.stubGlobal('fetch', () => Promise.reject(new Error('pas de réseau')))
  window.scrollTo = () => {}
})
afterEach(() => { act(() => render(null, racine)); racine.remove(); vi.unstubAllGlobals(); surEchec(() => {}) })

const aller = { accueil: () => {}, reviser: () => {}, nouveaux: () => {}, mots: () => {}, suivi: () => {} }
const telephone = () => vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }))

describe('fin de série', () => {
  const serie: Carte[] = [{ mot: mots[0], sens: 'nl-fr', exercice: 'qcm' }]
  const bilan: Bilan = { serie, juste: 0, presque: 0, faux: 1, aRevoir: [mots[0]], notee: true, meilleurCombo: 0 }
  it('révision du jour : son nom, la suite, et les ratées gardent leur exercice', () => {
    const rejouer = vi.fn()
    monter(<Fin bilan={bilan} reglages={reglages({ exercice: 'motscroises' })} rejouer={rejouer} accueil={() => {}} duJour={5} />)
    expect(racine.textContent).toContain('Révision du jour · 1 carte')
    expect(racine.textContent).not.toContain('Mots croisés')
    expect(bouton('Nouvelle série')).toBeUndefined()
    act(() => bouton('Revoir la carte ratée')!.click())
    expect(rejouer.mock.calls[0][0][0]).toMatchObject({ exercice: 'qcm', reprise: false })
    act(() => bouton('Continuer la révision · 5 cartes')!.click())
    expect(rejouer).toHaveBeenLastCalledWith()
  })
  it('révision du jour finie : pas de nouvelle série ; série ordinaire : comme avant', () => {
    monter(<Fin bilan={bilan} reglages={reglages()} rejouer={() => {}} accueil={() => {}} duJour={0} />)
    expect(bouton(/Continuer|Nouvelle série/)).toBeUndefined()
    monter(<Fin bilan={bilan} reglages={reglages()} rejouer={() => {}} accueil={() => {}} />)
    expect(bouton('Nouvelle série')).toBeDefined()
    expect(racine.textContent).toContain('QCM · 1 mot')
  })
})

describe('séance', () => {
  it('questions de cours : muettes en Nederlands (deux langues mêlées), lues dans les autres matières', () => {
    const son = (matiere: string) => {
      const m: Mot = { ...mot('Hoe vertaal je « aimer »?', 'Met houden van'), matiere, vraag: { leurres: ['a', 'b', 'c'], elements: [], nombre: 0, page: '', interro: '' } as unknown as Mot['vraag'] }
      monter(<Seance key={matiere} serie={[{ mot: m, sens: 'nl-fr', exercice: 'questions' }]} voc={voc} reglages={reglages()} setReglages={() => {}} quitter={() => {}} terminer={() => {}} />)
      return racine.querySelector('.bouton-son')!.getAttribute('aria-label')
    }
    expect(son('Nederlands')).toBe('Pas de son pour cet exercice')
    expect(son('NW Biologie')).toBe('Remettre le son')
  })
  it('un QCM raté : noté une fois, reposé en fin de série, puis le bilan', () => {
    const terminer = vi.fn()
    monter(<Seance serie={[{ mot: mots[0], sens: 'nl-fr', exercice: 'qcm' }]} voc={voc} reglages={reglages()} setReglages={() => {}} quitter={() => {}} terminer={terminer} />)
    const faux = () => [...racine.querySelectorAll<HTMLButtonElement>('.choix button')].find(b => !b.textContent!.includes('arbre'))!
    act(() => faux().click())
    act(() => bouton('Suivant')!.click())
    expect(suivi('boom')).toMatchObject({ rates: 1, vus: 1, boite: 0 })
    expect(racine.textContent).toContain('2 / 2')
    act(() => faux().click())
    act(() => bouton('Suivant')!.click())
    expect(suivi('boom')!.vus).toBe(1)
    expect(terminer.mock.calls[0][0]).toMatchObject({ faux: 1, juste: 0 })
  })
})

describe('accueil et suivi', () => {
  const accueil = (r: Reglages, p = {}) => <Accueil voc={voc} chargement={{ etat: 'ok' }} actualiser={() => {}} reglages={r} setReglages={() => {}}
    lancer={() => {}} aller={aller} nbDuJour={0} {...p} />
  it('les onglets des exercices au clavier', () => {
    monter(accueil(reglages()))
    const onglets = () => [...racine.querySelectorAll<HTMLElement>('[role=tab]')]
    expect(onglets()[0].getAttribute('aria-selected')).toBe('true')
    act(() => { onglets()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true })) })
    expect(onglets().at(-1)!.getAttribute('aria-selected')).toBe('true')
    expect(onglets().map(o => o.tabIndex).filter(t => t === 0)).toHaveLength(1)
  })
  it('« Réviser aujourd’hui » seulement s’il y a de quoi ; la date d’interro si un seul chapitre est choisi', () => {
    monter(accueil(reglages()))
    expect(racine.querySelector('.jour-accueil')).toBeNull()
    expect(racine.querySelector('.date-interro')).toBeNull()
    monter(accueil(reglages({ chapitres: ['NW Biologie␟1'] }), { nbDuJour: 3 }))
    expect(racine.querySelector('.jour-accueil')!.textContent).toContain('3 cartes')
    expect(racine.querySelector('.date-interro')).not.toBeNull()
  })
  it('téléphone : la matière, puis l’exercice ; « Combiner » ajoute une matière sans quitter l’écran', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }))
    const setReglages = vi.fn(), versExercice = vi.fn(), lancer = vi.fn()
    monter(accueil(reglages(), { setReglages, versExercice, lancer }))
    expect(racine.querySelector('[role=tab]')).toBeNull()
    act(() => bouton('Combiner')!.click())
    act(() => bouton('Religion')!.click())
    expect(setReglages.mock.lastCall![0].matieres).toEqual(['NW Biologie', 'Religion'])
    expect(versExercice).not.toHaveBeenCalled()
    act(() => bouton('Continuer')!.click())
    expect(versExercice).toHaveBeenCalledTimes(1)
    act(() => bouton('Religion')!.click())
    expect(setReglages.mock.lastCall![0].matieres).toEqual(['Religion'])
    expect(versExercice).toHaveBeenCalledTimes(2)
    monter(accueil(reglages(), { etape: 'exercice', lancer }))
    expect(racine.querySelectorAll('[role=tab]').length).toBeGreaterThan(0)
    expect(bouton('Commencer')).toBeDefined()
  })
  it('téléphone : glisser le bandeau change de matière ; pas depuis le bord, ni en défilant, ni si plusieurs sont combinées', () => {
    vi.useFakeTimers()
    try {
      telephone()
      const setReglages = vi.fn()
      const glisser = (x: number, dx: number, dy = 0) => {
        const el = racine.querySelector('.reprendre')!
        const envoyer = (type: string, p: object, fini = false) => act(() => { el.dispatchEvent(Object.assign(new Event(type, { bubbles: true }), { touches: fini ? [] : [p], changedTouches: [p] })) })
        envoyer('touchstart', { clientX: x, clientY: 100 })
        envoyer('touchmove', { clientX: x + dx, clientY: 100 + dy })
        envoyer('touchend', { clientX: x + dx, clientY: 100 + dy }, true)
        act(() => { vi.advanceTimersByTime(1000) })
      }
      const page = (p = {}) => monter(accueil(reglages({ matieres: ['NW Biologie'], ...p }), { etape: 'exercice', setReglages }))
      page()
      glisser(5, 120); glisser(200, -90, 100); glisser(200, -30)
      expect(setReglages).not.toHaveBeenCalled()
      glisser(200, -90)
      expect(setReglages.mock.lastCall![0].matieres).toEqual(['Religion'])
      page({ matieres: ['Religion'] })
      glisser(200, 90)
      expect(setReglages.mock.lastCall![0].matieres).toEqual(['NW Biologie'])
      page({ matieres: ['NW Biologie', 'Religion'] })
      glisser(200, -90)
      expect(setReglages).toHaveBeenCalledTimes(2)
      expect(racine.querySelector('.points')).toBeNull()
    } finally { vi.useRealTimers() }
  })
  it('les réglages en listes déroulantes', () => {
    const setReglages = vi.fn()
    monter(accueil(reglages(), { setReglages }))
    const combien = racine.querySelector<HTMLSelectElement>('select[aria-label="Combien de mots"]')!
    combien.value = '30'
    act(() => { combien.dispatchEvent(new Event('change', { bubbles: true })) })
    expect(setReglages.mock.lastCall![0].nombre).toBe(30)
  })
  it('le suivi dit ce qui est envoyé, selon qu’un prénom est choisi', () => {
    const page = () => <Suivi voc={voc} reglages={reglages()} setReglages={() => {}} aller={aller} nbDuJour={0} parents={() => {}} />
    monter(page())
    expect(racine.textContent).toContain('n’est envoyée nulle part')
    act(() => render(null, racine))
    ecrire('utilisateur', 'Emma')
    monter(page())
    expect(racine.textContent).not.toContain('nulle part')
    expect(racine.textContent).toContain('enregistrée en ligne')
  })
})

describe('la page Mots', () => {
  const liste = (p = {}) => <Liste voc={voc} reglages={reglages({ matieres: ['NW Biologie'] })} setReglages={() => {}} vueInitiale="tous" aller={aller} nbDuJour={0} lancer={() => {}} lancerAvec={() => {}} {...p} />
  it('ordinateur : le cadre reste (matières, menu, page en évidence), sans flèche de retour', () => {
    const setReglages = vi.fn(), accueil = vi.fn()
    monter(liste({ setReglages, aller: { ...aller, accueil } }))
    expect(racine.querySelectorAll('main')).toHaveLength(1)
    expect(racine.querySelector('.nav-haut [aria-current=page]')!.textContent).toContain('Mots')
    expect(racine.querySelector('[aria-label="Retour au menu"]')).toBeNull()
    act(() => racine.querySelector<HTMLElement>('[data-matiere="Religion"]')!.click())
    expect(setReglages.mock.lastCall![0].matieres).toEqual(['Religion'])
    act(() => [...racine.querySelectorAll<HTMLElement>('.puce')].find(b => b.textContent!.includes('Chapitre 1'))!.click())
    expect(setReglages.mock.lastCall![0].chapitres).toEqual(['NW Biologie␟1'])
    act(() => bouton('Exercices')!.click())
    expect(accueil).toHaveBeenCalledTimes(1)
  })
  it('« S’entraîner » : la série du menu, ou seulement les mots trouvés par la recherche', () => {
    const lancer = vi.fn()
    monter(liste({ lancer }))
    act(() => bouton('S’entraîner')!.click())
    expect(lancer.mock.lastCall![0]).toBeUndefined()
    const cherche = racine.querySelector<HTMLInputElement>('#cherche')!
    cherche.value = 'arbre'
    act(() => { cherche.dispatchEvent(new Event('input', { bubbles: true })) })
    act(() => bouton('S’entraîner')!.click())
    expect(lancer.mock.lastCall![0].map((c: Carte) => c.mot.nl)).toEqual(['boom'])
  })
  it('téléphone : comme avant, la flèche et pas de cadre', () => {
    telephone()
    monter(liste())
    expect(racine.querySelector('aside')).toBeNull()
    expect(racine.querySelector('[aria-label="Retour au menu"]')).not.toBeNull()
  })
})

describe('stockage plein', () => {
  it('prévient au lieu de perdre la progression en silence', () => {
    const dit = vi.fn()
    surEchec(dit)
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => { throw new Error('QuotaExceededError') } })
    ecrire('progression', {})
    expect(dit).toHaveBeenCalledWith('progression')
  })
})
