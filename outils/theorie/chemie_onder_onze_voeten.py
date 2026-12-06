#!/usr/bin/env python3
"""Fiche théorie NW Chemie « 1. Wat bevindt er zich onder onze voeten? » (p. 46-64) :
bodem en ondergrond (en bandes), natuurlijke hulpbronnen (grille), dossier Zuid-Amerika (oorzaak → gevolg).
python3 outils/theorie/chemie_onder_onze_voeten.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import fiche  # noqa: E402
from fiche import COULEURS, arrow, box, caption, definition, label, note, page, render, section, svg, textes, trait  # noqa: E402

fiche.CSS += ('@page { margin: 7mm 14mm 5mm; } h1 { font-size: 18pt; } h2 { margin: 2mm 0 1mm; } '
              '.foot { margin-top: 1.5mm; }')


def bande(y, h, col):
    """Une bande horizontale (un niveau du sol), très pâle."""
    return f'<rect x="0" y="{y}" width="700" height="{h}" rx="8" fill="{COULEURS[col][1]}" opacity=".55"/>'


def puce(x, y, nl, fr, col='gris'):
    """Une ligne de liste : point coloré, néerlandais puis français dessous."""
    return (f'<circle cx="{x}" cy="{y - 3.5}" r="2.6" fill="{trait(col)}"/>'
            + textes(x + 8, y, nl, fr, anchor='start', nls=9.5, frs=8.5, bold=False))


# ====================================================================== a. bodem en ondergrond
a = [bande(0, 138, 'terre'),
     box(6, 8, 118, 50, 'Bodem', 'le sol', 'terre', nls=16),
     textes(65, 78, '= een mengsel', 'un mélange', nls=10.5, frs=9, bold=False)]
bodem = [
    ('Gesteentefragmenten', 'fragments de roche', 'gris',
     ('stukjes steen en zand', 'bouts de pierre, sable'), ('= basis van de bodem', 'la base du sol')),
    ('Organisch materiaal', 'matière organique', 'vert',
     ('levend + resten', 'vivant + restes'), ('→ bodem vruchtbaar', 'le sol devient fertile')),
    ('Water', 'l’eau', 'bleu',
     ('tussen de deeltjes', 'entre les particules'), ('→ planten groeien', 'les plantes poussent')),
    ('Lucht', 'l’air', 'turquoise',
     ('tussen de deeltjes', 'entre les particules'), ('→ wortels, organismen', 'racines, organismes')),
]
for i, (nl, fr, col, c1, c2) in enumerate(bodem):
    x = 140 + i * 140
    a += [box(x, 8, 132, 40, nl, fr, col, nls=11.5), caption(x + 66, 62, *c1), caption(x + 66, 86, *c2)]
a += [textes(65, 112, 'samenstelling', 'composition', nls=10, frs=9, bold=False),
      note(140, 103, 170, 30, 'veel zand → water loopt snel door', 'beaucoup de sable → l’eau passe vite', 'terre'),
      note(316, 103, 170, 30, 'veel klei → houdt water goed vast', 'beaucoup d’argile → retient l’eau', 'terre'),
      note(492, 103, 204, 30, 'veel organisch materiaal → heel vruchtbaar',
           'beaucoup de matière organique → très fertile', 'terre')]

a += [bande(146, 244, 'brun'),
      box(6, 154, 118, 50, 'Ondergrond', 'le sous-sol', 'brun', nls=15),
      textes(65, 222, ['= alles onder het', 'aardoppervlak'], ['tout ce qui est sous', 'la surface de la Terre'],
             nls=10, frs=8.8, bold=False),
      arrow('M124,179 H132 V360', 'brun', fleche=False)]
# 1. gesteenten : 3 soorten
a += [arrow('M132,180 H138', 'brun'), box(140, 160, 118, 40, '1. Gesteenten', 'les roches', 'gris', nls=12.5),
      caption(199, 214, 'harde materialen', 'matériaux durs'),
      arrow('M258,180 H268 V153 H622', 'gris', fleche=False)]
gesteenten = [
    ('Stollingsgesteente', 'roche magmatique', ('magma / lava koelt af', 'le magma refroidit'),
     ('vb. basalt, graniet', 'ex. basalte, granit')),
    ('Afzettingsgesteente', 'roche sédimentaire', ('laagjes op elkaar gedrukt', 'couches pressées ensemble'),
     ('vb. zandsteen, kalksteen', 'ex. grès, calcaire')),
    ('Metamorf gesteente', 'roche métamorphique', ('hoge druk + temperatuur', 'haute pression + température'),
     ('vb. marmer, leisteen', 'ex. marbre, ardoise')),
]
for i, (nl, fr, c1, c2) in enumerate(gesteenten):
    x = 278 + i * 138
    a += [arrow(f'M{x + 66},153 V158', 'gris'), box(x, 160, 132, 40, nl, fr, 'gris', nls=11.5),
          caption(x + 66, 214, *c1), caption(x + 66, 238, *c2)]
# 2. water
a += [arrow('M132,272 H138', 'brun'), box(140, 254, 118, 36, '2. Water', 'l’eau', 'bleu', nls=12.5),
      arrow('M258,272 H276', 'bleu'), box(278, 254, 132, 36, 'Grondwater', 'l’eau souterraine', 'bleu', nls=12),
      puce(422, 264, 'in poriën, barsten en spleten', 'dans les pores, les fissures et les fentes', 'bleu'),
      puce(422, 287, 'voor drinkwater, planten, grotten', 'pour l’eau potable, les plantes, les grottes', 'bleu')]
# 3. fossiel organisch materiaal
a += [arrow('M132,330 H138', 'brun'),
      box(140, 306, 118, 48, ['3. Fossiel organisch', 'materiaal'], 'matière organique fossile', 'brun', nls=10.5, frs=9),
      caption(199, 368, 'miljoenen jaren oud', 'vieux de millions d’années'),
      arrow('M258,330 H276', 'brun'),
      box(278, 310, 124, 40, 'Steenkool', 'le charbon', 'brun', nls=12),
      caption(340, 364, 'uit oerbossen', 'de forêts anciennes'),
      box(408, 310, 124, 40, 'Aardolie, aardgas', 'pétrole, gaz naturel', 'brun', nls=12),
      caption(470, 364, 'uit kleine zee-organismen', 'de petits organismes marins'),
      note(540, 308, 160, 30, 'fossiel = heel oud', 'fossile = très ancien', 'brun'),
      note(540, 344, 160, 30, 'organisch = van levende wezens', 'organique = d’êtres vivants', 'brun')]

# ====================================================================== b. natuurlijke hulpbronnen
hulp = [
    ('Water', 'l’eau', 'bleu', ['drinkwater, landbouw,', 'industrie'], ['eau potable, agriculture,', 'industrie']),
    ('Gesteenten', 'les roches', 'gris', ['bouwmateriaal', 'vb. kalksteen, graniet'],
     ['matériau de construction', 'ex. calcaire, granit']),
    ('Ertsen', 'les minerais', 'violet', ['→ metalen', 'vb. ijzer-, kopererts'], ['→ métaux', 'ex. minerai de fer, de cuivre']),
    ('Steenkool', 'le charbon', 'brun', ['elektriciteit', '(oude plantenresten)'], ['électricité', '(vieux restes de plantes)']),
    ('Aardolie', 'le pétrole', 'brun', ['benzine, plastics,', 'smeerstoffen'], ['essence, plastiques,', 'lubrifiants']),
    ('Aardgas', 'le gaz naturel', 'brun', ['verwarmen,', 'elektriciteit'], ['chauffer, électricité']),
    ('Hout', 'le bois', 'terre', ['bouwmateriaal, papier,', 'brandstof'], ['construction, papier,', 'combustible']),
    (['Vruchtbare', 'grond'], 'sol fertile', 'orange', ['landbouw,', 'voedselproductie'], ['agriculture,', 'production alimentaire']),
    (['Wind, zon,', 'waterkracht'], 'vent, soleil, eau', 'vert', ['windmolens, zonne-', 'panelen, stuwdammen'],
     ['éoliennes, panneaux', 'solaires, barrages']),
]
b = []
for i, (nl, fr, col, unl, ufr) in enumerate(hulp):
    x, y = (i % 3) * 236, (i // 3) * 50
    b += [box(x, y, 100, 44, nl, fr, col, nls=12 if isinstance(nl, str) else 11, frs=9.5),
          textes(x + 108, y + 12, unl, ufr, anchor='start', nls=10, frs=8.8, bold=False)]
b += [note(0, 152, 340, 30, 'steenkool, aardolie, aardgas = fossiele brandstoffen',
           'charbon, pétrole, gaz naturel = combustibles fossiles', 'brun'),
      note(352, 152, 346, 30, 'wind, zon, waterkracht = hernieuwbaar (snel aangevuld)',
           'vent, soleil, eau = renouvelable (vite renouvelé)', 'vert')]

# ====================================================================== c. dossier Zuid-Amerika
c = [label(102, 10, 'A. Ontstaan', 'formation', col='violet'),
     label(347, 10, 'B.–C. Winning', 'exploitation', col='rouge'),
     label(592, 10, 'D.–E. Gevolgen', 'conséquences', col='orange')]
# A. ontstaan
c += [box(0, 30, 205, 36, 'Subductie', 'la subduction', 'violet', nls=12.5),
      caption(102, 80, '= aardplaat schuift onder een andere', 'une plaque glisse sous une autre'),
      arrow('M102,96 V106', 'violet'),
      box(0, 108, 205, 36, 'Metalen: zilver, tin, lithium', 'métaux : argent, étain, lithium', 'violet', nls=11.5),
      caption(102, 158, 'verwering, erosie → dicht bij oppervlak', 'altération, érosion → près de la surface'),
      box(0, 184, 205, 36, 'Aardolie, aardgas', 'pétrole, gaz naturel', 'brun', nls=12),
      caption(102, 234, 'organisch materiaal + druk + temperatuur', 'matière organique + pression + température'),
      box(0, 260, 205, 46, ['Tropisch hardhout,', 'vruchtbare bodem'], 'bois dur tropical, sol fertile', 'vert', nls=11.5),
      arrow('M205,126 H220', 'violet', fleche=False), arrow('M205,202 H220', 'brun', fleche=False),
      arrow('M205,283 H220', 'vert', fleche=False),
      arrow('M220,72 V283', '#777', fleche=False),
      arrow('M220,72 H238', 'rouge'), arrow('M220,262 H238', 'rouge')]
# B.-C. ontbossing en mijnbouw
c += [box(240, 52, 215, 40, 'Ontbossing', 'la déforestation', 'rouge', nls=13),
      caption(347, 106, '= bos kappen of verbranden', 'abattre ou brûler la forêt'),
      caption(347, 130, 'door multinationals, binnenlandse elite', 'par des multinationales, l’élite du pays'),
      label(244, 152, 'voor:', 'pour :', anchor='start', col='rouge', nls=10, frs=8.8)]
for j, (nl, fr) in enumerate([('landbouw (soja → veevoer)', 'agriculture (soja → bétail)'),
                              ('hout, mijnbouw', 'bois, mines'),
                              ('energie: waterkrachtcentrales', 'énergie : centrales hydroélectriques'),
                              ('infrastructuur: wegen, spoorlijnen', 'routes, chemins de fer')]):
    c.append(puce(282, 152 + j * 24, nl, fr, 'rouge'))
c += [box(240, 244, 215, 36, 'Mijnbouw in Bolivia', 'les mines en Bolivie', 'rouge', nls=12),
      caption(347, 294, 'vooral zilver en tin', 'surtout argent et étain'),
      arrow('M455,72 H470 V262 H455', 'rouge', fleche=False), arrow('M470,150 H484', 'rouge')]
# D.-E. gevolgen
c += [box(486, 28, 214, 32, 'Natuur', 'la nature', 'vert', nls=11.5, frs=9)]
for j, (nl, fr) in enumerate([('biodiversiteit ↓ (leefgebied weg)', 'biodiversité ↓ (habitat perdu)'),
                              ('chemicaliën → dieren vergiftigd', 'produits chimiques → animaux empoisonnés'),
                              ('minder CO₂ opgenomen → klimaat', 'moins de CO₂ absorbé → climat'),
                              ('waterbalans verstoord', 'bilan hydrique perturbé'),
                              ('bodemerosie → landdegradatie', 'érosion du sol → dégradation des terres'),
                              ('inheemse bewoners onder druk', 'peuples indigènes sous pression')]):
    c.append(puce(492, 76 + j * 24, nl, fr, 'vert'))
c += [box(486, 214, 214, 32, 'Economie', 'l’économie', 'orange', nls=11.5, frs=9)]
for j, (nl, fr) in enumerate([('winst → elite, buitenlandse bedrijven', 'profit → élite, entreprises étrangères'),
                              ('exportpakket niet divers', 'exportations peu variées'),
                              ('prijs daalt → economie stort in', 'le prix baisse → l’économie s’effondre')]):
    c.append(puce(492, 262 + j * 24, nl, fr, 'orange'))

corps = (
    section('a', 'Bodem en ondergrond', 'le sol et le sous-sol', svg(a, 392))
    + section('b', 'Natuurlijke hulpbronnen', 'les ressources naturelles',
              definition('= stoffen die we <b>uit de natuur halen</b> en elke dag gebruiken',
                         'des matières que l’on tire de la nature et que l’on utilise tous les jours')
              + svg(b, 184))
    + section('c', 'Dossier: natuurlijke hulpbronnen in Zuid-Amerika', 'les ressources naturelles en Amérique du Sud',
              svg(c, 326))
)
if __name__ == '__main__':
    render(page('1. Wat bevindt er zich onder onze voeten?', 'qu’y a-t-il sous nos pieds ?', corps,
                'NW Chemie – 1. Wat bevindt er zich onder onze voeten?, p. 46-64',
                titre_pdf='Onder onze voeten – bodem, ondergrond, hulpbronnen'),
           'Chemie - Bodem, ondergrond en natuurlijke hulpbronnen (p. 46-64).pdf')
