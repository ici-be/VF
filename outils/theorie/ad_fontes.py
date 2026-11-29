#!/usr/bin/env python3
"""Fiche théorie « 2. Ad fontes! » (Geschiedenis, p. 39-53) : arbres de décision pour la typologie des sources.
Modèle pour les autres fiches : python3 outils/theorie/ad_fontes.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from fiche import arrow, badge, box, caption, cartes, definition, label, note, page, render, section, svg  # noqa: E402

# ====================================================================== a. welke soort bron?
a = [
    box(225, 0, 250, 44, 'Een bron', 'une source', 'gris', nls=15),
    arrow('M350,44 V64'),
    box(195, 66, 310, 58, 'Is het een tekst?', 'Est-ce un texte ?', 'gris', kind='q', nls=14),
    caption(350, 139, 'letters, cijfers, tekens', 'lettres, chiffres, signes'),
    arrow('M195,95 H155 V158'), label(176, 84, 'ja', 'oui'),
    arrow('M505,95 H520 V158'), label(528, 84, 'nee', 'non', anchor='start'),
    box(30, 160, 250, 46, 'Geschreven bron', 'source écrite', 'bleu', nls=14),
    box(395, 160, 250, 46, 'Ongeschreven bron', 'source non écrite', 'brun', nls=14),
]

# --- geschreven : 2 vragen, chacune avec 2 réponses
a += [arrow('M155,206 V232', 'bleu'), arrow('M30,190 H16 V434 H28', 'bleu')]
for yq, num, qnl, qfr, feuilles in [
    (234, '1', 'Wie mag het lezen?', 'Qui peut le lire ?',
     [('publiek', 'public', '= iedereen', 'tout le monde'),
      ('privé', 'privé', '= een klein publiek', 'un petit public')]),
    (412, '2', 'Wie heeft het gemaakt?', 'Qui l’a fait ?',
     [('officieel', 'officiel', '= koning, staat, keizer…', 'roi, État, empereur…'),
      ('niet-officieel', 'non officiel', '= een gewone persoon', 'une personne ordinaire')]),
]:
    a += [box(30, yq, 250, 46, qnl, qfr, 'bleu', kind='q'), badge(46, yq + 23, num, 'bleu'),
          arrow(f'M155,{yq + 46} V{yq + 56} H85 V{yq + 70}', 'bleu'), arrow(f'M155,{yq + 56} H225 V{yq + 70}', 'bleu')]
    for cx, (tnl, tfr, cnl, cfr) in zip((85, 225), feuilles):
        a += [box(cx - 66, yq + 72, 132, 40, tnl, tfr, 'bleu', nls=12.5), caption(cx + 2, yq + 126, cnl, cfr)]
a.append(note(22, 558, 266, 38, 'Altijd 2 antwoorden: vb. contract = privé + officieel',
              'Toujours 2 réponses : ex. contrat = privé + officiel', 'bleu'))

# --- ongeschreven : wat is het? → 5 sortes (une épine verticale, une ligne par sorte)
a += [arrow('M520,206 V232', 'brun'), box(395, 234, 250, 46, 'Wat is het?', 'Qu’est-ce que c’est ?', 'brun', kind='q')]
rijen = [
    ('terre', 'een gebouw, een voorwerp', 'un bâtiment, un objet', 'Archeologische bron', 'source archéologique'),
    ('turquoise', 'grafiek, schema, kaart', 'graphique, schéma, carte', 'Beeldbron', 'source visuelle'),
    ('violet', 'kunst die een verhaal vertelt', 'art qui raconte une histoire', 'Iconografische bron', 'source iconographique'),
    ('rouge', 'beeld en/of geluid', 'image et/ou son', 'Audiovisuele bron', 'source audiovisuelle'),
    ('orange', 'een ooggetuige vertelt', 'un témoin oculaire raconte', 'Mondelinge getuigenis', 'témoignage oral'),
]
y0, rh = 298, 54
a.append(arrow(f'M520,280 V288 H318 V{y0 + (len(rijen) - 1) * rh + 21}', 'brun', fleche=False))
for i, (col, cnl, cfr, tnl, tfr) in enumerate(rijen):
    y = y0 + i * rh
    mid = y + 21
    a += [arrow(f'M318,{mid} H326', 'brun', fleche=False),
          caption(330, mid - 2, cnl, cfr, anchor='start', nls=10.5, frs=9),
          arrow(f'M482,{mid} H514', col), box(516, y, 178, 42, tnl, tfr, col, nls=12.5)]
a.append(note(310, 558, 384, 38, 'Wees volledig! Soms 2 soorten: munt = archeologisch + iconografisch',
              'Sois complet ! Parfois 2 sortes : pièce = archéologique + iconographique', 'brun'))

# ====================================================================== b. primair of secundair?
b = [
    box(0, 58, 205, 64, ['Gemaakt tijdens of na', 'de gebeurtenis?'], 'Faite pendant ou après l’événement ?', 'gris', kind='q', nls=12.5),
    arrow('M205,90 H220 V22 H298', 'vert'), arrow('M220,90 V142 H298', 'orange2'),
    label(258, 10, 'TIJDENS', 'pendant', col='vert'), label(258, 130, 'NA', 'après', col='orange2'),
    box(300, 0, 170, 44, 'Primaire bron', 'source primaire', 'vert'),
    caption(385, 58, 'vb. Cicero schrijft tijdens de burgeroorlog', 'ex. Cicéron écrit pendant la guerre civile'),
    box(300, 120, 170, 44, 'Secundaire bron', 'source secondaire', 'orange2'),
    caption(385, 178, 'vb. Homerus, Ilias (eeuwen later)', 'ex. Homère, l’Iliade (des siècles après)'),
    arrow('M470,142 H528', 'violet'),
    label(499, 124, 'vanaf 1945', 'depuis 1945', col='violet', nls=9.5, frs=8.5),
    label(499, 156, '+ onderzoek', '+ recherche', col='violet', nls=9.5, frs=8.5),
    box(530, 120, 165, 44, 'Historisch werk', 'ouvrage historique', 'violet'),
    caption(612, 178, 'vb. boek van een historicus', 'ex. livre d’un historien'),
    note(10, 150, 185, 36, 'Oud ≠ primair!', 'Ancien ≠ primaire !', '#b33'),
]

corps = (
    definition('Een <b>bron</b> = iets waar we informatie uit halen over het verleden. Ze kan oud zijn, maar ook nieuw.',
               'Une source = quelque chose d’où l’on tire des informations sur le passé. Elle peut être ancienne, mais aussi récente.')
    + section('a', 'Welke soort bron?', 'quelle sorte de source ?', svg(a, 600))
    + section('b', 'Primair of secundair?', 'primaire ou secondaire ?', svg(b, 192))
    + section('c', 'Identiteitskaart van een bron', 'la carte d’identité d’une source', cartes([
        ('Wat?', 'quoi ?', 'soort bron', 'la sorte de source'),
        ('Wie?', 'qui ?', 'maker, auteur', 'l’auteur'),
        ('Waar?', 'où ?', 'plaats', 'le lieu'),
        ('Wanneer?', 'quand ?', 'datum', 'la date')]))
)
render(page('2. Ad fontes!', 'aux sources ! (latin)', corps, 'Geschiedenis – 2. Ad fontes!, p. 39-53',
            titre_pdf='Ad fontes – soorten bronnen'),
       'Geschiedenis - Ad fontes, soorten bronnen (p. 39-53).pdf')
