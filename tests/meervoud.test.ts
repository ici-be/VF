import { describe, expect, it } from 'vitest'
import { fouten, MEERVOUD, NAAMWOORDEN, questionMeervoud } from '../src/lib/meervoud'

describe('Meervoud', () => {
  it('chaque carte donne des questions propres, la bonne réponse une seule fois parmi les propositions', () => {
    MEERVOUD.forEach((_, i) => {
      for (let n = 0; n < 400; n++) {
        const q = questionMeervoud(i)
        for (const t of [q.avant, q.apres, q.uitleg, q.uitlegFr, q.boven ?? '', ...q.options]) expect(t).not.toMatch(/undefined|NaN|\s{2}| [.,?]/)
        expect(q.options).toContain(q.bonnes[0])
        expect(new Set(q.options).size).toBe(q.options.length)
        expect(q.options.filter(o => q.bonnes.includes(o))).toHaveLength(1)
        expect(q.options.length).toBe(4)
      }
    })
  })
  it('les pièges ne sont jamais un pluriel accepté', () => {
    for (const n of NAAMWOORDEN) {
      const f = fouten(n)
      expect(f.length, n.ev).toBeGreaterThanOrEqual(3)
      for (const x of f) expect(n.mv).not.toContain(x)
    }
  })
  it('les phrases du livre : la phrase au pluriel', () => {
    const zinnen = new Set<string>()
    for (let n = 0; n < 3000; n++) {
      const q = questionMeervoud(9)
      if (q.astuce === 'Zet de zin in het meervoud.') zinnen.add(q.avant + q.bonnes[0] + q.apres)
    }
    expect(zinnen).toContain('Hoe groot zijn die huizen?')
    expect(zinnen).toContain('De boekentassen van de meisjes zijn zeer duur.')
  })
})
