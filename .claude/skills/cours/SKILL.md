---
name: cours
description: Extraire le vocabulaire et les questions de cours d'un cours scanné (PDF) et les ajouter au tableau Google Sheets de l'appli, dans l'ordre du cours, avec chapitre et page. À utiliser quand l'utilisateur donne un ou plusieurs PDF de cours, ou tape /cours.
argument-hint: <fichier.pdf> [autres PDF]
---

# Ajouter un cours scanné au tableau

Les cours sont des PDF scannés (immersion en néerlandais : histoire, géographie, biologie…).
Les cours **en français** (Français, Religion, Mathématiques, ou tout onglet « FR … ») suivent les mêmes
étapes, avec les différences de la section 8.
Le but : en tirer les mots utiles, les proposer à l'utilisateur, puis les envoyer dans le
tableau avec `outils/cours.py`. On parle français avec l'utilisateur.

## 1. Lire le PDF

- Rendre les pages en images dans le scratchpad (un dossier neuf par PDF) :
  `pdftoppm -r 110 -png "<pdf>" <dossier>/p`, puis lire **toutes** les pages avec Read.
  Si le gras est douteux sur une page, la rendre en 200 dpi.
- Numéro de page = celui **imprimé** sur la page (pas l'ordre dans le PDF).
  Signaler les pages manquantes dans la suite (ex. « pages 14 et 24-26 absentes du scan »).

## 2. Onglet et chapitre

- **Onglet** : d'après le pied ou l'en-tête de page (« HW - Aardrijkskunde » → `HW Aardrijkskunde`)
  ou le nom du fichier. Liste des onglets : `python3 outils/cours.py lire x` (l'erreur les liste).
- Lire l'onglet : `python3 outils/cours.py lire "<onglet>" > <scratchpad>/onglet.tsv`.
- **Chapitre** : d'après le nom du fichier (`Aardrijkskunde - 3. Klimaat.pdf`) ou le titre du
  chapitre dans le cours. Reprendre exactement le format des chapitres existants de l'onglet
  (`N. Titel`, en néerlandais, comme dans le cours). Si les pages continuent un chapitre déjà
  présent, garder son nom tel quel. Ne demander à l'utilisateur qu'en cas de vrai doute.
  Les « Activiteit », « Technische fiche n° 12 »… ne sont pas des chapitres.

## 3. Choisir les mots

Dans l'ordre des pages, de haut en bas :
- tous les mots et groupes **en gras** (et soulignés ou surlignés par l'enseignant) ;
- tous les mots **définis** (encadrés, « … is … », « = … », exercices « verbind met de juiste
  definitie ») ;
- les mots qui reviennent souvent ou sans lesquels on ne comprend pas le cours, y compris les
  verbes de consigne (omcirkelen, noteren, vergelijken…) ;
- les noms géographiques ou propres seulement s'ils sont à connaître (océans, régions de la
  leçon), pas les exemples isolés.
- Pas de mots transparents évidents (`Canada`, `de auto`), pas de chiffres.

Un mot **déjà dans ce chapitre** : le garder dans la proposition (il recevra sa page, c'est
ce qui permet de trier dans l'ordre du cours). Un mot **déjà dans un autre chapitre** de
l'onglet : ne pas le reprendre, mais le citer dans le compte rendu (l'utilisateur peut le
demander quand même ; l'appli accepte un mot dans deux chapitres).

## 4. Remplir les colonnes (comme le tableau existant)

- **Néerlandais** : forme de base (singulier, infinitif), sans article. Groupes figés gardés
  tels quels (`natuurlijke aangroei`, `gelijk blijven`). Majuscule seulement pour les noms propres.
- **Dét.** : `de` ou `het` pour les noms, vide sinon.
- **Français** : avec l'article (`la densité de population`, `l'habitant`) ; variantes séparées
  par `, ` ; précision entre parenthèses (`la légende (d'une carte)`).
- **Remarque** : `Pluraal: …` si irrégulier ou utile, `Synoniem: …`, `Tegengestelde: …`,
  `Afkorting: …`, `Vb. …`, comparatif (`Ouder = plus âgé`), phrases séparées par `. `.
- **Définition** : en néerlandais, reprise **du cours** (raccourcie si besoin), sans point final.
  Vide si le cours n'en donne pas.
  **Sans le mot défini ni ses formes** (aucun mot de 4 lettres ou plus du terme, même le nom
  commun d'une famille : « angle » pour « angle aigu », « droites » pour « droites parallèles ») :
  l'exercice Définitions les remplace par « … » et la phrase devient bizarre. Reformuler
  (« Son amplitude est comprise entre 0° et 90° », « Elles n'ont aucun point d'intersection »).
  `python3 outils/verifier.py` les signale.
- **Exemple** : une phrase du cours où le mot est utile, la partie à trouver entre crochets :
  `Het bevolkingsaantal [neemt af]`. Seulement pour les verbes, adjectifs, expressions,
  ou quand la phrase aide vraiment.
- **Page** : la page imprimée de la première apparition dans le chapitre.
- **Chapitre** : celui choisi à l'étape 2.
- Pas de tabulation ni de retour à la ligne dans une case.

Écrire la proposition en TSV, avec la ligne de titres
`Page	Néerlandais	Dét.	Français	Remarque	Définition	Exemple	Chapitre`,
**à côté du PDF**, même nom en `.tsv` (l'utilisateur peut l'ouvrir dans LibreOffice).

## 4 bis. Questions de cours

Pour l'exercice « Questions de cours » : ce qu'un élève doit savoir répondre à l'interro.
Compter 1 à 2 questions par page de contenu (moins pour les pages d'exercices pratiques).

- **Sources**, par ordre de priorité : les questions que le cours pose lui-même
  (« Wat is bevolkingsgroei? ») ; les encadrés ⚠ et définitions en gras ; les conclusions
  (« Conclusie: … ») ; les tableaux de synthèse (types de cartes, lokalisatiefactoren…).
- **Pas** de questions sur un exercice à faire en classe dont la réponse n'est pas dans le
  cours (« Welke landen hebben de hoogste geboortecijfers? » avec une ligne vide), ni sur des
  chiffres isolés d'un document (inwoners van Caïro).
- **Question** : en néerlandais, courte, comme un professeur la poserait : `Wat is …?`,
  `Waarom …?`, `Wat is het verschil tussen … en …?`, `Noem twee …`, `Hoe bereken je …?`.
- **Réponse** : en néerlandais, **avec les mots du cours**, une phrase (deux au plus), sans
  point final. Elle doit se comprendre seule.
- **Leurres** : trois mauvaises réponses, séparées par ` | `, plausibles pour un élève qui
  confond (une notion voisine du même chapitre, l'inverse, une réponse à moitié juste),
  de même longueur et même forme que la bonne réponse, et clairement fausses pour qui a étudié.
  La bonne réponse ne doit **jamais** se repérer à sa longueur ou à sa précision : raccourcir
  la réponse ou allonger les leurres pour qu'ils se ressemblent.
  Jamais « toutes les réponses » ni de piège sur un détail de formulation.
- **Énumérations** : quand la réponse est une liste de 2 à 6 éléments courts que le cours
  donne explicitement (les basiselementen d'une kaart, les cinq oceanen, les lokalisatiefactoren),
  remplir **Éléments** : chaque élément en un à quatre mots, séparés par ` | `, avec ses
  variantes acceptées séparées par ` / ` (`Stille Oceaan / Grote Oceaan`, `Stijgen / toenemen`),
  sans article ni virgule. **Nombre** : combien en donner, si la question en demande moins que
  le cours n'en cite (`Noem drie …` parmi cinq) ; sinon le nombre d'éléments. La Réponse reste
  une phrase complète ; les Leurres sont inutiles (l'élève écrit chaque élément dans un champ).
  Pas d'énumération pour des éléments longs (des phrases) : une question normale.
- **Matière** : le nom exact de l'onglet des mots (`HW Aardrijkskunde`).
- **Chapitre**, **Page** : comme pour les mots.

Écrire les questions dans un second TSV à côté du PDF, nom suivi de ` - questions.tsv`, avec
la ligne de titres `Matière	Chapitre	Page	Question	Réponse	Leurres	Éléments	Nombre`, dans
l'ordre du cours. Viser environ une énumération pour quatre questions.
Avant d'en écrire, lire l'onglet des questions (`python3 outils/cours.py lire Vragen`, s'il
existe) pour ne pas reposer une question déjà là.

## 5. Faire relire

Montrer un compte rendu court :
- onglet, chapitre, pages lues et pages manquantes ;
- les **nouveaux** mots (néerlandais → français, page), en tableau compact ;
- le nombre de mots déjà présents qui recevront leur page ;
- les mots écartés car déjà dans un autre chapitre ;
- les doutes (lecture incertaine, traduction à vérifier) ;
- les **questions** proposées (question → réponse, page), en liste compacte ; les leurres
  restent dans le TSV, sauf si l'utilisateur veut les voir.

Appliquer les corrections demandées dans le TSV. N'envoyer **qu'après accord explicite**.

## 6. Envoyer

```sh
python3 outils/cours.py envoyer "<fichier.tsv>" --onglet "<onglet>" --essai   # vérifier
python3 outils/cours.py envoyer "<fichier.tsv>" --onglet "<onglet>"
python3 outils/cours.py envoyer "<fichier - questions.tsv>" --onglet Vragen   # (--essai d'abord aussi)
```

Si `cours.py` dit « Pas encore configuré », renvoyer l'utilisateur au mode d'emploi en tête
de `outils/recevoir-mots.gs`. Les nouveaux mots reçoivent la date du jour (colonne « Ajouté »),
l'onglet est trié par chapitre puis par page. Rappeler que l'appli les montre dans la liste
des mots, onglet « Nouveaux », que les questions sont dans l'exercice « Questions de cours »
(et la liste des mots, onglet « Questions »).

**Ranger** ensuite dans `~/Documents/Cours Olivia/` : le PDF de `To do/` vers `<Matière>/Cours/`, ses TSV vers
`<Matière>/Tableau/` (matières : voir les dossiers existants). `To do/` ne garde que ce qui n'est pas encore envoyé.

## 7. Voix

Ne pas attendre la tâche horaire de GitHub (elle saute souvent) : créer les voix tout de suite.

```sh
python3 outils/voix.py      # relancer tant qu'il reste des « échec » (403 : trop de demandes d'un coup)
git add public/audio
git commit -m "Voix des nouveaux mots du tableau (<onglet> : <chapitre>)"
git pull --rebase origin main && git push origin HEAD:main
```

Le push relance la publication (onglet *Actions* → *Publier*, quelques minutes) : la suivre
avec l'API GitHub (`curl -s https://api.github.com/repos/ici-be/VF/actions/runs?per_page=1`)
jusqu'à `completed success`, puis dire à l'utilisateur que les voix sont en ligne (recharger
l'appli). Si `voix.py` échoue entièrement, le dire : les mots restent lus par la voix du
navigateur en attendant la tâche horaire.

## 8. Matière en français (Français, Religion, Mathématiques)

L'appli sait que **Français**, **Religion** et **Mathématiques** sont en français (et tout onglet nommé « FR … ») :
voix française, correction en français, exercices adaptés (Questions de cours, Définitions,
Textes à trous, Défilement, Mots croisés ; pas de traduction ni de de/het). Différences :

- **Onglet** : `Français`, `Religion`, `Mathématiques` (s'il n'existe pas encore, `--creer` le crée au premier
  envoi de mots, avec les colonnes `Chapitre Page Mot Définition Exemple Remarque Ajouté`).
  Les questions vont toujours dans `Vragen`, avec Matière = `Français` ou `Religion` ; une
  matière peut n'avoir que des questions (pas d'onglet de mots).
- **Chapitre** : comme dans le cours (`1. Les figures de style`), en français.
- **Mots** : les notions à connaître (termes définis, mots en gras : `métaphore`, `parabole`,
  `alliance`), pas le vocabulaire courant. **Mot** : forme de base, sans article (sauf s'il fait
  partie du terme : `l'Ancien Testament`) ; **Définition** (obligatoire : elle tient lieu de
  traduction et sert de réponse) : reprise du cours, courte, avec majuscule, sans point final ;
  **Exemple** : une phrase du cours avec le mot entre crochets ; pas de Dét. ni de Français.
  TSV : `Page	Mot	Définition	Exemple	Remarque	Chapitre`.
- **Questions** : en français, comme un professeur les poserait (`Qu'est-ce qu'… ?`,
  `Pourquoi … ?`, `Cite trois …`), avec l'espace français avant `?` ; réponses avec les mots
  du cours ; leurres, énumérations et phrases à compléter `___` comme en néerlandais.
- **Mathématiques** : la multiplication s'écrit toujours `×`, même si le cours écrit `·`
  (`2 × 2 × 2`, `6 × n`) ; les exposants en exposant Unicode (`10³`, `2⁴`).
- **Envoyer** :

```sh
python3 outils/cours.py envoyer "<fichier.tsv>" --onglet "Français" --creer --essai
python3 outils/cours.py envoyer "<fichier.tsv>" --onglet "Français" --creer
python3 outils/cours.py envoyer "<fichier - questions.tsv>" --onglet Vragen
```

Puis les voix (section 7) : `voix.py` lit ces mots et questions avec la voix française.

**Géométrie** : les notions qui se dessinent (droites, angles, constructions) ont un petit dessin,
montré dans la liste des mots et l'exercice Définitions. Pour un nouveau chapitre de géométrie,
proposer des dessins dans `outils/dessins.py` (clé = le mot exact du tableau), relancer le script,
vérifier dans l'appli, puis commit et push.
