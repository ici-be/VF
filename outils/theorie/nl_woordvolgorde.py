#!/usr/bin/env python3
"""Fiche théorie « 10. De woordvolgorde » (Nederlands, Grammatica Oefenboek p. 31-36) : le schéma de la phrase,
TeMPo, les voorwerpen et les règles (inversie, maar/want, ja/neen, vragen).
python3 outils/theorie/nl_woordvolgorde.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from fiche import COULEURS, E, arrow, box, caption, cartes, definition, label, note, page, render, section, svg  # noqa: E402


def bloc(x, y, w, h, lignes, col):
    """Un encadré avec des lignes « néerlandais / français » les unes sous les autres (le contenu d'une bulle du cours)."""
    s, f = COULEURS[col]
    out = [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="7" fill="#fff" stroke="{s}" stroke-width="1.2"/>']
    cy = y + 15
    for nl, fr in lignes:
        out.append(caption(x + 8, cy, nl, fr, anchor='start', nls=10, frs=8.8))
        cy += 23
    return ''.join(out)


# ====================================================================== a. het schema (p. 33)
# rangée 1 : OND + PV + … ; rangée 2 : maximum 1 bepaling + PV + OND + … (inversie)
R1 = [(0, 88, 'OND', 'sujet', 'vert'), (90, 78, 'PV', 'verbe conj.', 'rouge'),
      (170, 170, ['Bepalingen', 'zonder voorzetsel'], 'compl. sans préposition', 'turquoise'),
      (342, 170, ['Bepalingen', 'met voorzetsel'], 'compl. avec préposition', 'bleu'),
      (514, 186, ['2de deel van de', 'werkwoordgroep'], '2e partie du groupe verbal', 'orange')]
W1 = [('Arthur', 'Arthur'), ('moet', 'doit'), ('overmorgen', 'après-demain'),
      ('met de trein naar Londen', 'en train à Londres'), ('gaan.', 'aller.')]
R2 = [(0, 120, 'Max. 1 bepaling', '1 complément au max.', 'violet'), (122, 70, 'PV', 'verbe conj.', 'rouge'),
      (194, 70, 'OND', 'sujet', 'vert'),
      (266, 120, ['Bepalingen', 'zonder vz.'], 'sans préposition', 'turquoise'),
      (388, 124, ['Bepalingen', 'met vz.'], 'avec préposition', 'bleu'),
      (514, 186, ['2de deel van de', 'werkwoordgroep'], '2e partie du groupe verbal', 'orange')]
W2 = [('Overmorgen', 'Après-demain'), ('moet', 'doit'), ('Arthur', 'Arthur'), None,
      ('met de trein naar Londen', 'en train à Londres'), ('gaan.', 'aller.')]

Y1, Y2, H = 0, 104, 44
a = []
for (x, w, nl, fr, col), mot in zip(R1, W1):
    a += [box(x, Y1, w, H, nl, fr, col, nls=12), caption(x + w / 2, Y1 + H + 15, *mot)]
for (x, w, nl, fr, col), mot in zip(R2, W2):
    a.append(box(x, Y2, w, H, nl, fr, col, nls=12))
    if mot:
        a.append(caption(x + w / 2, Y2 + H + 15, *mot))
a += [
    label(20, 86, 'OF', 'ou', nls=13, frs=9.5),
    # overmorgen passe devant → inversie : PV et OND changent de place
    arrow('M255,76 V84 H90 V102', 'violet'), label(205, 80, 'inversie', 'inversion', col='violet', nls=9.5, frs=8.5),
    note(300, 76, 290, 24, 'De PV staat altijd op de 2de plaats!', 'Le verbe conjugué est toujours en 2e position !', 'rouge'),
]
# ce qui va dans chaque case (les bulles du cours)
YB = 178
a += [
    arrow(f'M326,{Y2 + H + 22} V{YB}', 'turquoise'),
    bloc(150, YB, 250, 98, [
        ('het, voornaamwoorden (haar, elkaar)', 'het, pronoms (la, l’un l’autre)'),
        ('graag, veel, nu, hier, daar', 'volontiers, beaucoup, maintenant, ici, là'),
        ('tijd zonder voorzetsel (morgen)', 'temps sans préposition (demain)'),
        ('LV en MV (zie b.)', 'COD et COI (voir b.)')], 'turquoise'),
    bloc(406, YB, 110, 98, [
        ('tijd', 'temps'), ('begeleiding', 'accompagnement'), ('manier', 'manière'), ('plaats', 'lieu')], 'bleu'),
    bloc(522, YB, 178, 98, [
        ('scheidbaar deel', 'particule séparable'), ('infinitief', 'infinitif'),
        ('voltooid deelwoord', 'participe passé'), ('vb. sta … op, moet … gaan', 'ex. se lever, doit … aller')], 'orange'),
]

# ====================================================================== b. de bepalingen : TeMPo (p. 32 et 34)
KOL = [(0, 100, 'OND + PV', 'sujet + verbe', 'gris'),
       (104, 146, ['Tijd', 'Wanneer?'], 'temps – quand ?', 'turquoise'),
       (254, 146, ['Begeleiding', 'Met wie?'], 'accompagnement – avec qui ?', 'sarcelle'),
       (404, 146, ['Manier', 'Hoe?'], 'manière – comment ?', 'orange2'),
       (554, 146, ['Plaats', 'Waar(heen)?'], 'lieu – où ?', 'terre')]
ZINNEN = [
    [('Lola vertrekt', 'Lola part'), ('elke morgen om halfacht', 'chaque matin à 7 h 30'), None,
     ('met de bus', 'en bus'), ('naar school.', 'à l’école.')],
    [('Arthur gaat', 'Arthur va'), ('elk jaar in juli', 'chaque année en juillet'), ('met de jeugdclub', 'avec le club de jeunes'),
     ('met de bus', 'en bus'), ('naar Walibi.', 'à Walibi.')],
]
b = []
for i, (x, w, nl, fr, col) in enumerate(KOL):
    b.append(box(x, 0, w, 50, nl, fr, col, nls=12, frs=9.5))
    if 0 < i < len(KOL) - 1:
        b.append(arrow(f'M{x + w},25 H{x + w + 5}', fleche=False))
    for j, z in enumerate(ZINNEN):
        if z[i]:
            b.append(caption(x + w / 2, 68 + j * 28, *z[i], nls=10))
        else:
            b.append(caption(x + w / 2, 68 + j * 28, '–', '', nls=10))

# ====================================================================== c. de regels (p. 31-32, oefeningen p. 35-36)
c = [box(0, 74, 160, 62, ['Waarmee begint', 'de zin?'], 'Par quoi commence la phrase ?', 'gris', kind='q', nls=12.5)]
RIJEN = [
    ('het onderwerp', 'le sujet', 'vert', 'OND + PV + …', 'sujet + verbe', 'Ik ga naar school.', 'Je vais à l’école.'),
    ('een bepaling', 'un complément', 'violet', 'BEP + PV + OND + …', 'inversion ! pas de virgule',
     'Morgen gaan we op excursie.', 'Demain, nous allons en excursion.'),
    ('maar, want, en, of', 'mais, car, et, ou', 'orange', 'want + OND + PV + …', 'pas d’inversion',
     '…, want hij is ziek.', '…, car il est malade.'),
    ('ja, neen', 'oui, non', 'orange', 'Ja, OND + PV + …', 'virgule, pas d’inversion', 'Ja, ik kom morgen ook.', 'Oui, je viens aussi demain.'),
    ('een ja-neevraag', 'une question oui/non', 'bleu', 'PV + OND + … ?', 'verbe + sujet', 'Kom je morgen mee?', 'Tu nous accompagnes demain ?'),
    ('een vraagwoord', 'un mot interrogatif', 'bleu', 'VW + PV + OND + … ?', 'mot interr. + verbe + sujet',
     'Wanneer ga je naar Parijs?', 'Quand vas-tu à Paris ?'),
]
y0, rh = 0, 42
c.append(arrow(f'M160,105 H176', fleche=False))
c.append(arrow(f'M176,{y0 + 18} V{y0 + (len(RIJEN) - 1) * rh + 18}', fleche=False))
for i, (cnl, cfr, col, fnl, ffr, vnl, vfr) in enumerate(RIJEN):
    y = y0 + i * rh
    mid = y + 18
    c += [arrow(f'M176,{mid} H184', fleche=False),
          caption(188, mid - 2, cnl, cfr, anchor='start', nls=11, frs=9),
          arrow(f'M318,{mid} H342', col), box(344, y, 180, 36, fnl, ffr, col, nls=12),
          caption(534, mid - 2, vnl, vfr, anchor='start', nls=10, frs=8.8)]
YN = len(RIJEN) * rh + 4
c += [
    note(0, YN, 230, 38, '✗ Vandaag op school studeer ik goed.', 'max. 1 complément devant le verbe', 'violet'),
    note(236, YN, 210, 38, '✗ Naar school ga ik.', '« naar … » jamais en 1re place', 'violet'),
    note(452, YN, 248, 38, 'Komma vóór want en maar', 'virgule devant want et maar (pas devant en, of)', 'orange'),
]

corps = (
    definition('<b>PV</b> (persoonsvorm) = altijd een werkwoord. <b>OND</b> (onderwerp) = «&nbsp;Wie/wat doet iets?&nbsp;» '
               'Maak een ja-neevraag: de PV is het <b>1ste</b> woord, het OND het <b>2de</b>.',
               'PV = verbe conjugué, toujours un verbe. OND = sujet : « Qui/quoi fait quelque chose ? » '
               'Fais une question oui/non : le PV est le 1er mot, le sujet le 2e.')
    + section('a', 'Het schema van de zin', 'le schéma de la phrase', svg(a, 280))
    + section('b', 'De bepalingen: TeMPo', 'les compléments : temps – manière – lieu', cartes([
        ('LV – lijdend voorwerp', 'COD', 'Wie/wat + OND + PV? Als ontbijt eet ik een boterham.',
         'Quoi + sujet + verbe ? Au déjeuner, je mange une tartine.'),
        ('MV – meewerkend voorwerp', 'COI', 'Aan/voor wie + OND + PV? Ik geef mijn mama een cadeautje.',
         'À/pour qui + sujet + verbe ? Je donne un cadeau à maman.')], col='turquoise')
       + '<div style="height:2mm"></div>'
       + svg(b, 118))
    + section('c', 'De regels', 'les règles', svg(c, YN + 42))
)
render(page('10. De woordvolgorde', 'l’ordre des mots', corps, 'Nederlands – 10. De woordvolgorde, p. 31-36',
            titre_pdf='De woordvolgorde'),
       'Nederlands - De woordvolgorde (p. 31-36).pdf')
