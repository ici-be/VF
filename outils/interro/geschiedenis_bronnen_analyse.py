#!/usr/bin/env python3
"""Interro d'analyse Geschiedenis « Ad fontes! » (hoofdstuk 2, p. 39-56) : bronnen herkennen op beeld,
primair of secundair, een bron analyseren, de tijdlijn en de kaart lezen. Vragen in het Nederlands.
Les images sont découpées dans le scan du chapitre (« Geschiedenis/Cours/Geschiedenis-2-ad-fontes.pdf ») et
restent dans un dossier temporaire : rien n’est versionné.
python3 outils/interro/geschiedenis_bronnen_analyse.py"""
import html
import os
import subprocess
import sys
import tempfile

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'theorie'))
import fiche  # noqa: E402
from fiche import page, render  # noqa: E402

E = html.escape
SCAN = os.path.expanduser('~/Documents/Cours Olivia/Geschiedenis/Cours/Geschiedenis-2-ad-fontes.pdf')
PDF_OFFSET = 36  # page 37 du livre = page 1 du scan

fiche.CSS += '''
@page { margin: 11mm 15mm 9mm; }
h1 { font-size: 19pt; }
.info { margin: 2mm 0 3mm; font-size: 10.5pt; }
.info span { display: inline-block; border-bottom: 1px solid #888; min-width: 48mm; margin-left: 2mm; }
.sec { font-size: 12pt; margin: 3.5mm 0 1.5mm; border-bottom: 2px solid #333; padding-bottom: .5mm; }
.sec small { font-size: 9pt; font-weight: normal; font-style: italic; color: #777; }
.q { margin: 0 0 2.6mm; page-break-inside: avoid; font-size: 10.5pt; }
.q b.n { display: inline-block; min-width: 7mm; }
.beeld { display: flex; gap: 4mm; align-items: flex-start; margin: 1mm 0 1.5mm 7mm; }
.beeld img { max-height: 42mm; max-width: 100%; border: 1px solid #ccc; }
.beeld.groot img { max-height: 62mm; }
.bron { margin: 1mm 0 1.5mm 7mm; font-size: 9.5pt; color: #333; font-style: italic; }
.lijn { border-bottom: 1px solid #aaa; height: 6mm; margin-top: 1.2mm; }
.lijn.dubbel { height: 11mm; background: repeating-linear-gradient(to bottom, transparent 0, transparent 5.8mm, #aaa 5.8mm, #aaa 6.1mm); }
.pb { page-break-before: always; }
.sleutel td { padding: 1mm 2mm; vertical-align: top; font-size: 9.5pt; border-bottom: 1px solid #ddd; }
.sleutel th { text-align: left; font-size: 9.5pt; padding: 1mm 2mm; border-bottom: 2px solid #333; }
.sleutel td.n { width: 8mm; font-weight: bold; }
.sleutel td.u { color: #444; font-size: 8.8pt; }
'''

# Découpe des images : (nom, page du livre, x0, y0, x1, y1) en fractions de la page
KNIPSELS = {
    'munten': (46, 0.52, 0.08, 0.88, 0.23),
    'apollo': (46, 0.23, 0.31, 0.40, 0.575),
    'film': (43, 0.12, 0.645, 0.67, 0.89),
    'brief': (47, 0.59, 0.08, 0.79, 0.29),
    'acta': (47, 0.21, 0.08, 0.43, 0.29),
    'tijdlijn': (51, 0.12, 0.16, 0.88, 0.46),
    'kaart': (42, 0.13, 0.715, 0.47, 0.90),
}


def knipsels(map_uit):
    """Maakt de PNG's van de afbeeldingen uit het scan (200 dpi), in map_uit."""
    info = subprocess.run(['pdfinfo', SCAN], capture_output=True, text=True).stdout
    w_pt, h_pt = (float(v) for v in next(l for l in info.splitlines() if l.startswith('Page size')).split()[2:5:2])
    w, h = round(w_pt * 200 / 72), round(h_pt * 200 / 72)
    paden = {}
    for naam, (blad, x0, y0, x1, y1) in KNIPSELS.items():
        pad = os.path.join(map_uit, naam)
        subprocess.run(['pdftoppm', '-r', '200', '-f', str(blad - PDF_OFFSET), '-l', str(blad - PDF_OFFSET), '-png',
                        '-x', str(round(x0 * w)), '-y', str(round(y0 * h)),
                        '-W', str(round((x1 - x0) * w)), '-H', str(round((y1 - y0) * h)),
                        '-singlefile', SCAN, pad], check=True, capture_output=True)
        paden[naam] = pad + '.png'
    return paden


def img(naam):
    return f'<img src="file://{E(PAD[naam])}" alt="{E(naam)}">'


ITEMS = []  # (titel nl, titel fr, [(vraag html, antwoord, uitleg, soort, afbeelding of None)])

# ---- A. Welke soort bron?
ITEMS.append(('A. Welke soort bron?', 'quelle sorte de source ?', [
    ('Bekijk de twee munten. Welke soorten ongeschreven bronnen zijn dit? <i>Wees volledig!</i>',
     'Archeologische bron en iconografische bron',
     'Een munt is een voorwerp uit het verleden (archeologisch) en toont een beeld of een verhaal (iconografisch).',
     'dubbel', 'munten'),
    ('Bekijk het standbeeld van Apollo (2de eeuw). Welke soorten bron? <i>Wees volledig!</i>',
     'Archeologische bron en iconografische bron',
     'Het beeld is overgebleven uit de oudheid (archeologisch) en is een kunstwerk dat een verhaal vertelt (iconografisch).',
     'dubbel', 'apollo'),
    ('Bekijk de documentaire en de podcast. Welke soort bron is dat? Wat is het verschil tussen beide?',
     'Audiovisuele bronnen: de documentaire gebruikt beeld en geluid, de podcast alleen geluid',
     'Een audiovisuele bron gebruikt beeld en/of geluid.',
     'dubbel', 'film'),
    ('Bekijk de brief op papyrus uit de 2de eeuw. Is het een publieke of een privé bron? En officieel of niet-officieel?',
     'Privé en niet-officieel: een brief van een soldaat aan zijn vader',
     'Een privébrief is geschreven voor één persoon en is niet gemaakt door de overheid.',
     'dubbel', 'brief'),
    ('Bekijk de steen van de Acta Diurna. Publiek of privé? Officieel of niet-officieel? Waarom?',
     'Publiek en officieel: iedereen kon het lezen en de overheid heeft het gemaakt',
     'De Acta Diurna waren kranten die door de overheid op stenen werden gepubliceerd, zodat iedereen ze kon lezen.',
     'dubbel', 'acta'),
]))

# ---- B. Primair of secundair? (tijdlijn over Attila de Hun)
ITEMS.append(('B. Primair of secundair?', 'primaire ou secondaire ?', [
    ('Kijk naar de tijdlijn over Attila de Hun. Bron B (Zuil van Marcianus, 452): soort bron en primair of secundair? Leg uit.',
     'Archeologische bron, primair: de zuil werd gebouwd in 452, terwijl Attila nog leefde (ca. 400-453)',
     'Primair = gemaakt tijdens de gebeurtenis of periode.', 'dubbel', 'tijdlijn'),
    ('Bron C (gravure uit 1493): soort bron en primair of secundair? Leg uit.',
     'Iconografische bron, secundair: de gravure werd ongeveer duizend jaar na Attila gemaakt',
     'Secundair = gemaakt na de gebeurtenis.', 'dubbel', None),
    ('Bron D (boek van Hermann Schreiber, 1976): soort bron en primair of secundair? Leg uit.',
     'Historisch werk, secundair: gemaakt na 1945 en gebaseerd op onderzoek van andere bronnen',
     'Een historisch werk is een secundaire bron uit de eigen tijd (vanaf 1945) die op onderzoek gebaseerd is.',
     'dubbel', None),
    ('Waarom is een bron die over de oudheid gaat niet automatisch primair? Geef een voorbeeld uit de tijdlijn.',
     'Omdat primair gaat over het moment van maken, niet over het onderwerp. Voorbeeld: de gravure (1493) gaat over Attila, maar is secundair.',
     'Ancien ≠ primaire: oud betekent niet primair.', 'dubbel', None),
]))

# ---- C. Analyseer de bron
ITEMS.append(('C. Analyseer de bron', 'analyser la source', [
    ('Wat kan een historicus uit de brief van de Romeinse soldaat leren? Geef één voorbeeld en leg uit waarom de brief waardevol is.',
     'Bijvoorbeeld: hoe een soldaat over zijn familie en zijn leven schreef. Waardevol omdat de brief tijdens het leven van de soldaat en privé is geschreven.',
     'Primair én privé: de schrijver schreef voor zijn vader, niet voor het publiek.', 'dubbel', None),
    ('Welke bron is het beste om te weten hoe de Romeinse overheid nieuws verspreidde? Waarom?',
     'De Acta Diurna: ze werd door de overheid gemaakt en was publiek, dus voor iedereen bedoeld.',
     'Een officiële publieke bron laat zien wat de overheid wilde verspreiden.', 'dubbel', None),
    ('Waarom combineert een historicus best verschillende soorten bronnen? Geef een voorbeeld uit dit hoofdstuk.',
     'Elke bron geeft een ander deel van het verhaal: een officiële tekst, een privébrief, een standbeeld… Samen krijg je een beter beeld.',
     'Bv. de Acta Diurna (officieel) en de brief van de soldaat (privé) tonen het leven in het Romeinse Rijk van twee kanten.', 'dubbel', None),
]))

# ---- D. Lees de tijdlijn en de kaart
ITEMS.append(('D. Lees de tijdlijn en de kaart', 'lire la ligne du temps et la carte', [
    ('Bekijk de kaart van het Romeinse keizerrijk (117 n.C.). Primair of secundair? Welke soort bron is het?',
     'Secundair, want de kaart is later gemaakt dan de periode die ze toont. Het is een beeldbron.',
     'Een kaart die later getekend werd, is een secundaire beeldbron.', 'dubbel', 'kaart'),
    ('Welke zee ligt in het midden van het Romeinse keizerrijk op de kaart?',
     'De Middellandse Zee', 'Het Romeinse rijk lag rond de Middellandse Zee.', 'kort', None),
    ('Hoeveel jaar na het begin van de Romeinse beschaving (753 v.C.) is het keizerrijk op de kaart (117 n.C.)? Reken uit.',
     '870 jaar: 753 + 117 = 870', 'Van een v.C.-jaartal naar een n.C.-jaartal tel je op.', 'dubbel', None),
    ('Hoeveel jaar na de bouw van de Zuil van Marcianus (452) werd de gravure uit 1493 gemaakt? Reken uit.',
     '1041 jaar: 1493 − 452 = 1041', 'Beide jaartallen zijn n.C., dus je trekt af.', 'dubbel', None),
    ('Hoeveel jaar na het leven van Attila (overleden in 453) werd het boek van Hermann Schreiber uitgegeven (1976)? Reken uit.',
     '1523 jaar: 1976 − 453 = 1523', 'Beide jaartallen zijn n.C., dus je trekt af.', 'dubbel', None),
]))

# ---- Opbouw van de pagina
PAD = {}


def build(paden):
    PAD.update(paden)
    n_vragen = sum(len(v) for _, _, v in ITEMS)
    corps = [f'<div class="info">Naam: <span></span> &nbsp; Datum: <span></span> &nbsp; Score: <span style="min-width:12mm"></span> / {n_vragen}</div>']
    n = 0
    antwoorden = []
    for titel, fr, vragen in ITEMS:
        corps.append(f'<p class="sec">{E(titel)} <small>{E(fr)}</small></p>')
        for vraag, antwoord, uitleg, soort, beeld in vragen:
            n += 1
            antwoorden.append((n, antwoord, uitleg))
            plaatje = f'<div class="beeld">{img(beeld)}</div>' if beeld else ''
            lijn = '<div class="lijn dubbel"></div>' if soort == 'dubbel' else '<div class="lijn"></div>'
            corps.append(f'<div class="q"><b class="n">{n}.</b> {vraag}{plaatje}{lijn}</div>')
    rijen = ''.join(f'<tr><td class="n">{i}.</td><td><b>{E(a)}</b></td><td class="u">{E(u)}</td></tr>' for i, a, u in antwoorden)
    corps.append('<div class="pb"></div><p class="sec">Antwoordenblad <small>(voor de leerkracht / zelfcontrole)</small></p>'
                 f'<table class="sleutel" style="width:100%;border-collapse:collapse"><tr><th class="n">Nr.</th><th>Antwoord</th>'
                 f'<th>Uitleg</th></tr>{rijen}</table>')
    return page('Toets: Bronnen analyseren', 'contrôle : analyser des sources (chapitre 2)', ''.join(corps),
                'Geschiedenis – 2. Ad fontes!, p. 37-56', titre_pdf='Toets Bronnen analyseren')


if __name__ == '__main__':
    with tempfile.TemporaryDirectory(prefix='bronnen-') as d:
        paden = knipsels(d)
        html_pagina = build(paden)
        render(html_pagina, 'Geschiedenis - Toets Bronnen analyseren (Ad fontes).pdf')
