"""Briques pour les fiches « théorie » (une page A4 en PDF : schémas, arbres de décision, néerlandais + français).

Une fiche = un script qui importe ce module, dessine ses schémas en SVG avec box/arrow/label/caption/note,
puis appelle page(...) et render(...). Voir ad_fontes.py (arbre de décision) et le skill /theorie.

Conventions : néerlandais en gras (noir), français dessous en italique gris, plus petit. Toujours les deux.
Coordonnées SVG : viewBox de 700 de large (= largeur utile de la page).
"""
import html
import os
import subprocess
import sys
import tempfile

E = html.escape

# (trait, fond) : une couleur par famille d'idées ; ajouter les siennes avec COULEURS['x'] = (trait, fond)
COULEURS = {
    'gris': ('#444', '#f1f1f1'), 'bleu': ('#2f6fb0', '#e3eefa'), 'brun': ('#7a5a2a', '#f3ece0'),
    'terre': ('#8b5a2b', '#f6e9dc'), 'turquoise': ('#17808a', '#dff2f3'), 'violet': ('#7a4bb0', '#eee5f8'),
    'rouge': ('#c0392b', '#fbe3e0'), 'orange': ('#c27010', '#fdeedb'), 'vert': ('#3e8e3e', '#e4f3e4'),
    'orange2': ('#c46a12', '#fdecd9'), 'sarcelle': ('#2f6f6f', '#e0efef'),
}
GRIS = '#777'


def trait(col):
    """La couleur de trait d'une famille (ou une couleur CSS telle quelle)."""
    return COULEURS[col][0] if col in COULEURS else col


def _liste(t):
    return [t] if isinstance(t, str) else list(t)


def textes(x, y, nl, fr, anchor='middle', nls=13, frs=10, bold=True):
    """Néerlandais (gras) puis français (italique gris). nl et fr : une chaîne ou une liste de lignes."""
    out, cy = [], y
    for t in _liste(nl):
        out.append(f'<text x="{x}" y="{cy}" text-anchor="{anchor}" class="nl{" b" if bold else ""}" font-size="{nls}">{E(t)}</text>')
        cy += nls + 2
    cy += 1
    for t in _liste(fr):
        out.append(f'<text x="{x}" y="{cy}" text-anchor="{anchor}" class="fr" font-size="{frs}">{E(t)}</text>')
        cy += frs + 2
    return ''.join(out)


def box(x, y, w, h, nl, fr, col='gris', kind='term', nls=13, frs=10):
    """Une case. kind='term' : notion (fond coloré, barre à gauche) ; kind='q' : question (pointillés, blanc)."""
    s, f = COULEURS[col]
    th = len(_liste(nl)) * (nls + 2) + 1 + len(_liste(fr)) * (frs + 2) - 2
    ty = y + (h - th) / 2 + nls - 1
    if kind == 'q':
        r = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{h / 2 if h < 60 else 18}" fill="#fff" stroke="{s}" stroke-width="1.6" stroke-dasharray="5 3"/>'
        dx = 0
    else:
        r = (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="7" fill="{f}" stroke="{s}" stroke-width="1.6"/>'
             f'<rect x="{x}" y="{y}" width="5" height="{h}" rx="2" fill="{s}"/>')
        dx = 2
    return r + textes(x + w / 2 + dx, ty, nl, fr, nls=nls, frs=frs)


def badge(cx, cy, texte, col='bleu'):
    """Une pastille numérotée (① ②…) à poser sur une question."""
    return (f'<circle cx="{cx}" cy="{cy}" r="9" fill="{trait(col)}"/>'
            f'<text x="{cx}" y="{cy + 4}" text-anchor="middle" font-size="11" class="b" style="fill:#fff">{E(texte)}</text>')


def arrow(d, col=GRIS, fleche=True, w=1.4):
    """Un trait SVG (chemin d : 'M x,y H … V …'), avec une pointe de flèche au bout si fleche."""
    m = ' marker-end="url(#ar)"' if fleche else ''
    return f'<path d="{d}" fill="none" stroke="{trait(col)}" stroke-width="{w}"{m}/>'


def label(x, y, nl, fr, anchor='middle', col='#222', nls=10.5, frs=9):
    """Étiquette d'une branche (« ja / oui », « TIJDENS / pendant ») : néerlandais en gras coloré."""
    return (f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{nls}" class="nl b" style="fill:{trait(col)}">{E(nl)}</text>'
            f'<text x="{x}" y="{y + frs + 2}" text-anchor="{anchor}" font-size="{frs}" class="fr">{E(fr)}</text>')


def caption(x, y, nl, fr, anchor='middle', nls=9.5, frs=8.8):
    """Petite légende sous une case (« = iedereen / tout le monde », « vb. … / ex. … »)."""
    return (f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{nls}" class="nl">{E(nl)}</text>'
            f'<text x="{x}" y="{y + nls + 1.5}" text-anchor="{anchor}" font-size="{frs}" class="fr">{E(fr)}</text>')


def note(x, y, w, h, nl, fr, col='gris'):
    """Un encadré pointillé de rappel (« Wees volledig! … », « Oud ≠ primair! »)."""
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="#fff" stroke="{trait(col)}" stroke-width="1" stroke-dasharray="2 2"/>'
            + label(x + w / 2, y + h / 2 - 4, nl, fr, col=col, nls=9.5, frs=8.8))


_DEFS = ('<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" '
         'orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#777"/></marker></defs>')


def svg(morceaux, hauteur, largeur=700):
    """Assemble un schéma : morceaux = liste de chaînes produites par box/arrow/…"""
    return f'<svg viewBox="0 0 {largeur} {hauteur}" xmlns="http://www.w3.org/2000/svg">{_DEFS}{"".join(morceaux)}</svg>'


def section(lettre, nl, fr, contenu):
    """Un titre « a. … » (néerlandais + traduction) suivi de son contenu (svg, cartes, html)."""
    return f'<h2>{E(lettre)}. {E(nl)} <small>{E(fr)}</small></h2>{contenu}'


def definition(nl_html, fr):
    """Une phrase de définition : néerlandais (HTML permis, <b>mot</b>) puis français en italique gris."""
    return f'<p class="def">{nl_html}</p><p class="fr">{E(fr)}</p>'


def cartes(items, col='sarcelle'):
    """Une rangée de cartes : items = [(titre_nl, titre_fr, contenu_nl, contenu_fr), …]."""
    s = trait(col)
    cs = ''.join(f'<div class="k" style="border-color:{s}"><div class="kq" style="background:{s}"><b>{E(a)}</b> <i>{E(b)}</i></div>'
                 f'<div class="ka"><b>{E(c)}</b><i>{E(d)}</i></div></div>' for a, b, c, d in items)
    return f'<div class="kaart" style="grid-template-columns:repeat({len(items)},1fr)">{cs}</div>'


CSS = '''
@page { size: A4; margin: 10mm 14mm 8mm; }
* { box-sizing: border-box; }
body { font-family: "Helvetica Neue", Arial, sans-serif; color: #222; margin: 0; }
h1 { font-size: 22pt; margin: 0 0 2mm; } h1 small { font-size: 10pt; font-weight: normal; font-style: italic; color: #777; margin-left: 3mm; }
h2 { font-size: 13pt; margin: 3mm 0 1.5mm; } h2 small { font-size: 9pt; font-weight: normal; font-style: italic; color: #777; margin-left: 2mm; }
p.def { margin: 0 0 .5mm; font-size: 10.5pt; } p.fr { margin: 0 0 2mm; font-size: 8.5pt; font-style: italic; color: #777; }
svg { width: 100%; display: block; }
svg text { font-family: "Helvetica Neue", Arial, sans-serif; }
svg .b { font-weight: bold; } svg .nl { fill: #222; } svg .fr { fill: #777; font-style: italic; }
.kaart { display: grid; gap: 2mm; }
.k { border: 1.2px solid; border-radius: 6px; overflow: hidden; font-size: 9pt; }
.kq { color: #fff; padding: 1mm 2mm; } .kq i { font-size: 8pt; opacity: .85; }
.ka { padding: 1.2mm 2mm; display: flex; flex-direction: column; } .ka i { color: #777; font-size: 8pt; }
.foot { margin-top: 3mm; border-top: 1px solid #ccc; padding-top: 1mm; font-size: 7.5pt; color: #999; text-align: right; }
'''


def page(titre_nl, titre_fr, corps, pied, titre_pdf=None):
    """La page entière : titre (h1 + traduction), corps (définitions, sections…), pied (« Matière – chapitre, p. x-y »)."""
    t = E(titre_pdf or titre_nl)
    return (f'<!doctype html><html lang="nl"><head><meta charset="utf-8"><title>{t}</title><style>{CSS}</style></head><body>'
            f'<h1>{E(titre_nl)} <small>{E(titre_fr)}</small></h1>{corps}<div class="foot">{E(pied)}</div></body></html>')


COURS = os.path.expanduser('~/Documents/Cours Olivia')


def chemin(nom_pdf):
    """« Matière - sujet.pdf » → <COURS>/<Matière>/Fiches/ (ou Oefentoetsen/ pour une interro blanche)."""
    if os.path.isabs(nom_pdf):
        return nom_pdf
    genre = 'Oefentoetsen' if 'toets' in nom_pdf.lower() else 'Fiches'
    return os.path.join(COURS, nom_pdf.split(' - ')[0], genre, nom_pdf)


def render(html_page, nom_pdf, apercu=True):
    """Écrit le PDF dans ~/Documents/Cours Olivia/<Matière>/Fiches ou Oefentoetsen (voir chemin) avec Chrome headless.
    Affiche le nombre de pages (il en faut 1) et, si apercu, fait un PNG à regarder avec Read."""
    sortie = chemin(nom_pdf)
    os.makedirs(os.path.dirname(sortie), exist_ok=True)
    d = tempfile.mkdtemp(prefix='theorie-')
    h = os.path.join(d, 'fiche.html')
    with open(h, 'w', encoding='utf-8') as f:
        f.write(html_page)
    subprocess.run(['google-chrome', '--headless=new', '--disable-gpu', '--no-pdf-header-footer',
                    f'--print-to-pdf={sortie}', h], check=True, capture_output=True)
    info = subprocess.run(['pdfinfo', sortie], capture_output=True, text=True).stdout
    pages = next((l.split()[-1] for l in info.splitlines() if l.startswith('Pages:')), '?')
    print(f'PDF : {sortie}  ({pages} page{"s" if pages != "1" else ""})')
    if pages != '1':
        print('ATTENTION : plus d’une page — resserrer (hauteurs des svg, marges, textes).', file=sys.stderr)
    if apercu:
        subprocess.run(['pdftoppm', '-r', '110', '-png', sortie, os.path.join(d, 'apercu')], check=True)
        for n in sorted(os.listdir(d)):
            if n.endswith('.png'):
                print('Aperçu :', os.path.join(d, n))
    return sortie
