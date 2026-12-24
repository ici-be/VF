#!/usr/bin/env python3
"""Oefentoets Geschiedenis « Ad fontes! » : identiteitskaart van een bron (p. 48-49, 52), tijdlijn (p. 54-55)
en open vragen. Eén A4-blad (recto), zoals Toets 10; de verbetersleutel is een apart PDF.
Les photos sont découpées dans le scan du chapitre (« Geschiedenis/Cours/Geschiedenis-2-ad-fontes.pdf ») dans un dossier
temporaire : rien n'est versionné.
python3 outils/interro/geschiedenis_identiteitskaart.py"""
import os
import subprocess
import sys
import tempfile

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'theorie'))
import fiche  # noqa: E402
from fiche import E, page, render  # noqa: E402

SCAN = os.path.expanduser('~/Documents/Cours Olivia/Geschiedenis/Cours/Geschiedenis-2-ad-fontes.pdf')
PDF_OFFSET = 36  # page 37 du livre = page 1 du scan

fiche.CSS += '''
@page { margin: 9mm 12mm 7mm; }
h1 { font-size: 17pt; margin-bottom: 1mm; }
.info { margin: 0 0 1.5mm; font-size: 10pt; }
.info span { display: inline-block; border-bottom: 1px solid #888; min-width: 55mm; margin-left: 2mm; }
.sec { font-size: 11.5pt; margin: 2.2mm 0 1.2mm; border-bottom: 2px solid #333; padding-bottom: .4mm; font-weight: bold; }
.sec small { font-size: 8.5pt; font-weight: normal; font-style: italic; color: #777; }
.kaarten { display: grid; grid-template-columns: 1fr 1fr; gap: 2.2mm 3mm; }
.bk { border: 1.3px solid #2f6f6f; border-radius: 6px; padding: 1.6mm; page-break-inside: avoid; }
.bk .top { display: flex; gap: 2mm; align-items: flex-start; }
.bk img { height: 27mm; max-width: 36mm; object-fit: cover; border: 1px solid #bbb; border-radius: 2px; }
.bk .leg { font-size: 8.2pt; line-height: 1.28; }
.bk .lt { display: inline-block; background: #2f6f6f; color: #fff; font-weight: bold; border-radius: 50%;
          width: 5mm; height: 5mm; text-align: center; line-height: 5mm; font-size: 8.5pt; margin-right: 1mm; }
.bk table { width: 100%; border-collapse: collapse; margin-top: 1.4mm; }
.bk td { border: 1px solid #999; height: 6.6mm; font-size: 8.8pt; padding: 0 1.5mm; }
.bk td.k { width: 31mm; white-space: nowrap; font-weight: bold; background: #e0efef; }
.bk td.a { color: #c0392b; font-weight: bold; }
.q { margin: 0 0 1.2mm; font-size: 9.6pt; page-break-inside: avoid; }
.q b.n { display: inline-block; min-width: 5mm; }
.lijn { border-bottom: 1px solid #aaa; height: 5.6mm; }
.opd { font-size: 9.4pt; margin: 0 0 .6mm; }
.opd b.n { display: inline-block; min-width: 5mm; }
.rep { color: #c0392b; font-weight: bold; font-size: 9pt; }
.sleutel td { padding: 1mm 2mm; vertical-align: top; font-size: 9.5pt; border-bottom: 1px solid #ddd; }
.sleutel td.n { width: 8mm; font-weight: bold; }
.sleutel td.u { color: #555; font-size: 8.8pt; }
'''

# (nom, page du livre, x0, y0, x1, y1) en fractions de la page
KNIPSELS = {
    'augustus': (48, .585, .525, .865, .715),
    'gizeh': (49, .145, .105, .53, .29),
    'hemelrijk': (49, .135, .488, .393, .775),
    'cleopatra': (52, .18, .455, .49, .68),
}

# lettre, photo, légende (avec des pièges : lieu et date du sujet), réponses Wat / Wie / Waar / Wanneer
BRONNEN = [
    ('A', 'augustus',
     'Dit standbeeld stelt keizer <b>Augustus</b> (27 v.C. – 14) voor op een paard. De Spaanse beeldhouwer '
     '<b>Eduardo Zancada Pérez</b> maakte het in <b>2007</b> in <b>Madrid</b>. Vandaag staat het in <b>Mérida</b>, '
     'een stad die Augustus in 25 v.C. stichtte.',
     ('een standbeeld van keizer Augustus', 'Eduardo Zancada Pérez', 'in Madrid', 'in 2007')),
    ('B', 'gizeh',
     'De <b>piramiden van Gizeh</b> werden gebouwd tussen circa <b>2551 en 2472 v.C.</b>, in opdracht van '
     'de <b>koningen van de Vierde Dynastie</b>. Je kan ze vandaag bezoeken ten zuidwesten van de stad '
     '<b>Gizeh</b> in Egypte.',
     ('de piramiden van Gizeh (archeologische bron)', 'de koningen van de Vierde Dynastie', 'in Gizeh (Egypte)',
      'tussen ca. 2551 en 2472 v.C.')),
    ('C', 'hemelrijk',
     '<i>Verborgen levens, publieke figuren</i> is een <b>boek</b> over <b>Romeinse vrouwen</b> die buiten Rome '
     'leefden in de oudheid. <b>Emily Hemelrijk</b> schreef het; het werd in <b>2021</b> gepubliceerd in '
     '<b>Amsterdam</b>.',
     ('een boek over Romeinse vrouwen buiten Rome', 'Emily Hemelrijk', 'in Amsterdam', 'in 2021')),
    ('D', 'cleopatra',
     'In dit <b>officieel document</b> op papyrus uit <b>33 v.C.</b> beslist <b>Cleopatra</b>, de farao van '
     '<b>Egypte</b>, dat een <b>Romeinse</b> man geen belastingen moet betalen op wijn en graan.',
     ('een officieel document over belastingen', 'Cleopatra', 'in Egypte', 'in 33 v.C.')),
]
VRAGEN4 = [('Wat?', 'soort bron'), ('Wie?', 'de maker'), ('Waar?', 'productieplaats'), ('Wanneer?', 'datum')]

# ---- tijdlijn : van 3500 v.C. tot 500 n.C. (jaar < 0 = v.C.)
X0, X1, J0, J1 = 128, 672, -3500, 500
LEEG = {-2500, -1500, -500}  # jaartallen die de leerling invult
BESCH = [('Egyptische beschaving', -3100, -30, '#c27010'), ('Griekse beschaving', -800, -146, '#2f6fb0'),
         ('Romeinse beschaving', -753, 476, '#c0392b')]


def x(j):
    return X0 + (j - J0) * (X1 - X0) / (J1 - J0)


def jaar(j):
    return 'Christus' if j == 0 else f'{-j} v.C.' if j < 0 else f'{j} n.C.'


def tijdlijn(sleutel=False):
    y = 34
    s = []
    if sleutel:  # 3de millennium v.C. = 3000 – 2001 v.C.
        s.append(f'<rect x="{x(-3000)}" y="{y - 9}" width="{x(-2000) - x(-3000)}" height="18" fill="#f7e463" opacity=".8"/>')
        s.append(f'<text x="{x(-3000) - 4}" y="{y - 12}" text-anchor="end" font-size="9" class="b" style="fill:#8a7400">3de millennium v.C.</text>')
    s.append(f'<line x1="{X0}" y1="{y}" x2="{X1 + 12}" y2="{y}" stroke="#222" stroke-width="2" marker-end="url(#ar)"/>')
    for j in range(J0, J1 + 1, 100):
        h = 9 if j % 500 == 0 else 4
        s.append(f'<line x1="{x(j)}" y1="{y - h}" x2="{x(j)}" y2="{y + h}" stroke="#222" stroke-width="{1.6 if h == 9 else .8}"/>')
        if j % 500 == 0:
            if j in LEEG and not sleutel:
                s.append(f'<rect x="{x(j) - 26}" y="{y + 13}" width="52" height="15" rx="3" fill="#fff" stroke="#999" stroke-dasharray="3 2"/>')
            else:
                kleur = '#c0392b' if j in LEEG else '#222'
                s.append(f'<text x="{x(j)}" y="{y + 24}" text-anchor="middle" font-size="9.5" class="b" style="fill:{kleur}">{jaar(j)}</text>')
    s.append(f'<text x="0" y="{y + 4}" font-size="8.5" class="fr">1 streepje = 100 jaar</text>')
    # drie lege banden onder de tijdlijn
    for i, (naam, a, b, kleur) in enumerate(BESCH):
        yy = 66 + i * 19
        s.append(f'<text x="0" y="{yy + 11}" font-size="9" class="nl">{naam}</text>')
        s.append(f'<line x1="{X0}" y1="{yy + 13}" x2="{X1}" y2="{yy + 13}" stroke="#ccc" stroke-dasharray="2 3"/>')
        if sleutel:
            s.append(f'<rect x="{x(a)}" y="{yy + 2}" width="{x(b) - x(a)}" height="11" rx="3" fill="{kleur}" opacity=".85"/>')
    if sleutel:  # de bronnen B en D op het moment dat ze gemaakt werden
        for lt, j in (('B', -2510), ('D', -33)):
            s.append(f'<circle cx="{x(j)}" cy="{y - 25}" r="7" fill="#2f6f6f"/><text x="{x(j)}" y="{y - 21.5}" text-anchor="middle" font-size="9" class="b" style="fill:#fff">{lt}</text>')
    return fiche.svg(s, 124)


OPDRACHTEN = [
    ('Vul de drie ontbrekende jaartallen aan in de kaders.', '2500 v.C. – 1500 v.C. – 500 v.C.'),
    ('Markeer het <b>3de millennium v.C.</b> in fluo op de tijdlijn.', 'van 3000 tot 2001 v.C.'),
    ('Duid de drie beschavingen aan onder de tijdlijn: Egyptische (3100 v.C. – 30 v.C.), Griekse (800 v.C. – 146 v.C.) '
     'en Romeinse (753 v.C. – 476).', 'zie de balken'),
    ('Zet de letters van de bronnen op de tijdlijn, op het moment dat de bron <b>gemaakt</b> werd.',
     'B rond 2500 v.C. en D in 33 v.C. (A en C passen niet: gemaakt in 2007 en 2021)'),
]

OPEN = [
    ('Twee bronnen passen <b>niet</b> op deze tijdlijn. Welke? Waarom niet?',
     'A en C: ze werden in 2007 en 2021 gemaakt, ver na 500 n.C. Ze gaan wel over de oudheid, maar ze zijn niet in de oudheid gemaakt.',
     'Op de tijdlijn zet je het moment van maken, niet het onderwerp.', 1),
    ('Een leerling vult voor bron A in: <i>Wie? keizer Augustus – Waar? Mérida – Wanneer? 27 v.C.</i> Wat is er fout? Verbeter.',
     'Dat is de persoon, de plaats en de tijd waarover de bron gaat. Wie = de maker: Eduardo Zancada Pérez; waar = Madrid; wanneer = 2007.',
     'Identiteitskaart: wie heeft de bron gemaakt, waar en wanneer? (p. 48)', 2),
    ('Bron D (Cleopatra) is een <b>primaire</b> bron, bron A is een <b>secundaire</b> bron. Leg uit waarom.',
     'D werd gemaakt tijdens het leven van Cleopatra, op het moment van de beslissing (33 v.C.). A werd gemaakt in 2007, lang na het leven van Augustus.',
     'Primair = gemaakt tijdens de gebeurtenis of periode; secundair = erna (p. 50).', 2),
    ('Hoeveel jaar duurde de Egyptische beschaving? Schrijf je berekening.',
     '3100 − 30 = 3070 jaar', 'Twee jaartallen v.C.: je trekt af (p. 55).', 1),
]


def knipsels(map_uit):
    paden = {}
    for naam, (blad, x0, y0, x1, y1) in KNIPSELS.items():
        pad = os.path.join(map_uit, naam)
        subprocess.run(['pdftoppm', '-r', '200', '-f', str(blad - PDF_OFFSET), '-l', str(blad - PDF_OFFSET), '-png',
                        '-singlefile', SCAN, pad + '-vol'], check=True, capture_output=True)
        from PIL import Image
        im = Image.open(pad + '-vol.png')
        w, h = im.size
        im.crop((int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h))).save(pad + '.png')
        paden[naam] = pad + '.png'
    return paden


def kaart(lt, beeld, leg, antw, paden, sleutel):
    rijen = ''.join(f'<tr><td class="k">{k} <span style="font-weight:normal;color:#777;font-size:7.5pt">{u}</span></td>'
                    f'<td class="a">{E(a) if sleutel else ""}</td></tr>' for (k, u), a in zip(VRAGEN4, antw))
    return (f'<div class="bk"><div class="top"><img src="file://{E(paden[beeld])}" alt="{beeld}">'
            f'<div class="leg"><span class="lt">{lt}</span>{leg}</div></div><table>{rijen}</table></div>')


def build(paden, sleutel=False):
    c = []
    if not sleutel:
        c.append('<div class="info">Naam: <span></span> &nbsp; Datum: <span style="min-width:35mm"></span></div>')
    c.append('<p class="sec">1. Maak de identiteitskaart van deze bronnen <small>qui a fait la source, où et quand ?</small></p>')
    c.append('<div class="kaarten">' + ''.join(kaart(*b, paden, sleutel) for b in BRONNEN) + '</div>')
    c.append('<p class="sec">2. Situeren in de tijd – gebruik de tijdlijn <small>situer dans le temps</small></p>')
    for i, (o, a) in enumerate(OPDRACHTEN):
        c.append(f'<p class="opd"><b class="n">{"abcd"[i]})</b> {o}{f" → <span class=rep>{E(a)}</span>" if sleutel else ""}</p>')
    c.append(tijdlijn(sleutel))
    c.append('<p class="sec">3. Beantwoord de vragen <small>questions ouvertes</small></p>')
    for i, (v, a, u, n) in enumerate(OPEN, 1):
        onder = f'<div class="rep">{E(a)}</div><div style="color:#777;font-size:8.5pt;font-style:italic">{E(u)}</div>' if sleutel \
            else '<div class="lijn"></div>' * n
        c.append(f'<div class="q"><b class="n">{i}.</b> {v}{onder}</div>')
    titel = 'Oefentoets: de identiteitskaart van een bron'
    return page(titel.replace('Oefentoets: de identiteitskaart', 'Verbetering: identiteitskaart') if sleutel else titel, 'corrigé' if sleutel else 'interro blanche',
                ''.join(c), 'HW Geschiedenis – 2. Ad fontes!, p. 48-55', titre_pdf=titel)


if __name__ == '__main__':
    with tempfile.TemporaryDirectory(prefix='idkaart-') as d:
        p = knipsels(d)
        render(build(p), 'Geschiedenis - Oefentoets identiteitskaart (Ad fontes).pdf')
        render(build(p, sleutel=True), 'Geschiedenis - Oefentoets identiteitskaart (Ad fontes) - verbetering.pdf')
