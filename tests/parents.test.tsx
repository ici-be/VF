// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { render } from 'preact'
import { act } from 'preact/test-utils'
import { Parents } from '../src/ui/Parents'
import { estPageParents, erreursDe, joursDe, lienParents, noteSur20, parExercice, prenomParents } from '../src/lib/parents'
import { _reinitialiser, compterVu, fusionner, journal, noter, recordDeJours, remplacer, sauvegarde, type Sauvegarde } from '../src/lib/progression'
import { compresser } from '../src/lib/script'
import { ecrire, lire } from '../src/lib/stockage'
import { chargerReglages } from '../src/lib/reglages'
import type { Vocabulaire } from '../src/lib/mots'

const midi = (d: string) => new Date(d + 'T12:00').getTime()
const chemie = (exercice: string) => ({ exercice, matiere: 'NW Chemie' })
const mot = (nl: string) => ({ id: nl, matiere: 'NW Chemie', chapitre: '1', nl, det: '', fr: 'fr-' + nl, definition: '', exemple: '', remarque: '' })
const voc: Vocabulaire = { misAJour: 0, matieres: [{ nom: 'NW Chemie', chapitres: ['1'], mots: [mot('bodem'), mot('zand')] }] }
/** ce que fait le script du tableau, avec son propre code */
const reunir = new Function(readFileSync('outils/recevoir-mots.gs', 'utf8').match(/function reunir\([\s\S]*?\n}/)![0] + '; return reunir')() as (a: Sauvegarde, b: Sauvegarde) => Sauvegarde
const copie = <T,>(x: T): T => JSON.parse(JSON.stringify(x))
const appareilNeuf = (id: string) => { localStorage.clear(); _reinitialiser(); ecrire('appareil', id) }

beforeEach(() => appareilNeuf('telephone-1'))

describe('résultats par exercice', () => {
  it('comptés par jour, exercice et matière ; le Défilement compte des mots vus', () => {
    noter('bodem', 'juste', midi('2026-12-20'), chemie('qcm')); noter('zand', 'faux', midi('2026-12-20'), chemie('qcm'))
    noter('zand', 'presque', midi('2026-12-21'), chemie('ecrit')); compterVu('defilement', 'NW Chemie', midi('2026-12-21'))
    const jours = joursDe(sauvegarde())
    expect(jours.map(j => [j.jour, j.reponses])).toEqual([['2026-12-21', 2], ['2026-12-20', 2]])
    expect(jours[1].lignes).toEqual([{ exercice: 'qcm', matiere: 'NW Chemie', juste: 1, presque: 0, faux: 1, vu: 0 }])
    expect(noteSur20(jours[1].lignes[0])).toBe(10)
    expect(noteSur20({ juste: 0, presque: 0, faux: 0, vu: 3 })).toBeNull()
    expect(joursDe(sauvegarde(), '2026-12-21')).toHaveLength(1)
    expect(parExercice(jours)).toHaveLength(3)
    expect(erreursDe(sauvegarde(), voc).map(x => x.mot.nl)).toEqual(['zand'])
  })
  it('deux appareils le même jour s’additionnent, à travers le script actuel, sans se compter deux fois', () => {
    noter('bodem', 'juste', midi('2026-12-20'), chemie('qcm'))
    const a = copie(sauvegarde())
    appareilNeuf('ordinateur-2')
    noter('zand', 'juste', midi('2026-12-20'), chemie('qcm')); noter('zand', 'faux', midi('2026-12-20'), chemie('qcm'))
    let s = reunir(copie(a), copie(sauvegarde()))
    fusionner(copie(s))
    s = reunir(s, copie(sauvegarde()))
    expect(joursDe(s)[0]).toMatchObject({ reponses: 3, lignes: [{ juste: 2, faux: 1 }] })
  })
  it('le journal reste un nombre par jour (séries, record), même rechargé ou remplacé', () => {
    for (let i = 0; i < 10; i++) { noter('m' + i, 'juste', midi('2026-12-20'), chemie('qcm')); noter('m' + i, 'juste', midi('2026-12-21'), chemie('qcm')) }
    const s = copie(sauvegarde())
    expect(Object.keys(journal())).toEqual(['2026-12-20', '2026-12-21'])
    expect(recordDeJours()).toBe(2)
    remplacer({ progression: {}, journal: {}, ratesInterro: [] })
    expect(joursDe(sauvegarde())).toEqual([])          // un autre prénom ne garde rien du précédent
    remplacer(s)
    expect(Object.keys(journal())).toEqual(['2026-12-20', '2026-12-21'])
    expect(sauvegarde().journal).toEqual(s.journal)
  })
  it('un jour d’avant le détail : seulement le nombre de réponses', () => {
    expect(joursDe({ progression: {}, journal: { '2026-11-02': 14 }, ratesInterro: [] })).toEqual([{ jour: '2026-11-02', reponses: 14, lignes: [] }])
  })
})

describe('page des parents', () => {
  let racine: HTMLElement
  const attendre = () => act(async () => { await new Promise(r => setTimeout(r, 60)) })
  const monter = (prenom: string) => act(() => render(<Parents voc={voc} prenom={prenom} reglages={chargerReglages(voc)} setReglages={() => {}} nbDuJour={0} aller={{ accueil() {}, reviser() {}, suivi() {}, nouveaux() {}, mots() {} }} />, racine))
  beforeEach(() => { racine = document.body.appendChild(document.createElement('div')); window.scrollTo = () => {} })
  afterEach(() => { act(() => render(null, racine)); racine.remove(); vi.unstubAllGlobals() })

  it('l’adresse', () => {
    expect(lienParents('Zoé', 'https://ici.be/VF/')).toBe('https://ici.be/VF/#parents=Zo%C3%A9')
    expect(prenomParents('#parents=Zo%C3%A9')).toBe('Zoé')
    expect([estPageParents('#parents'), estPageParents('#parents=Emma'), prenomParents('#parents'), estPageParents('#u=Emma')]).toEqual([true, true, '', false])
  })
  it('un prénom tapé : l’utilisation et les résultats, sans rien envoyer ni changer sur l’appareil', async () => {
    noter('bodem', 'juste', Date.now(), chemie('qcm')); noter('zand', 'faux', Date.now(), chemie('qcm'))
    const donnees = await compresser(sauvegarde())
    appareilNeuf('parent')
    const f = vi.fn(async (_url: string, _o: RequestInit) => ({ json: async () => ({ ok: true, nom: 'Emma', existe: true, donnees }) }))
    vi.stubGlobal('fetch', f)
    monter('')
    const champ = racine.querySelector<HTMLInputElement>('#eleve')!
    act(() => { champ.value = 'emma'; champ.dispatchEvent(new Event('input', { bubbles: true })) })
    act(() => { racine.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })) })
    await attendre()
    expect(racine.textContent).toContain('Dernière utilisation : aujourd’hui')
    expect(racine.textContent).toContain('QCM · Chemie')
    expect(racine.textContent).toContain('1 juste · 1 raté')
    expect(racine.textContent).toContain('10/20')
    expect(racine.textContent).toContain('zand → fr-zand')
    expect(f).toHaveBeenCalledTimes(1)
    expect(JSON.parse(f.mock.calls[0][1].body as string)).toEqual({ action: 'profil', nom: 'emma', appareil: 'parent' })
    expect([lire('utilisateur', ''), sauvegarde().progression]).toEqual(['', {}])
  })
  it('l’enfant en mémoire s’ouvre d’office, dans le cadre ; une matière à gauche filtre', async () => {
    noter('bodem', 'juste', Date.now(), chemie('qcm'))
    const donnees = await compresser(sauvegarde())
    appareilNeuf('parent'); ecrire('parents-prenom', 'Emma')
    vi.stubGlobal('fetch', async () => ({ json: async () => ({ ok: true, nom: 'Emma', existe: true, donnees }) }))
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
    monter(''); await attendre()
    expect(racine.querySelector('h1')!.textContent).toBe('Résultats d’Emma')
    expect(racine.querySelector('#eleve')).toBeNull()
    expect(racine.querySelector('.nav-haut [aria-current=page]')!.textContent).toContain('Suivi')
    expect(racine.querySelector('.matiere [aria-label*="1 en cours"]')).not.toBeNull()   // la progression de l'enfant, pas celle de l'appareil
    act(() => racine.querySelector<HTMLElement>('.matiere')!.click())
    expect(racine.textContent).toContain('Seulement Chemie')
    act(() => [...racine.querySelectorAll('button')].find(b => b.textContent === 'Un autre enfant')!.click())
    expect(racine.querySelector('#eleve')).not.toBeNull()
  })
  it('prénom inconnu, ou pas de réseau : le dit', async () => {
    vi.stubGlobal('fetch', async () => ({ json: async () => ({ ok: true, nom: 'Xyz', existe: false, donnees: '' }) }))
    monter('Xyz'); await attendre()
    expect(racine.textContent).toContain('Rien n’est enregistré au prénom Xyz')
    act(() => render(null, racine))
    vi.stubGlobal('fetch', () => Promise.reject(new Error('réseau')))
    monter('Xyz'); await attendre()
    expect(racine.querySelector('[role=alert]')).not.toBeNull()
  })
})
