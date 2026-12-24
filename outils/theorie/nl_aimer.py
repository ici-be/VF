#!/usr/bin/env python3
"""Fiche théorie « 9. Vertaling van het ww. "AIMER" » (Nederlands, Grammatica Oefenboek p. 29-30) : quelle traduction
(arbre), la phrase avec graag / liever, les formes de houden van et lusten, la négation et la question, les pièges.
python3 outils/theorie/nl_aimer.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from fiche import COULEURS, E, arrow, box, caption, definition, label, page, render, section, svg  # noqa: E402

HOU, LUS, GRA, LIE = 'bleu', 'orange', 'vert', 'violet'

# ====================================================================== a. welke vertaling? (p. 29)
RIJEN = [(['naamwoord of voornaamwoord'], 'nom ou pronom (personne, chose)', 'HOUDEN VAN', 'aimer', HOU,
          'Hij houdt van Marie.', 'Il aime Marie.'),
         (['drank of voedsel'], 'boisson ou nourriture', 'LUSTEN', 'aimer (boire, manger)', LUS, 'We lusten kaas.', 'Nous aimons le fromage.'),
         (['werkwoord'], 'verbe', 'ww. + GRAAG', 'verbe conjugué + graag', GRA, 'Hij zwemt graag.', 'Il aime nager.'),
         (['werkwoord'], 'verbe', 'ww. + LIEVER', 'verbe conjugué + liever', LIE, 'Hij zwemt liever.', 'Il préfère nager.')]
rh = 54
a = [box(0, 55, 120, 50, 'AIMER + …?', 'aimer + quoi ?', 'gris', kind='q'),
     box(0, 3 * rh - 3, 120, 46, 'PRÉFÉRER + …', 'préférer + quoi ?', 'gris', kind='q', nls=12),
     arrow('M120,80 H136', fleche=False), arrow(f'M136,20 V{2 * rh + 20}', fleche=False)]
for i, (c, cf, r, rf, col, v, vf) in enumerate(RIJEN):
    y = i * rh
    m = y + 20
    a += [arrow(f'M{120 if i == 3 else 136},{m} H150', fleche=False), caption(156, m - 1, c[0], cf, anchor='start', nls=11.5, frs=9.5),
          arrow(f'M324,{m} H346', col), box(350, y, 160, 41, r, rf, col, nls=13.5, frs=9.5),
          caption(526, m - 1, v, vf, anchor='start', nls=12, frs=9.5)]

# ====================================================================== b. de zin met graag / liever (p. 29)
b = []
for x, w, nl, fr, col, vn, vf in [(0, 130, 'Onderwerp', 'sujet', 'gris', 'Hij', 'Il'),
                                  (136, 190, 'Vervoegd werkwoord', 'verbe conjugué', 'rouge', 'eet', 'mange'),
                                  (332, 170, 'GRAAG / LIEVER', 'aime / préfère', GRA, 'graag / liever', 'volontiers / plutôt'),
                                  (508, 192, 'Bepaling(en)', 'complément(s)', 'turquoise', 'frieten.', 'des frites.')]:
    b += [box(x, 0, w, 41, nl, fr, col, nls=13, frs=9.5), caption(x + w / 2, 57, vn, vf, nls=12, frs=9.5)]
b.append(label(350, 88, 'Il aime manger des frites. → Hij eet graag frieten.',
               '« manger » (infinitif) devient le verbe conjugué « eet » ; « aime » devient « graag »', col=GRA, nls=11.5, frs=9.5))

# ====================================================================== c. vormen, vraag, ontkenning (p. 29-30)
KOP = [('', ''), ('HOUDEN VAN', 'aimer'), ('LUSTEN', 'aimer (boire, manger)'), ('GRAAG / LIEVER', 'aimer / préférer + verbe')]
XS, WS, CO = [0, 104, 300, 480], [100, 192, 176, 220], ['gris', HOU, LUS, GRA]
TAB = [(('ik', 'je'), ('hou(d) van', ''), ('lust', ''), ('speel graag', '')),
       (('je / u / hij / ze', 'tu / vous / il / elle'), ('houdt van', ''), ('lust', ''), ('speelt graag', '')),
       (('we / jullie / ze', 'nous / vous / ils'), ('houden van', ''), ('lusten', ''), ('spelen graag', '')),
       (('vraag', 'question'), ('Hou(d) je van dit boek?', 'Aimes-tu ce livre ?'), ('Lust je koekjes?', 'Aimes-tu les biscuits ?'),
        ('Ga je graag naar school?', 'Aimes-tu aller à l’école ?')),
       (('ontkenning', 'négation'), ('U houdt niet van muziek.', 'Vous n’aimez pas la musique.'), ('Ze lust geen cola.', 'Elle n’aime pas le cola.'),
        ('Ze zwemt niet graag.', 'Elle n’aime pas nager.'))]
HT = 34 + len(TAB) * 32
c = []
for j in (1, 2, 3):
    s, f = COULEURS[CO[j]]
    c += [f'<rect x="{XS[j]}" y="0" width="{WS[j]}" height="{HT}" rx="6" fill="{f}" stroke="{s}"/>',
          label(XS[j] + WS[j] / 2, 14, *KOP[j], col=CO[j], nls=12, frs=9)]
for i, rij in enumerate(TAB):
    y = 32 + i * 32
    c.append(f'<path d="M0,{y} H700" stroke="#bbb" stroke-width=".6"/>')
    for j, (nl, fr) in enumerate(rij):
        x = XS[j] + (WS[j] - 6 if j == 0 else WS[j] / 2)
        if fr:
            c.append(caption(x, y + 14, nl, fr, anchor='end' if j == 0 else 'middle', nls=11, frs=9))
        else:
            c.append(f'<text x="{x}" y="{y + 20}" text-anchor="middle" font-size="12.5" class="nl b">{E(nl)}</text>')

# ====================================================================== d. let op! (p. 30)
d = []
for i, (fout, goed, fr, tnl, tfr, col) in enumerate([
        ('De leerling houdt van werken.', 'De leerling werkt graag.', 'L’élève aime travailler.', 'werkwoord → graag', 'verbe → graag', GRA),
        ('Ik lust niet spinazie.', 'Ik lust geen spinazie.', 'Je n’aime pas les épinards.', 'lusten → geen', 'lusten → geen (pas de)', LUS),
        ('Ik hou films.', 'Ik hou van films.', 'J’aime les films.', 'houden + van!', 'ne pas oublier « van »', HOU)]):
    y = i * 34
    d += [label(76, y + 13, tnl, tfr, col=col, nls=11.5, frs=9),
          f'<text x="170" y="{y + 18}" font-size="11.5" class="nl" style="fill:#c0392b;text-decoration:line-through">{fout}</text>',
          arrow(f'M352,{y + 14} H376', col), caption(386, y + 13, goed, fr, anchor='start', nls=12, frs=9.5).replace('class="nl"', 'class="nl b"', 1)]
d.append(box(566, 6, 134, 82, ['graag', '→ liever', '→ liefst'], 'aimer → préférer → aimer le plus', LIE, nls=13, frs=7.8))

corps = (
    definition('<b>Aimer</b> heeft meer dan één vertaling: kijk naar het woord dat <b>na</b> « aimer » komt.',
               'Aimer a plusieurs traductions : regarde le mot qui vient après « aimer ».')
    + section('a', 'Welke vertaling?', 'quelle traduction ?', svg(a, 208))
    + section('b', 'De zin met graag of liever', 'la phrase avec graag ou liever', svg(b, 104))
    + section('c', 'Vormen, vraag en ontkenning', 'formes, question et négation', svg(c, HT + 2))
    + section('d', 'Let op!', 'attention !', svg(d, 102)))
render(page('9. Vertaling van « aimer »', 'traduire le verbe aimer', corps, 'Nederlands – 9. Vertaling van het ww. "AIMER", p. 29-30', titre_pdf='Vertaling van aimer'),
       'Nederlands - Vertaling van aimer (p. 29-30).pdf')
