#!/usr/bin/env python3
"""Fiche théorie Geschiedenis « 2. Ad fontes! – Activiteit 2: De culturen van de oudheid » (p. 54-56) :
la ligne du temps (millennia + les trois beschavingen), la durée calculée, et où sur la carte.
python3 outils/theorie/geschiedenis_culturen_oudheid.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import fiche  # noqa: E402
from fiche import COULEURS, E, arrow, box, caption, definition, label, note, page, render, section, svg, textes, trait  # noqa: E402

fiche.CSS += '@page { margin: 9mm 14mm 6mm; } h1 { font-size: 19pt; } h2 { margin: 2.5mm 0 1mm; }'

BESCH = {  # nom, traduction, début, fin (années négatives = v.C.), couleur
    'eg': ('Egyptische beschaving', 'la civilisation égyptienne', -3100, -30, 'orange'),
    'gr': ('Griekse beschaving', 'la civilisation grecque', -800, -146, 'bleu'),
    'ro': ('Romeinse beschaving', 'la civilisation romaine', -753, 476, 'rouge'),
}

# ====================================================================== a. de tijdlijn
X0, X1, J0, J1 = 22, 668, -3250, 620


def x(j):
    """Abscisse d'une année (pas d'année 0 : 1 n.C. est au même endroit que « 0 »)."""
    j = j - 1 if j > 0 else j
    return round(X0 + (j - J0) * (X1 - X0) / (J1 - J0), 1)


def jt(j):
    return f'{-j} v.C.' if j < 0 else f'{j}'


AY, AH = 26, 40  # la flèche du temps
MIL = [(-3000, -2000, '#f4c9dd', '3de millennium v.C.', '3e millénaire av. J.-C.'),
       (-2000, -1000, '#fadbe8', '2de millennium v.C.', '2e millénaire av. J.-C.'),
       (-1000, 0, '#fbd9c0', '1ste millennium v.C.', '1er millénaire av. J.-C.'),
       (0, 1000, '#fbf1b4', '1ste n.C.', '1er apr.')]
a = [f'<path d="M{X0},{AY} H{X1} L{X1 + 14},{AY + AH / 2} L{X1},{AY + AH} H{X0} Z" fill="#fff" stroke="#444" stroke-width="1.3"/>']
for d, f, kl, nl, fr in MIL:
    xa, xb = x(d), min(x(f), X1)
    a.append(f'<rect x="{xa}" y="{AY}" width="{xb - xa}" height="{AH}" fill="{kl}"/>')
    a.append(textes((xa + xb) / 2, AY + 17, nl, fr, nls=10, frs=8.5, bold=True))
a.append(f'<path d="M{X0},{AY} H{X1} L{X1 + 14},{AY + AH / 2} L{X1},{AY + AH} H{X0} Z" fill="none" stroke="#444" stroke-width="1.3"/>')
for j in range(-3200, 601, 100):  # 1 streepje = 100 jaar
    xs = x(j if j <= 0 else j + 1)
    lang = j % 500 == 0
    a.append(f'<path d="M{xs},{AY} v{7 if lang else 4}" stroke="#444" stroke-width="{1.2 if lang else .8}"/>')
    if lang:
        a.append(f'<text x="{xs}" y="{AY - 5}" text-anchor="middle" font-size="10" class="nl b">{j if j else 1}</text>')
a.append(f'<text x="{X0 - 2}" y="{AY - 5}" text-anchor="start" font-size="0"> </text>')

# les trois beschavingen sous la tijdlijn, une ligne chacune
RY, RH, RG = 82, 34, 42
rij = {'eg': 0, 'ro': 1, 'gr': 2}
# zone où les trois existent ensemble : 753 – 146 v.C.
za, zb = x(-753), x(-146)
a.append(f'<rect x="{za}" y="{AY + AH}" width="{zb - za}" height="{RY - AY - AH + 3 * RG + 4}" fill="#7a4bb0" opacity=".09"/>')
a.append(f'<path d="M{za},{AY + AH} V{RY + 3 * RG + 4} M{zb},{AY + AH} V{RY + 3 * RG + 4}" stroke="{trait("violet")}" stroke-width="1" stroke-dasharray="3 2"/>')
for k, (nl, fr, d, f, col) in BESCH.items():
    s, bg = COULEURS[col]
    y = RY + rij[k] * RG
    xa, xb = x(d), x(f)
    a.append(f'<rect x="{xa}" y="{y}" width="{xb - xa}" height="{RH}" rx="5" fill="{bg}" stroke="{s}" stroke-width="1.6"/>')
    a.append(f'<text x="{xa + 4}" y="{y + 21}" font-size="10" class="nl b" style="fill:{s}">{jt(d)}</text>')
    a.append(f'<text x="{xb - 4}" y="{y + 21}" text-anchor="end" font-size="10" class="nl b" style="fill:{s}">{jt(f)}</text>')
    if k == 'eg':
        a.append(textes((xa + xb) / 2 - 40, y + 14, nl, fr, nls=12, frs=9.5))
    else:
        a.append(textes(xa - 8, y + 14, nl, fr, anchor='end', nls=12, frs=9.5))
a += [label((za + zb) / 2, RY + 3 * RG + 16, 'samen', 'ensemble', col='violet', nls=10, frs=8.8),
      note(X0, RY + 3 * RG - 4, 160, 34, '1 streepje = 100 jaar', '1 trait = 100 ans', 'gris'),
      note(200, RY + 3 * RG - 4, 200, 34, 'Geen jaar 0: … -1, 1, 2 …', 'Pas d’année 0 : … -1, 1, 2 …', 'gris')]

# ====================================================================== b. hoe lang?
COLS = [(0, 'Beschaving', 'civilisation'), (196, 'Duur (jaren)', 'durée (années)'),
        (424, 'Eeuwen', 'siècles'), (540, 'Millennia', 'millénaires')]
b = []
for cx, nl, fr in COLS:
    b.append(textes(cx + (98 if cx == 0 else 4), 11, nl, fr, anchor='middle' if cx == 0 else 'start', nls=10.5, frs=8.8))
b.append('<path d="M0,32 H700" stroke="#bbb" stroke-width="1"/>')
DUUR = {'eg': ('3100 − 30 = 3070 jaar', 'ruim 30', '± 3'),
        'gr': ('800 − 146 = 654 jaar', '± 6,5', '< 1'),
        'ro': ('753 + 476 = 1229 jaar', '± 12', '> 1')}
for i, k in enumerate(['eg', 'gr', 'ro']):
    nl, fr, d, f, col = BESCH[k]
    y = 38 + i * 40
    som, eeuw, mil = DUUR[k]
    b += [box(0, y, 196, 34, nl, fr, col, nls=11.5, frs=9),
          f'<text x="200" y="{y + 15}" font-size="11.5" class="nl b">{E(som)}</text>',
          f'<text x="200" y="{y + 28}" font-size="9" class="fr">{E(jt(d) + " → " + jt(f))}</text>',
          f'<text x="428" y="{y + 22}" font-size="12" class="nl b">{E(eeuw)}</text>',
          f'<text x="544" y="{y + 22}" font-size="12" class="nl b">{E(mil)}</text>']
b += [note(0, 162, 340, 36, 'Allebei v.C. → aftrekken (3100 − 30)', 'Les deux av. J.-C. → soustraire', 'orange'),
      note(352, 162, 348, 36, 'v.C. → n.C. → optellen (753 + 476)', 'av. J.-C. → apr. J.-C. → additionner', 'rouge')]

# --- lees de tijdlijn : les réponses
VR = [('De oudste?', 'la plus ancienne ?', 'Egyptische', 'égyptienne', 'orange'),
      ('Samen?', 'ensemble ?', '753 – 146 v.C.', '8e – 2e s. av. J.-C.', 'violet'),
      ('Nog na Christus?', 'encore après J.-C. ?', 'Romeinse (tot 476)', 'romaine (jusqu’en 476)', 'rouge')]
for i, (qn, qf, an, af, col) in enumerate(VR):
    x0 = i * 236 + 14
    b += [box(x0, 214, 200, 38, qn, qf, col, kind='q', nls=11.5, frs=9),
          arrow(f'M{x0 + 100},252 V266', col),
          box(x0, 268, 200, 40, an, af, col, nls=12, frs=9)]

# ====================================================================== c. situeren in de ruimte
c = []
WAAR = [('eg', 'langs de Nijl', 'le long du Nil', 'Egypte, Afrika', 'l’Égypte, l’Afrique'),
        ('gr', 'Griekenland, Athene', 'la Grèce, Athènes', 'Egeïsche Zee, eilanden', 'mer Égée, îles'),
        ('ro', 'rond de Middellandse Zee', 'autour de la Méditerranée', 'vanuit Rome: een groot rijk', 'depuis Rome : un grand empire')]
for i, (k, w1, f1, w2, f2) in enumerate(WAAR):
    nl, fr, d, f, col = BESCH[k]
    x0 = i * 236
    c += [box(x0, 0, 228, 38, nl, fr, col, nls=12, frs=9),
          caption(x0 + 116, 56, w1, f1, nls=12, frs=9.5),
          caption(x0 + 116, 86, w2, f2, nls=11, frs=9.3)]

corps = (
    definition('<b>Onderzoeksvraag:</b> Wat zijn de belangrijkste culturen of beschavingen van de <b>oudheid</b> (3500 v.C. – 476)?',
               'Question de recherche : quelles sont les principales cultures ou civilisations de l’Antiquité (3500 av. J.-C. – 476) ?')
    + section('a', 'Situeren in de tijd – de tijdlijn', 'situer dans le temps – la ligne du temps', svg(a, 250))
    + section('b', 'Lees de tijdlijn', 'lis la ligne du temps', svg(b, 312))
    + section('c', 'Situeren in de ruimte', 'situer dans l’espace (sur la carte)', svg(c, 104))
)
render(page('De culturen van de oudheid', 'les cultures de l’Antiquité', corps,
            'Geschiedenis – 2. Ad fontes! (activiteit 2), p. 54-56', titre_pdf='De culturen van de oudheid'),
       'Geschiedenis - De culturen van de oudheid (p. 54-56).pdf')
