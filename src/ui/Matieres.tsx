// Le nom d'une matière tel qu'il s'affiche partout : en gras, dans la couleur de sa carte
// du menu (plus d'icônes).
import { apparence } from '../lib/apparence'

export const nomChapitre = (c: string) => (/^\d+(\.\d+)?$/.test(c) ? `Chapitre ${c}` : c)

const teinte = (nom: string) => {
  const m = apparence(nom).mascotte
  return m ? `teinte-${m}` : ''
}

export function NomMatiere({ nom }: { nom: string }) {
  return <b class={`nom-matiere-coul ${teinte(nom)}`}>{apparence(nom).titre}</b>
}

/** Plusieurs matières côte à côte (en-tête d'un exercice) : « Nederlands · Geschiedenis ». */
export function NomsCote({ noms }: { noms: string[] }) {
  return <>{noms.map((n, i) => <>{i > 0 && ' · '}<NomMatiere nom={n} /></>)}</>
}
