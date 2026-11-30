#!/usr/bin/env python3
"""Fiche théorie « 4. Pourcentages et statistiques » (Mathématiques, p. 70), en français seulement :
le vocabulaire d'une enquête (population, échantillon, variable, modalités), compter (effectif, fréquence, %)
et résumer une série (mode, étendue, moyenne), avec des graphiques d'exemples dans plusieurs contextes.
python3 outils/theorie/maths_statistiques.py"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from fiche import COULEURS, E, arrow, page, render, section, svg  # noqa: E402

FR = '#777'


def t(x, y, s, size=11, anchor='middle', bold=False, col='#222', italic=False):
    st = f'fill:{COULEURS[col][0] if col in COULEURS else col}' + (';font-style:italic' if italic else '')
    return (f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}"{" class=\"b\"" if bold else ""} '
            f'style="{st}">{E(s)}</text>')


def carte(x, y, w, h, titre, lignes, col, size=12):
    """Une notion : titre en gras, puis des lignes d'explication (gris)."""
    s, f = COULEURS[col]
    out = [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="7" fill="{f}" stroke="{s}" stroke-width="1.6"/>',
           f'<rect x="{x}" y="{y}" width="5" height="{h}" rx="2" fill="{s}"/>',
           t(x + w / 2 + 2, y + 17, titre, size, bold=True, col=col)]
    for i, l in enumerate(lignes):
        out.append(t(x + w / 2 + 2, y + 32 + i * 12.5, l, 10, col='#333'))
    return ''.join(out)


def rappel(x, y, w, h, l1, l2='', col='rouge'):
    s = COULEURS[col][0] if col in COULEURS else col
    out = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="#fff" stroke="{s}" stroke-width="1" stroke-dasharray="2 2"/>'
    if l2:
        return out + t(x + w / 2, y + h / 2 - 2, l1, 10, bold=True, col=s) + t(x + w / 2, y + h / 2 + 11, l2, 9, col=FR, italic=True)
    return out + t(x + w / 2, y + h / 2 + 4, l1, 10, bold=True, col=s)


def rect(x, y, w, h, fill, stroke='none', rx=0):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}"/>'


def ligne(x1, y1, x2, y2, col='#999', w=1, dash=''):
    d = f' stroke-dasharray="{dash}"' if dash else ''
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{col}" stroke-width="{w}"{d}/>'


# ====================================================================== a. qui interroge-t-on ?
a = [
    # population (grande ellipse) ⊃ échantillon (petite)
    f'<ellipse cx="120" cy="112" rx="118" ry="96" fill="{COULEURS["bleu"][1]}" stroke="{COULEURS["bleu"][0]}" stroke-width="1.6"/>',
    t(120, 34, 'Population', 13, bold=True, col='bleu'),
    t(120, 47, 'toutes les personnes', 9.5, col=FR, italic=True),
    t(120, 58, 'sur qui porte l’étude', 9.5, col=FR, italic=True),
]
# des personnes (points) dans la population, et l'échantillon au milieu
import random  # noqa: E402
random.seed(4)
pts = []
while len(pts) < 46:
    px, py = random.uniform(20, 220), random.uniform(68, 196)
    if ((px - 120) / 106) ** 2 + ((py - 120) / 84) ** 2 < 1 and not (((px - 135) / 58) ** 2 + ((py - 140) / 40) ** 2 < 1.25):
        pts.append((px, py))
a += [f'<circle cx="{px:.1f}" cy="{py:.1f}" r="3" fill="{COULEURS["bleu"][0]}" opacity=".45"/>' for px, py in pts]
a += [f'<ellipse cx="135" cy="140" rx="58" ry="40" fill="{COULEURS["turquoise"][1]}" stroke="{COULEURS["turquoise"][0]}" stroke-width="1.6"/>',
      t(135, 124, 'Échantillon', 12, bold=True, col='turquoise')]
for i in range(8):
    a.append(f'<circle cx="{103 + (i % 4) * 21}" cy="{140 + (i // 4) * 15}" r="3.5" fill="{COULEURS["turquoise"][0]}"/>')
a += [t(120, 222, 'ex. tous les élèves en Belgique', 9.5, col='bleu', italic=True),
      t(120, 235, '→ échantillon : une classe de l’école', 9.5, col='turquoise', italic=True)]

# on interroge l'échantillon → la variable → les modalités
a += [arrow('M193,140 H262', 'turquoise'),
      carte(264, 108, 196, 64, 'Variable / caractère', ['ce qu’on étudie (la question)', 'ex. nombre d’enfants par famille'], 'violet'),
      arrow('M460,140 H482', 'violet'),
      carte(484, 108, 216, 64, 'Modalités', ['les réponses possibles', ''], 'violet')]
for i, m in enumerate(['0', '1', '2', '3', '4']):
    a += [rect(512 + i * 33, 147, 26, 18, '#fff', COULEURS['violet'][0], 4), t(525 + i * 33, 160, m, 11, bold=True, col='violet')]
a += [t(592, 186, 'enfants   (0 aussi est une réponse !)', 9.5, col=FR, italic=True),
      rappel(264, 10, 436, 40, '* On ne peut (presque) jamais interroger toute la population',
             '→ on choisit un échantillon REPRÉSENTATIF (qui lui ressemble)', 'rouge'),
      carte(264, 190, 196, 54, 'Effectif total', ['nombre de personnes', 'vraiment interrogées'], 'orange', 11.5),
      t(470, 216, 'ex. 24 familles interrogées', 9.5, anchor='start', col='orange', italic=True),
      t(470, 229, '(la série statistique = toutes leurs réponses)', 9, anchor='start', col=FR, italic=True)]

# ====================================================================== b. compter les réponses
ANIMAUX = [('chien', 10, 'rouge'), ('chat', 8, 'orange'), ('lapin', 4, 'vert'), ('poisson', 3, 'bleu')]
TOT = sum(n for _, n, _ in ANIMAUX)
b = [carte(0, 0, 700, 40, '', [], 'vert'),
     t(16, 25, 'Effectif d’une modalité', 12, anchor='start', bold=True, col='orange'),
     t(160, 25, '= combien de fois elle revient', 10, anchor='start', col='#333'),
     t(330, 25, 'Fréquence =', 12, anchor='start', bold=True, col='vert'),
     t(456, 18, 'effectif', 11, bold=True, col='orange'), ligne(412, 22, 500, 22, '#333'),
     t(456, 34, 'effectif total', 11, bold=True, col='orange'),
     t(510, 25, '× 100  →  pourcentage (%)', 12, anchor='start', bold=True, col='vert'),
     t(0, 62, 'Exemple : « Quel est ton animal préféré ? » (une classe de 25 élèves)', 11, anchor='start', bold=True)]
# tableau
cols = [(0, 'Modalité'), (72, 'Effectif'), (138, 'Fréquence'), (212, '%')]
y0, rh = 72, 20
b.append(rect(0, y0, 250, rh, '#eee'))
for x, h in cols:
    b.append(t(x + 6, y0 + 14, h, 10, anchor='start', bold=True))
for i, (nom, n, col) in enumerate(ANIMAUX + [('Total', TOT, 'gris')]):
    y = y0 + (i + 1) * rh
    tot = nom == 'Total'
    b += [ligne(0, y, 250, y, '#bbb'), rect(4, y + 6, 8, 8, COULEURS[col][0]) if not tot else '',
          t(16 if not tot else 6, y + 14, nom, 10.5, anchor='start', bold=tot),
          t(100, y + 14, str(n), 10.5, bold=True, col='orange'),
          t(172, y + 14, f'{n}/{TOT} = {n / TOT:.2f}'.replace('.', ',') if not tot else '1', 10, col='vert'),
          t(228, y + 14, f'{round(100 * n / TOT)} %', 10.5, bold=True, col='vert')]
b += [ligne(0, y0 + 6 * rh, 250, y0 + 6 * rh, '#bbb'),
      rappel(0, 202, 250, 36, 'Le mode = chien (le plus grand effectif)', 'Ici pas de moyenne : les réponses sont des mots', 'rouge')]
# diagramme en barres
bx, by, U = 300, 222, 12  # base gauche, axe, 1 = 12
b += [t(390, 82, 'Diagramme en barres (effectifs)', 10.5, bold=True), ligne(bx, by, bx + 200, by, '#555'), ligne(bx, by, bx, by - 10 * U - 6, '#555')]
for v in (0, 5, 10):
    b += [ligne(bx - 3, by - v * U, bx + 200, by - v * U, '#ddd' if v else '#555'), t(bx - 6, by - v * U + 4, str(v), 9, anchor='end', col=FR)]
for i, (nom, n, col) in enumerate(ANIMAUX):
    x = bx + 14 + i * 47
    b += [rect(x, by - n * U, 34, n * U, COULEURS[col][0], rx=2), t(x + 17, by - n * U + 13, str(n), 10, bold=True, col='#fff'),
          t(x + 17, by + 12, nom, 9.5)]
b.append(t(bx + 31, by + 23, '(mode)', 9, bold=True, col='rouge'))
# diagramme circulaire
cx, cy, r = 610, 152, 64
b.append(t(cx, 82, 'Diagramme circulaire (%)', 10.5, bold=True))
ang = -90
for nom, n, col in ANIMAUX:
    d = 360 * n / TOT
    a1, a2 = math.radians(ang), math.radians(ang + d)
    x1, y1, x2, y2 = cx + r * math.cos(a1), cy + r * math.sin(a1), cx + r * math.cos(a2), cy + r * math.sin(a2)
    b.append(f'<path d="M{cx},{cy} L{x1:.1f},{y1:.1f} A{r},{r} 0 {1 if d > 180 else 0} 1 {x2:.1f},{y2:.1f} Z" '
             f'fill="{COULEURS[col][0]}" stroke="#fff" stroke-width="1.5"/>')
    am = math.radians(ang + d / 2)
    b.append(t(cx + r * .62 * math.cos(am), cy + r * .62 * math.sin(am) + 4, f'{round(100 * n / TOT)}%', 10, bold=True, col='#fff'))
    ang += d
b.append(t(cx, 234, '100 % = toute la classe', 9.5, col=FR, italic=True))

# ====================================================================== c. résumer la série
c = [carte(0, 0, 228, 62, 'Mode', ['la MODALITÉ qui a le plus', 'grand effectif (la plus fréquente)'], 'rouge'),
     carte(236, 0, 228, 62, 'Moyenne arithmétique', ['somme de toutes les valeurs', '÷ nombre de valeurs'], 'bleu'),
     carte(472, 0, 228, 62, '(Étendue)', ['plus grande modalité', '− plus petite modalité'], 'brun'),
     t(232, 76, 'Mode et moyenne = valeurs centrales : elles résument la série.', 9.5, col=FR, italic=True),
     t(586, 76, 'L’étendue dit si c’est étalé.', 9.5, col=FR, italic=True)]

# exemple 1 : points d'une interro (diagramme en points)
NOTES = [2, 5, 6, 6, 6, 8, 9, 10]
ox, oy, u = 20, 250, 30  # origine, axe, unité
c += [t(0, 100, 'Exemple : points sur 10 à une interro (8 élèves)', 11, anchor='start', bold=True),
      t(0, 114, '2 · 5 · 6 · 6 · 6 · 8 · 9 · 10', 10, anchor='start', col=FR, italic=True),
      ligne(ox, oy, ox + 10 * u + 6, oy, '#555')]
for v in range(11):
    c += [ligne(ox + v * u, oy, ox + v * u, oy + 4, '#555'), t(ox + v * u, oy + 15, str(v), 9, col=FR)]
cnt = {}
for v in NOTES:
    k = cnt.get(v, 0)
    cnt[v] = k + 1
    c.append(f'<circle cx="{ox + v * u}" cy="{oy - 9 - k * 16}" r="6.5" fill="{COULEURS["rouge" if v == 6 else "gris"][0]}"/>')
c += [t(ox + 6 * u, oy - 9 - 3 * 16 + 2, 'mode = 6', 10, bold=True, col='rouge'),
      # étendue
      ligne(ox + 2 * u, 150, ox + 10 * u, 150, COULEURS['brun'][0], 1.6), ligne(ox + 2 * u, 144, ox + 2 * u, oy, COULEURS['brun'][0], .8, '3 3'),
      ligne(ox + 10 * u, 144, ox + 10 * u, oy, COULEURS['brun'][0], .8, '3 3'),
      t(ox + 4 * u, 143, 'étendue = 10 − 2 = 8', 10, bold=True, col='brun'),
      # moyenne
      f'<path d="M{ox + 6.5 * u},{oy + 20} l-5,8 h10 z" fill="{COULEURS["bleu"][0]}"/>',
      t(ox + 6.5 * u, oy + 40, 'moyenne = 52 ÷ 8 = 6,5', 10, bold=True, col='bleu')]

# exemple 2 : températures d'une semaine (barres + ligne de la moyenne)
TEMP = [('lu', 12), ('ma', 15), ('me', 11), ('je', 14), ('ve', 18), ('sa', 16), ('di', 12)]
gx, gy, k = 400, 262, 6  # 1 °C = 6
c += [t(370, 100, 'Exemple : température à midi (°C), une semaine', 11, anchor='start', bold=True),
      t(370, 114, '12 · 15 · 11 · 14 · 18 · 16 · 12', 10, anchor='start', col=FR, italic=True),
      ligne(gx, gy, gx + 290, gy, '#555'), ligne(gx, gy, gx, gy - 20 * k - 4, '#555')]
for v in (0, 10, 20):
    c += [ligne(gx - 3, gy - v * k, gx + 290, gy - v * k, '#ddd' if v else '#555'), t(gx - 6, gy - v * k + 4, str(v), 9, anchor='end', col=FR)]
for i, (j, v) in enumerate(TEMP):
    x = gx + 10 + i * 40
    col = 'rouge' if v == 12 else ('brun' if v in (11, 18) else 'gris')
    c += [rect(x, gy - v * k, 28, v * k, COULEURS[col][1], COULEURS[col][0], 2), t(x + 14, gy - 8, str(v), 10, bold=True),
          t(x + 14, gy + 12, j, 9, col=FR)]
c += [ligne(gx, gy - 14 * k, gx + 290, gy - 14 * k, COULEURS['bleu'][0], 1.8, '6 3'),
      t(gx + 2, gy + 30, 'moyenne = 98 ÷ 7 = 14 °C', 10, anchor='start', bold=True, col='bleu'),
      t(gx + 2, gy + 43, '(ligne bleue)', 9, anchor='start', col=FR, italic=True),
      t(gx + 160, gy + 30, 'mode = 12 °C (2 fois)', 10, anchor='start', bold=True, col='rouge'),
      t(gx + 160, gy + 43, 'étendue = 18 − 11 = 7 °C', 10, anchor='start', bold=True, col='brun'),
      rappel(0, 312, 340, 36, 'Le mode est une MODALITÉ, pas un effectif !',
             'cours : mode = 2 enfants par famille (pas le nombre de familles)', 'rouge')]

corps = (
    '<p class="def">La statistique : on <b>interroge</b> des personnes, on <b>compte</b> les réponses, puis on les <b>résume</b>.</p>'
    '<p class="fr">Cours : « Combien d’enfants y a-t-il dans ta famille ? »</p>'
    + section('a', 'Qui interroge-t-on ? Que demande-t-on ?', '', svg(a, 244))
    + section('b', 'Compter les réponses', '', svg(b, 250))
    + section('c', 'Résumer la série', '', svg(c, 350))
)
render(page('Statistiques', 'pourcentages et statistiques', corps, 'Mathématiques – 4. Pourcentages et statistiques, p. 70',
            titre_pdf='Statistiques – vocabulaire et graphiques'),
       'Maths - Statistiques, vocabulaire et graphiques (p. 70).pdf')
