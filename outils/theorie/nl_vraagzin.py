#!/usr/bin/env python3
"""Fiche théorie « 12. De vraagzin » (Nederlands, Grammatica Oefenboek p. 41-45) : avec ou sans vraagwoord (schémas),
ce que remplace chaque vraagwoord, et les pièges (voorzetsel + wie, waar … naartoe / vandaan, welk / welke).
python3 outils/theorie/nl_vraagzin.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from fiche import COULEURS, E, arrow, box, caption, definition, label, page, render, section, svg  # noqa: E402

# ====================================================================== a. de structuur (p. 43)
VW, PV, OND, BEP = 'violet', 'rouge', 'vert', 'bleu'
a = [box(0, 48, 118, 50, ['Is er een', 'vraagwoord?'], 'y a-t-il un mot interrogatif ?', 'gris', kind='q', nls=11.5, frs=8)]
a += [arrow('M118,73 H132', fleche=False), arrow('M132,22 V124', fleche=False),
      arrow('M132,22 H172'), arrow('M132,124 H172'),
      label(152, 7, 'ja', 'oui', col=VW), label(152, 109, 'neen', 'non', col=PV)]
R1 = [(176, 130, 'Vraagwoord', 'mot interrogatif', VW), (310, 96, 'PV', 'verbe conjugué', PV),
      (410, 116, 'Onderwerp', 'sujet', OND), (530, 134, 'Bepalingen', 'compléments', BEP)]
R2 = [(176, 130, 'PV', 'verbe conjugué', PV), (310, 156, 'Onderwerp', 'sujet', OND), (470, 194, 'Bepalingen', 'compléments', BEP)]
for y, rij, woorden in [(0, R1, [('Waarom', 'Pourquoi'), ('eet', 'mange'), ('hij', 'il'), ('een appel?', 'une pomme ?')]),
                        (102, R2, [('Leest', 'Lit'), ('hij', 'il'), ('een boek?', 'un livre ?')])]:
    for (x, w, nl, fr, col), (vn, vf) in zip(rij, woorden):
        a += [box(x, y, w, 42, nl, fr, col, nls=12.5, frs=9), caption(x + w / 2, y + 57, vn, vf, nls=11, frs=9)]
    a.append(f'<text x="684" y="{y + 30}" text-anchor="middle" font-size="24" class="b">?</text>')

# ====================================================================== b. de vraagwoorden (p. 41-43)
W = [('WIE', 'qui', 'een persoon', 'une personne', 'Moeder is ziek.', 'Wie is ziek?', 'Maman est malade.', 'violet'),
     ('WAT', 'que, quoi', 'een zelfst. naamwoord, een beroep', 'un nom, un métier', 'Vader heeft een huis.', 'Wat heeft vader?', 'Papa a une maison.', 'bleu'),
     ('HOE', 'comment', 'een gezegde', 'un attribut', 'Het huis is mooi.', 'Hoe is het huis?', 'La maison est belle.', 'turquoise'),
     ('WAAR', 'où', 'een plaats', 'un lieu', 'Jan is in de tuin.', 'Waar is Jan?', 'Jan est au jardin.', 'vert'),
     ('WANNEER', 'quand', 'een bepaling van tijd', 'un complément de temps', 'Jan komt morgen.', 'Wanneer komt Jan?', 'Jan vient demain.', 'orange'),
     ('HOELANG', 'combien de temps', 'een duur', 'une durée', 'Vader blijft acht uur op kantoor.', 'Hoelang blijft vader op kantoor?', 'Papa reste huit heures au bureau.', 'orange2'),
     ('HOEVEEL', 'combien', 'een hoeveelheid', 'une quantité', 'Ik koop vier boeken.', 'Hoeveel boeken koop je?', 'J’achète quatre livres.', 'terre'),
     ('WELK(E)', 'quel(le)', 'een bijvoeglijk naamwoord', 'un adjectif', 'Ik koop het grote huis.', 'Welk huis koop je?', 'J’achète la grande maison.', 'sarcelle'),
     ('WAAROM', 'pourquoi', 'een oorzaak', 'une cause', 'Hij eet een appel want hij heeft honger.', 'Waarom eet hij een appel?', 'Il mange une pomme car il a faim.', 'rouge')]
rh = 39
b = [label(52, 9, 'VRAAGWOORD', 'mot interrogatif', nls=9, frs=8), label(214, 9, 'VERVANGT', 'remplace', nls=9, frs=8),
     label(420, 9, 'ZIN', 'phrase', nls=9, frs=8), label(606, 9, 'VRAAG', 'question', nls=9, frs=8)]
for i, (v, vf, r, rf, z, vr, zf, col) in enumerate(W):
    y = 25 + i * rh
    b += [box(0, y, 104, 35, v, vf, col, nls=11.5, frs=8), arrow(f'M106,{y + 17} H120', col),
          caption(124, y + 14, r, rf, anchor='start', nls=11, frs=9),
          caption(318, y + 14, z, zf, anchor='start', nls=10.5, frs=9), arrow(f'M506,{y + 17} H520', col),
          f'<text x="526" y="{y + 21}" font-size="11" class="nl b" style="fill:{COULEURS[col][0]}">{E(vr)}</text>']
HB = 25 + len(W) * rh

# ====================================================================== c. let op! (p. 41-43)
P = [('Voorzetsel + WIE', 'préposition + qui', 'Met wie speel je?', 'Avec qui joues-tu ?', 'violet'),
     ('WIE + PV in het enkelvoud', 'qui + verbe au singulier', 'Wie drinkt water? (Jan en Paul)', 'Qui boit de l’eau ?', 'violet'),
     ('HOE + bijvoeglijk naamwoord', 'comment + adjectif', 'Hoe oud ben je? · Hoe laat is het?', 'Quel âge as-tu ? · Quelle heure est-il ?', 'turquoise'),
     ('HOEVEEL + meervoud', 'combien + nom au pluriel', 'Hoeveel boeken koop je?', 'Combien de livres achètes-tu ?', 'terre'),
     ('WELK + het-woord', 'quel + mot en het', 'het huis → Welk huis?', 'la maison → Quelle maison ?', 'sarcelle'),
     ('WELKE + de-woord, meervoud', 'quel + mot en de, pluriel', 'de bloemen → Welke bloemen?', 'les fleurs → Quelles fleurs ?', 'sarcelle')]
c = []
for i, (nl, fr, vn, vf, col) in enumerate(P):
    x, y = (i % 3) * 235, (i // 3) * 74
    c += [box(x, y, 230, 36, nl, fr, col, nls=11, frs=9), caption(x + 115, y + 49, vn, vf, nls=10.5, frs=9)]
c += [box(0, 150, 150, 50, ['WAAR: nooit een', 'voorzetsel ervoor!'], 'où : jamais de préposition devant', 'vert', nls=11, frs=8.5)]
for y, fout, goed, fr, uit in [(152, 'Naar waar ga je?', 'Waar ga je naartoe?', 'Où vas-tu ?', 'naar huis'),
                               (178, 'Van waar kom je?', 'Waar kom je vandaan?', 'D’où viens-tu ?', 'uit Antwerpen')]:
    c += [f'<text x="166" y="{y + 11}" font-size="11" class="nl" style="fill:#c0392b;text-decoration:line-through">{fout}</text>',
          arrow(f'M268,{y + 7} H290', 'vert'),
          f'<text x="298" y="{y + 11}" font-size="11.5" class="nl b">{goed}</text>',
          f'<text x="440" y="{y + 11}" font-size="9.5" class="fr">{fr}</text>',
          caption(610, y + 7, f'({uit})', {'naar huis': 'à la maison', 'uit Antwerpen': 'd’Anvers'}[uit], nls=10, frs=8.5)]

corps = (
    definition('<b>De vraagzin</b>: de persoonsvorm (PV) staat <b>voor</b> het onderwerp.',
               'La phrase interrogative : le verbe conjugué se place devant le sujet.')
    + section('a', 'De structuur', 'la structure', svg(a, 172))
    + section('b', 'Welk vraagwoord?', 'quel mot interrogatif ?', svg(b, HB))
    + section('c', 'Let op!', 'attention !', svg(c, 204)))
render(page('12. De vraagzin', 'la phrase interrogative', corps, 'Nederlands – 12. De vraagzin, p. 41-45', titre_pdf='De vraagzin'),
       'Nederlands - De vraagzin (p. 41-45).pdf')
