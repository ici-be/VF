# Woordjes

Application de révision du vocabulaire néerlandais et des cours d'immersion
(histoire, géographie, biologie…). Les mots viennent du tableau Google Sheets :
chaque onglet est une matière.

## Le tableau

Colonnes reconnues par leur nom (l'ordre n'a pas d'importance) :

| Colonne | Contenu |
|---|---|
| Néerlandais | le mot (obligatoire) |
| Dét. | `de` ou `het` pour les noms |
| Français | la traduction (obligatoire) ; variantes séparées par `,` ou `/`, précisions entre parenthèses |
| Définition | la définition en néerlandais |
| Exemple | une phrase ; la partie à trouver dans les textes à trous va entre crochets : `Het bevolkingsaantal [neemt af]` |
| Remarque | le reste : pluriel, synonyme, contraire, forme… Les synonymes écrits « Synoniem: a, b » (ou « Synonyme : a ») sont acceptés comme réponse juste (Écrit, Oral, Définitions), avec le mot du cours rappelé |
| Chapitre | le chapitre (vide = « Sans chapitre ») |
| Page | la page du cours : quand un seul chapitre est choisi, l'accueil permet de ne réviser que certaines pages (« Pages 5 à 12 », pour une interro sur une partie du chapitre ; les mots sans page en sont exclus) |
| Ajouté | la date d'ajout par `/cours` (AAAA-MM-JJ) : les mots de la date la plus récente sont les « Nouveaux » de l'appli |

Les **questions de cours** sont dans l'onglet « Vragen » (créé par `/cours`) : colonnes
Matière (le nom exact de l'onglet des mots), Chapitre, Page, Question, Réponse, Leurres
(trois mauvaises réponses séparées par `|`, pour le choix parmi 4), Éléments et Nombre
(pour les énumérations : `Titel | Oriëntatie | Legende | Schaal`, variantes séparées par
`/`, et combien en donner si la question en demande moins), Interro (l'interro d'où vient
la question, remplie par `/interro`) et Ajouté. Une **phrase à compléter** s'écrit avec `___` à
la place du trou dans « Question », le mot attendu dans « Réponse » : l'élève l'écrit, et
l'orthographe compte (une lettre de travers = « presque »). Elles servent
à l'exercice « Questions de cours » et à l'onglet « Questions » de la liste des mots.
Celles de **Nederlands** mêlent les deux langues : l'exercice ne les lit pas à voix haute.
Le bouton **Interro** de l'accueil (ou de cet onglet) imprime une **feuille d'interro** : les questions numérotées avec des
lignes pour répondre à la main (selon la longueur de la réponse, une par élément pour les
énumérations), puis les réponses sur une page à part.

Un nouvel onglet avec ces colonnes devient automatiquement une nouvelle matière.
Son icône est choisie d'après son nom (🏛️ Geschiedenis, 🌍 Aardrijkskunde, 🌱 Biologie,
📐 Wiskunde…, 🧪 Chemie, 📚 sinon) ; pour en imposer une, commencer le nom de l'onglet par un
emoji, par exemple « 🦖 NW Biologie ».
Un onglet **Chemie** (ou « NW Chemie ») est un cours d'immersion de plus, avec Marie Curie pour mascotte
(fiole de radium, test à la flamme).
Les changements du tableau apparaissent au prochain lancement de l'appli.

## Ajouter un cours

1. Scanner le chapitre en PDF (300 dpi, couleur), nommé par exemple
   `Aardrijkskunde - 3. Klimaat.pdf`, dans un dossier hors du dépôt.
2. Dans ce dossier, lancer `claude` puis `/cours ~/Documents/Cours/Aardrijkskunde - 3. Klimaat.pdf`.
   Claude lit les pages, compare avec le tableau et propose les mots (gras, définitions,
   mots fréquents) avec chapitre et page, ainsi que des questions de cours avec leur réponse ;
   les propositions sont aussi enregistrées en `.tsv` à côté du PDF.
3. Après relecture et accord, il les envoie : les nouveaux mots arrivent dans l'onglet avec
   la date du jour (colonne « Ajouté »), et l'onglet est trié par chapitre puis par page.
   Dans l'appli, la liste des mots les montre dans l'onglet **Nouveaux** (leur nombre
   reste deux semaines dans le menu : sur « Mots » à l'ordinateur, bouton « Nouveaux » au téléphone).

Installation de l'envoi (une fois) : voir l'en-tête de `outils/recevoir-mots.gs`, puis
`python3 outils/cours.py configurer <URL> <clé>`.

## Leçons animées

Certains chapitres ont une **leçon animée et racontée** (en néerlandais de Belgique), faite avec le skill `/papermorph`.
Elle se lance depuis l'accueil, sous les chapitres de la matière (bouton « Leçon animée »). Les leçons sont dans
`public/lecons/<livre>/chNN/` et listées dans `src/data/lecons.json` ; le détail pour en créer d'autres est dans `CLAUDE.md`.

## Matières en français

**Français**, **Religion** et **Mathématiques** (et tout onglet dont le nom commence par « FR ») sont des cours
en français, pas en immersion : leurs mots et questions sont lus avec la voix française et
corrigés en français, sans traduction.
- Onglet des mots : colonnes **Mot** et **Définition** (la définition tient lieu de
  traduction), plus Exemple, Remarque, Chapitre, Page comme ailleurs.
- Questions : dans « Vragen », avec Matière = `Français`, `Religion` ou `Mathématiques`. Une matière peut
  n'avoir que des questions, sans onglet de mots.
- Exercices : Questions de cours, Définitions, Textes à trous, Défilement (le mot, puis sa
  définition) et Mots croisés. Les exercices de traduction et de néerlandais (QCM, Écrit,
  Dictée, de/het, Oral…) n'en prennent pas les mots.

## Traductions au survol

Dans les questions de cours et les définitions (exercices et liste), les mots néerlandais qui
sont dans le tableau sont soulignés d'un pointillé discret : au survol (ou en touchant le mot
sur téléphone), leur traduction s'affiche. Les expressions de plusieurs mots passent d'abord
(« klassieke oudheid »), les pluriels simples sont reconnus (« eeuwen », « dynastieën »), et le
mot à trouver n'est jamais traduit.

## Fiche théorie (PDF d'une page)

Dans Claude Code, `/theorie <matière> <chapitre>` : une page A4 de synthèse, avec des schémas (arbre de
décision, cycle, niveaux…), peu de mots, le néerlandais en gras et le français dessous. Un script par fiche
dans `outils/theorie/` (briques communes : `fiche.py`, modèle : `ad_fontes.py`) ; le PDF va dans
`~/Documents/Cours Olivia/<Matière>/Fiches/`.

## Le dossier des cours

`~/Documents/Cours Olivia/` : un dossier par matière (`Nederlands`, `Geschiedenis`, `Chemie`, `Maths`…), et dedans
- entrées : `Cours/` (cours scannés), `Toets/` (interros corrigées scannées) ;
- sorties : `Tableau/` (TSV envoyés au tableau), `Fiches/` (fiches théorie), `Oefentoetsen/` (interros blanches et corrigés).

`To do/` : les scans pas encore dans l'appli, avec leurs TSV à relire. Une fois envoyés, le PDF va dans
`<Matière>/Cours/` (ou `Toets/`) et les TSV dans `<Matière>/Tableau/`.

## Ajouter une interro

Dans Claude Code, `/interro` suivi du PDF d'une interro corrigée scannée : les questions sont
reprises dans le style du professeur (phrases à compléter, tableaux, cases à cocher), avec la
bonne réponse (correction du professeur ou cours), et une vingtaine de questions du même style
sur le reste du chapitre, pour des interros blanches. Elles vont dans l'onglet « Vragen ».

Les **erreurs de l'élève** vont dans la colonne **Raté** (ce qu'il avait écrit, « — » s'il n'a
rien écrit ; la même colonne existe pour les mots d'une interro de vocabulaire, avec Interro).
À l'ouverture, si un prénom est choisi sur l'appareil, l'appli compte chaque erreur comme une réponse
fausse du jour de l'interro (une seule fois par appareil ; si la question a été réussie dans l'appli depuis, rien ne change) :
elle apparaît dans **À revoir**, qui montre les mots et les questions de cours, avec ce que
l'élève avait écrit, et un bouton pour s'entraîner sur les questions ratées. Ni nom ni note
ne vont dans le tableau.

## Réviser aujourd'hui, suivi, récompenses

- **Réviser aujourd'hui** (bouton de l'accueil) : une séance courte, toutes matières confondues, avec
  les erreurs récentes puis ce dont la date de révision est arrivée (boîtes de Leitner), une
  vingtaine de cartes au plus. Chaque carte a son exercice : questions de cours, définitions
  (matières en français), QCM puis Écrit quand le mot est mieux connu (néerlandais). Un mot ne monte de boîte que si
  sa date de révision est arrivée : « su » demande trois bonnes réponses à des jours différents.
- **Interro le…** (accueil, sous les pages, quand un seul chapitre est choisi) : avec la date d'une interro,
  « Réviser aujourd'hui » fait découvrir chaque jour une part du chapitre (ou des pages choisies) jusqu'à
  l'avant-veille, et redonne le reste quand sa date de révision arrive. La date reste sur l'appareil.
- **Suivi** (bouton de l'accueil) : régularité (série de jours, record, calendrier des cinq
  dernières semaines ; un jour compte à partir de 10 réponses), récompenses, ce qui est su par
  matière et par chapitre, erreurs qui reviennent, et le **lien de transfert** pour réunir la
  progression de deux appareils (rien ne passe par le tableau ; pour chaque mot, la plus récente
  l'emporte).
- **Parents** (bouton en haut de Suivi, ou l'adresse `https://ici.be/VF/#parents`) : les résultats de l'enfant en mémoire (le dernier
  consulté sur l'appareil, sinon son utilisateur), ou d'un prénom à taper :
  sa dernière utilisation, ses exercices avec leurs résultats (7 jours, 30 jours ou tout, puis jour par jour)
  et ce qui reste à revoir. Rien n'est modifié et l'appareil du parent ne change pas d'utilisateur. Il faut que
  l'enfant ait choisi ce prénom sur ses appareils. Pas de mot de passe : qui connaît le prénom voit la page. Le
  lien `…/#parents=Emma` l'ouvre directement. Les compteurs par exercice voyagent dans le journal de la
  progression (`src/lib/progression.ts`), sans changement au script du tableau.
- **Récompenses** : une surprise de mascotte de plus à 3, 7, 14 et 30 jours de révision d'affilée
  (confettis, feu d'artifice, couronne, arc-en-ciel de trèfles), annoncée sur l'accueil et acquise
  pour de bon.

## Exercices fabriqués par l'appli

Sans fin, une question nouvelle à chaque carte ; chacun ajoute un chapitre à sa matière et
n'apparaît que si elle est choisie :
- **Eeuwen** (Geschiedenis, en néerlandais) : une année → son siècle ou son tijdvak, un siècle →
  ses années, avec les pièges classiques (le siècle d'à côté, « v.C. » oublié) et le calcul expliqué ;
- **Calcul mental** (Mathématiques) : priorité des opérations, parenthèses, distributivité (réponse
  écrite), coder, décoder, propriétés (choix parmi 4) ;
- **Natures des mots** (Français) : la nature du mot souligné dans une phrase, et le test du cours
  (les phrases sont dans `src/data/natures.json`).
- **Woordvolgorde** (Nederlands, ch. 10) : remettre les zinsdelen dans l'ordre en les touchant (ou au clavier :
  1 à 9, Retour arrière, Entrée). Plusieurs ordres sont acceptés quand le néerlandais le permet (« Morgen ontmoet ik
  Jan », « Ik ontmoet Jan morgen ») ; une erreur donne la règle du cours (inversie, PV en 2e place, TeMPo, « naar »
  jamais en tête, 2de deel achteraan). Neuf cartes : PV et onderwerp, inversie, TeMPo, werkwoordgroep, vragen,
  aanvullen (exercice I), vertalen (exercice II), welke zin is juist? (want, maar, ja, neen) et les phrases du livre
  (p. 31-36) ; `src/lib/woordvolgorde.ts`.
- **Meervoud** (Nederlands, ch. 11) : mettre au pluriel des mots et des phrases toujours nouveaux, en choisissant ou en
  écrivant, avec la règle du cours en néerlandais et en français. Dix cartes : + en (spellingregels), + s, + 's,
  f → ven / s → zen (alleen na lange klanken, et bus → bussen), -um → a of s, onregelmatig, welke regel?, de / deze / die,
  zinnen (lidwoord, naamwoord, persoonsvorm) et les mots et phrases du livre (p. 37-40) ; `src/lib/meervoud.ts`.
- **Bronnen** (Geschiedenis, ch. 2 « Ad fontes! », p. 39-53) : une source à classer, puis la justification à choisir
  (« Waarom? Leg uit! ») ; il faut les deux justes. Huit cartes : geschreven of ongeschreven, publiek of privé, officieel
  of niet-officieel, welke ongeschreven bron (archeologisch, beeld, iconografisch, audiovisueel, mondeling), « wees
  volledig », primair / secundair / historisch werk (sources du cours, puis sources aux dates toujours nouvelles) et les
  sources du livre telles que corrigées dans le cahier ; `src/lib/bronnen.ts`.

## Vérifier et nettoyer le tableau

`python3 outils/verifier.py` liste ce qui cloche : cases changées en date par Sheets, doublons,
lignes ignorées ou vidées, mots sans page, leurres manquants, réponses qui se repèrent à leur
longueur, énumérations incohérentes. Ensuite `cours.py corriger`, et
`cours.py supprimer [lignes.tsv] --onglet … [--vides]` pour retirer des lignes (ou les lignes vidées).

## Signaler une erreur

Un petit drapeau gris (dans la barre d'un exercice, et au survol d'une ligne de la liste des mots)
ouvre une fenêtre pour signaler une question ou un mot qui paraît faux : raisons à cocher et
commentaire facultatif. Le signalement arrive dans l'onglet **« Signalements »** du tableau (sans
réseau, il attend sur l'appareil). Le script du tableau n'accepte sans clé que cette action-là,
limitée (textes coupés, dix par minute et par appareil). Dans Claude Code, `/signalements` les
vérifie dans le cours, propose les corrections, les applique après accord
(`cours.py corriger`) et marque les signalements traités (`cours.py traiter`).

## Partager des réglages

L'icône 🔗 discrète à côté du nom de l'exercice, sur l'accueil, copie un **lien court**
(`https://ici.be/VF/z/G8T9`) vers les réglages en cours (matières, chapitres, pages, exercice,
sens, nombre de mots, réponse, voix…). Qui l'ouvre arrive sur l'accueil (sur téléphone, sur l'écran de l'exercice) avec ces réglages, qui
restent ensuite les siens. Le script du tableau garde le lien long (`#r=…`) un peu plus d'un mois
sous ce code ; sans réseau (ou script pas encore redéployé), c'est le lien long qui est copié.
Le lien de transfert de Suivi est raccourci de la même façon.

## Utilisateurs

Le bouton rond à côté du son, sur l'accueil, montre l'initiale de l'utilisateur (une silhouette
s'il n'y en a pas). Un utilisateur, c'est un prénom, sans mot de passe : ses exercices le suivent
sur chaque appareil où ce prénom a été choisi en dernier. Le lien `https://ici.be/VF/u/Emma`
choisit Emma sur l'appareil qui l'ouvre et mène à l'accueil.
- Premier prénom choisi sur un appareil : ce qui y a déjà été fait lui est attribué.
- Changer de prénom (dans la fenêtre du bouton) : l'appareil prend l'historique du nouveau prénom,
  ou repart de zéro si le prénom est nouveau ; celui de l'ancien reste gardé à son nom.
- La progression part vers le script du tableau (au lancement, 20 s après des réponses, quand
  l'appli passe en arrière-plan ou revient), qui la réunit avec celle des autres appareils : pour
  chaque mot, la plus récente l'emporte.

Liens courts et utilisateurs sont rangés dans un **classeur privé à part**, « Woordjes — liens
courts et utilisateurs », créé par le script dans le Drive au premier usage (onglets Liens et
Utilisateurs) : le tableau des mots est public et l'appli le télécharge en entier, les prénoms et les
progressions n'y vont pas. GitHub Pages ne connaissant que des fichiers, `public/404.html` (et
`index.html`, pour l'appli installée) change `…/z/G8T9` en `…/#z=G8T9` et `…/u/Emma` en
`…/#u=Emma`, que l'appli traite.

## Installer

Adresse : **https://ici-be.github.io/VF/**

- **Laptop Fedora** : installer Google Chrome (`sudo dnf install google-chrome-stable`
  après avoir activé le dépôt Google dans *Logiciels*), puis copier l'icône :
  ```sh
  curl -o ~/Bureau/vocabulaire-nl.desktop https://raw.githubusercontent.com/ici-be/VF/main/outils/vocabulaire-nl.desktop
  mkdir -p ~/.local/share/icons && curl -o ~/.local/share/icons/vocabulaire-nl.png https://ici-be.github.io/VF/icon-512.png
  chmod +x ~/Bureau/vocabulaire-nl.desktop
  ```
  (ou, dans Chrome, menu ⋮ → *Caster, enregistrer et partager* → *Installer la page en tant qu'application*).
- **Android** : ouvrir l'adresse dans Chrome, menu ⋮ → *Ajouter à l'écran d'accueil* → *Installer*.

La progression et les réglages sont enregistrés sur chaque appareil séparément ; avec un utilisateur, la progression le suit d'un appareil à l'autre.

## Développer

```sh
npm install
npm run dev      # appli sur http://localhost:5173, rechargée à chaque modification
npm test         # tests (correction, tableau, écrans) ; GitHub les lance aussi sur chaque branche
npm run build    # version finale dans dist/
```

## Le chapitre Conjugaison

Il ne vient pas du tableau : `outils/conjugaisons.ts` contient les 50 verbes les plus
courants (traduction, formes irrégulières) et les règles des verbes réguliers, et écrit
`src/data/conjugaisons.json` (4 temps : présent, imparfait, passé composé, futur ; forme
interrogative). L'appli l'ajoute comme chapitre « Conjugaison » à la matière Nederlands.
Pour ajouter ou corriger un verbe : modifier `outils/conjugaisons.ts`, puis

```sh
node --experimental-strip-types outils/conjugaisons.ts
npm test                 # tests/conjugaisons.test.ts vérifie des formes connues
python3 outils/voix.py   # voix des nouvelles formes
```

## Le chapitre Getallen

Lui non plus ne vient pas du tableau : `src/data/getallen.json` contient les mots de base
des nombres (nul à twintig, les dizaines, honderd, duizend, miljoen), avec leurs pièges en
remarque. L'appli l'ajoute comme chapitre « Getallen » à la matière Nederlands. L'exercice
« Nombres » tire pour chaque mot un nombre où on l'entend (tachtig → 483, 85 120…), jusqu'à
deux millions, à écrire en lettres ou en chiffres. L'orthographe suit la Taalunie
(`src/lib/getallen.ts`) : tout attaché jusqu'à mille, une espace après duizend et autour de
miljoen ; les espaces ne comptent pas à la correction, le tréma (tweeëntwintig) si. Ces
nombres-là ne sont pas lus à voix haute ; après une erreur en lettres, l'exercice montre
le nombre décomposé et la règle.

## Les voix

Les mots sont lus par des voix belges (edge-tts : `nl-BE-DenaNeural`, `fr-BE-CharlineNeural`),
préparées en mp3 par `outils/voix.py` dans `public/audio/`. Depuis octobre 2026, le serveur
de voix de Microsoft refuse les serveurs de GitHub (erreur 403) : le script est lancé sur
l'ordinateur avant chaque commit, et les nouvelles voix partent avec le push. GitHub essaie
encore une fois par jour (au cas où Microsoft les accepterait de nouveau) ; un échec ne bloque
pas la publication. En attendant sa voix, un mot est lu par la voix du navigateur. Pour changer de voix : `VOIX` et `VITESSE` dans
`outils/voix.py` **et** dans `src/lib/voix.ts` (le test `tests/voix.test.ts` vérifie
qu'ils calculent les mêmes noms de fichiers).

## Mettre à jour l'appli

`git push` suffit : GitHub compile, teste et publie (onglet *Actions* du dépôt).
Les appareils reçoivent la nouvelle version au lancement suivant.

## Organisation

- `src/lib/` : la logique sans interface (lecture du tableau, correction, progression, séries)
- `src/ui/` : les écrans (accueil, exercices, fin, liste)
- `src/ecrans.css` : l'aspect de l'accueil, de l'exercice et du bilan (une couleur par matière, `--bord` foncée et
  `--teinte` pâle, définies dans `src/style.css` ; le jaune `--flamme` pour l'action principale). Sous 1000 px de large,
  l'accueil est en deux temps : la matière, puis l'exercice et les chapitres
- `outils/voix.py` : prépare les voix (mp3)
- `outils/dessins.py` : les dessins des définitions de géométrie (`src/data/dessins.json`), montrés dans la liste des mots et l'exercice Définitions
- `outils/ajouter-definitions.gs` : script ponctuel pour le tableau (colonnes Définition / Exemple)
