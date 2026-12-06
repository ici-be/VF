#!/usr/bin/env python3
"""Fiche théorie NW Chemie « 1. Wat bevindt er zich onder onze voeten? », tout le chapitre (p. 46-77), en trois pages :
1. bodem, ondergrond, hulpbronnen, Zuid-Amerika (= chemie_onder_onze_voeten.py, p. 46-64) ;
2. duurzaamheid, hernieuwbaar of niet, biodegradeerbaarheid en afval, frise des temps de décomposition (p. 65-72, 76) ;
3. transformatiecyclus (plastic fles), valorisatie, toeleveringsketen van een batterij, verantwoord gebruik (p. 73-76).
python3 outils/theorie/chemie_hoofdstuk1.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import fiche  # noqa: E402
import chemie_onder_onze_voeten as p1  # noqa: E402  (ajoute aussi ses réglages à fiche.CSS)
from fiche import E, arrow, box, caption, definition, label, note, render, section, svg, textes, trait  # noqa: E402

puce = p1.puce
fiche.CSS += '.pg { break-after: page; } .pg:last-child { break-after: auto; }'


def feuille(titre_nl, titre_fr, corps, pied):
    return (f'<div class="pg"><h1>{E(titre_nl)} <small>{E(titre_fr)}</small></h1>{corps}'
            f'<div class="foot">{E(pied)}</div></div>')


# ====================================================================== page 2
# d. duurzaamheid (p. 65)
d = [box(0, 0, 230, 44, 'Zuid-Amerika: niet duurzaam', 'Amérique du Sud : pas durable', 'rouge', nls=12),
     caption(115, 60, 'veel nadelige gevolgen', 'beaucoup de conséquences négatives'),
     caption(115, 84, 'voor de natuur en de lokale inwoners', 'pour la nature et les habitants'),
     label(6, 112, 'Waarom blijft het lastig?', 'pourquoi est-ce difficile ?', anchor='start', col='rouge', nls=10, frs=8.8),
     puce(12, 138, 'grond van buitenlandse investeerders', 'terres aux mains d’investisseurs étrangers', 'rouge'),
     puce(12, 162, 'veel vraag naar grondstoffen', 'forte demande de matières premières', 'rouge'),
     box(262, 26, 140, 44, 'Elektrische auto', 'la voiture électrique', 'gris', nls=12),
     caption(332, 86, 'metalen = cruciaal onderdeel', 'les métaux = pièce essentielle'),
     arrow('M402,48 H412 V22 H424', 'gris', fleche=False), arrow('M412,48 V74 H424', 'gris', fleche=False),
     arrow('M412,22 H426', 'vert'), arrow('M412,74 H426', 'rouge'),
     box(428, 2, 272, 40, '✓ stoot geen broeikasgassen uit', 'n’émet pas de gaz à effet de serre', 'vert', nls=11.5),
     box(428, 54, 272, 40, '✗ winning van de metalen: niet duurzaam', 'extraction des métaux : pas durable', 'rouge', nls=11.5),
     arrow('M564,94 V112', 'vert'),
     note(428, 114, 272, 34, 'oplossing: de metalen beter recyclen', 'solution : mieux recycler les métaux', 'vert')]

# e. hernieuwbaar of niet? (p. 57, 68)
e = [box(0, 0, 340, 34, 'Hernieuwbaar', 'renouvelable', 'vert', nls=13, frs=9.5),
     box(360, 0, 340, 34, 'Niet hernieuwbaar', 'non renouvelable', 'brun', nls=13, frs=9.5)]
for i, (nl, fr) in enumerate([('zon', 'le soleil'), ('wind', 'le vent'), ('waterkracht', 'la force de l’eau'), ('hout', 'le bois')]):
    e += [box(i * 86, 44, 80, 38, nl, fr, 'vert', nls=11, frs=8.5)]
for i, (nl, fr) in enumerate([('steenkool', 'le charbon'), ('aardolie', 'le pétrole'), ('aardgas', 'le gaz naturel')]):
    e += [box(360 + i * 115, 44, 110, 38, nl, fr, 'brun', nls=11, frs=8.5)]
e += [caption(170, 98, '= wordt snel terug aangevuld', 'est vite renouvelé'),
      caption(170, 122, 'hout: de bomen groeien terug', 'bois : les arbres repoussent'),
      caption(530, 98, '= fossiele brandstoffen: ontstaan in miljoenen jaren', 'combustibles fossiles : formés en millions d’années'),
      caption(530, 122, '→ niet snel aangevuld → ze raken op', 'pas vite renouvelés → ils s’épuisent')]

# f. biodegradeerbaarheid en afval (p. 69-72)
f = []
stappen = [('Ontbinders', 'les décomposeurs', 'sarcelle'), ('maken het materiaal kleiner', 'rendent la matière plus petite', 'sarcelle'),
           ('zetten het om in stoffen', 'la transforment en substances', 'sarcelle'), ('terug in de natuur', 'de retour dans la nature', 'vert')]
for i, (nl, fr, col) in enumerate(stappen):
    x = i * 180
    f.append(box(x, 0, 160, 42, nl, fr, col, nls=11 if i else 12.5, frs=8.8))
    if i:
        f.append(arrow(f'M{x - 20},21 H{x - 2}', 'sarcelle'))
f.append(caption(80, 56, 'bacteriën, schimmels', 'bactéries, champignons'))
f += [box(0, 80, 340, 30, 'Wel biodegradeerbaar', 'biodégradable', 'vert', nls=12, frs=9),
      box(360, 80, 340, 30, 'Niet biodegradeerbaar', 'non biodégradable', 'rouge', nls=12, frs=9)]
for i, (nl, fr) in enumerate([('bananenschil', 'la peau de banane'), ('papier', 'le papier'), ('karton', 'le carton'),
                              ('hout', 'le bois'), ('bladeren', 'les feuilles'), ('katoenen stof', 'le tissu en coton')]):
    x, y = (i % 3) * 115, 118 + (i // 3) * 40
    f.append(box(x, y, 110, 34, nl, fr, 'vert', nls=10.5, frs=8.5))
for i, (nl, fr) in enumerate([('plastic fles', 'la bouteille en plastique'), ('blikje', 'la canette'),
                              ('glas', 'le verre'), ('piepschuim', 'le frigolite')]):
    x, y = 360 + (i % 2) * 172, 118 + (i // 2) * 40
    f.append(box(x, y, 168, 34, nl, fr, 'rouge', nls=10.5, frs=8.5))
f += [note(0, 200, 340, 30, '→ minder afval, beter voor het milieu', 'moins de déchets, meilleur pour l’environnement', 'vert'),
      note(360, 200, 340, 30, '→ blijven heel lang in de natuur liggen', 'restent très longtemps dans la nature', 'rouge')]
f2 = [note(0, 0, 700, 30, 'Mens maakt niet-biologisch afbreekbaar afval → verstoort de vorming van de bodem → niet in de natuur laten liggen!',
           'l’homme produit des déchets non biodégradables → perturbe la formation du sol → ne pas les laisser dans la nature !', 'rouge')]

# g. frise : hoe lang blijft afval liggen? (p. 72, 76)
OBJ = [(['papier'], ['le papier'], '6 tot 8 weken', '6 à 8 semaines', 'vert'),
       (['appelresten'], ['le trognon', 'de pomme'], '3 maanden', '3 mois', 'vert'),
       (['composteerbaar', 'plastic'], ['plastique', 'compostable'], '3 tot 6 maanden', '3 à 6 mois', 'vert'),
       (['sigarettenpeuk'], ['le mégot'], '2 jaar', '2 ans', 'orange'),
       (['plastic zak'], ['le sac', 'en plastique'], '400 jaar', '400 ans', 'rouge'),
       (['masker'], ['le masque'], '100 tot 1000 jaar', '100 à 1000 ans', 'rouge'),
       (['glas'], ['le verre'], '4000 jaar', '4000 ans', 'rouge')]
g = [f'<line x1="10" y1="80" x2="684" y2="80" stroke="#bbb" stroke-width="5"/>',
     '<path d="M682,72 L698,80 L682,88 z" fill="#bbb"/>']
for i, (nl, fr, tnl, tfr, col) in enumerate(OBJ):
    x = 44 + i * 100
    top = 64 - (len(nl) * 14 + len(fr) * 11)
    g += [textes(x, top + 12, nl, fr, nls=11, frs=8.8),
          f'<circle cx="{x}" cy="80" r="7" fill="{trait(col)}" stroke="#fff" stroke-width="2"/>',
          label(x, 104, tnl, tfr, col=col, nls=10.5, frs=8.8)]
g += [arrow('M8,134 V140 H280 V134', 'vert', fleche=False),
      label(144, 154, 'snel afgebroken', 'vite décomposé', col='vert', nls=10, frs=8.8),
      arrow('M300,134 V140 H388 V134', 'orange', fleche=False),
      label(344, 154, 'traag', 'lentement', col='orange', nls=10, frs=8.8),
      arrow('M408,134 V140 H692 V134', 'rouge', fleche=False),
      label(550, 154, 'heel traag of bijna niet (plastic, glas)', 'très lentement ou presque pas', col='rouge', nls=10, frs=8.8)]

blad2 = (
    section('d', 'Duurzaamheid en toekomst', 'durabilité et avenir', svg(d, 186))
    + section('e', 'Hernieuwbaar of niet?', 'renouvelable ou pas ?', svg(e, 140))
    + section('f', 'Biodegradeerbaarheid', 'la biodégradabilité',
              definition('<b>Biodegradeerbaar</b> (biologisch afbreekbaar) = kan in de natuur afbreken door <b>levende organismen</b>',
                         'biodégradable = peut se décomposer dans la nature grâce à des organismes vivants')
              + svg(f, 232)
              + definition('<b>Afval</b> = voorwerp of materiaal dat wordt <b>weggegooid</b> omdat het <b>nutteloos</b> is geworden',
                           'les déchets = un objet ou une matière qu’on jette parce qu’il est devenu inutile')
              + svg(f2, 32))
    + section('g', 'Hoe lang blijft afval in het milieu?', 'combien de temps les déchets restent-ils dans l’environnement ?',
              svg(g, 170)
              + '<p class="fr" style="margin-top:1mm">Les durées varient selon les sources : ce sont des ordres de grandeur. '
                'Le cours (p. 76) donne l’échelle et les objets, à remettre dans l’ordre.</p>')
)

# ====================================================================== page 3
# h. transformatiecyclus, voorbeeld plastic fles (p. 74-75)
STAPPEN = [
    (['1. Winning van', 'grondstoffen'], 'extraction des matières premières', ['uit de natuur gehaald'], ['tirées de la nature'],
     'aardolie', 'le pétrole'),
    (['2. Productie /', 'verwerking'], 'production, transformation', ['grondstoffen → materialen'], ['matières premières → matériaux'],
     'aardolie → PET-plastic', 'pétrole → plastique PET'),
    (['3. Fabricatie van', 'een voorwerp'], 'fabrication d’un objet', ['materialen → voorwerp'], ['matériaux → objet'],
     'een plastic fles', 'une bouteille en plastique'),
    (['4. Distributie', 'en transport'], 'distribution et transport', ['naar winkels en gebruikers'], ['vers magasins et utilisateurs'],
     'met vrachtwagens', 'en camion'),
    (['5. Gebruik', 'door de mens'], 'utilisation par l’homme', ['waarvoor het gemaakt is'], ['pour ce à quoi il sert'],
     'drank bewaren, drinken', 'garder une boisson, boire'),
    (['6. Afval'], 'les déchets', ['stuk of niet meer nodig', '→ weggegooid'], ['cassé ou plus utile → jeté'],
     'leeg → PMD-bak', 'vide → poubelle PMD'),
    (['7. Valorisatie', 'van afval'], 'valorisation des déchets', ['afval krijgt een', 'nieuwe waarde'], ['les déchets reçoivent', 'une nouvelle valeur'],
     'zie i.', 'voir i.'),
    (['8. Nieuwe', 'grondstoffen'], 'nouvelles matières premières', ['door recyclage', '→ cyclus begint opnieuw'],
     ['grâce au recyclage', '→ le cycle recommence'], 'nieuwe flessen', 'nouvelles bouteilles'),
]
h = []
for i, (nl, fr, gnl, gfr, vnl, vfr) in enumerate(STAPPEN):
    rij = i // 4
    x = 22 + (i % 4 if rij == 0 else 3 - i % 4) * 170
    y = rij * 150
    col = 'violet' if i >= 6 else 'sarcelle'
    h += [box(x, y, 150, 50, nl, fr, col, nls=11.5, frs=8.5),
          textes(x + 75, y + 64, gnl, gfr, nls=9.5, frs=8.5, bold=False)]
    ty = y + 64 + len(gnl) * 11.5 + len(gfr) * 10.5 + 8
    h.append(label(x + 75, ty, 'vb. ' + vnl, 'ex. ' + vfr, col='orange', nls=9.5, frs=8.5))
    if i % 4:
        h.append(arrow(f'M{x - 20},{y + 25} H{x - 2}' if rij == 0 else f'M{x + 170},{y + 25} H{x + 152}', 'sarcelle'))
h += [arrow('M682,25 H694 V175 H684', 'sarcelle'),
      arrow('M22,175 H8 V25 H20', 'violet')]

# i. valorisatie (p. 74-75)
i_ = [box(0, 14, 150, 46, 'Valorisatie', 'valorisation', 'violet', nls=13),
      caption(75, 74, '= nieuwe waarde', 'une nouvelle valeur'),
      note(0, 90, 150, 32, 'recyclage ≠ hergebruik', 'recycler ≠ réutiliser', 'violet'),
      arrow('M150,37 H166 V4 H612', 'violet', fleche=False)]
VAL = [('Recyclage', 'le recyclage', ['materiaal opnieuw', 'gebruikt'], ['la matière est réutilisée'],
        'fles vermalen → nieuw plastic', 'bouteille broyée → plastique neuf'),
       ('Hergebruik', 'la réutilisation', ['voorwerp opnieuw', 'gebruikt'], ['l’objet est réutilisé'],
        'de fles opnieuw vullen', 'remplir à nouveau la bouteille'),
       (['Verbranding met', 'energieterugwinning'], 'incinération avec récupération d’énergie', ['afval verbrand', '→ energie geproduceerd'],
        ['déchets brûlés → énergie produite'], 'er wordt energie gemaakt', 'on produit de l’énergie')]
for k, (nl, fr, gnl, gfr, vnl, vfr) in enumerate(VAL):
    x = 180 + k * 175
    i_ += [arrow(f'M{x + 82},4 V12', 'violet'),
           box(x, 14, 165, 46, nl, fr, 'violet', nls=12 if isinstance(nl, str) else 10.5, frs=8 if k == 2 else 9),
           textes(x + 82, 74, gnl, gfr, nls=9.5, frs=8.5, bold=False),
           label(x + 82, 118, 'vb. ' + vnl, 'ex. ' + vfr, col='orange', nls=9.5, frs=8.5)]

# j. toeleveringsketen van een batterij (p. 73)
BAT = [(['Grondstoffen-', 'winning'], 'extraction', ['lithium, kobalt,', 'nikkel (Australië)'], ['lithium, cobalt, nickel']),
       ('Productie', 'production', ['fabriek →', 'batterijcellen'], ['usine → cellules']),
       ('Assemblage', 'assemblage', ['cellen samengevoegd', '→ batterij'], ['cellules assemblées']),
       ('Transport', 'transport', ['naar winkels,', 'bedrijven'], ['magasins, entreprises']),
       ('Consumptie', 'consommation', ['gebruikt in', 'apparaten'], ['utilisée dans des appareils']),
       ('Herwinning', 'récupération', ['ingezameld,', 'metalen teruggewonnen'], ['collectée, métaux récupérés'])]
j = []
for k, (nl, fr, gnl, gfr) in enumerate(BAT):
    x = k * 119
    j += [box(x, 0, 105, 42, nl, fr, 'bleu', nls=11 if isinstance(nl, str) else 10.5, frs=8.5),
          textes(x + 52, 56, gnl, gfr, nls=9, frs=8, bold=False)]
    if k:
        j.append(arrow(f'M{x - 14},21 H{x - 2}', 'bleu'))
j += [arrow('M647,96 V104 H52 V96', 'bleu'), label(350, 118, 'recycling → nieuwe grondstoffen', 'recyclage → nouvelles matières premières',
                                                       col='bleu', nls=9.5, frs=8.5)]

# k. verantwoord gebruik (p. 76)
k_ = [box(0, 0, 340, 36, 'Waarom? Het helpt …', 'pourquoi ? cela aide à …', 'orange', nls=12, frs=9),
      box(360, 0, 340, 36, 'Hoe? Door …', 'comment ? en …', 'vert', nls=12, frs=9)]
for n, (nl, fr) in enumerate([('het verbruik van natuurlijke hulpbronnen te verminderen', 'réduire la consommation de ressources naturelles'),
                              ('minder energie te gebruiken', 'utiliser moins d’énergie'),
                              ('de hoeveelheid afval te beperken', 'limiter la quantité de déchets')]):
    k_.append(puce(12, 54 + n * 26, nl, fr, 'orange'))
for n, (nl, fr) in enumerate([('voorwerpen langer te gebruiken', 'utiliser les objets plus longtemps'),
                              ('zorgzaam om te gaan met materiaal', 'prendre soin du matériel'),
                              ('afval correct te sorteren', 'trier correctement les déchets')]):
    k_.append(puce(372, 54 + n * 26, nl, fr, 'vert'))
k_ += [arrow('M530,128 V136', 'vert'),
       box(360, 138, 340, 32, '→ beschermen we het milieu', 'on protège l’environnement', 'vert', nls=12, frs=9)]

blad3 = (
    section('h', 'De transformatiecyclus van materiaal', 'le cycle de transformation de la matière',
            definition('In het <span style="color:#c27010"><b>oranje</b></span>: het voorbeeld van de <b>plastic fles</b>',
                       'en orange : l’exemple de la bouteille en plastique')
            + svg(h, 290))
    + section('i', 'Valorisatie van afval', 'valorisation des déchets', svg(i_, 132))
    + section('j', 'Toeleveringsketen van een batterij', 'chaîne d’approvisionnement d’une pile', svg(j, 132))
    + section('k', 'Verantwoord gebruik van voorwerpen', 'utilisation responsable des objets', svg(k_, 172))
)

PIED = 'NW Chemie – 1. Wat bevindt er zich onder onze voeten?, '
html_doc = (f'<!doctype html><html lang="nl"><head><meta charset="utf-8"><title>Onder onze voeten – hoofdstuk 1</title>'
            f'<style>{fiche.CSS}</style></head><body>'
            + feuille('1. Wat bevindt er zich onder onze voeten?', 'qu’y a-t-il sous nos pieds ?', p1.corps, PIED + 'p. 46-64 (1/3)')
            + feuille('Duurzaamheid en afval', 'durabilité et déchets', blad2, PIED + 'p. 65-72, 76 (2/3)')
            + feuille('Van grondstof tot afval', 'de la matière première au déchet', blad3, PIED + 'p. 73-76 (3/3)')
            + '</body></html>')
render(html_doc, 'Chemie - 1. Wat bevindt er zich onder onze voeten (p. 46-77).pdf')
