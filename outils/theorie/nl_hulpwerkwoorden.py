#!/usr/bin/env python3
"""Fiche théorie « 13. De hulpwerkwoorden » (Nederlands, Grammatica Oefenboek p. 46-52) : moeten, willen, mogen, kunnen
(sens, négation), la conjugaison avec zullen et zouden, la place de l'infinitif, OTkT et OVTkT.
python3 outils/theorie/nl_hulpwerkwoorden.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from fiche import COULEURS, E, arrow, box, caption, definition, label, note, page, render, section, svg  # noqa: E402

# ====================================================================== a. de modale hulpwerkwoorden (p. 46)
M = [('MOETEN', 'devoir', 'verplichting', 'obligation', 'Ik moet werken.', 'Je dois travailler.', 'niet mogen', 'verbod', 'interdiction', 'rouge'),
     ('WILLEN', 'vouloir', 'wil', 'volonté', 'Ik wil dansen.', 'Je veux danser.', 'niet willen', 'onwil', 'refus', 'violet'),
     ('MOGEN', 'pouvoir : avoir le droit', 'toestemming', 'permission', 'Mag ik dansen?', 'Puis-je danser ?', 'niet mogen', 'verbod', 'interdiction', 'vert'),
     ('KUNNEN', 'pouvoir : être capable', 'mogelijkheid, capaciteit', 'possibilité, capacité', 'Ik kan zwemmen.', 'Je sais nager.', 'niet kunnen', 'onmogelijkheid', 'impossibilité', 'bleu')]
a = []
for i, (nl, fr, z, zf, v, vf, n, nz, nzf, col) in enumerate(M):
    x = i * 177
    m = x + 84
    a += [box(x, 0, 169, 42, nl, fr, col, nls=14, frs=9.5),
          label(m, 58, z, zf, col=col, nls=11.5, frs=9.5), caption(m, 85, v, vf, nls=11, frs=9.5),
          f'<text x="{m}" y="116" text-anchor="middle" font-size="15" fill="#777">↕</text>',
          note(x + 8, 122, 153, 36, f'{n} = {nz}', nzf, col)]

# ====================================================================== b. de vervoeging (p. 46-47)
KOL = [('MOETEN', 'devoir', 'rouge'), ('WILLEN', 'vouloir', 'violet'), ('MOGEN', 'pouvoir (droit)', 'vert'), ('KUNNEN', 'pouvoir (capable)', 'bleu'),
       ('ZULLEN', 'futur', 'orange'), ('ZOUDEN', 'conditionnel', 'terre')]
RIJ = [('ik', 'je', ['moet', 'wil', 'mag', 'kan', 'zal', 'zou']),
       ('je / u', 'tu / vous', ['moet', 'wil(t)', 'mag', 'kan / kunt', 'zal / zult', 'zou']),
       ('hij / ze / het', 'il / elle', ['moet', 'wil', 'mag', 'kan', 'zal', 'zou']),
       ('we / jullie / ze', 'nous / vous / ils', ['moeten', 'willen', 'mogen', 'kunnen', 'zullen', 'zouden'])]
b = []
for j, (nl, fr, col) in enumerate(KOL):
    x = 118 + j * 97
    s, f = COULEURS[col]
    b += [f'<rect x="{x}" y="0" width="93" height="134" rx="6" fill="{f}" stroke="{s}" stroke-width="1"/>',
          label(x + 46, 13, nl, fr, col=col, nls=11, frs=8.5)]
    for i, (_, _, vormen) in enumerate(RIJ):
        b.append(f'<text x="{x + 46}" y="{47 + i * 27}" text-anchor="middle" font-size="12" class="nl b">{E(vormen[j])}</text>')
for i, (nl, fr, _) in enumerate(RIJ):
    b.append(caption(108, 40.5 + i * 27, nl, fr, anchor='end', nls=11, frs=9))
    if i:
        b.append(f'<path d="M20,{29 + i * 27} H698" stroke="#bbb" stroke-width=".6"/>')

# ====================================================================== c. de zin (p. 46-47)
c = []
for x, w, nl, fr, col, vn, vf in [(0, 120, 'Onderwerp', 'sujet', 'vert', 'Ik', 'Je'), (126, 170, 'Hulpwerkwoord', 'auxiliaire', 'rouge', 'wil / zal / zou', 'veux / (futur) / (cond.)'),
                                  (302, 200, 'Bepalingen', 'compléments', 'bleu', 'naar het concert', 'au concert'), (508, 192, 'Infinitief', 'infinitif, à la fin', 'orange', 'gaan.', 'aller.')]:
    c += [box(x, 0, w, 40, nl, fr, col, nls=13, frs=9.5), caption(x + w / 2, 55, vn, vf, nls=11, frs=9.5)]
c += [note(0, 76, 346, 48, 'Ik zal veel studeren EN ik zal goed luisteren.', 'Un infinitif à la fin de chaque proposition (deelzin).', 'orange'),
      note(354, 76, 346, 48, 'Ik wil naar huis gaan. → Ik zal naar huis willen gaan.', 'Deux infinitifs : l’auxiliaire se met juste devant l’autre.', 'orange')]

# ====================================================================== d. OTkT en OVTkT (p. 47)
d = []
for x, nl, fr, vn, vf, col in [(0, ['OTkT: zullen + infinitief'], 'onvoltooide toekomende tijd = futur simple', 'Ik zal naar het concert gaan.', 'J’irai au concert.', 'orange'),
                               (354, ['OVTkT: zouden + infinitief'], 'onvoltooide verleden toekomende tijd = conditionnel', 'Ik zou naar het concert gaan.', 'J’irais au concert.', 'terre')]:
    d += [box(x, 0, 346, 40, nl, fr, col, nls=12.5, frs=9.5), caption(x + 173, 56, vn, vf, nls=11.5, frs=9.5)]
d += [note(0, 78, 346, 44, 'Ook de OTT kan: Ik kom morgen.', 'Le présent aussi peut exprimer le futur : je viens demain.', 'orange'),
      note(354, 78, 346, 44, 'zou + GRAAG = een wil: Ik zou graag naar het concert gaan.', 'zou + graag = un souhait : j’aimerais aller au concert.', 'terre')]

corps = (
    definition('<b>Een hulpwerkwoord</b> helpt een ander werkwoord. Dat andere werkwoord staat in de <b>infinitief</b>, achteraan.',
               'Un auxiliaire aide un autre verbe. Cet autre verbe est à l’infinitif, à la fin.')
    + section('a', 'De modale hulpwerkwoorden', 'les auxiliaires modaux : sens et contraire', svg(a, 162))
    + section('b', 'De vervoeging', 'la conjugaison', svg(b, 138))
    + section('c', 'De zin', 'la phrase', svg(c, 128))
    + section('d', 'Toekomst en voorwaarde', 'futur et conditionnel', svg(d, 126)))
render(page('13. De hulpwerkwoorden', 'les auxiliaires', corps, 'Nederlands – 13. De hulpwerkwoorden, p. 46-52', titre_pdf='De hulpwerkwoorden'),
       'Nederlands - De hulpwerkwoorden (p. 46-52).pdf')
