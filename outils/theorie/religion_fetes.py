#!/usr/bin/env python3
"""Fiche théorie « 2. Les fêtes religieuses » (Religion, p. 38-42), en français seulement :
les principales fêtes des trois religions monothéistes (document 1), le calendrier liturgique chrétien
(temps, fêtes et vacances scolaires, de septembre à août) et les couleurs de l'année liturgique.
python3 outils/theorie/religion_fetes.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from fiche import COULEURS, E, page, render, section, svg  # noqa: E402

FR = '#777'
COULEURS['jaune'] = ('#b8860b', '#fdf3d6')


def t(x, y, s, size=11, anchor='middle', bold=False, col='#222', italic=False):
    st = f'fill:{COULEURS[col][0] if col in COULEURS else col}' + (';font-style:italic' if italic else '')
    return (f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}"{" class=\"b\"" if bold else ""} '
            f'style="{st}">{E(s)}</text>')


def rect(x, y, w, h, fill, stroke='none', rx=0, sw=1.2):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'


def ligne(x1, y1, x2, y2, col='#999', w=1, dash=''):
    d = f' stroke-dasharray="{dash}"' if dash else ''
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{col}" stroke-width="{w}"{d}/>'


def rappel(x, y, w, h, l1, l2='', col='rouge'):
    s = COULEURS[col][0] if col in COULEURS else col
    out = rect(x, y, w, h, '#fff', s, 6, 1).replace('/>', ' stroke-dasharray="2 2"/>')
    if l2:
        return out + t(x + w / 2, y + h / 2 - 2, l1, 9.5, bold=True, col=s) + t(x + w / 2, y + h / 2 + 10, l2, 9, col=FR, italic=True)
    return out + t(x + w / 2, y + h / 2 + 4, l1, 9.5, bold=True, col=s)


# ====================================================================== a. les fêtes des trois religions
RELIGIONS = [
    ('Judaïsme', 'bleu', [
        ('Roch Hachana', 'Nouvel an, création du monde'),
        ('Yom Kippour', 'Grand pardon'),
        ('Soukot', 'fête des cabanes, errance dans le Sinaï'),
        ('Hanouka', 'fête des lumières'),
        ('Pourim', 'fête de la joie, fin de la captivité'),
        ('Pessah', 'la Pâque, sortie d’Égypte'),
        ('Chavouot', 'fête des semaines, don de la Torah'),
    ]),
    ('Christianisme', 'jaune', [
        ('Noël', 'naissance de Jésus'),
        ('Épiphanie', 'Rois mages'),
        ('Chandeleur', 'présentation de Jésus au temple'),
        ('Pâques', 'résurrection de Jésus'),
        ('Ascension', 'montée au ciel de Jésus'),
        ('Pentecôte', 'descente de l’Esprit Saint (sur Terre)'),
    ]),
    ('Islam', 'vert', [
        ('Raas Assana', 'Nouvel an et Hégire'),
        ('Mawlid', 'naissance de Mohamed'),
        ('Lailat el-Miraj', 'voyage nocturne de Mohamed'),
        ('Ramadan', 'révélation du Coran à Mohamed'),
        ('Aïd el-Fitr', 'fête de la rupture du jeûne'),
        ('Aïd el-Kébir', 'fête du sacrifice (Ibrahim)'),
    ]),
]
a = []
W, G, RH = 228, 8, 27
for i, (nom, col, fetes) in enumerate(RELIGIONS):
    x = i * (W + G)
    s, f = COULEURS[col]
    a += [rect(x, 0, W, 30 + 7 * RH + 6, f, s, 8, 1.6), rect(x, 0, W, 26, s, rx=8), rect(x, 14, W, 12, s),
          t(x + W / 2, 18, f'{nom}  ({len(fetes)} fêtes)', 12.5, bold=True, col='#fff')]
    for j, (fete, sens) in enumerate(fetes):
        y = 30 + j * RH
        if j:
            a.append(ligne(x + 8, y, x + W - 8, y, s, .5, '2 2'))
        a += [t(x + 10, y + 12, fete, 11.5, anchor='start', bold=True, col=col),
              t(x + 10, y + 23, sens, 9.3, anchor='start', col='#444', italic=True)]
yN = 30 + 7 * RH + 14
a += [rappel(0, yN, 228, 34, 'Nouvel an : Roch Hachana (juifs)', 'Raas Assana (musulmans)', 'gris'),
      rappel(236, yN, 228, 34, 'Le judaïsme a le plus de fêtes', '7 + 6 + 6 = 19 fêtes en tout', 'bleu'),
      rappel(472, yN, 228, 34, 'Ibrahim → Aïd el-Kébir (sacrifice)', 'Mohamed → Mawlid, Lailat el-Miraj, Ramadan', 'vert')]
HA = yN + 36

# ====================================================================== b. le calendrier liturgique
MOIS = ['sept.', 'oct.', 'nov.', 'déc.', 'janv.', 'févr.', 'mars', 'avril', 'mai', 'juin', 'juil.', 'août']
X0, MW = 0, 700 / 12   # un mois = 58,3


def mx(m):
    """Position x d'un moment de l'année : m = mois depuis septembre (0 = 1er septembre)."""
    return X0 + m * MW


BLANC = ('#9a8a55', '#ffffff')   # trait doré pour qu'on voie le blanc
TEMPS = [  # (début, fin, nom, (trait, fond), couleur du texte)
    (0, 3, 'Temps ordinaire', COULEURS['vert'], 'vert'),
    (3, 3.8, 'Avent', COULEURS['violet'], 'violet'),
    (3.8, 4.3, 'Noël', BLANC, '#8a7a45'),
    (4.3, 5.4, 'Temps\nordinaire', COULEURS['vert'], 'vert'),
    (5.4, 7.3, 'Carême (40 j)', COULEURS['violet'], 'violet'),
    (7.3, 9.0, 'Temps de\nPâques (50 j)', BLANC, '#8a7a45'),
    (9.0, 12, 'Temps ordinaire', COULEURS['vert'], 'vert'),
]
b = []
for i, m in enumerate(MOIS):  # les mois
    b += [rect(mx(i) + 1, 0, MW - 2, 18, '#e6e6e6', rx=3), t(mx(i) + MW / 2, 13, m, 10, bold=True, col='#555')]
for d, f, nom, (s, fond), tc in TEMPS:  # les temps, de la couleur liturgique
    b.append(rect(mx(d) + 1, 24, mx(f) - mx(d) - 2, 30, fond, s, 4, 1.6))
    lignes = nom.split('\n')
    for k, l in enumerate(lignes):
        b.append(t((mx(d) + mx(f)) / 2, 43 - 5.5 * (len(lignes) - 1) + 11 * k, l, 10 if f - d > 0.7 else 9.5, bold=True, col=tc))
FETES = [  # (moment, nom, date, rangée, couleur)
    (2.0, 'Toussaint', '1er nov.', 0, 'gris'),
    (2.05, 'Jour des morts', '2 nov.', 1, 'gris'),
    (3.8, 'Noël', '24-25 déc.', 0, 'jaune'),
    (4.18, 'Épiphanie', '6 janv.', 1, 'jaune'),
    (5.05, 'Chandeleur', '2 févr.', 0, 'jaune'),
    (5.4, 'Mercredi des Cendres', 'févr. : début du Carême', 2, 'violet'),
    (7.3, 'Pâques', 'mars-avril', 0, 'jaune'),
    (8.6, 'Ascension', 'Pâques + 40 j', 1, 'jaune', 'end'),
    (9.0, 'Pentecôte', 'Pâques + 50 j', 2, 'rouge', 'start'),
    (11.47, 'Assomption', '15 août', 1, 'gris', 'end'),
]
for m, nom, date, r, col, *anc in FETES:
    x = mx(m)
    y = 72 + r * 30
    s = COULEURS[col][0]
    anchor = anc[0] if anc else 'middle'
    dx = {'end': 6, 'start': -6}.get(anchor, 0) if m > 11 else {'end': 4, 'start': 4}.get(anchor, 0) * (1 if anchor == 'start' else -1)
    b += [ligne(x, 54, x, y - 9, s, 1.2), f'<circle cx="{x}" cy="54" r="3" fill="{s}"/>',
          t(x + dx, y, nom, 10.5, anchor=anchor, bold=True, col=col),
          t(x + dx, y + 11, date, 9, anchor=anchor, col=FR, italic=True)]
# les vacances scolaires
VAC = [(1.65, 2.55, 'Toussaint'), (3.75, 4.3, 'Noël'), (5.2, 6.0, 'Carnaval'), (7.0, 7.65, 'Pâques'), (10, 12, 'été')]
yV = 158
b += [t(0, yV + 13, 'Vacances :', 10, anchor='start', bold=True, col='orange')]
for d, f, nom in VAC:
    b += [rect(mx(d), yV, mx(f) - mx(d), 18, COULEURS['orange'][1], COULEURS['orange'][0], 4, 1),
          t((mx(d) + mx(f)) / 2, yV + 13, nom, 9.5, bold=True, col='orange')]
b += [rappel(0, 186, 226, 34, 'Avent → prépare Noël', 'Carême → prépare Pâques', 'violet'),
      rappel(234, 186, 232, 34, 'Ascension (40 j) AVANT Pentecôte (50 j) !', 'les deux comptées à partir de Pâques', 'rouge'),
      rappel(474, 186, 226, 34, 'Les vacances suivent les fêtes', 'pour vivre au plus près de la vie de Jésus', 'orange')]
HB = 222

# ====================================================================== c. les couleurs liturgiques
COUL = [  # (couleur, (trait, fond), signification, moment)
    ('Vert', COULEURS['vert'], 'la croissance et l’espérance', 'le temps ordinaire (34 semaines)'),
    ('Violet', COULEURS['violet'], 'la conversion : préparer et purifier son cœur', 'l’Avent et le Carême (parfois les funérailles)'),
    ('Blanc', BLANC, 'la joie et la lumière', 'le temps de Noël et le temps pascal (Pâques)'),
    ('Rouge', COULEURS['rouge'], 'l’amour, le don et le sang versé', 'la Pentecôte et la fête des martyrs'),
    ('Rose', ('#d0608a', '#fbe4ee'), 'l’impatience de vivre la fête qui s’annonce', '3e dimanche de l’Avent, 4e dimanche du Carême'),
]
c = [t(130, 11, 'signification', 9.5, anchor='start', col=FR, italic=True),
     t(415, 11, 'quand ?', 9.5, anchor='start', col=FR, italic=True)]
CH = 25
for i, (nom, (s, f), sens, moment) in enumerate(COUL):
    y = 16 + i * CH
    b_ = 1.6
    c += [rect(0, y, 700, CH - 3, f, s, 6, b_), f'<circle cx="16" cy="{y + 11}" r="7" fill="{s if nom != "Blanc" else "#fff"}" stroke="{s}" stroke-width="1.4"/>',
          t(30, y + 15, nom, 11.5, anchor='start', bold=True, col=s),
          t(100, y + 15, '→', 11, col=s), t(130, y + 15, sens, 10.5, anchor='start', col='#222'),
          t(390, y + 15, '→', 11, col=s), t(415, y + 15, moment, 10.5, anchor='start', bold=True, col='#333')]
y = 16 + 5 * CH + 4
c += [rappel(0, y, 226, 34, '4 couleurs principales', 'blanc, vert, violet, rouge (+ le rose 2 fois)', 'gris'),
      rappel(234, y, 232, 34, 'Pentecôte : rouge = les langues de feu', 'l’Esprit Saint se répand sur chacun des Apôtres', 'rouge'),
      rappel(474, y, 226, 34, 'Noël et Pâques : aussi l’or (doré)', 'à la place du blanc', '#9a8a55')]
HC = y + 36

corps = (
    '<p class="def">Trois religions <b>monothéistes</b> (un seul Dieu) : le <b>judaïsme</b>, le <b>christianisme</b> et l’<b>islam</b>. '
    'Chacune a ses fêtes.</p>'
    '<p class="fr">Couleurs de la fiche : bleu = judaïsme, jaune = christianisme, vert = islam.</p>'
    + section('a', 'Les principales fêtes par religion', '(document 1)', svg(a, HA))
    + section('b', 'Le calendrier liturgique chrétien', 'de septembre à août',
              '<p class="def">= la ligne du temps qui permet aux fidèles de <b>suivre la vie de Jésus</b> : il rappelle ses '
              '<b>grandes étapes</b> pour s’en souvenir et suivre son exemple au plus près.</p>' + svg(b, HB))
    + section('c', 'Les couleurs de l’année liturgique', 'ce que porte le prêtre', svg(c, HC))
)
render(page('Les fêtes religieuses', 'judaïsme, christianisme, islam', corps, 'Religion – 2. Les fêtes religieuses, p. 38-42',
            titre_pdf='Les fêtes religieuses'),
       'Religion - Les fêtes religieuses et le calendrier liturgique (p. 38-42).pdf')
