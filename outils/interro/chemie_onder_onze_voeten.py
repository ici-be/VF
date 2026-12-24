#!/usr/bin/env python3
"""Oefentoets NW Chemie « 1. Wat bevindt er zich onder onze voeten? » (p. 46-78) : twee A4-bladen (recto),
visueel : bodem, ondergrond (schema met lege labels), gesteenten herkennen op foto, identiteitskaart van een
natuurlijke hulpbron, Zuid-Amerika, biodegradeerbaar of niet, tijdlijn van de afbraak, transformatiecyclus
van een plastic fles, open vragen. De verbetersleutel is een apart PDF.
Les photos sont découpées dans le scan du cours (« Chemie/Cours/chimie_1.pdf ») dans un dossier temporaire :
rien n'est versionné.
python3 outils/interro/chemie_onder_onze_voeten.py"""
import os
import subprocess
import sys
import tempfile

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'theorie'))
import fiche  # noqa: E402
from fiche import E, page, render  # noqa: E402

SCAN = os.path.expanduser('~/Documents/Cours Olivia/Chemie/Cours/chimie_1.pdf')
PDF_OFFSET = 45  # page 46 du livre = page 1 du scan
REF_W, REF_H = 579, 819  # coordonnées ci-dessous : page rendue à 70 dpi

fiche.CSS += '''
@page { margin: 8mm 12mm 6mm; }
h1 { font-size: 16pt; margin-bottom: 1mm; }
.info { margin: 0 0 1mm; font-size: 10pt; }
.info span { display: inline-block; border-bottom: 1px solid #888; min-width: 55mm; margin-left: 2mm; }
.sec { font-size: 11.2pt; margin: 2.4mm 0 1.2mm; border-bottom: 2px solid #333; padding-bottom: .4mm; font-weight: bold; }
.sec small { font-size: 8.5pt; font-weight: normal; font-style: italic; color: #777; }
.opd { font-size: 9.4pt; margin: 0 0 1mm; }
.q { margin: 0 0 1mm; font-size: 9.4pt; page-break-inside: avoid; }
.q b.n { display: inline-block; min-width: 5mm; }
.lijn { border-bottom: 1px solid #aaa; height: 5.4mm; }
.gat { display: inline-block; border-bottom: 1px solid #888; min-width: 34mm; text-align: center; }
.rep { color: #c0392b; font-weight: bold; }
.vb { color: #c0392b; font-weight: bold; font-size: 8.8pt; }
.rij { display: flex; gap: 3mm; align-items: flex-start; }
.foto { display: grid; gap: 2mm; }
.fk { border: 1.2px solid #8b5a2b; border-radius: 5px; padding: 1mm; text-align: center; font-size: 8.6pt; page-break-inside: avoid; }
.fk img { width: 100%; height: 17mm; object-fit: contain; display: block; margin-bottom: .6mm; }
.fk .nm { font-weight: bold; }
.vak { display: inline-block; width: 3mm; height: 3mm; border: 1px solid #333; vertical-align: -.4mm; margin-right: .8mm; }
.vak.x { background: #c0392b; border-color: #c0392b; }
.ck { text-align: left; font-size: 8pt; line-height: 1.45; margin-top: .4mm; }
.hk { border: 1.3px solid #2f6f6f; border-radius: 6px; overflow: hidden; font-size: 8.6pt; page-break-inside: avoid; }
.hk img { width: 100%; height: 19mm; object-fit: cover; display: block; }
.hk .nm { background: #2f6f6f; color: #fff; font-weight: bold; padding: .6mm 1.5mm; }
.hk table { width: 100%; border-collapse: collapse; }
.hk td { border-top: 1px solid #bbb; height: 6.4mm; padding: 0 1.2mm; vertical-align: middle; }
.hk td.k { width: 17mm; font-weight: bold; background: #e0efef; font-size: 8pt; }
.bank { font-size: 8.8pt; border: 1px dashed #999; border-radius: 4px; padding: .8mm 2mm; margin: .6mm 0 1mm; }
.bank b { margin-right: 1.5mm; }
.pb { page-break-before: always; }
.rij img { width: 100%; display: block; border-radius: 4px; }
.hk .r { padding: .5mm 1.5mm 0; border-top: 1px solid #ccc; }
.hk .r b { font-size: 8pt; color: #2f6f6f; }
.hk .l { border-bottom: 1px solid #aaa; height: 5mm; }
.hk .r .rep { display: block; font-size: 8.3pt; min-height: 5mm; }

'''

# (nom, page du livre, x0, y0, x1, y1) en px sur la page rendue à 70 dpi
KNIPSELS = {
    'ondergrond': (49, 128, 128, 432, 428),
    'graniet': (49, 152, 592, 290, 678), 'basalt': (49, 288, 590, 420, 684),
    'kalksteen': (50, 100, 160, 265, 295), 'zandsteen': (50, 292, 160, 490, 292),
    'marmer': (50, 150, 440, 290, 560), 'leisteen': (50, 292, 435, 420, 552),
    'steenkool': (55, 92, 285, 238, 402), 'aardolie': (55, 95, 500, 285, 602),
    'hout': (56, 290, 604, 463, 688), 'wind': (57, 336, 596, 486, 700),
    'bananenschil': (70, 102, 198, 230, 284), 'papier': (70, 235, 198, 360, 284),
    'katoenen stof': (70, 366, 310, 496, 398),
    'plastic fles': (71, 102, 138, 195, 298), 'blikje': (71, 203, 138, 295, 298),
    'glas': (71, 302, 138, 395, 298), 'piepschuim': (71, 404, 135, 497, 298),
}
# de labels van het schema van de ondergrond (p. 49) worden wit gemaakt en genummerd
LABELS = [(228, 257, 332, 283), (250, 300, 314, 326), (203, 344, 354, 389)]


def knipsels(map_uit):
    paden, vol = {}, {}
    for naam, (blad, x0, y0, x1, y1) in KNIPSELS.items():
        if blad not in vol:
            pad = os.path.join(map_uit, f'blad{blad}')
            subprocess.run(['pdftoppm', '-r', '200', '-f', str(blad - PDF_OFFSET), '-l', str(blad - PDF_OFFSET),
                            '-png', '-singlefile', SCAN, pad], check=True, capture_output=True)
            vol[blad] = Image.open(pad + '.png').convert('RGB')
        im = vol[blad]
        sx, sy = im.width / REF_W, im.height / REF_H
        stuk = im.crop((int(x0 * sx), int(y0 * sy), int(x1 * sx), int(y1 * sy)))
        if naam == 'ondergrond':
            d = ImageDraw.Draw(stuk)
            try:
                font = ImageFont.truetype('DejaVuSans-Bold.ttf', 40)
            except OSError:
                font = ImageFont.load_default()
            for i, (a, b, c, e) in enumerate(LABELS, 1):
                box = ((a - x0) * sx, (b - y0) * sy, (c - x0) * sx, (e - y0) * sy)
                d.rounded_rectangle(box, radius=14, fill='white', outline='#555', width=3)
                d.text(((box[0] + box[2]) / 2, (box[1] + box[3]) / 2), str(i), fill='#c0392b', font=font, anchor='mm')
        pad = os.path.join(map_uit, naam.replace(' ', '_') + '.png')
        stuk.save(pad)
        paden[naam] = pad
    return paden


PAD = {}


def img(naam):
    return f'<img src="file://{E(PAD[naam])}" alt="{E(naam)}">'


def gat(antw, sleutel, breed=34):
    return f'<span class="gat" style="min-width:{breed}mm">{f"<span class=rep>{E(antw)}</span>" if sleutel else "&nbsp;"}</span>'


def vak(aan, sleutel):
    return f'<span class="vak{" x" if sleutel and aan else ""}"></span>'


def sec(t, fr):
    return f'<p class="sec">{t} <small>{E(fr)}</small></p>'


def vragen(lijst, sleutel, start=1):
    out = []
    for i, (v, a, n) in enumerate(lijst, start):
        onder = f'<div class="vb">{E(a)}</div>' if sleutel else '<div class="lijn"></div>' * n
        out.append(f'<div class="q"><b class="n">{i}.</b> {v}{onder}</div>')
    return ''.join(out)


# ---------- blad 1 : bodem, ondergrond, gesteenten
BODEM = ['gesteentefragmenten', 'organisch materiaal', 'water', 'lucht']


def bodem_svg(sleutel):
    s = [fiche.box(250, 4, 200, 40, 'DE BODEM', 'le sol', col='terre', nls=13, frs=9),
         f'<text x="350" y="60" text-anchor="middle" font-size="10" class="nl">= een mengsel van vier dingen</text>']
    for i, w in enumerate(BODEM):
        x = 18 + i * 172
        s.append(fiche.arrow(f'M350,64 L{x + 75},84', col='#8b5a2b'))
        s.append(f'<rect x="{x}" y="88" width="150" height="26" rx="13" fill="#fff" stroke="#8b5a2b" stroke-width="1.4" stroke-dasharray="5 3"/>')
        if sleutel:
            s.append(f'<text x="{x + 75}" y="105" text-anchor="middle" font-size="11" class="b" style="fill:#c0392b">{w}</text>')
    return fiche.svg(s, 118)


GESTEENTEN = [('graniet', 0), ('basalt', 0), ('kalksteen', 1), ('zandsteen', 1), ('marmer', 2), ('leisteen', 2)]
SOORTEN = ['stollingsgesteente', 'afzettingsgesteente', 'metamorf gesteente']


def blad1(sleutel):
    c = []
    if not sleutel:
        c.append('<div class="info">Naam: <span></span> &nbsp; Datum: <span style="min-width:35mm"></span></div>')
    c.append(sec('1. De bodem', 'le sol (p. 46-47)'))
    c.append('<p class="opd">Vul de vier dingen aan waaruit de bodem bestaat.</p>')
    c.append(bodem_svg(sleutel))
    c.append(f'<p class="opd">a) Een bodem met veel <b>zand</b>: het water {gat("loopt er snel door", sleutel, 40)}. &nbsp; '
             f'b) Een bodem met veel <b>klei</b> {gat("houdt water goed vast", sleutel, 40)}.</p>')
    c.append(f'<p class="opd">c) Een bodem met veel <b>organisch materiaal</b> is heel {gat("vruchtbaar", sleutel, 28)}. &nbsp; '
             f'd) De bodem heeft lucht nodig voor {gat("de wortels en kleine organismen", sleutel, 52)}.</p>')

    c.append(sec('2. De ondergrond: wat zit er onder onze voeten?', 'le sous-sol (p. 49-52)'))
    rechts = (f'<p class="opd">Schrijf de drie materialen van de ondergrond bij de nummers.</p>'
              f'<p class="opd">1 = {gat("gesteenten", sleutel, 52)}</p><p class="opd">2 = {gat("water (grondwater)", sleutel, 52)}</p>'
              f'<p class="opd">3 = {gat("fossiel organisch materiaal", sleutel, 52)}</p>'
              f'<p class="opd" style="margin-top:2mm">Het water in de ondergrond noemen we {gat("grondwater", sleutel, 30)}. '
              f'Het zit in {gat("poriën", sleutel, 22)} tussen zand- of kleideeltjes en in {gat("barsten en spleten", sleutel, 32)} van gesteenten.</p>'
              f'<p class="opd">Steenkool ontstaat uit {gat("oerbossen (oude plantenresten)", sleutel, 48)} die begraven raakten; '
              f'aardolie en aardgas ontstaan uit resten van {gat("microscopisch kleine zeeorganismen", sleutel, 52)}.</p>'
              f'<p class="opd">We noemen dit materiaal <b>fossiel</b> omdat {gat("het heel oud is", sleutel, 36)} en <b>organisch</b> '
              f'omdat {gat("het afkomstig is van levende wezens", sleutel, 52)}.</p>')
    c.append(f'<div class="rij"><div style="width:52mm;flex:none">{img("ondergrond")}</div><div>{rechts}</div></div>')

    c.append(sec('3. Gesteenten herkennen', 'reconnaître les roches (p. 49-50)'))
    c.append('<p class="opd">Kruis bij elk gesteente de juiste soort aan.</p>')
    kaarten = ''
    for naam, soort in GESTEENTEN:
        vakjes = ''.join(f'<div>{vak(i == soort, sleutel)}{s.replace("gesteente", "")}{"" if i == 2 else "-"}</div>'
                         for i, s in enumerate(SOORTEN))
        kaarten += f'<div class="fk">{img(naam)}<div class="nm">{naam}</div><div class="ck">{vakjes}</div></div>'
    c.append(f'<div class="foto" style="grid-template-columns:repeat(6,1fr)">{kaarten}</div>')
    c.append('<p class="opd" style="margin-top:1.5mm">Hoe ontstaan ze? Vul aan.</p>')
    c.append(vragen([
        ('Een <b>stollingsgesteente</b> ontstaat wanneer', 'gesmolten gesteente (magma of lava) afkoelt en hard wordt', 1),
        ('Een <b>afzettingsgesteente</b> ontstaat wanneer', 'laagjes zand, klei of schelpjes op elkaar worden gedrukt', 1),
        ('Een <b>metamorf gesteente</b> ontstaat wanneer', 'bestaande gesteenten diep in de aarde veranderen door hoge druk en temperatuur', 1),
    ], sleutel))

    c.append(sec('4. Dossier: natuurlijke hulpbronnen in Zuid-Amerika', 'questions ouvertes (p. 58-65)'))
    c.append(vragen([
        ('Wat is <b>ontbossing</b>? Noem twee gevolgen van ontbossing voor de natuur.',
         'Het kappen of verbranden van bos om landbouwgrond vrij te maken of hout te winnen. Gevolgen: de biodiversiteit gaat achteruit '
         '(soorten verliezen hun leefgebied), minder CO2-opslag (slecht voor het klimaat), bodemerosie en landdegradatie, de waterbalans wordt verstoord.', 2),
        ('Waarom komt de winst van de mijnbouw in Bolivia weinig bij de bewoners terecht?',
         'Veel bedrijven die de hulpbronnen winnen zijn in handen van buitenlandse bedrijven.', 1),
        ('Wat is een <b>niet divers exportpakket</b>? Wat is het risico ervan?',
         'Een land verkoopt grotendeels één bepaald product aan het buitenland. Als de vraag naar dat product daalt, kan de economie instorten.', 2),
    ], sleutel))
    return ''.join(c)


# ---------- blad 2 : hulpbronnen, biodegradeerbaar, afbraak, transformatiecyclus
HULPBRONNEN = [
    ('steenkool', 'Steenkool', 'in de ondergrond (oude plantenlagen)', 'energie (elektriciteit), staalproductie', False),
    ('aardolie', 'Aardolie (petroleum)', 'in de ondergrond, vooral onder zeeën', 'brandstoffen (benzine), plastics, kunststoffen', False),
    ('hout', 'Hout', 'in bossen', 'bouwmateriaal, meubels, papier, brandstof', True),
    ('wind', 'Wind', 'in de atmosfeer', 'windmolens, elektriciteit', True),
]
BIO = [('bananenschil', True), ('plastic fles', False), ('papier', True), ('blikje', False),
       ('katoenen stof', True), ('glas', False), ('piepschuim', False)]
AFBRAAK = [('6 tot 8 weken', 'papier'), ('3 maanden', 'appelresten'), ('3 tot 6 maanden', 'composteerbaar plastic'),
           ('2 jaar', 'sigarettenpeuk'), ('400 jaar', 'plastic zak'), ('100 tot 1000 jaar', 'masker'), ('4000 jaar', 'glas')]
CYCLUS = ['winning van grondstoffen', 'productie / verwerking', 'fabricatie van een voorwerp', 'distributie en transport',
          'gebruik door de mens', 'afval', 'valorisatie van afval', 'nieuwe grondstoffen']
CYCLUS_LEEG = {1, 3, 5, 6}  # index van de lege stappen
CYCLUS_UITLEG = ['plastic uit aardolie', 'aardolie → plastic (fabriek)', 'een plastic fles', 'met vrachtwagens naar de winkels',
                 'drank bewaren en drinken', 'in de PMD-bak', 'recyclage, hergebruik, verbranding', 'nieuwe flessen']


def afbraak_svg(sleutel):
    s = [f'<line x1="10" y1="22" x2="686" y2="22" stroke="#222" stroke-width="2" marker-end="url(#ar)"/>',
         '<text x="10" y="10" font-size="8.5" class="fr">kort</text><text x="686" y="10" text-anchor="end" font-size="8.5" class="fr">heel lang</text>']
    for i, (duur, obj) in enumerate(AFBRAAK):
        x = 55 + i * 96
        s.append(f'<line x1="{x}" y1="15" x2="{x}" y2="29" stroke="#222" stroke-width="1.6"/>')
        s.append(f'<text x="{x}" y="42" text-anchor="middle" font-size="9.5" class="b nl">{duur}</text>')
        s.append(f'<rect x="{x - 46}" y="48" width="92" height="20" rx="4" fill="#fff" stroke="#999" stroke-dasharray="3 2"/>')
        if sleutel:
            s.append(f'<text x="{x}" y="62" text-anchor="middle" font-size="{7.5 if len(obj) > 16 else 9}" class="b" style="fill:#c0392b">{obj}</text>')
    return fiche.svg(s, 72)


def cyclus_svg(sleutel):
    s = []
    w, h = 150, 40
    pos = [(10 + i * 172, 6) for i in range(4)] + [(10 + (3 - i) * 172, 80) for i in range(4)]
    for i, (x, y) in enumerate(pos):
        leeg = i in CYCLUS_LEEG and not sleutel
        kleur = '#c0392b' if i in CYCLUS_LEEG else '#222'
        s.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="7" fill="{"#fff" if leeg else "#e4f3e4"}" '
                 f'stroke="#3e8e3e" stroke-width="1.4"{" stroke-dasharray=\"5 3\"" if leeg else ""}/>')
        s.append(f'<circle cx="{x + 2}" cy="{y + 2}" r="8" fill="#3e8e3e"/><text x="{x + 2}" y="{y + 5.5}" text-anchor="middle" font-size="9.5" class="b" style="fill:#fff">{i + 1}</text>')
        if not leeg:
            s.append(f'<text x="{x + w / 2}" y="{y + 17}" text-anchor="middle" font-size="10" class="b" style="fill:{kleur}">{CYCLUS[i]}</text>')
        s.append(f'<text x="{x + w / 2}" y="{y + 32}" text-anchor="middle" font-size="8.5" class="fr">{CYCLUS_UITLEG[i]}</text>')
    for i in range(3):
        x = pos[i][0] + w
        s.append(fiche.arrow(f'M{x + 2},26 H{x + 20}', col='#3e8e3e'))
        x2 = pos[4 + i][0]
        s.append(fiche.arrow(f'M{x2 - 2},100 H{x2 - 20}', col='#3e8e3e'))
    s.append(fiche.arrow(f'M{pos[3][0] + w / 2},{6 + h + 1} V78', col='#3e8e3e'))
    s.append(fiche.arrow(f'M{pos[7][0] + w / 2},79 V{6 + h + 2}', col='#3e8e3e'))
    return fiche.svg(s, 124)


def blad2(sleutel):
    c = ['<div class="pb"></div>']
    c.append(sec('5. De identiteitskaart van een natuurlijke hulpbron', 'carte d\'identité d\'une ressource naturelle (p. 53-57)'))
    kaarten = ''
    for beeld, naam, waar, gebruik, hern in HULPBRONNEN:
        r = lambda t: f'<span class="rep">{E(t)}</span>' if sleutel else ''  # noqa: E731
        janee = f'{vak(hern, sleutel)}ja &nbsp; {vak(not hern, sleutel)}nee'
        lijn = lambda t: r(t) if sleutel else '<div class="l"></div><div class="l"></div>'  # noqa: E731
        kaarten += (f'<div class="hk">{img(beeld)}<div class="nm">{naam}</div>'
                    f'<div class="r"><b>Waar komt het voor?</b>{lijn(waar)}</div>'
                    f'<div class="r"><b>Gebruik</b>{lijn(gebruik)}</div>'
                    f'<div class="r" style="padding-bottom:1mm"><b>Hernieuwbaar?</b> &nbsp; {janee}</div></div>')
    c.append(f'<div class="foto" style="grid-template-columns:repeat(4,1fr)">{kaarten}</div>')

    c.append(sec('6. Biodegradeerbaar of niet?', 'biodégradable ou non ? (p. 69-72)'))
    kaarten = ''
    for naam, bio in BIO:
        kaarten += (f'<div class="fk">{img(naam)}<div class="nm">{naam}</div><div class="ck">'
                    f'<div>{vak(bio, sleutel)}wel</div><div>{vak(not bio, sleutel)}niet</div></div></div>')
    c.append(f'<div class="foto" style="grid-template-columns:repeat(7,1fr)">{kaarten}</div>')
    c.append(f'<p class="opd" style="margin-top:1.2mm">Biodegradeerbaar = kan in de natuur afbreken door {gat("levende organismen", sleutel, 32)}. '
             f'Die <b>ontbinders</b> zijn {gat("bacteriën en schimmels", sleutel, 36)}.</p>')
    c.append('<p class="opd"><b>Tijdlijn:</b> hoe lang blijven deze afvalstoffen in de natuur liggen? Schrijf het juiste afval in elk kader.</p>')
    c.append('<div class="bank"><b>glas</b> · <b>appelresten</b> · <b>plastic zak</b> · <b>papier</b> · <b>masker</b> · '
             '<b>sigarettenpeuk</b> · <b>composteerbaar plastic</b></div>')
    c.append(afbraak_svg(sleutel))

    c.append(sec('7. De transformatiecyclus van een plastic fles', 'le cycle de transformation (p. 73-75)'))
    c.append('<p class="opd">Vul de vier lege stappen aan met de woorden uit het kader.</p>')
    c.append('<div class="bank">' + ' · '.join(f'<b>{CYCLUS[i]}</b>' for i in (6, 1, 5, 3)) + '</div>')
    c.append(cyclus_svg(sleutel))
    c.append('<p class="opd" style="margin-top:1mm">Welke vorm van <b>valorisatie</b> is het?</p>')
    c.append(f'<p class="opd">a) De fles wordt vermalen en omgevormd tot nieuw plastic: {gat("recyclage", sleutel, 40)}</p>'
             f'<p class="opd">b) De fles wordt opnieuw gebruikt: {gat("hergebruik", sleutel, 40)}</p>'
             f'<p class="opd">c) Het afval wordt verbrand en er wordt energie gemaakt: {gat("verbranding met energieterugwinning", sleutel, 60)}</p>')

    c.append(sec('8. Leg uit', 'questions ouvertes'))
    c.append(vragen([
        ('Leg uit waarom <b>hout</b> wel, maar <b>steenkool</b> niet snel terug aangevuld wordt.',
         'Hout komt uit bossen: nieuwe bomen groeien terug, dus het is hernieuwbaar. Steenkool ontstaat pas na miljoenen jaren '
         'uit oude plantenresten, dus het raakt op.', 2),
        ('Waarom is een glazen fles een probleem als afval in de natuur?',
         'Glas is niet biodegradeerbaar: ontbinders kunnen het niet afbreken, het blijft heel lang liggen (4000 jaar).', 1),
        ('Geef twee manieren om voorwerpen <b>verantwoord</b> te gebruiken. Waarom is dat belangrijk?',
         'Voorwerpen langer gebruiken, zorgzaam omgaan met materiaal, afval correct sorteren. Zo verbruiken we minder hulpbronnen '
         'en energie en beperken we de hoeveelheid afval.', 2),
    ], sleutel))
    return ''.join(c)


def build(paden, sleutel=False):
    PAD.update(paden)
    titel = 'Oefentoets Chemie: wat zit er onder onze voeten?'
    return page(titel.replace('Oefentoets', 'Verbetering') if sleutel else titel, 'corrigé' if sleutel else 'interro blanche',
                blad1(sleutel) + blad2(sleutel), 'NW Chemie – 1. Wat bevindt er zich onder onze voeten?, p. 46-78',
                titre_pdf=titel)


if __name__ == '__main__':
    with tempfile.TemporaryDirectory(prefix='chemie-') as d:
        p = knipsels(d)
        render(build(p), 'Chemie - Oefentoets 1. Wat bevindt er zich onder onze voeten.pdf')
        render(build(p, sleutel=True), 'Chemie - Oefentoets 1. Wat bevindt er zich onder onze voeten - verbetering.pdf')
