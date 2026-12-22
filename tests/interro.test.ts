import { beforeEach, describe, expect, it } from 'vitest'
import { cartesInterro, interroDe, interros, planifier } from '../src/lib/interro'
import { _reinitialiser, noter } from '../src/lib/progression'
import { aReviserAujourdhui } from '../src/lib/revision'
import { cleChapitre } from '../src/lib/reglages'
import type { Mot, Vocabulaire } from '../src/lib/mots'

const JOUR = 86_400_000
const t0 = new Date('2026-10-05T12:00').getTime()
const mot = (nl: string, page?: number, chapitre = '1'): Mot => ({ id: nl, matiere: 'Bio', chapitre, nl, det: '', fr: nl, definition: '', exemple: '', remarque: '', ...(page && { page }) })
const mots = Array.from({ length: 12 }, (_, i) => mot('m' + i, i + 1))
const voc: Vocabulaire = { misAJour: 0, matieres: [{ nom: 'Bio', chapitres: ['1', '2'], mots: [...mots, mot('ailleurs', 3, '2')] }] }
const cle = cleChapitre('Bio', '1')
const noms = (t: number) => cartesInterro(voc, t).map(m => m.nl)

describe('interro le…', () => {
  beforeEach(() => {
    const m = new Map<string, string>()
    globalThis.localStorage = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) } as Storage
    _reinitialiser()
  })
  it('répartit ce qui n’est pas encore vu, dans l’ordre des pages, en gardant la veille', () => {
    planifier(cle, '2026-10-09', undefined, t0)          // dans 4 jours : 3 jours pour découvrir
    expect(noms(t0)).toEqual(['m0', 'm1', 'm2', 'm3'])
    noter('m0', 'juste', t0)
    expect(noms(t0)).toEqual(['m1', 'm2', 'm3'])         // la part du jour ne grandit pas à mesure qu'on avance
    for (const x of ['m1', 'm2', 'm3']) noter(x, 'juste', t0)
    expect(noms(t0)).toEqual([])
    expect(noms(t0 + JOUR)).toEqual(['m0', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7'])   // à revoir, puis la suite
  })
  it('un jour manqué se rattrape sur les jours qui restent', () => {
    planifier(cle, '2026-10-09', undefined, t0)
    noms(t0)
    expect(noms(t0 + JOUR)).toHaveLength(6)
  })
  it('seulement les pages choisies ; oubliée une fois passée, ou à la demande', () => {
    planifier(cle, '2026-10-06', [2, 4], t0)
    expect(noms(t0)).toEqual(['m1', 'm2', 'm3'])
    expect(interros(t0 + 2 * JOUR)).toEqual([])
    planifier(cle, '', undefined, t0)
    expect(interroDe(cle, t0)).toBeUndefined()
    expect(noms(t0)).toEqual([])
  })
  it('entre dans la révision du jour, vingt cartes à la fois', () => {
    planifier(cle, '2026-10-06', undefined, t0)
    expect(aReviserAujourdhui(voc, t0).map(c => c.mot.nl).sort()).toEqual(mots.map(m => m.nl).sort())
  })
})
