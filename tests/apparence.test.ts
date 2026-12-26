import { describe, expect, it } from 'vitest'
import { apparence } from '../src/lib/apparence'

describe('apparence des matières', () => {
  it('le nom court, pour le téléphone', () => {
    expect(['Mathématiques', 'HW Socio-economische vorming', 'HW Geschiedenis'].map(n => apparence(n).court)).toEqual(['Maths', 'Socio-eco', 'Geschiedenis'])
  })
  it('icône et nom français d’après l’onglet', () => {
    expect(apparence('HW Geschiedenis')).toEqual({ icone: '🏛️', titre: 'Geschiedenis', court: 'Geschiedenis', fr: 'Histoire', mascotte: 'chevalier' })
    expect(apparence('HW Aardrijkskunde')).toEqual({ icone: '🌍', titre: 'Aardrijkskunde', court: 'Aardrijkskunde', fr: 'Géographie', mascotte: 'colomb' })
    expect(apparence('NW Biologie')).toEqual({ icone: '🌱', titre: 'Biologie', court: 'Biologie', fr: 'Biologie', mascotte: 'grenouille' })
    expect(apparence('NW Chemie')).toEqual({ icone: '🧪', titre: 'Chemie', court: 'Chemie', fr: 'Chimie', mascotte: 'curie' })
    expect(apparence('Nederlands')).toEqual({ icone: '💬', titre: 'Nederlands', court: 'Nederlands', fr: 'Néerlandais', mascotte: 'renard' })
  })
  it('un emoji en tête du nom de l’onglet remplace l’icône', () => {
    expect(apparence('🦖 NW Biologie')).toMatchObject({ icone: '🦖', titre: 'Biologie' })
  })
  it('icône par défaut', () => {
    expect(apparence('Divers').icone).toBe('📚')
  })
})
