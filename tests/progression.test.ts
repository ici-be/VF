import { beforeEach, describe, expect, it } from 'vitest'
import { motsARevoir, noter, suivi, _reinitialiser } from '../src/lib/progression'
import type { Mot } from '../src/lib/mots'

const mot = (nl: string): Mot => ({ id: nl, matiere: 'Bio', chapitre: '1', nl, det: '', fr: nl, definition: '', exemple: '', remarque: '' })
const JOUR = 86_400_000
const t0 = Date.UTC(2026, 9, 1)

describe('mots à revoir', () => {
  beforeEach(() => _reinitialiser())
  it('compte les échecs et leur date', () => {
    noter('aap', 'faux', t0)
    noter('aap', 'juste', t0 + JOUR)
    noter('aap', 'faux', t0 + 2 * JOUR)
    expect(suivi('aap')).toMatchObject({ rates: 2, dernierRate: t0 + 2 * JOUR, boite: 0, vus: 3, justes: 1 })
  })
  it('les plus fragiles d’abord, puis les plus souvent ratés, puis les plus récents', () => {
    const mots = ['aap', 'dier', 'plant', 'boom', 'vis'].map(mot)
    noter('aap', 'faux', t0)                                   // raté il y a longtemps (dans le mois)
    noter('dier', 'faux', t0 + 5 * JOUR)                       // raté plus récemment
    noter('plant', 'faux', t0); noter('plant', 'juste', t0 + JOUR)   // raté puis réussi une fois : boîte 1
    noter('boom', 'faux', t0)
    for (const j of [0, 1, 3]) noter('boom', 'juste', t0 + j * JOUR) // rattrapé : plus à revoir
    noter('vis', 'juste', t0)                                  // jamais raté
    expect(motsARevoir(mots, 30, t0 + 6 * JOUR).map(x => x.mot.nl)).toEqual(['dier', 'aap', 'plant'])
    noter('aap', 'faux', t0 + JOUR)                            // aap : 2 échecs, passe devant dier
    expect(motsARevoir(mots, 30, t0 + 6 * JOUR).map(x => x.mot.nl)).toEqual(['aap', 'dier', 'plant'])
  })
  it('oublie les échecs de plus de 30 jours et se limite à max', () => {
    const mots = Array.from({ length: 40 }, (_, i) => mot('m' + i))
    mots.forEach((m, i) => noter(m.id, 'faux', t0 + i * 1000))
    expect(motsARevoir(mots, 30, t0 + JOUR)).toHaveLength(30)
    expect(motsARevoir(mots, 30, t0 + 31 * JOUR)).toHaveLength(0)
  })
})

import { appliquerRates } from '../src/lib/progression'
describe('erreurs des interros en classe', () => {
  beforeEach(() => {
    _reinitialiser()
    const m = new Map<string, string>()
    globalThis.localStorage = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) } as Storage
  })
  const rate = (nl: string, date: string): Mot => ({ ...mot(nl), rate: { interro: 'Toets 5', reponse: '', date } })
  const jour = (d: string) => new Date(d + 'T12:00').getTime()
  it('comptent comme une réponse fausse le jour de l’interro, une seule fois', () => {
    const mots = [rate('eeuw', '2026-10-05'), mot('jaar')]
    expect(appliquerRates(mots)).toBe(1)
    expect(suivi('eeuw')).toMatchObject({ boite: 0, rates: 1, dernierRate: jour('2026-10-05') })
    expect(appliquerRates(mots)).toBe(0)
    expect(suivi('eeuw')!.rates).toBe(1)
    expect(motsARevoir(mots, 30, jour('2026-10-11')).map(x => x.mot.nl)).toEqual(['eeuw'])
  })
  it('ce que l’élève a réussi depuis l’interro garde la main', () => {
    for (const d of ['2026-10-06', '2026-10-07', '2026-10-09']) noter('eeuw', 'juste', jour(d))
    appliquerRates([rate('eeuw', '2026-10-05')])
    expect(suivi('eeuw')).toMatchObject({ boite: 3, rates: 1 })
    expect(motsARevoir([mot('eeuw')], 30, jour('2026-10-11'))).toHaveLength(0)
  })
  it('un mot su avant l’interro, raté à l’interro, redevient à revoir', () => {
    for (const d of ['2026-10-01', '2026-10-02', '2026-10-04']) noter('eeuw', 'juste', jour(d))
    expect(suivi('eeuw')!.boite).toBe(3)
    appliquerRates([rate('eeuw', '2026-10-05')])
    expect(suivi('eeuw')!.boite).toBe(0)
  })
})

describe('espacement des révisions', () => {
  beforeEach(() => {
    const m = new Map<string, string>()
    globalThis.localStorage = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) } as Storage
    _reinitialiser()
  })
  const a = (d: string, h = 12) => new Date(2026, 9, Number(d), h).getTime()
  it('plusieurs bonnes réponses le même jour ne montent que d’une boîte', () => {
    for (let h = 10; h < 15; h++) noter('zee', 'juste', a('5', h))
    expect(suivi('zee')).toMatchObject({ boite: 1, justes: 5 })
  })
  it('le lendemain, même moins de 24 h après, la date est arrivée', () => {
    noter('zee', 'juste', a('5', 21))
    noter('zee', 'juste', a('6', 8))
    expect(suivi('zee')!.boite).toBe(2)
  })
  it('réviser en avance ne repousse pas la date', () => {
    noter('zee', 'juste', a('5')); noter('zee', 'juste', a('6'))   // boîte 2 : deux jours d’attente
    noter('zee', 'juste', a('7'))
    expect(suivi('zee')!.boite).toBe(2)
    noter('zee', 'juste', a('8'))
    expect(suivi('zee')!.boite).toBe(3)
  })
  it('un suivi enregistré avant « depuis » compte à partir de sa dernière réponse', () => {
    noter('zee', 'juste', a('5'))
    delete suivi('zee')!.depuis
    noter('zee', 'juste', a('5', 18))
    expect(suivi('zee')!.boite).toBe(1)
    noter('zee', 'juste', a('6'))
    expect(suivi('zee')!.boite).toBe(2)
  })
})
