// Les mascottes des matières (dessins SVG validés dans la démo « Le relais des mascottes » ; puis le moine de la Religion, Pythagore des Mathématiques, Molière du Français et Marie Curie de la Chimie).
// Chacune tient un flambeau, qu'elle passe à la suivante quand on change de matière.

import { interrompre } from './surprises'

export type Mascotte = 'renard' | 'chevalier' | 'colomb' | 'detective' | 'grenouille' | 'moine' | 'pythagore' | 'moliere' | 'curie'

const TRAIT = '#26303d'
const t = `stroke="${TRAIT}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`
/** Une ombre douce, posée sur une couleur (toujours du côté droit, la lumière vient de la gauche). */
const ombrage = (d: string, force = .15) => `<path d="${d}" fill="#1a2140" opacity="${force}"/>`
const eclat = (d: string, force = .28) => `<path d="${d}" fill="#fff" opacity="${force}"/>`
/** Une forme : sa couleur, son ombre, puis le trait par-dessus (l'ombre ne mord jamais sur le trait). */
const forme = (d: string, couleur: string, ombre = '', suite = '') =>
  `<path d="${d}" fill="${couleur}"/>${ombre && ombrage(ombre)}${suite}<path d="${d}" fill="none" ${t}/>`
const pli = (d: string, force = .4) => `<path d="${d}" stroke="${TRAIT}" stroke-width="1.1" fill="none" stroke-linecap="round" opacity="${force}"/>`

// le flambeau empoigné : le manche traverse le poing (dessiné par-dessus)
const FLAMBEAU = `
  <g class="flambeau">
    <path d="M89.2 45 L94.8 45 L94 83 Q92 85 90 83 Z" fill="#8a5a30"/><path d="M92.4 45 L94.8 45 L94 83 Q93 84.2 92.2 84.2 Z" fill="#1a2140" opacity=".2"/>
    <path d="M89.2 45 L94.8 45 L94 83 Q92 85 90 83 Z" fill="none" ${t}/>
    <path d="M89.6 51.5 L94.4 49.5 M89.7 55 L94.3 53" stroke="#d9b27a" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M86.6 40 L97.4 40 L95.8 46.5 L88.2 46.5 Z" fill="#59606c" ${t}/><path d="M88.6 42 L91 42" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".45"/>
    <g class="flamme">
      <path d="M93 16.5 C94 23 101.5 27 100 34 C99 38.5 96 40.5 92 40.5 C88 40.5 84.8 38.5 84.2 34 C83.6 29.5 86.5 28 87 24.5 C88.8 25.5 89.5 27 89.8 28.5 C92 25.5 93.2 21.5 93 16.5 Z" fill="#f08c1a" ${t}/>
      <path d="M93 25.5 C94 29.5 97.3 31.5 96.6 35.5 C96 38.3 94.3 39.5 92 39.5 C89.6 39.5 87.8 38.3 87.5 35.8 C87.2 33.3 89 32.5 89.4 30.8 C90.6 31.3 91 32.2 91.1 33 C92.4 31 93.1 28.5 93 25.5 Z" fill="#ffd66b"/>
      <ellipse cx="92" cy="37.6" rx="2" ry="1.7" fill="#fff6d8"/>
    </g>
  </g>`

/** Une manche : une courbe de l'épaule au poignet, qui s'affine ; pas de trait à l'épaule, le bras sort du vêtement. */
function manche([x0, y0]: number[], [cx, cy]: number[], [x1, y1]: number[], couleur: string, revers = '', r0 = 5.6, r1 = 4) {
  const n = 14, haut: string[] = [], bas: string[] = [], milieu: string[] = []
  const f = (v: number) => v.toFixed(1)
  const point = (s: number) => {
    const u = 1 - s, dx = 2 * u * (cx - x0) + 2 * s * (x1 - cx), dy = 2 * u * (cy - y0) + 2 * s * (y1 - cy), l = Math.hypot(dx, dy)
    return { x: u * u * x0 + 2 * u * s * cx + s * s * x1, y: u * u * y0 + 2 * u * s * cy + s * s * y1, nx: -dy / l, ny: dx / l, r: r0 + (r1 - r0) * s }
  }
  const p = (s: number, k: number) => { const q = point(s); return `${f(q.x + q.nx * q.r * k)} ${f(q.y + q.ny * q.r * k)}` }
  for (let i = 0; i <= n; i++) { haut.push(p(i / n, 1)); bas.push(p(i / n, -1)); milieu.push(p(i / n, x1 > x0 ? .15 : -.15)) }
  // le dessus du bras commence sur la ligne d'épaule du vêtement : le contour ne s'interrompt pas
  const dessus = x1 > x0 ? bas : haut
  dessus.unshift(x1 > x0 ? '70 64.7' : '50 64.7')
  if (dessus === bas) haut.unshift(haut[0]); else bas.unshift(bas[0])
  milieu.unshift(milieu[0])
  const bord = x1 > x0 ? haut : bas   // le dessous du bras, à l'ombre
  const a = point(0), l = Math.hypot(cx - x0, cy - y0), ex = (cx - x0) / l * 2.5, ey = (cy - y0) / l * 2.5
  const epaule = `L${f(a.x - ex - a.nx * a.r * .8)} ${f(a.y - ey - a.ny * a.r * .8)} L${f(a.x - ex + a.nx * a.r * .8)} ${f(a.y - ey + a.ny * a.r * .8)}`
  const b0 = p(.8, 1.18), b1 = p(1, 1.22), b2 = p(1, -1.22), b3 = p(.8, -1.18)
  return `<path d="M${haut.join(' L')} L${[...bas].reverse().join(' L')} ${epaule} Z" fill="${couleur}"/>
    ${ombrage(`M${bord.join(' L')} L${[...milieu].reverse().join(' L')} Z`)}
    <path d="M${haut.join(' L')} L${[...bas].reverse().join(' L')}" fill="none" ${t}/>
    ${revers && `<path d="M${b0} L${b1} L${b2} L${b3} Z" fill="${revers}" ${t}/>`}`
}
/** Le poing droit, autour du manche : quatre doigts et le pouce. */
const poing = (x: number, y: number, main: string) => `<g transform="translate(${x} ${y})">
  ${forme('M-5.2 -3.4 Q-5.4 -5.4 -3 -5.6 L3.4 -5.4 Q5.6 -5 5.6 -2.8 L5.4 3.2 Q5 5.4 2.8 5.4 L-3 5.2 Q-5.2 5 -5.2 3 Z', main, 'M2.6 -5.4 L3.4 -5.4 Q5.6 -5 5.6 -2.8 L5.4 3.2 Q5 5.4 2.8 5.4 L-3 5.2 Q-4.6 5 -5 3.6 Q2.6 4.4 2.6 -5.4 Z')}
  <path d="M.6 -2.7 L5.2 -2.7 M.4 0 L5.4 0 M.6 2.7 L5 2.7" stroke="${TRAIT}" stroke-width="1" stroke-linecap="round" opacity=".6"/>
  <path d="M-4.8 -2.6 Q-1.4 -4 -.4 -1.4 Q-.4 .6 -3 .4" fill="${main}" stroke="${TRAIT}" stroke-width="1.1" stroke-linecap="round"/></g>`
// deux poses du bras droit : au repos (flambeau à hauteur d'épaule) et levé (pendant le saut, flambeau brandi bien droit)
const bras = (couleur: string, main: string, revers = '') => `<g class="bras-d repos">
  ${manche([73.5, 71], [80, 73.5], [88, 71], couleur, revers)}
  ${FLAMBEAU}
  ${poing(92, 71, main)}</g>
  <g class="bras-d leve">
  ${manche([73, 70.5], [81, 68], [85, 53], couleur, revers)}
  <g transform="translate(-6 -22)">${FLAMBEAU}</g>
  ${poing(86, 49, main)}</g>`
const mainGauche = (x: number, y: number, main: string) => `<g transform="translate(${x} ${y})">
  ${forme('M-4.6 -1 Q-4.4 -4.8 0 -4.8 Q4.6 -4.6 4.7 0 Q4.6 4.6 0 4.7 Q-4.6 4.4 -4.6 -1 Z', main, 'M2 -4.4 Q4.6 -3.6 4.7 0 Q4.6 4.6 0 4.7 Q-2.6 4.6 -3.8 2.8 Q3 3.4 2 -4.4 Z')}
  <path d="M-4.2 -.9 L-.8 -.9 M-4.2 1.7 L-1.2 1.7" stroke="${TRAIT}" stroke-width="1" stroke-linecap="round" opacity=".6"/></g>`
const brasGauche = (couleur: string, main: string, x: number, y: number, revers = '') =>
  manche([47.5, 71], [39.5, 77], [x + (44 - x) * .1, y - 3], couleur, revers) + mainGauche(x, y, main)

/** Une jambe et sa chaussure ; la droite est la gauche en miroir. */
const jambe = (cote: 'g' | 'd', couleur: string, chaussure: string, extra = '') => `<g class="jambe ${cote}">
  <g${cote === 'd' ? ' transform="matrix(-1 0 0 1 120 0)"' : ''}>
    ${forme('M49.4 104 L50.6 135 L58 135 L58.8 104 Z', couleur, cote === 'g' ? 'M55 104 L55.4 135 L58 135 L58.8 104 Z' : 'M49.4 104 L50.6 135 L53.4 135 L53 104 Z')}
    ${chaussure}${extra}
  </g></g>`
const soulier = (c: string) => `<path d="M45.6 140.4 Q45 135.6 50 134.4 L50.4 132 L58.6 132 L59 140.4 Z" fill="${c}" ${t}/><path d="M48.6 136.8 Q50 135.8 52 135.8" stroke="#fff" stroke-width="1.2" stroke-linecap="round" fill="none" opacity=".35"/>`
const botte = (c: string, revers: string) => `<path d="M45.6 140.4 Q45 135.4 49.8 134 L49.6 122 L59 122 L59 140.4 Z" fill="${c}" ${t}/><path d="M48.8 120 L59.6 120 L59.6 124.4 L48.8 124.4 Z" fill="${revers}" ${t}/><path d="M48.6 136.8 Q50 135.6 52 135.6" stroke="#fff" stroke-width="1.2" stroke-linecap="round" fill="none" opacity=".35"/>`
const jambes = (couleur: string, chaussure: string, extra = '') => jambe('g', couleur, chaussure, extra) + jambe('d', couleur, chaussure, extra)
const ombre = `<ellipse cx="60" cy="141" rx="24" ry="3.5" fill="#000" opacity=".12"/>`

const peau = '#f0c39c'
const oeil = (x: number, y: number) => `<ellipse cx="${x}" cy="${y}" rx="1.9" ry="2.5" fill="${TRAIT}"/><circle cx="${x - .6}" cy="${y - .9}" r=".75" fill="#fff"/>`
const cou = (c = peau) => `<path d="M55.4 52 L55.4 67 Q60 70 64.6 67 L64.6 52 Z" fill="${c}" ${t}/>${ombrage('M55.8 56 L64.2 56 L64.2 61.5 Q60 64 55.8 60 Z', .2)}`
/** Un visage de face : oreilles, joues, ombre à droite ; les yeux, le nez et la bouche viennent après. */
const VISAGE = 'M47 41 Q47 29 60 29 Q73 29 73 41 Q73.2 51 67 55.6 Q60 60.4 53 55.6 Q46.8 51 47 41 Z'
const visage = (oreilles = true, classe = '') => `
  ${oreilles ? `<ellipse cx="46.8" cy="45" rx="2.5" ry="3.3" fill="${peau}" ${t}/><ellipse cx="73.2" cy="45" rx="2.5" ry="3.3" fill="${peau}" ${t}/>` : ''}
  <path${classe && ` class="${classe}"`} d="${VISAGE}" fill="${peau}" ${t}/>
  ${ombrage('M67 30.6 Q72.2 33.6 72.2 41 Q72.4 50.6 66.6 55 Q62.4 58 58.6 57.6 Q71.6 51 67 30.6 Z', .13)}
  <ellipse cx="52" cy="50" rx="2.7" ry="1.8" fill="#e5705f" opacity=".38"/><ellipse cx="68" cy="50" rx="2.7" ry="1.8" fill="#e5705f" opacity=".38"/>`
const nez = (y = 46) => `<path d="M60.2 ${y} Q58.2 ${y + 3.4} 60.6 ${y + 3.6}" stroke="#9b5b3c" stroke-width="1.3" fill="none" stroke-linecap="round"/>`
const sourcils = (c: string, y = 40) => `<path d="M52.8 ${y} Q55.4 ${y - 1.8} 58 ${y - .2} M62 ${y - .2} Q64.6 ${y - 1.8} 67.2 ${y}" stroke="${c}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
const sourire = (y = 53, l = 3.6) => `<path d="M${60 - l} ${y} Q60 ${y + 2.8} ${60 + l} ${y}" stroke="${TRAIT}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`
// une tunique ou un manteau : épaules rondes, un peu cintré, ourlet arrondi à la hauteur `y`
const habit = (couleur: string, y: number, l: number, suite = '') => {
  const g = 60 - l, d = 60 + l, m = (66 + y) / 2
  return forme(`M46.5 66 Q60 60.5 73.5 66 Q76.4 67.4 76.4 71 Q75.6 ${m} ${d} ${y} Q60 ${y + 6} ${g} ${y} Q44.4 ${m} 43.6 71 Q43.6 67.4 46.5 66 Z`, couleur,
    `M69 64.4 L73.5 66 Q76.4 67.4 76.4 71 Q75.6 ${m} ${d} ${y} Q${60 + l * .6} ${y + 2.6} ${60 + l * .3} ${y + 2.9} Q${60 + l * .72} ${m} 69 64.4 Z`, suite)
}
const boutons = (x: number, ys: number[], c = '#e0b04a') => ys.map(y => `<circle cx="${x}" cy="${y}" r="1.7" fill="${c}" stroke="${TRAIT}" stroke-width="1"/>`).join('')
// une fiole d'Erlenmeyer, le col dans la main
const fiole = (liquide: string, clair: string) => `
  <path d="M-3.4 -20 L3.4 -20 L3.4 -10 L11 5.6 Q12.2 9 9 9 L-9 9 Q-12.2 9 -11 5.6 L-3.4 -10 Z" fill="#eef7fa" fill-opacity=".92"/>
  <path d="M-6.7 -2.6 Q-3 -4 0 -2.6 Q3.4 -1.2 6.8 -2.6 L11 5.6 Q12.2 9 9 9 L-9 9 Q-12.2 9 -11 5.6 Z" fill="${liquide}"/>
  <path d="M-6.7 -2.6 Q-3 -4 0 -2.6 Q3.4 -1.2 6.8 -2.6 L7.8 -.8 Q3.6 .6 0 -.8 Q-3.4 -2.2 -7.6 -.8 Z" fill="${clair}"/>
  <circle cx="-3" cy="3.4" r="1.4" fill="#fff" opacity=".75"/><circle cx="2.6" cy="5.4" r="1" fill="#fff" opacity=".75"/><circle cx="5" cy="2.4" r=".8" fill="#fff" opacity=".75"/>
  <path d="M-1.6 -17 L-1.6 -9.4 L-7.4 3" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>
  <path d="M-3.4 -20 L3.4 -20 L3.4 -10 L11 5.6 Q12.2 9 9 9 L-9 9 Q-12.2 9 -11 5.6 L-3.4 -10 Z" fill="none" ${t}/>
  <rect x="-4.8" y="-22.6" width="9.6" height="3.4" rx="1.5" fill="#d5dfe5" ${t}/>`

const DESSINS: Record<Mascotte, string> = {
  // Reynaert de vos : le renard de l'épopée flamande, tunique médiévale et livre ouvert
  renard: `
    ${ombre}
    <g class="queue">${forme('M50 109 C33 115 15 105 13.5 87 C12.6 75 19 67 25.5 62 C25 71 28 77 34 83 C40 89 46 92 51 96 Z', '#dd7126', 'M50 109 C33 115 17.6 106 14.4 92 C22 104 36 106 50.6 102 Z')}
      <path d="M25.5 62 C19 67 12.6 75 13.5 87 C16.4 87 17 83.6 18.8 81.4 C20.4 84 22.6 82.6 23.6 79.6 C25.4 81.6 28 80.6 29.6 78.4 C26.6 74 25.2 68.6 25.5 62 Z" fill="#fbf4e8" ${t}/></g>
    ${jambes('#c9601c', soulier('#3a2a26'))}
    <g class="corps">
      ${cou('#dd7126')}
      ${habit('#3f8558', 110, 18.5, '<path d="M42 106.2 Q60 112.6 78 106.2 L78.5 110 Q60 116 41.5 110 Z" fill="#e2b654"/>')}
      ${pli('M52 98 L51 106 M67 98 L68.4 106')}
      <path d="M43.4 93 Q60 98.4 76.6 93" stroke="${TRAIT}" stroke-width="5.6" fill="none"/><path d="M43.8 93.1 Q60 98.4 76.2 93.1" stroke="#7a4a28" stroke-width="3" fill="none"/>
      <rect x="64" y="93" width="5.6" height="5.6" rx="1.2" fill="#e2b654" stroke="${TRAIT}" stroke-width="1.2"/>
      <path d="M50.6 64.6 Q60 77 69.4 64.6 Q60 60.4 50.6 64.6 Z" fill="#fbf4e8" ${t}/>
      ${bras('#3f8558', '#dd7126', '#e2b654')}
      ${manche([47.5, 71], [40, 78], [41, 88], '#3f8558', '#e2b654')}
      <g transform="translate(30 80)">
        <path d="M-2 3.4 L16 7 L34 3.4 L34 23.4 L16 27 L-2 23.4 Z" fill="#7a3428" ${t}/>
        <path d="M0 2 Q8 -.4 16 4 L16 23.4 Q8 19.4 0 21.4 Z" fill="#fdf8ec" ${t}/>
        <path d="M32 2 Q24 -.4 16 4 L16 23.4 Q24 19.4 32 21.4 Z" fill="#f1e8d2" ${t}/>
        <path d="M3 11 Q8 10 13 12 M3 14.6 Q8 13.6 13 15.6 M8.4 7.4 Q11 7.4 13 8.4 M19 8.4 Q24 6.4 29 7.4 M19 12 Q24 10 29 11 M19 15.6 Q24 13.6 29 14.6" stroke="#a99c86" stroke-width="1.1" fill="none" stroke-linecap="round"/>
        <rect x="2.8" y="5" width="4" height="4" rx=".8" fill="#c0483a"/>
        <path d="M25 .8 L25 9 L26.8 7.2 L28.6 8.6 L28.6 1 Z" fill="#c0483a"/>
      </g>
      ${mainGauche(42, 101, '#dd7126')}
      ${forme('M44.4 37 Q43 23 47.4 13.6 Q55 19.4 58 30 Z', '#dd7126')}<path d="M47.8 31.4 Q46.8 24.6 48.8 19.4 Q53 23.4 54.4 29.4 Z" fill="#5a2f22"/><path d="M45.2 21 Q46 16.6 47.4 13.6 Q50.6 16 52.8 19.2 Q49 19 45.2 21 Z" fill="#3a2a26"/>
      ${forme('M75.6 37 Q77 23 72.6 13.6 Q65 19.4 62 30 Z', '#dd7126')}<path d="M72.2 31.4 Q73.2 24.6 71.2 19.4 Q67 23.4 65.6 29.4 Z" fill="#5a2f22"/><path d="M74.8 21 Q74 16.6 72.6 13.6 Q69.4 16 67.2 19.2 Q71 19 74.8 21 Z" fill="#3a2a26"/>
      ${forme('M60 27.4 Q71.4 27.4 76 35.4 Q78.4 40.4 80.6 47.6 Q75.4 48.4 71.4 53.4 Q66 61.8 60 62 Q54 61.8 48.6 53.4 Q44.6 48.4 39.4 47.6 Q41.6 40.4 44 35.4 Q48.6 27.4 60 27.4 Z', '#dd7126',
        'M70 29.8 Q74 31.8 76 35.4 Q78.4 40.4 80.6 47.6 Q75.4 48.4 72.4 52 Q75.6 41 70 29.8 Z',
        '<path d="M39.4 47.6 Q48 43 54.6 47.6 Q58.6 50.4 60 45.6 Q61.4 50.4 65.4 47.6 Q72 43 80.6 47.6 Q75.4 48.4 71.4 53.4 Q66 61.8 60 62 Q54 61.8 48.6 53.4 Q44.6 48.4 39.4 47.6 Z" fill="#fbf4e8"/>')}
      <path d="M50.4 36.4 Q53.4 34 56.4 36.2 M63.6 36.2 Q66.6 34 69.6 36.4" stroke="#8a3f14" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <g class="yeux"><path d="M49.6 41.8 Q53.6 37.4 57.2 42 Q53.6 45.4 49.6 41.8 Z" fill="${TRAIT}"/><path d="M62.8 42 Q66.4 37.4 70.4 41.8 Q66.4 45.4 62.8 42 Z" fill="${TRAIT}"/><circle cx="52.9" cy="40.9" r=".9" fill="#fff"/><circle cx="65.9" cy="40.9" r=".9" fill="#fff"/></g>
      <path d="M56.6 52.8 Q60 50.8 63.4 52.8 Q62.6 56.4 60 56.6 Q57.4 56.4 56.6 52.8 Z" fill="#2a2023"/><ellipse cx="59" cy="53" rx="1.1" ry=".6" fill="#fff" opacity=".6"/>
      <path d="M60 56.6 L60 57.8 M55.8 57 Q58 59.6 60 57.8 Q62 59.6 64.2 57" stroke="${TRAIT}" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    </g>`,

  // un chevalier : heaume cerclé de laiton, tabard bleu à croix jaune, cotte de mailles, bannière
  chevalier: `
    ${ombre}
    ${jambes('#a3adb9', soulier('#7b8593'), `<path d="M49.4 113 Q54.4 109 59 113 L58.6 120 Q54.4 123.4 50 120 Z" fill="#c6ced7" ${t}/><path d="M51.8 114.4 Q53 113.4 54.6 113.4" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round"/>`)}
    <g class="corps">
      <path d="M53 54 L52 68 L68 68 L67 54 Z" fill="#8a94a1" ${t}/>
      <path d="M30 14 L30 139" stroke="${TRAIT}" stroke-width="5.4" stroke-linecap="round"/><path d="M30 14 L30 139" stroke="#8a5a30" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M30 7.4 L33.4 13 L30 17 L26.6 13 Z" fill="#e2b654" ${t}/>
      <g class="drapeau"><path d="M31.5 18 Q38 16.6 43 20 Q49 23.4 56 23 Q47 27 43 31 Q38 35.4 31.5 36 Z" fill="#c43d2e" ${t}/><path d="M32.4 24.6 Q38 23.4 43 25.4 Q46 26.2 48.4 26 Q45 28 43.4 29.4 Q38 28.4 32.4 30 Z" fill="#f0c04a"/></g>
      <path d="M43 104 L41 113.6 Q60 119.6 79 113.6 L77 104 Z" fill="#8a94a1" ${t}/><path d="M44 112 q2 2 4 .6 q2 2 4 .6 q2 2 4 .4 q2 2 4 0 q2 1.8 4 0 q2 1.6 4 -.4 q2 1.4 4 -.6 q2 1 4 -1" stroke="${TRAIT}" stroke-width="1" fill="none" opacity=".6"/>
      ${habit('#2f5ba3', 108, 17.6, '<path d="M42.4 104.6 Q60 110.4 77.6 104.6" stroke="#f0c04a" stroke-width="2.2" fill="none"/><path d="M57 68 L63 68 L62.4 79.4 L72 78.8 L72 86 L62.4 85.4 L63 102 L57 102 L57.6 85.4 L48 86 L48 78.8 L57.6 79.4 Z" fill="#f0c04a"/>')}
      ${brasGauche('#a3adb9', '#7b8593', 31, 89, '#c6ced7')}
      ${bras('#a3adb9', '#7b8593', '#c6ced7')}
      <path d="M43.4 71.6 Q42 64.4 49 64 Q53.4 65 53.6 69.4 Q49 73.4 43.4 71.6 Z M76.6 71.6 Q78 64.4 71 64 Q66.6 65 66.4 69.4 Q71 73.4 76.6 71.6 Z" fill="#c6ced7" ${t}/>
      <g class="plume"><path d="M60 24 C61 12 72 13.4 82 5 C85.4 13.6 80 25.4 64 27 Z" fill="#c43d2e" ${t}/><path d="M63.6 22.4 Q73 20 79.4 11" stroke="#8e2418" stroke-width="1.3" fill="none" stroke-linecap="round"/></g>
      ${forme('M45.6 32 Q46 21 60 20.6 Q74 21 74.4 32 L73.4 53.4 Q67 60.4 60 62.4 Q53 60.4 46.6 53.4 Z', '#ccd4dc', 'M67 22 Q74.2 24.4 74.4 32 L73.4 53.4 Q67 60.4 60 62.4 Q59 62.2 58 61.6 Q70 54 67 22 Z', eclat('M49 32 Q49.4 25.8 54.6 24 Q52.4 29 52.6 35.6 L49 35.6 Z', .6))}
      <path d="M46 37.6 L74 37.6 L73.8 46.4 L46.2 46.4 Z" fill="#e2b654" ${t}/><path d="M57.4 21 L62.6 21 L62.2 61.4 L60 62.4 L57.8 61.4 Z" fill="#e2b654" ${t}/>
      <path d="M48.6 40.2 Q60 38.8 71.4 40.2 L71 43.8 Q60 44.8 49 43.8 Z" fill="${TRAIT}"/>
      <g class="yeux"><ellipse cx="54" cy="42" rx="1.7" ry="1.6" fill="#fff"/><ellipse cx="66" cy="42" rx="1.7" ry="1.6" fill="#fff"/></g>
      <g fill="${TRAIT}"><circle cx="51" cy="50" r=".95"/><circle cx="54.4" cy="50.6" r=".95"/><circle cx="52.8" cy="53.4" r=".95"/><circle cx="69" cy="50" r=".95"/><circle cx="65.6" cy="50.6" r=".95"/><circle cx="67.2" cy="53.4" r=".95"/></g>
    </g>`,

  // Christophe Colomb : chapeau à plume, cheveux longs, manteau rouge, longue-vue dans la main
  colomb: `
    ${ombre}
    ${jambes('#efe6d4', botte('#5a3a24', '#7d5432'))}
    <g class="corps">
      <path d="M48 34 Q42 46 42.6 59 Q46 64.4 52.4 62.4 L56 40 Z M72 34 Q78 46 77.4 59 Q74 64.4 67.6 62.4 L64 40 Z" fill="#6b4527" ${t}/>
      ${cou()}
      ${habit('#b23a31', 113, 20, '<path d="M55.4 63 L64.6 63 L63.6 115.4 L56.4 115.4 Z" fill="#f4e8cf"/><path d="M40.4 109.4 Q60 115.6 79.6 109.4" stroke="#e2b654" stroke-width="2.2" fill="none"/>')}
      <path d="M54.6 65 Q58 90 55.6 115.4 M65.4 65 Q62 90 64.4 115.4" stroke="${TRAIT}" stroke-width="1.4" fill="none"/>
      <path d="M52 64.6 Q50 76 55.8 84 Q57.4 74 56 65 Z M68 64.6 Q70 76 64.2 84 Q62.6 74 64 65 Z" fill="#8e2922" ${t}/>
      ${boutons(52, [89, 97, 105])}${boutons(68, [89, 97, 105])}
      <path d="M52.4 63.6 Q60 69 67.6 63.6 L69 68 Q64.4 71.4 60 69.4 Q55.6 71.4 51 68 Z" fill="#fbf8f0" ${t}/><path d="M60 69 L57 77 L60 75.4 L63 77 Z" fill="#fbf8f0" ${t}/>
      ${bras('#b23a31', peau, '#fbf8f0')}
      ${manche([47.5, 71], [39.5, 78], [37, 91], '#b23a31')}
      <g transform="rotate(8 36 96)">
        <rect x="33" y="96" width="6.4" height="17" rx="1.2" fill="#c79a3f" ${t}/><rect x="32" y="78.4" width="8.4" height="18" rx="1.4" fill="#8a4a2a" ${t}/>
        <rect x="31" y="76" width="10.4" height="4.4" rx="1.6" fill="#e2b654" ${t}/><rect x="32.2" y="111" width="8" height="4" rx="1.4" fill="#e2b654" ${t}/><path d="M34.4 82.6 L34.4 91" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".4"/>
      </g>
      ${mainGauche(36, 96, peau)}
      ${visage(false)}
      <path d="M46.8 40 Q45 26.6 60 26.4 Q75 26.6 73.2 40 Q70 34 60 33.4 Q50 34 46.8 40 Z" fill="#6b4527" ${t}/>
      <path d="M46.6 36 Q45 45 47.4 52 Q51 48 50.6 39 Z M73.4 36 Q75 45 72.6 52 Q69 48 69.4 39 Z" fill="#6b4527" ${t}/>
      <g class="yeux">${oeil(55.2, 44)}${oeil(64.8, 44)}</g>
      ${sourcils('#5a3a20', 40.4)}${nez(45.6)}${sourire(53)}
      <g class="chapeau">
        <path d="M70 22 Q74 10.6 86 13 Q90.6 15 87 17.4 Q80 18.4 73 28 Z" fill="#fbf6ea" ${t}/><path d="M72.6 23.4 Q77 16.4 84 15.2" stroke="#c9bfa8" stroke-width="1.1" fill="none" stroke-linecap="round"/>
        ${forme('M46.4 32 Q46 16 60 14.6 Q74 16 73.6 32 Z', '#33384c', 'M66 16 Q74 19 73.6 32 L66 32 Q70 24 66 16 Z')}
        <path d="M46.4 27 Q60 31 73.6 27 L73.6 32 L46.4 32 Z" fill="#e2b654" ${t}/>
        ${forme('M37 31 Q42 35.4 47 33.4 Q60 29 73 33.4 Q78 35.4 83 31 Q83 38 74.4 38.4 Q60 33.4 45.6 38.4 Q37 38 37 31 Z', '#33384c')}
      </g>
    </g>`,

  // une détective : manteau à pèlerine, chapeau à carreaux, queue de cheval rousse, loupe
  detective: `
    ${ombre}
    ${jambes('#3a4d73', botte('#6b4327', '#8a5a36'))}
    <g class="corps">
      ${forme('M70 35 Q86 30 91 43 Q94 54 86 63 Q87 55 82 51.6 Q75 49 71 45 Z', '#c75c2c', 'M91 43 Q94 54 86 63 Q87 55 82 51.6 Q88 50 91 43 Z')}<path d="M75 38.4 Q84 38 87 46.4" stroke="#8e3c18" stroke-width="1.2" fill="none" stroke-linecap="round"/>
      <rect x="70" y="35.4" width="5.4" height="8.6" rx="2.2" fill="#3a4d73" ${t}/>
      ${cou()}
      ${habit('#d2ad70', 112, 18.6)}
      ${pli('M60 97 L60 115.4', .8)}
      <path d="M47 102 L54 103.4 L53.4 107 L46.6 105.6 Z M73 102 L66 103.4 L66.6 107 L73.4 105.6 Z" fill="#bd9556" stroke="${TRAIT}" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M43.6 92.4 Q60 97.4 76.4 92.4" stroke="${TRAIT}" stroke-width="6.4" fill="none"/><path d="M44 92.5 Q60 97.4 76 92.5" stroke="#7d4c2a" stroke-width="3.6" fill="none"/><rect x="56.6" y="91.6" width="6.8" height="7" rx="1.4" fill="none" stroke="${TRAIT}" stroke-width="3"/><rect x="56.6" y="91.6" width="6.8" height="7" rx="1.4" fill="none" stroke="#e8b83c" stroke-width="1.6"/>
      ${manche([46, 74], [38, 80], [36.6, 85], '#d2ad70', '#8f6b3a')}
      <g class="loupe"><path d="M37 88 L31 78" stroke="${TRAIT}" stroke-width="5.6" stroke-linecap="round"/><path d="M37 88 L31 78" stroke="#7d4c2a" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="26" cy="70" r="9" fill="#d6eef8" fill-opacity=".9" stroke="${TRAIT}" stroke-width="4.4"/><circle cx="26" cy="70" r="9" fill="none" stroke="#e2b654" stroke-width="1.6"/>
        <path d="M20.6 69.6 Q21.4 65.4 25.4 64.8 M22.6 73.4 L22.7 73.5" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>
      ${mainGauche(36, 88, '#8a5434')}
      ${bras('#d2ad70', '#8a5434', '#8f6b3a')}
      ${forme('M47 65.6 Q60 60 73 65.6 Q78 72 79.4 81 Q70 86.6 60 85.6 Q50 86.6 40.6 81 Q42 72 47 65.6 Z', '#b58d52', 'M69 64 L73 65.6 Q78 72 79.4 81 Q72 85.4 64 85.6 Q73 78 69 64 Z', '<path d="M41.6 77.6 Q51 82.6 60 81.8 Q69 82.6 78.4 77.6" stroke="#8f6b3a" stroke-width="1.3" fill="none"/>')}
      ${pli('M60 68 L60 85', .8)}
      <path d="M52 61.6 L49.6 66.6 L57 73 L60 66.4 L63 73 L70.4 66.6 L68 61.6 Q60 66.4 52 61.6 Z" fill="#d2ad70" ${t}/><circle cx="60" cy="72" r="1.7" fill="#e2b654" stroke="${TRAIT}" stroke-width="1"/>
      ${visage()}
      <path d="M46.8 44 Q45.6 33 54 31.4 L70 31.4 Q74.4 33.4 73.2 44 Q71.4 40 66 38.4 Q55 42.4 49.4 40.4 Q47.4 41.6 46.8 44 Z" fill="#c75c2c" ${t}/>
      <g fill="#c8763f" opacity=".7"><circle cx="52" cy="48.4" r=".6"/><circle cx="54" cy="49.6" r=".6"/><circle cx="66.4" cy="49.6" r=".6"/><circle cx="68.4" cy="48.4" r=".6"/></g>
      <g class="yeux">${oeil(55.2, 45.6)}${oeil(64.8, 45.6)}</g>
      <path d="M53.6 43.8 L51.9 43 M66.4 43.8 L68.1 43" stroke="${TRAIT}" stroke-width="1.1" stroke-linecap="round"/>
      ${nez(47)}${sourire(53.2)}
      <g class="chapeau">
        ${forme('M46 34 Q46 18.4 60 18 Q74 18.4 74 34 Z', '#97826a', 'M66 19 Q74 22 74 34 L67 34 Q70 26 66 19 Z', '<path d="M53.4 19.4 Q51 26 51.4 34 M60 18 L60 34 M66.6 19.4 Q69 26 68.6 34 M47.6 25.4 Q60 22.6 72.4 25.4 M46.2 30.6 Q60 28 73.8 30.6" stroke="#6d5a45" stroke-width="1.2" fill="none"/>')}
        ${forme('M41.4 38 Q42 31.4 60 31 Q78 31.4 78.6 38 Q79 40.4 75 39.4 Q60 35 45 39.4 Q41 40.4 41.4 38 Z', '#97826a')}
        <path d="M60 18.4 Q54.6 12.8 53.6 17.4 Q54.4 20 60 18.4 Q65.6 12.8 66.4 17.4 Q65.6 20 60 18.4 Z" fill="#6d5a45" ${t}/></g>
    </g>`,

  // une grenouille savante : grosses lunettes, fiole verte
  grenouille: `
    ${ombre}
    ${jambe('g', '#58a84e', `<path d="M49.6 133 Q43 134 37.6 139 Q37 141.4 40 140.8 L43.4 139.8 L45.6 141.2 L49.4 140 L52 141.2 L58.4 140.6 L58.2 133 Z" fill="#6dbf60" ${t}/>`)}
    ${jambe('d', '#58a84e', `<path d="M49.6 133 Q43 134 37.6 139 Q37 141.4 40 140.8 L43.4 139.8 L45.6 141.2 L49.4 140 L52 141.2 L58.4 140.6 L58.2 133 Z" fill="#6dbf60" ${t}/>`)}
    <g class="corps">
      ${forme('M45 68 Q60 60 75 68 C81.4 80 82.4 95.4 76.5 105 Q71 114.4 60 114.4 Q49 114.4 43.5 105 C37.6 95.4 38.6 80 45 68 Z', '#6dbf60', 'M69 65 L75 68 C81.4 80 82.4 95.4 76.5 105 Q71 114.4 60 114.4 Q56 114.4 53 113.4 Q78 106 69 65 Z', '<path d="M50.4 76 Q60 71 69.6 76 C73 86 73 96 68.4 103 Q65 108.4 60 108.4 Q55 108.4 51.6 103 C47 96 47 86 50.4 76 Z" fill="#dcf0b4"/><path d="M50 88 Q60 91 70.4 88 M50 96.4 Q60 99.6 70 96.4" stroke="#b7d489" stroke-width="1.3" fill="none" stroke-linecap="round"/>')}
      ${manche([46.5, 72], [38, 78], [36.4, 84], '#6dbf60')}
      <g class="fiole"><g transform="translate(36 90)">${fiole('#7cc576', '#b5e6a4')}</g></g>
      <path d="M40.6 78.4 Q38 75.4 33.4 76.4 Q30.4 77.2 31.6 79 Q30.2 80.2 31.8 81.6 Q31 83.4 33.6 83.8 Q38 84.4 40.8 82.4 Z" fill="#6dbf60" ${t}/>
      ${bras('#6dbf60', '#58a84e')}
      ${forme('M37 52 Q37 38 50 35.6 Q60 33.4 70 35.6 Q83 38 83 52 Q82 66 60 66.6 Q38 66 37 52 Z', '#6dbf60', 'M72 36.2 Q83 39 83 52 Q82 66 60 66.6 Q54 66.4 50 65.4 Q80 62 72 36.2 Z', '<ellipse cx="45.6" cy="53" rx="3.6" ry="2.4" fill="#f08a7a" opacity=".5"/><ellipse cx="74.4" cy="53" rx="3.6" ry="2.4" fill="#f08a7a" opacity=".5"/>')}
      <circle cx="49" cy="37" r="9.4" fill="#6dbf60" ${t}/><circle cx="71" cy="37" r="9.4" fill="#6dbf60" ${t}/>
      <circle cx="49" cy="38" r="6.8" fill="#fff"/><circle cx="71" cy="38" r="6.8" fill="#fff"/>
      <g class="yeux"><circle cx="50" cy="38.6" r="3.3" fill="${TRAIT}"/><circle cx="70" cy="38.6" r="3.3" fill="${TRAIT}"/><circle cx="48.9" cy="37.3" r="1.2" fill="#fff"/><circle cx="68.9" cy="37.3" r="1.2" fill="#fff"/></g>
      <g fill="none" stroke="${TRAIT}" stroke-width="3.6"><circle cx="49" cy="38" r="7.4"/><circle cx="71" cy="38" r="7.4"/><path d="M56.2 37 Q60 34.6 63.8 37"/></g>
      <g fill="none" stroke="#e2a13a" stroke-width="1.5"><circle cx="49" cy="38" r="7.4"/><circle cx="71" cy="38" r="7.4"/><path d="M56.2 37 Q60 34.6 63.8 37"/></g>
      <circle cx="58.2" cy="49.6" r=".8" fill="${TRAIT}"/><circle cx="61.8" cy="49.6" r=".8" fill="${TRAIT}"/>
      <path d="M47 55 Q60 63.4 73 55 M45.8 54.4 Q46.4 55.6 47.6 55.4 M74.2 54.4 Q73.6 55.6 72.4 55.4" stroke="${TRAIT}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    </g>`,

  // un moine : robe de bure, capuche, cordelière, tonsure, une Bible à la main
  moine: `
    ${ombre}
    ${jambes(peau, `<path d="M45.6 140.4 Q45.4 135.6 50 134.6 L58.6 134.6 L59 140.4 Z" fill="${peau}" ${t}/><path d="M46 140 L59 140 M48.6 135.4 L53 140 M54 134.8 L50 140" stroke="#6b4327" stroke-width="2" stroke-linecap="round"/>`)}
    <g class="corps">
      ${habit('#8f6240', 132, 20.6)}
      ${pli('M51 101 Q50 118 47.6 131 M60 103 L60 134 M69 101 Q70 118 72.4 131')}
      <path d="M43.6 93.3 Q60 98.8 76.4 93.3" stroke="${TRAIT}" stroke-width="5.6" fill="none" stroke-linecap="round"/><path d="M43.6 93.3 Q60 98.8 76.4 93.3" stroke="#f0e2bd" stroke-width="2.8" fill="none" stroke-linecap="round"/>
      <path d="M52 96 Q53.6 106 51.4 117" stroke="${TRAIT}" stroke-width="4.8" fill="none" stroke-linecap="round"/><path d="M52 96 Q53.6 106 51.4 117" stroke="#f0e2bd" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <g fill="#f0e2bd" stroke="${TRAIT}" stroke-width="1.2"><circle cx="52" cy="96.4" r="2.6"/><circle cx="52.7" cy="104" r="2.1"/><circle cx="52.4" cy="111" r="2.1"/><path d="M50 116.4 L53 116.8 L53.4 122 L48.6 121.4 Z" stroke-linejoin="round"/></g>
      ${manche([47.5, 71], [39, 78], [38, 87], '#8f6240', '', 6, 6.4)}
      <g class="bible" transform="rotate(-6 33 89) translate(24 77)">
        <path d="M1.6 2.4 L19 2.4 L19 25 L1.6 25 Z" fill="#f4ead2" ${t}/><path d="M16.8 5 L16.8 23" stroke="#c8b98f" stroke-width="1"/>
        ${forme('M0 1.6 Q0 0 1.6 0 L15.4 0 Q17 0 17 1.6 L17 22.4 L1.6 22.4 Q0 22.4 0 21 Z', '#97392f', 'M12.6 0 L17 1 L17 22.4 L12.6 22.4 Z')}
        <path d="M8.5 3.4 L8.5 12.6 M5 6.4 L12 6.4" stroke="#f0c04a" stroke-width="2" stroke-linecap="round"/>
      </g>
      ${mainGauche(36, 94, peau)}
      ${bras('#8f6240', peau, '#73492c')}
      <path d="M43 66 Q42.6 53 60 53 Q77.4 53 77 66 Q70 73.4 60 73.4 Q50 73.4 43 66 Z" fill="#73492c" ${t}/><path d="M48.6 62 Q52 68.4 60 68.4 Q68 68.4 71.4 62 Q66 58 60 58 Q54 58 48.6 62 Z" fill="#4c2f1c"/>
      <path d="M55.4 54 L55.4 63.4 Q60 66 64.6 63.4 L64.6 54 Z" fill="${peau}" ${t}/>
      <ellipse cx="46.6" cy="46" rx="2.5" ry="3.2" fill="${peau}" ${t}/><ellipse cx="73.4" cy="46" rx="2.5" ry="3.2" fill="${peau}" ${t}/>
      <path class="crane" d="M46.8 44 Q46 28.6 60 28.4 Q74 28.6 73.2 44 Q73.4 53 67 57 Q60 61 53 57 Q46.6 53 46.8 44 Z" fill="${peau}" ${t}/>
      ${ombrage('M67.4 30.6 Q73 34 72.4 44 Q72.6 52.4 66.6 56.4 Q62.6 58.8 58.6 58.6 Q71.6 51 67.4 30.6 Z', .13)}${eclat('M52 33.4 Q54.6 30.8 58.4 30.8 Q55.4 33.4 53.6 36.4 Z', .55)}
      <path d="M47.4 45.4 Q43 43.4 43.8 38 Q45 32 50 30.8 Q52.4 35 51 40 Q50 44.4 47.4 45.4 Z M72.6 45.4 Q77 43.4 76.2 38 Q75 32 70 30.8 Q67.6 35 69 40 Q70 44.4 72.6 45.4 Z" fill="#9a6a42" ${t}/>
      <ellipse cx="51.6" cy="50.6" rx="3.4" ry="2.4" fill="#e5705f" opacity=".5"/><ellipse cx="68.4" cy="50.6" rx="3.4" ry="2.4" fill="#e5705f" opacity=".5"/>
      ${sourcils('#7d5230', 40.4)}
      <g class="yeux"><path d="M52 46 Q55 42.4 58 46 M62 46 Q65 42.4 68 46" stroke="${TRAIT}" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>
      ${nez(46)}<path d="M54.4 52 Q60 53.4 65.6 52 Q64.4 57 60 57 Q55.6 57 54.4 52 Z" fill="#8e2f28" stroke="${TRAIT}" stroke-width="1.3" stroke-linejoin="round"/><path d="M56 52.8 Q60 53.6 64 52.8 L63.4 54 Q60 54.6 56.6 54 Z" fill="#fff"/>
    </g>`,

  // Pythagore : toge blanche à bordure grecque, couronne de laurier, grande barbe, équerre à la main
  pythagore: `
    ${ombre}
    ${jambes(peau, `<path d="M45.6 140.4 Q45.4 135.6 50 134.6 L58.6 134.6 L59 140.4 Z" fill="${peau}" ${t}/><path d="M46 140 L59 140 M48.6 135.4 L53 140 M54 134.8 L50 140 M51 130.6 L58 127.6 M51 127.6 L58 130.6" stroke="#8a5a36" stroke-width="1.8" stroke-linecap="round"/>`)}
    <g class="corps">
      ${cou()}
      ${habit('#fbf8f0', 118, 19.6, '<path d="M41 111.6 Q60 117.6 79 111.6 L79.6 118 Q60 124 40.4 118 Z" fill="#2f76bd"/><path d="M43.6 118 l0 -2.6 l3.4 .7 l0 2.4 M50.4 119.6 l0 -2.6 l3.4 .4 l0 2.4 M57.6 120.2 l0 -2.6 l3.6 0 l0 2.6 M65 119.9 l0 -2.6 l3.4 -.4 l0 2.4 M72 118.7 l0 -2.4 l3.4 -.7 l0 2.4" stroke="#fff" stroke-width="1.1" fill="none"/>')}
      ${pli('M52 88 Q53 100 50 110.6 M58.6 96 Q59 104 58 112', .35)}
      ${forme('M46 66.4 Q50 63.8 54.6 63.4 Q62 82 77 96 L78 107.6 Q58 96 44 71.4 Z', '#4a90d4', 'M60 82 Q68 90.6 77 96 L78 107.6 Q66 101 56 88.6 Q60 88 60 82 Z', '<path d="M45.6 69.6 Q59 92.4 77.6 104" stroke="#fff" stroke-width="1.2" fill="none" opacity=".7"/>')}
      ${pli('M50.4 66 Q58 82 74 97')}
      ${manche([47.5, 71], [39.5, 78], [37.6, 87], peau)}
      <g class="equerre" transform="translate(21 74)">
        <path d="M0 0 L0 29 L22.4 29 Z M4.6 14 L4.6 24.4 L12.8 24.4 Z" fill="#f0c871" fill-rule="evenodd" ${t}/>
        <path d="M0 5.6 L2.6 5.6 M0 10 L2 10 M0 14.4 L2.6 14.4 M0 18.8 L2 18.8 M0 23.2 L2.6 23.2 M5 29 L5 27 M9 29 L9 26.6 M13 29 L13 27 M17 29 L17 26.6" stroke="${TRAIT}" stroke-width="1" opacity=".7"/>
      </g>
      ${mainGauche(37.4, 92, peau)}
      ${bras(peau, peau)}
      <path d="M47.6 33 Q41 43 45 57 Q49 60.4 52 56 L51 38 Z M72.4 33 Q79 43 75 57 Q71 60.4 68 56 L69 38 Z" fill="#dde3ea" ${t}/>
      ${visage(false)}
      <path class="barbe" d="M47 44 Q43.6 62 52 69 Q56 71.4 60 76 Q64 71.4 68 69 Q76.4 62 73 44 Q70.6 51.4 65 50.4 Q60 48.6 55 50.4 Q49.4 51.4 47 44 Z" fill="#f4f6f8" ${t}/>
      <path d="M51 56 Q52 62 55 66 M56.6 58 Q56.8 65 59 70 M63.4 58 Q63.2 65 61 70 M69 56 Q68 62 65 66" stroke="#b9c3ce" stroke-width="1.3" fill="none" stroke-linecap="round"/>
      <path d="M56.8 54 Q60 56 63.2 54 Q62 57 60 57 Q58 57 56.8 54 Z" fill="#a8433a"/>
      <path d="M50.4 53.4 Q53.4 48.6 60 50.6 Q66.6 48.6 69.6 53.4 Q64 55.6 60 52.6 Q56 55.6 50.4 53.4 Z" fill="#fff" stroke="${TRAIT}" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M51.8 39.8 Q55 36.8 58.4 39.2 M61.6 39.2 Q65 36.8 68.2 39.8" stroke="${TRAIT}" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M51.8 39.8 Q55 36.8 58.4 39.2 M61.6 39.2 Q65 36.8 68.2 39.8" stroke="#f4f6f8" stroke-width="1.9" fill="none" stroke-linecap="round"/>
      <g class="yeux">${oeil(55.2, 43.8)}${oeil(64.8, 43.8)}</g>
      ${nez(45)}
      <path d="M47.6 36 Q48 28 60 27.6 Q72 28 72.4 36 Q66 31.4 60 31.6 Q54 31.4 47.6 36 Z" fill="#f4f6f8" ${t}/>
      <g class="laurier">
        <path d="M46 36.4 Q50 27 60 26.4 Q70 27 74 36.4" stroke="${TRAIT}" stroke-width="2.6" fill="none"/>
        <g fill="#7ab648" stroke="${TRAIT}" stroke-width="1.1" stroke-linejoin="round">
          ${[[46.6, 35, -72], [48.8, 30.6, -52], [52.6, 27.4, -32], [57, 25.8, -12]].map(([x, y, a]) => `<path d="M-4 0 Q0 -3.6 4.6 0 Q0 3.6 -4 0 Z" transform="translate(${x} ${y}) rotate(${a})"/><path d="M-4 0 Q0 -3.6 4.6 0 Q0 3.6 -4 0 Z" transform="translate(${120 - x} ${y}) rotate(${180 - a})"/>`).join('')}
        </g>
      </g>
    </g>`,

  // Molière : grande perruque bouclée, veste prune à galons dorés, jabot de dentelle, plume d'oie
  moliere: `
    ${ombre}
    ${jambes('#fbf6ea', soulier('#33303c'), `<rect x="50.6" y="133" width="6" height="4" rx="1" fill="#e8b83c" stroke="${TRAIT}" stroke-width="1.1"/>`)}
    <g class="corps">
      <g class="perruque">
        <path d="M48 32 Q34 42 34.6 58 Q34 72 43 75.4 Q51 76 53 66 L54 40 Z M72 32 Q86 42 85.4 58 Q86 72 77 75.4 Q69 76 67 66 L66 40 Z" fill="#6e4628" ${t}/>
        <path d="M43.6 42 Q37.4 47 42 51.6 Q36 56 41.4 61.4 Q36.6 66 43.4 71 M48.6 44 Q43.4 50 47.6 55 Q43 60 48 66 M76.4 42 Q82.6 47 78 51.6 Q84 56 78.6 61.4 Q83.4 66 76.6 71 M71.4 44 Q76.6 50 72.4 55 Q77 60 72 66" stroke="#3f2614" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      ${cou()}
      ${habit('#7d448f', 112, 20.6, '<path d="M55 63 L65 63 L64.4 114.4 L55.6 114.4 Z" fill="#f0dca6"/><path d="M39.8 108 Q60 114.4 80.2 108" stroke="#e8b83c" stroke-width="2.4" fill="none"/>')}
      <path d="M54.8 65 Q56 90 54.4 115 M65.2 65 Q64 90 65.6 115" stroke="${TRAIT}" stroke-width="4" fill="none"/><path d="M54.8 65 Q56 90 54.4 115 M65.2 65 Q64 90 65.6 115" stroke="#e8b83c" stroke-width="1.9" fill="none"/>
      ${boutons(60, [84, 92, 100, 108], '#7d448f')}
      <path d="M44.6 98 L51 99.4 M69 99.4 L75.4 98" stroke="${TRAIT}" stroke-width="3.8" stroke-linecap="round"/><path d="M44.6 98 L51 99.4 M69 99.4 L75.4 98" stroke="#e8b83c" stroke-width="1.7" stroke-linecap="round"/>
      ${manche([47.5, 71], [39, 78], [37.4, 86], '#7d448f')}
      <path d="M32 84.6 Q32.4 81.6 35 82.4 Q37.4 80.6 39.6 82.6 Q42.6 82 42.6 85 Q43.4 87.6 40.6 88 Q38.6 90 36.6 88.2 Q34 89.6 33 87.4 Q30.8 86.6 32 84.6 Z" fill="#fff" ${t}/>
      <g transform="translate(37 91)"><g class="plume-oie">
        <path d="M3 9 L-9 -26" stroke="${TRAIT}" stroke-width="2" stroke-linecap="round"/>
        <path d="M-1.4 -5 Q-8 -8 -9.4 -14 L-11.4 -14.6 Q-15.6 -26 -13 -38 Q-4 -28 -2.6 -17 L-4 -15.4 Q-1.4 -11 -1.4 -5 Z" fill="#fff" ${t}/>
        <path d="M-2.4 -7 Q-8 -20 -12 -33 M-6.6 -18 L-11.6 -21 M-6 -17 L-4.4 -21" stroke="#aeb9c9" stroke-width="1.1" fill="none" stroke-linecap="round"/>
      </g></g>
      ${mainGauche(37, 91, peau)}
      ${bras('#7d448f', peau, '#fff')}
      <path d="M52.6 63.6 Q60 68 67.4 63.6 Q71 68 67.6 71.6 Q69 76 65 77 Q63.4 81.4 60 79.4 Q56.6 81.4 55 77 Q51 76 52.4 71.6 Q49 68 52.6 63.6 Z" fill="#fff" ${t}/>
      <path d="M53.4 71 Q56.6 73.4 60 71.4 Q63.4 73.4 66.6 71 M56 76.4 Q58 77.6 60 76 Q62 77.6 64 76.4 M57 66.4 L57.6 70 M63 66.4 L62.4 70" stroke="#aeb9c9" stroke-width="1.1" fill="none" stroke-linecap="round"/>
      ${visage(false, 'crane')}
      <g class="yeux">${oeil(55.2, 44)}${oeil(64.8, 44)}</g>
      ${sourcils('#4c2f1a', 39.8)}${nez(45)}
      <path d="M52 49.6 Q53 51.4 55.6 50.8 Q58 49.4 60 51 Q62 49.4 64.4 50.8 Q67 51.4 68 49.6 Q68.4 53.4 64.4 53.6 Q61.6 53.6 60 52.4 Q58.4 53.6 55.6 53.6 Q51.6 53.4 52 49.6 Z" fill="#4c2f1a"/>
      <path d="M57 55 Q60 56.6 63 55" stroke="#a8433a" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M58.8 57 L61.2 57 L60 59.4 Z" fill="#4c2f1a"/>
      <g class="perruque">
        ${forme('M60 27 Q57 20.6 50.6 23 Q44.4 25.4 44.8 31 Q39.6 34 42 40 Q39.6 44.6 43.4 48 Q48.6 48.6 48.6 43 Q49.6 36.4 55 35 Q59 34 60 30.4 Q61 34 65 35 Q70.4 36.4 71.4 43 Q71.4 48.6 76.6 48 Q80.4 44.6 78 40 Q80.4 34 75.2 31 Q75.6 25.4 69.4 23 Q63 20.6 60 27 Z', '#855733', 'M69.4 23 Q75.6 25.4 75.2 31 Q80.4 34 78 40 Q80.4 44.6 76.6 48 Q73.6 48.2 72.2 46.4 Q76 38 69.4 23 Z')}
        <path d="M56.6 27.4 Q52 25.4 49.6 29.6 M53.6 31 Q48.6 31.6 47.6 36 M46.6 37 Q43.8 40 45.4 44 M63.4 27.4 Q68 25.4 70.4 29.6 M66.4 31 Q71.4 31.6 72.4 36 M73.4 37 Q76.2 40 74.6 44" stroke="#4c2f1a" stroke-width="1.3" fill="none" stroke-linecap="round"/>
      </g>
    </g>`,

  // Marie Curie : chignon, robe sombre à col blanc, tablier de laboratoire, une fiole de radium qui luit dans la main
  curie: `
    ${ombre}
    ${jambes('#4a4a58', soulier('#33303c'))}
    <g class="corps">
      ${cou()}
      ${habit('#4b4f69', 127, 21)}
      ${pli('M46 108 L43 126 M74 108 L77 126', .6)}
      ${forme('M51 71 Q60 74 69 71 L70 88 Q74.6 104 74 119 Q60 124.4 46 119 Q45.4 104 50 88 Z', '#fdfaf3', 'M66.6 71.8 L69 71 L70 88 Q74.6 104 74 119 Q69 121 64 121.6 Q71 104 66.6 71.8 Z')}
      <path d="M50 88 Q60 91.4 70 88" stroke="${TRAIT}" stroke-width="4.4" fill="none"/><path d="M50.4 88.1 Q60 91.4 69.6 88.1" stroke="#dfe3ea" stroke-width="1.9" fill="none"/>
      <path d="M53.6 98 Q60 99.6 66.4 98 L66 107 Q60 110.4 54 107 Z" fill="none" stroke="#a9b3c1" stroke-width="1.3" stroke-linejoin="round"/>
      ${pli('M51 110 L49.6 117 M69 110 L70.4 117', .3)}
      <path d="M51.4 64 Q55 62.6 60 66.6 Q65 62.6 68.6 64 Q70 70 65.6 72 Q61.4 71.4 60 67.4 Q58.6 71.4 54.4 72 Q50 70 51.4 64 Z" fill="#fff" ${t}/><circle cx="60" cy="68" r="2" fill="#2fa56a" stroke="${TRAIT}" stroke-width="1.1"/>
      ${manche([47.5, 71], [39, 77], [37.6, 83], '#4b4f69', '#fff')}
      <g class="fiole"><g transform="translate(37 90)">
        <circle class="halo" r="15" cy="-1" fill="#8dffab" opacity=".4"/>
        ${fiole('#5df089', '#c8ffd6')}</g></g>
      <path d="M41.6 78.4 Q39 75.4 34.4 76.4 Q31.4 77.2 32.6 79 Q31.2 80.2 32.8 81.6 Q32 83.4 34.6 83.8 Q39 84.4 41.8 82.4 Z" fill="${peau}" ${t}/>
      ${bras('#4b4f69', peau, '#fff')}
      <g class="chignon">${forme('M60 11 Q71 11.4 71 21.6 Q70 31 60 31 Q50 31 49 21.6 Q49 11.4 60 11 Z', '#a37a50', 'M65 12 Q71 14 71 21.6 Q70 31 60 31 Q58 31 56 30.4 Q69 26 65 12 Z')}
        <path d="M54 20 Q56 14.6 62 15.6 Q67 17 66 22 Q64 25.6 60 24.4 Q57 22.4 60 20" stroke="#6e4c2c" stroke-width="1.3" fill="none" stroke-linecap="round"/></g>
      ${visage()}
      ${forme('M46.6 45 Q42.8 27.4 60 26.4 Q77.2 27.4 73.4 45 Q71.6 38 65.6 35.4 Q61.4 33.6 60 30.4 Q58.6 33.6 54.4 35.4 Q48.4 38 46.6 45 Z', '#a37a50', 'M68 28 Q76 32 73.4 45 Q72.6 41.4 70.4 38.6 Q71.6 33 68 28 Z')}
      <path d="M57 29 Q50 30.6 48.4 36.4 M63 29 Q70 30.6 71.6 36.4" stroke="#6e4c2c" stroke-width="1.2" fill="none" stroke-linecap="round"/>
      <g class="yeux">${oeil(55.2, 45)}${oeil(64.8, 45)}</g>
      <path d="M53.6 43.2 L51.9 42.6 M66.4 43.2 L68.1 42.6" stroke="${TRAIT}" stroke-width="1.1" stroke-linecap="round"/>
      ${sourcils('#6e4c2c', 40.4)}${nez(46.4)}${sourire(53)}
    </g>`,
}

/** Le buste, pour le médaillon du menu des matières : la tête et, à côté, le flambeau tenu à hauteur d'épaule. */
// dans le médaillon, certaines mascottes sont remontées un peu (de tant d'unités du dessin)
const HAUSSE_BUSTE: Partial<Record<Mascotte, number>> = { moine: 9, grenouille: 5 }

export const svgBuste = (nom: Mascotte) =>
  `<svg class="mascotte buste" data-mascotte="${nom}" viewBox="30 ${8 + (HAUSSE_BUSTE[nom] ?? 0)} 68 68" xmlns="http://www.w3.org/2000/svg"><g class="perso">${DESSINS[nom].replace(ombre, '')}</g></svg>`

export const svgMascotte = (nom: Mascotte, classe = '') =>
  `<svg class="mascotte ${classe}" data-mascotte="${nom}" viewBox="0 0 120 150" xmlns="http://www.w3.org/2000/svg">${ombre.replace('<ellipse', '<ellipse class="ombre-sol"')}<g class="perso">${DESSINS[nom].replace(ombre, '')}</g></svg>`

// Un saut de joie : élan (on se tasse), envol étiré et un peu penché, bras et flambeau levés,
// jambes écartées en l'air, réception qui s'écrase puis se stabilise ; l'ombre reste au sol et rétrécit.
const SAUT: Keyframe[] = [
  { transform: 'translateY(0) rotate(0) scale(1, 1)', offset: 0 },
  { transform: 'translateY(3px) rotate(0) scale(1.07, .88)', offset: .18, easing: 'cubic-bezier(.2,.8,.3,1)' },
  { transform: 'translateY(-22px) rotate(-4deg) scale(.95, 1.08)', offset: .42, easing: 'ease-out' },
  { transform: 'translateY(-28px) rotate(2deg) scale(1, 1)', offset: .56, easing: 'ease-in' },
  { transform: 'translateY(0) rotate(0) scale(1.08, .9)', offset: .8, easing: 'ease-out' },
  { transform: 'translateY(-3px) rotate(0) scale(.98, 1.03)', offset: .9 },
  { transform: 'translateY(0) rotate(0) scale(1, 1)', offset: 1 },
]
const OMBRE: Keyframe[] = [
  { transform: 'scale(1)', opacity: .12, offset: 0 },
  { transform: 'scale(1.1)', opacity: .14, offset: .18 },
  { transform: 'scale(.6)', opacity: .06, offset: .56 },
  { transform: 'scale(1.12)', opacity: .14, offset: .8 },
  { transform: 'scale(1)', opacity: .12, offset: 1 },
]
/** Fait sauter de joie la mascotte contenue dans `el` (ou `el` lui-même s'il s'agit du dessin). */
export async function sauter(el: Element, fois = 1, leverLeBras = true): Promise<void> {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const svgEl = (el.matches('svg') ? el : el.querySelector('svg')) as SVGSVGElement | null
  if (!svgEl || svgEl.dataset.saute) return
  interrompre(svgEl)   // le saut de joie passe avant une surprise en cours
  svgEl.dataset.saute = '1'
  const perso = svgEl.querySelector('.perso')!, sol = svgEl.querySelector('.ombre-sol')   // pas d'ombre dans un médaillon
  for (let i = 0; i < fois; i++) {
    const envol = setTimeout(() => leverLeBras && svgEl.classList.add('en-l-air'), 160)
    const atterrit = setTimeout(() => svgEl.classList.remove('en-l-air'), 470)
    sol?.animate(OMBRE, { duration: 720 })
    await perso.animate(SAUT, { duration: 720 }).finished
    clearTimeout(envol); clearTimeout(atterrit); svgEl.classList.remove('en-l-air')
  }
  delete svgEl.dataset.saute
}
