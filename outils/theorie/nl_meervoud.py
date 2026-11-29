#!/usr/bin/env python3
"""Fiche théorie « 11. Het meervoud » (Nederlands, Grammatica Oefenboek p. 37-40) : quelle terminaison (arbre),
les spellingregels de « + en », les pluriels irréguliers, et le / deze / die (et la PV) au pluriel.
python3 outils/theorie/nl_meervoud.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from fiche import E, arrow, box, caption, cartes, definition, label, note, page, render, section, svg  # noqa: E402

# ====================================================================== a. welke uitgang? (p. 37-38)
# une question à gauche, une épine, une ligne par cas : condition → terminaison → exemples du livre
RIJEN = [
    (['-el, -em, -en, -er', 'vreemd woord, verkleinwoord'], ['mots en -el… -er', 'mot étranger, diminutif'], '+ s', 'on ajoute s', 'vert',
     'haven → havens · café → cafés · meisje → meisjes', 'port · café · fille'),
    (['a, o, u, i, y', 'afkorting'], ['voyelle a, o, u, i, y', 'abréviation'], "+ 's", 'apostrophe + s', 'violet',
     "auto → auto's · hobby → hobby's · dvd → dvd's", 'voiture · hobby · DVD'),
    (['f', 'na een lange klank'], ['f', 'après un son long'], 'f → v + en', 'le f devient v', 'orange',
     'brief → brieven · neef → neven', 'lettre · cousin'),
    (['s', 'na een lange klank'], ['s', 'après un son long'], 's → z + en', 'le s devient z', 'orange2',
     'huis → huizen · reis → reizen · doos → dozen', 'maison · voyage · boîte'),
    ('-um', 'mots en -um', '+ a of + s', '-um → a, ou + s', 'turquoise',
     'museum → musea / museums · datum → data', 'musée · date'),
    ('de meeste woorden', 'la plupart des mots', '+ en', 'on ajoute en (voir b.)', 'bleu',
     'vriend → vrienden · boek → boeken · fiets → fietsen', 'ami · livre · vélo'),
]
rh = 44
a = [box(0, rh * 2 + 2, 130, 58, ['Waarop eindigt', 'het woord?'], 'Par quoi finit le mot ?', 'gris', kind='q', nls=12.5)]
a.append(arrow(f'M130,{rh * 2 + 31} H146', fleche=False))
a.append(arrow(f'M146,19 V{(len(RIJEN) - 1) * rh + 19}', fleche=False))
for i, (cnl, cfr, rnl, rfr, col, vnl, vfr) in enumerate(RIJEN):
    y = i * rh
    mid = y + 19
    cnl_l = cnl if isinstance(cnl, list) else [cnl]
    cfr_t = ' · '.join(cfr) if isinstance(cfr, list) else cfr
    a.append(arrow(f'M146,{mid} H154', fleche=False))
    ty = mid - 3 - 6 * (len(cnl_l) - 1)
    for k, t in enumerate(cnl_l):
        a.append(f'<text x="158" y="{ty + k * 12}" font-size="10.5" class="nl b">{E(t)}</text>')
    a.append(f'<text x="158" y="{ty + len(cnl_l) * 12 - 1}" font-size="8.5" class="fr">{E(cfr_t)}</text>')
    a += [arrow(f'M318,{mid} H340', col), box(342, y, 120, 38, rnl, rfr, col, nls=13, frs=8.5),
          caption(472, mid - 2, vnl, vfr, anchor='start', nls=9.8, frs=8.5)]
YN = len(RIJEN) * rh + 2
a += [
    note(0, YN, 330, 36, '⚠ Alleen na lange klanken! bus → bussen, jas → jassen', 'seulement après un son long ! son court : pas de v ni de z'),
    note(338, YN, 362, 36, 'Twijfel je? Zeg het woord luidop: hoor je een lange klank?', 'Un doute ? Dis le mot à voix haute : entends-tu un son long (aa, ee, ie, ij, ui…) ?'),
]

# ====================================================================== b. spellingregels bij + en (p. 37)
b = [
    box(0, 0, 222, 44, 'Korte klank', 'son court (a, e, i, o, u)', 'rouge', nls=12.5),
    caption(111, 60, 'medeklinker verdubbelen', 'on double la consonne'),
    caption(111, 86, 'jas → jas-sen · fles → fles-sen', 'manteau · bouteille'),
    caption(111, 110, 'zus → zus-sen · pennenzak → pennenzak-ken', 'sœur · plumier'),
    box(239, 0, 222, 44, 'Lange klank (aa, ee, oo, uu)', 'son long, voyelle double', 'bleu', nls=12.5),
    caption(350, 60, 'maar één klinker', 'une seule voyelle'),
    caption(350, 86, 'raam → ra-men · boom → bo-men', 'fenêtre · arbre'),
    caption(350, 110, 'leraar → le-ra-ren · uur → u-ren', 'professeur · heure'),
    box(478, 0, 222, 44, 'Andere woorden', 'les autres mots', 'gris', nls=12.5),
    caption(589, 60, 'gewoon + en', 'simplement + en'),
    caption(589, 86, 'boek → boe-ken · vriend → vrien-den', 'livre · ami'),
    caption(589, 110, 'leerling → leer-lin-gen', 'élève'),
]

# ====================================================================== c. onregelmatig (p. 38)
ONR = [('het glas', 'de glazen', 'les verres'), ('het schip', 'de schepen', 'les navires'), ('de dag', 'de dagen', 'les jours'),
       ('de weg', 'de wegen', 'les chemins'), ('de stad', 'de steden', 'les villes'), ('het spel', 'de spelen', 'les jeux'),
       ('het kind', 'de kinderen', 'les enfants'), ('het ei', 'de eieren', 'les œufs'), ('de fotograaf', 'de fotografen', 'les photographes'),
       ('het idee', 'de ideeën', 'les idées')]
c = []
for i, (ev, mv, fr) in enumerate(ONR):
    x, y = (i % 4) * 176, (i // 4) * 38
    c += [f'<rect x="{x}" y="{y}" width="172" height="33" rx="6" fill="#f6e9dc" stroke="#8b5a2b" stroke-width="1"/>',
          caption(x + 86, y + 14, f'{ev} → {mv}', fr, nls=10.5).replace('class="nl"', 'class="nl b"', 1)]

# ====================================================================== d. lidwoord en persoonsvorm (p. 38-40)
TABEL = [('de', 'de'), ('het', 'de'), ('dit', 'deze'), ('dat', 'die'), ('deze', 'deze'), ('die', 'die'), ('een', '/')]
d = [label(30, 12, 'ENKELVOUD', 'singulier', nls=10), label(110, 12, 'MEERVOUD', 'pluriel', nls=10)]
for i, (ev, mv) in enumerate(TABEL):
    y = 30 + i * 17
    kleur = '#c0392b' if ev != mv else '#222'
    d += [f'<text x="30" y="{y + 12}" text-anchor="middle" font-size="11.5" class="nl b">{ev}</text>',
          f'<text x="70" y="{y + 12}" text-anchor="middle" font-size="11" fill="#999">→</text>',
          f'<text x="110" y="{y + 12}" text-anchor="middle" font-size="11.5" class="nl b" style="fill:{kleur}">{mv}</text>']
d.append(caption(70, 166, 'een boek → boeken', 'un livre → des livres'))
ZINNEN = [
    ('Het kind is lief.', 'De kinderen zijn lief.', 'L’enfant est gentil. → Les enfants sont gentils.'),
    ('Hoe groot is dat huis?', 'Hoe groot zijn die huizen?', 'Quelle taille fait cette maison ? → ces maisons ?'),
    ('Hij loopt met zijn vriend.', 'Zij lopen met hun vrienden.', 'Il marche avec son ami. → Ils … leurs amis.'),
    ('Ik lees dit boek niet.', 'Wij lezen deze boeken niet.', 'Je ne lis pas ce livre. → Nous ne lisons pas ces livres.'),
]
d.append(box(180, 0, 520, 36, 'De hele zin in het meervoud: lidwoord, naamwoord, persoonsvorm, voornaamwoord',
             'toute la phrase au pluriel : article, nom, verbe conjugué, pronom', 'vert', nls=11, frs=8.5))
for i, (ev, mv, fr) in enumerate(ZINNEN):
    y = 54 + i * 30
    d += [f'<text x="186" y="{y}" font-size="10.5" class="nl">{ev}</text>',
          arrow(f'M332,{y - 4} H350', 'vert'),
          f'<text x="356" y="{y}" font-size="10.5" class="nl b">{mv}</text>',
          f'<text x="186" y="{y + 11}" font-size="8.5" class="fr">{fr}</text>']
d.append(note(180, 172 - 6, 520, 30, 'hij/zij → zij (ze) · ik → wij (we) · je → jullie · zijn/haar → hun · is → zijn',
              'il/elle → ils/elles · je → nous · tu → vous · son/sa → leur · est → sont', 'vert'))

corps = (
    definition('<b>Het meervoud</b> = meer dan één. In het meervoud is het lidwoord <b>altijd de</b>: het boek → de boeken.',
               'Le pluriel = plus d’un. Au pluriel, l’article est toujours de : le livre → les livres.')
    + section('a', 'Welke uitgang?', 'quelle terminaison ?', svg(a, YN + 38))
    + section('b', 'Spellingregels bij + en', 'règles d’orthographe avec + en', svg(b, 124))
    + section('c', 'Onregelmatige meervouden', 'pluriels irréguliers – à connaître par cœur', svg(c, 110))
    + section('d', 'Lidwoord en persoonsvorm', 'article et verbe conjugué', svg(d, 200))
)
render(page('11. Het meervoud', 'le pluriel', corps, 'Nederlands – 11. Het meervoud, p. 37-40', titre_pdf='Het meervoud'),
       'Nederlands - Het meervoud (p. 37-40).pdf')
