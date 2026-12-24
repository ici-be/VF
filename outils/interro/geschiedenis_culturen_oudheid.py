#!/usr/bin/env python3
"""Interro (blanco + nasleutel) Geschiedenis « De culturen van de oudheid » (p. 54-56).
Vragen in het Nederlands, zoals een toets; het antwoordenblad staat op de laatste pagina.
python3 outils/interro/geschiedenis_culturen_oudheid.py
Het PDF komt in ~/Documents/Cours Olivia/Geschiedenis/Oefentoetsen/."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'theorie'))
import fiche  # noqa: E402
from fiche import E, page, render  # noqa: E402

fiche.CSS += '''
@page { margin: 12mm 16mm 10mm; }
h1 { font-size: 19pt; }
.info { margin: 2mm 0 5mm; font-size: 10.5pt; }
.info span { display: inline-block; border-bottom: 1px solid #888; min-width: 50mm; margin-left: 2mm; }
.sec { font-size: 12pt; margin: 4mm 0 2mm; border-bottom: 2px solid #333; padding-bottom: .5mm; }
.q { margin: 0 0 3.2mm; page-break-inside: avoid; font-size: 10.8pt; }
.q b.n { display: inline-block; min-width: 7mm; }
.lijn { border-bottom: 1px solid #aaa; height: 6.5mm; margin-top: 1.5mm; }
.lijn.dubbel { height: 13mm; background: repeating-linear-gradient(to bottom, transparent 0, transparent 6.2mm, #aaa 6.2mm, #aaa 6.5mm); }
.pb { page-break-before: always; }
.sleutel td { padding: 1.2mm 2mm; vertical-align: top; font-size: 10pt; border-bottom: 1px solid #ddd; }
.sleutel th { text-align: left; font-size: 10pt; padding: 1mm 2mm; border-bottom: 2px solid #333; }
.sleutel td.n { width: 8mm; font-weight: bold; }
.sleutel td.u { color: #444; font-size: 9pt; }
'''

# (vraag, antwoord, uitleg, aantal lijnen) — de vragen volgen de pagina's 54-56 (tijdlijn, duur, kaart)
VRAGEN = [
    ('Zet de drie beschavingen in de juiste volgorde, van de oudste tot de jongste: de Griekse, de Egyptische en de Romeinse beschaving.',
     'Egyptische – Griekse – Romeinse', 'De Egyptische begint het eerst (3100 v.C.), dan de Griekse (800 v.C.), dan de Romeinse (753 v.C.).', 'kort'),
    ('Tussen welke jaren bestaan de Egyptische, de Griekse en de Romeinse beschaving samen?',
     '753 v.C. – 146 v.C.', 'Dat is de zone waar de drie beschavingen op de tijdlijn over elkaar liggen.', 'kort'),
    ('Hoeveel jaar duurde de Egyptische beschaving? Reken uit en schrijf je berekening.',
     '3070 jaar: 3100 − 30 = 3070', 'Beide jaartallen zijn v.C., dus je trekt af.', 'dubbel'),
    ('Hoeveel jaar duurde de Griekse beschaving? Reken uit en schrijf je berekening.',
     '654 jaar: 800 − 146 = 654', 'Beide jaartallen zijn v.C., dus je trekt af.', 'dubbel'),
    ('Hoeveel jaar duurde de Romeinse beschaving? Reken uit en schrijf je berekening.',
     '1229 jaar: 753 + 476 = 1229', 'Het begin is v.C. en het einde n.C.: je telt op (753 jaar v.C. en 476 jaar n.C.).', 'dubbel'),
    ('Welke beschaving duurde minder dan één millennium?',
     'De Griekse beschaving (654 jaar)', 'Eén millennium is 1000 jaar. De Griekse beschaving duurde 654 jaar.', 'kort'),
    ('Hoeveel eeuwen duurde de Griekse beschaving ongeveer?',
     '± 6,5 eeuwen', '654 jaar : 100 = 6,54 eeuwen.', 'kort'),
    ('Hoeveel millennia duurde de Romeinse beschaving ongeveer?',
     '± 1,2 millennia (dus meer dan 1)', '1229 jaar : 1000 = 1,229 millennia.', 'kort'),
    ('Welke beschaving bestond ruim 30 eeuwen?',
     'De Egyptische beschaving', '3070 jaar is ruim 30 eeuwen.', 'kort'),
    ('Leg uit hoe je de duur van een beschaving berekent als het begin en het einde allebei v.C. zijn.',
     'Je trekt af: het grootste getal min het kleinste getal.', 'Voorbeeld: 3100 − 30 = 3070.', 'dubbel'),
    ('Leg uit hoe je de duur van een beschaving berekent als het begin v.C. is en het einde n.C.',
     'Je telt op: het getal v.C. + het getal n.C.', 'Voorbeeld: 753 + 476 = 1229.', 'dubbel'),
    ('Er is geen jaar 0 in onze tijdrekening. Welk jaar komt na 1 v.C.?',
     '1 n.C.', 'Van 1 v.C. naar 1 n.C. is er geen jaar 0 ertussen.', 'kort'),
    ('In welke eeuw n.C. eindigde de Romeinse beschaving (476 n.C.)?',
     'De 5de eeuw n.C.', 'De 5de eeuw loopt van 401 tot 500 n.C.', 'kort'),
    ('In welke eeuw v.C. begon de Griekse beschaving (800 v.C.)?',
     'De 8ste eeuw v.C.', 'De 8ste eeuw v.C. loopt van 800 tot 701 v.C.', 'kort'),
    ('Waar lag de Egyptische beschaving? Noem de rivier en het werelddeel.',
     'Langs de Nijl, in Afrika', 'Egypte ligt in Afrika.', 'kort'),
    ('Waar lag de Griekse beschaving? Noem de stad en de zee.',
     'Griekenland, Athene; de Egeïsche Zee en de eilanden', 'De Griekse beschaving lag rond Athene in Griekenland.', 'kort'),
    ('Waar lag de Romeinse beschaving? Noem de zee en de stad waaruit het rijk werd bestuurd.',
     'Rond de Middellandse Zee; vanuit Rome', 'Vanuit Rome beheersten de Romeinen een groot rijk rond de Middellandse Zee.', 'kort'),
    ('Wat is de onderzoeksvraag van dit hoofdstuk?',
     'Wat zijn de belangrijkste culturen of beschavingen van de oudheid (3500 v.C. – 476)?', 'Dat is de onderzoeksvraag van de activiteit.', 'dubbel'),
]

LIJNEN = {'kort': '<div class="lijn"></div>', 'dubbel': '<div class="lijn dubbel"></div>'}

# --- blad 1: de vragen
vragen = ['<div class="info">Naam: <span></span> &nbsp; Datum: <span></span> &nbsp; Score: <span style="min-width:14mm"></span> / '
          f'{len(VRAGEN)}</div>',
          '<p class="sec">Vragen</p>']
for i, (v, _, _, soort) in enumerate(VRAGEN, 1):
    vragen.append(f'<div class="q"><b class="n">{i}.</b> {E(v)}{LIJNEN[soort]}</div>')

# --- laatste blad: het antwoordenblad
rijen = ''.join(f'<tr><td class="n">{i}.</td><td><b>{E(a)}</b></td><td class="u">{E(u)}</td></tr>'
                for i, (_, a, u, _) in enumerate(VRAGEN, 1))
sleutel = (f'<div class="pb"></div><p class="sec">Antwoordenblad (voor de leerkracht / zelfcontrole)</p>'
           f'<table class="sleutel" style="width:100%;border-collapse:collapse">'
           f'<tr><th class="n">Nr.</th><th>Antwoord</th><th>Uitleg</th></tr>{rijen}</table>')

corps = ''.join(vragen) + sleutel
html = page('Toets: De culturen van de oudheid', 'contrôle : les cultures de l’Antiquité', corps,
            'Geschiedenis – 2. Ad fontes! (activiteit 2), p. 54-56', titre_pdf='Toets De culturen van de oudheid')
render(html, 'Geschiedenis - Toets De culturen van de oudheid (p. 54-56).pdf')
