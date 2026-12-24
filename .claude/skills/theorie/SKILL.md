---
name: theorie
description: Faire une fiche « théorie » d'un chapitre de cours - une page A4 en PDF, bien structurée, avec des schémas (arbre de décision, cycle, classement, ligne du temps…), peu de mots, néerlandais en gras et traduction française dessous. À utiliser quand l'utilisateur demande une page ou une fiche de théorie / de synthèse / un résumé en PDF d'un chapitre, ou tape /theorie.
argument-hint: <matière> <chapitre> [pages] [ce que la fiche doit montrer]
---

# Fiche théorie (une page A4 en PDF)

Exemples déjà faits : `~/Documents/Cours Olivia/Geschiedenis/Fiches/Geschiedenis - Ad fontes, soorten bronnen (p. 39-53).pdf`
(arbre de décision, script `outils/theorie/ad_fontes.py`) et `Biologie - Voedselweb en voedselkringloop (p. 31-32).pdf`
(réseau en étages + cycle). On parle français avec l'utilisateur.

## 1. Rassembler la théorie

- Le cours scanné : `~/Documents/Cours Olivia/<Matière>/Cours/` (ou `To do/`), souvent `<Matière>-<n>-<nom>.pdf` avec, dans `<Matière>/Tableau/` (ou à côté dans `To do/`),
  `<…>.tsv` (vocabulaire : page, néerlandais, dét., français, remarque, définition, chapitre) et `<…> - questions.tsv`.
  Le TSV donne déjà les mots du chapitre **avec leur traduction et leur définition** : s'en servir pour les traductions.
- Rendre les pages de théorie en images dans le scratchpad (`pdftoppm -r 70 -png -f N -l M "<pdf>" <dossier>/p`)
  et les lire : les cadres de définition, ce que le professeur a souligné ou complété à la main (ex. « vanaf 1945 »),
  les exemples du livre.
- S'il existe un exercice de l'appli sur ce chapitre (`src/lib/*.ts`, ex. `bronnen.ts`), ses définitions et
  explications bilingues sont déjà vérifiées : les reprendre.

## 2. Choisir la forme

Ce que l'utilisateur veut voir commande la forme. Une fiche = un titre, une définition, puis 2 ou 3 sections
« a. / b. / c. » (titre néerlandais + traduction en petit) :
- **classer** quelque chose → arbre de décision : une question (case pointillée) → branches étiquetées
  (« ja / oui ») → notions (cases colorées) ; plusieurs réponses en parallèle → une épine verticale avec une ligne
  par cas (« condition → notion ») ; plusieurs questions indépendantes → pastilles ① ② ;
- **un ordre ou un cycle** (chaîne, kringloop, étapes) → cases reliées par des flèches, en cercle ou en ligne ;
- **des niveaux** (producenten, consumenten…) → bandes horizontales colorées ;
- **une fiche à remplir** (wat / wie / waar / wanneer) → `cartes(...)`.
Ajouter les pièges du cours dans des encadrés `note(...)` (« Oud ≠ primair! », « Wees volledig! »)
et un exemple court du livre sous les notions (`caption`, « vb. … / ex. … »).

## 3. Règles d'écriture

- **Peu de mots** : des mots-clés, pas des phrases. Une condition tient sur une ligne.
- **Tout ce qui est en néerlandais a sa traduction** en français juste dessous (italique gris, plus petit) :
  titres, questions, étiquettes des flèches, légendes, encadrés. Pas de mot sans traduction (les noms propres
  et les dates mis à part).
- Les mots du cours tels quels (ceux du TSV), avec la traduction du TSV.
- Une couleur par famille d'idées, la même pour la case, ses flèches et ses notes.
- Pied de page : `Matière – n. Chapitre, p. x-y`.
- Fidèle au livre : vérifier chaque exemple (qui, quoi, quand) avant de l'écrire.

## 4. Écrire le script

Copier `outils/theorie/ad_fontes.py` en `outils/theorie/<matiere>_<chapitre>.py` et le refaire. Les briques sont
dans `outils/theorie/fiche.py` (lire sa docstring) :
- `box(x, y, w, h, nl, fr, couleur, kind='term'|'q')` – une notion ou une question (nl/fr : chaîne ou liste de lignes) ;
- `arrow('M x,y H … V …', couleur, fleche=True)` – traits à angles droits ;
- `label` (étiquette de branche), `caption` (légende sous une case), `note` (encadré de rappel), `badge` (①) ;
- `svg(morceaux, hauteur)` – viewBox de 700 de large ; `section`, `definition`, `cartes`, `page`, `render`.
Couleurs : `COULEURS` (gris, bleu, brun, terre, turquoise, violet, rouge, orange, vert, orange2, sarcelle) ou une
couleur CSS pour les notes.

Lancer `python3 outils/theorie/<script>.py` : le PDF va dans `~/Documents/Cours Olivia/<Matière>/Fiches/<Matière> - <sujet> (p. x-y).pdf`,
le script dit le nombre de pages et le chemin d'un aperçu PNG.

## 5. Vérifier soi-même

- **Lire l'aperçu PNG** (Read) à chaque rendu : rien ne se chevauche, aucun texte ne déborde de sa case, les
  flèches arrivent au bon endroit.
- **Une seule page** : sinon réduire la hauteur des `svg`, rapprocher les lignes, raccourcir des mots.
- Relire le fond : chaque notion, chaque exemple correspond au cours.

## 6. Finir

- Commit + push du script (`outils/theorie/`) ; les PDF ne sont pas versionnés (`*.pdf` dans `.gitignore`,
  dépôt public).
- Donner à l'utilisateur le chemin complet du PDF et un résumé de ce que montre la page.
