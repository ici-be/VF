// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import { zipSync, strToU8 } from 'fflate'
import { lireXlsx } from '../src/lib/xlsx'
import { aTrou, dateAjout, derniersAjouts, matiereDepuisOnglet, questionsDepuisOnglet, SANS_CHAPITRE, vocabulaireDepuisXlsx, parNumero } from '../src/lib/mots'

// petit classeur .xlsx fabriqué à la main, avec la même structure que Google Sheets
function classeur(): Uint8Array {
  const ns = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"'
  const nsr = 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"'
  const partages = ['Néerlandais', 'Dét.', 'Français', 'Définition', 'Chapitre', 'geloof', 'het', 'la croyance', 'Het geloven in God', '0. Inleiding', 'klinker', 'la voyelle']
  const s = (ref: string, i: number) => `<c r="${ref}" t="s"><v>${i}</v></c>`
  const feuille = `<worksheet ${ns}><sheetData>
    <row r="1">${s('A1', 0)}${s('B1', 1)}${s('C1', 2)}${s('D1', 3)}${s('E1', 4)}</row>
    <row r="2">${s('A2', 5)}${s('B2', 6)}${s('C2', 7)}${s('D2', 8)}${s('E2', 9)}</row>
    <row r="4">${s('A4', 10)}${s('C4', 11)}<c r="E4" s="3"/></row>
    <row r="5"><c r="A5" t="inlineStr"><is><t>aanduiden</t></is></c><c r="C5" t="inlineStr"><is><t>indiquer</t></is></c><c r="E5"><v>1</v></c></row>
  </sheetData></worksheet>`
  return zipSync({
    'xl/workbook.xml': strToU8(`<workbook ${ns} ${nsr}><sheets><sheet name="HW Geschiedenis" sheetId="1" r:id="rId1"/></sheets></workbook>`),
    'xl/_rels/workbook.xml.rels': strToU8('<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>'),
    'xl/sharedStrings.xml': strToU8(`<sst ${ns}>${partages.map(p => `<si><t>${p}</t></si>`).join('')}</sst>`),
    'xl/worksheets/sheet1.xml': strToU8(feuille),
  })
}

describe('lecture du tableau', () => {
  it('lit les onglets et les cellules', () => {
    const [o] = lireXlsx(classeur())
    expect(o.nom).toBe('HW Geschiedenis')
    expect(o.lignes[1]).toEqual(['geloof', 'het', 'la croyance', 'Het geloven in God', '0. Inleiding'])
    expect(o.lignes[3][1]).toBe('')
    expect(o.lignes[4][4]).toBe('1')
  })
  it('reconnaît les colonnes par leur nom et range les mots sans chapitre', () => {
    const v = vocabulaireDepuisXlsx(classeur())
    const m = v.matieres[0]
    expect(m.mots).toHaveLength(3)
    expect(m.mots[0]).toMatchObject({ nl: 'geloof', det: 'het', fr: 'la croyance', definition: 'Het geloven in God', chapitre: '0. Inleiding', exemple: '' })
    expect(m.mots[1].chapitre).toBe(SANS_CHAPITRE)
    expect(m.chapitres).toEqual(['0. Inleiding', '1', SANS_CHAPITRE])
  })
  it('ignore un onglet sans colonnes reconnues', () => {
    expect(matiereDepuisOnglet({ nom: 'Notes', lignes: [['bla', 'bla']] })).toBeNull()
  })
  it('lit la page de chaque mot, si elle est connue', () => {
    const avecPages = matiereDepuisOnglet({ nom: 'A', lignes: [['Page', 'Néerlandais', 'Français'], ['12', 'zee', 'la mer'], ['', 'berg', 'la montagne']] })!
    expect(avecPages.mots.map(m => m.page)).toEqual([12, undefined])
  })
  it('donne un identifiant unique aux doublons de chapitres différents', () => {
    const m = matiereDepuisOnglet({ nom: 'A', lignes: [['Néerlandais', 'Français', 'Chapitre'], ['rivier', 'la rivière', '1'], ['rivier', 'la rivière', '2']] })!
    expect(new Set(m.mots.map(x => x.id)).size).toBe(2)
  })
  it('lit la date d’ajout, en texte ou convertie en nombre par Sheets', () => {
    expect(dateAjout('2026-10-10')).toBe('2026-10-10')
    expect(dateAjout('46305')).toBe('2026-10-10')
    expect(dateAjout('')).toBe('')
    expect(dateAjout('3')).toBe('')
  })
  it('donne les mots du dernier envoi, toutes matières confondues', () => {
    const titres = ['Néerlandais', 'Français', 'Chapitre', 'Ajouté']
    const a = matiereDepuisOnglet({ nom: 'A', lignes: [titres, ['oud', 'vieux', '1', ''], ['zee', 'la mer', '1', '2026-10-10'], ['berg', 'la montagne', '1', '2026-09-01']] })!
    const b = matiereDepuisOnglet({ nom: 'B', lignes: [titres, ['cel', 'la cellule', '1', '2026-10-10']] })!
    const d = derniersAjouts({ matieres: [a, b], misAJour: 0 })
    expect(d.date).toBe('2026-10-10')
    expect(d.mots.map(m => m.nl)).toEqual(['zee', 'cel'])
    expect(a.mots[0].ajoute).toBeUndefined()
    expect(derniersAjouts({ matieres: [], misAJour: 0 })).toEqual({ date: '', mots: [] })
  })
  it('lit les questions de cours d’un onglet « Vragen »', () => {
    const q = questionsDepuisOnglet({ nom: 'Vragen', lignes: [
      ['Matière', 'Chapitre', 'Page', 'Question', 'Réponse', 'Leurres', 'Ajouté'],
      ['HW Aardrijkskunde', '1. Overbevolkte planeet', '11', 'Wat is migratie?', 'De verplaatsing van mensen', 'Een reis | Een verhuis binnen een stad ', '2026-10-10'],
      ['HW Aardrijkskunde', '', '', 'Zonder antwoord?', '', '', ''],
    ] })!
    expect(q).toHaveLength(1)
    expect(q[0]).toMatchObject({ nl: 'Wat is migratie?', fr: 'De verplaatsing van mensen', chapitre: '1. Overbevolkte planeet', ajoute: '2026-10-10' })
    expect(q[0].vraag).toEqual({ leurres: ['Een reis', 'Een verhuis binnen een stad'], page: '11', elements: [], nombre: 0 })
    expect(questionsDepuisOnglet({ nom: 'A', lignes: [['Néerlandais', 'Français'], ['zee', 'la mer']] })).toBeNull()
    // énumération : « Nombre » borné au nombre d'éléments, réponse rédigée d'après les éléments si vide
    const titres = ['Matière', 'Question', 'Réponse', 'Éléments', 'Nombre']
    const [e1, e2] = questionsDepuisOnglet({ nom: 'Vragen', lignes: [titres,
      ['A', 'Noem drie oceanen', '', 'Atlantische Oceaan | Stille Oceaan / Grote Oceaan | Indische Oceaan | Noordelijke IJszee', '3'],
      ['A', 'Wat zijn de basiselementen?', 'TOLES', 'Titel | Oriëntatie | Legende | Schaal', '9'],
    ] })!
    expect(e1.fr).toBe('Atlantische Oceaan, Stille Oceaan / Grote Oceaan, Indische Oceaan, Noordelijke IJszee')
    expect(e1.vraag).toMatchObject({ nombre: 3 })
    expect(e2.vraag).toMatchObject({ nombre: 4, elements: ['Titel', 'Oriëntatie', 'Legende', 'Schaal'] })
    expect(matiereDepuisOnglet({ nom: 'Vragen', lignes: [['Matière', 'Question', 'Réponse']] })).toBeNull()
  })
  it('les questions d’une interro : la colonne Interro, et les phrases à compléter', () => {
    const [p, q] = questionsDepuisOnglet({ nom: 'Vragen', lignes: [
      ['Matière', 'Question', 'Réponse', 'Interro'],
      ['A', 'Een periode van 1000 jaar noemen we een ___.', 'millennium', 'Toets 5 – 05/10/2026'],
      ['A', 'Wat is een dynastie?', 'Een familie van koningen', ''],
    ] })!
    expect(p.vraag?.interro).toBe('Toets 5 – 05/10/2026')
    expect(q.vraag).not.toHaveProperty('interro')
    expect([aTrou(p), aTrou(q)]).toEqual([true, false])
  })
  it('les erreurs d’une interro : la colonne Raté, datée par le nom de l’interro', () => {
    const [p, q, r] = questionsDepuisOnglet({ nom: 'Vragen', lignes: [
      ['Matière', 'Question', 'Réponse', 'Interro', 'Raté'],
      ['A', 'Een periode van 1000 jaar noemen we een ___.', 'millennium', 'Toets 5 – 5/10/2026', 'millenium'],
      ['A', 'Een periode van 100 jaar noemen we een ___.', 'eeuw', 'Toets 5 – 05/10/2026', '—'],
      ['A', 'Wat is een dynastie?', 'Een familie van koningen', 'Toets 5', 'x'],
    ] })!
    expect(p.rate).toEqual({ interro: 'Toets 5 – 5/10/2026', reponse: 'millenium', date: '2026-10-05' })
    expect(q.rate).toMatchObject({ reponse: '', date: '2026-10-05' })
    expect(r).not.toHaveProperty('rate')   // pas de date : ignoré
    const [m] = matiereDepuisOnglet({ nom: 'Bio', lignes: [['Néerlandais', 'Français', 'Interro', 'Raté'], ['de cel', 'la cellule', 'Toets 2 – 01/10/2026', 'de sel']] })!.mots
    expect(m.rate).toMatchObject({ reponse: 'de sel', date: '2026-10-01' })
  })
})

describe('ordre des chapitres', () => {
  it('par numéro, sans déplacer ceux qui n’en ont pas', () => {
    expect(parNumero(['Général', '8. A', '11. B', '10. C', SANS_CHAPITRE])).toEqual(['Général', '8. A', '10. C', '11. B', SANS_CHAPITRE])
    expect(parNumero(['1.10', '1.2', '1'])).toEqual(['1', '1.2', '1.10'])
  })
})
