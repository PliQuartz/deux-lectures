# Deux lectures · Read it twice

[Essayer en français](https://pliquartz.github.io/deux-lectures/) · [Try in English](https://pliquartz.github.io/deux-lectures/#en) · [ZIP 1.1.0](https://github.com/PliQuartz/deux-lectures/releases/download/v1.1.0/deux-lectures-1.1.0.zip) · [MIT](LICENSE)

**Le fichier s’ouvre. Avez-vous gardé les bonnes données ?**  
**The file opens. Did the data survive?**

| | Français | English |
| --- | --- | --- |
| YAML | [Quel export garde les quatre libellés du pupitre ?](https://pliquartz.github.io/deux-lectures/) | [Which export keeps the four button labels?](https://pliquartz.github.io/deux-lectures/#en) |
| YAML ↔ | [Deux codes à quatre chiffres. Les récupérerez-vous ?](https://pliquartz.github.io/deux-lectures/casiers.html) | [Can you get both four-digit codes back?](https://pliquartz.github.io/deux-lectures/casiers.html#en) |
| PNG | [Quel scan atteint 1 024 au milieu ?](https://pliquartz.github.io/deux-lectures/#png) | [Which scan reaches 1,024 in the middle?](https://pliquartz.github.io/deux-lectures/#en-png) |

## Essayer

Choisissez une réponse avant d’ouvrir le corrigé. En YAML, changez de lecteur **sans changer de fichier**. Pour les PNG, montez le seuil jusqu’à 1 029. À partir de quand les deux lectures donnent-elles de nouveau la même décision ?

Les pages montrent les relevés des scripts sans exécuter Python ni pngjs. La première recalcule la sélection des PNG. Pour un atelier hors ligne, décompressez le ZIP et ouvrez [index.html](index.html) dans un navigateur récent avec JavaScript. Tous les exercices utilisent des exemples fictifs fournis. Aucun envoi de données, compte ou stockage des choix. Actualisez pour recommencer.

## Try it

Make a prediction before opening the answer. For YAML, switch readers **without changing the file**. For PNG, move the threshold up to 1,029. When do the two readings start agreeing on which scans to keep again?

The pages show results recorded by the scripts without running Python or pngjs. The first page recalculates the PNG decisions. To work offline, extract the ZIP and open [index.html](index.html) in a recent browser with JavaScript enabled. All exercises use the supplied synthetic examples. No uploads, account or saved answers. Reload to start over.

## Les deux casiers · Two lockers

Ouvrez [casiers.html](casiers.html) puis passez à **Réception**. Changez le premier lecteur. Au **Retour**, les guillemets sont rétablis. Que manque-t-il encore ? Cochez l’option pour protéger les textes dès le premier envoi.

Open [casiers.html](casiers.html), switch to English and choose **Arrival**. Switch the first reader. At **Return** the quotes are back. What is still missing? Tick the box to quote strings from the first send.

## Reproduire · Reproduce

**1. Vérifier les exemples · Check the fixtures**  
Node.js 24 · À la racine du ZIP extrait, sans dépendance / From the extracted project folder, no dependencies

```sh
node verifier.cjs
```

Le contrôle compare les deux textes YAML à la page, vérifie les quatre trajets enregistrés et décompresse directement les trois lignes PNG. Il vérifie les décisions pour les 65 536 seuils possibles. Pour refaire les lectures avec les bibliothèques, utilisez les deux tests ci-dessous dans des copies neuves.

This checks the two YAML texts against the page, verifies all four recorded trips and decompresses all three PNG rows directly. It tests every decision across all 65,536 thresholds. To repeat the library calls, use the following checks in fresh copies.

**2. [YAML](yaml/README.md) · Python 3.12 / 3.13**  
Dans `yaml`, décompressez les [deux archives sources](yaml/README.md#sources) à côté de `essai.py`. Aucune installation. Lancez la commande depuis ce dossier.  
In `yaml`, unpack the [two source archives](yaml/README.md#sources) beside `essai.py`. No installation needed. Run the command from that folder.

```sh
python -I -S -B -X utf8 essai.py fr
python -I -S -B -X utf8 essai.py en
python -I -S -B -X utf8 relais.py
```

[Les deux casiers · Two lockers](yaml/RELAIS.md) détaille les quatre trajets, les types attendus et deux limites de la méthode. / See this guide for all four trips, the expected types and two limits of this method.

**3. [PNG](png/README.md) · Node.js 24**  
Depuis `png`, utilisez la première commande si pngjs 7.0.0 manque. Elle nécessite une connexion à npm. La seconde compare les gris bruts aux deux décodages.  
From `png`, use the first command if pngjs 7.0.0 is missing. It needs access to npm. The second compares raw samples with both decodings.

```sh
npm install --prefix . --no-save --ignore-scripts --no-audit --no-fund pngjs@7.0.0
node essai.cjs
```

<details>
<summary>Résultats attendus · Expected results</summary>

- **YAML** · Y → `CoreLoader` → `safe_dump` → `safe_load` conserve les douze associations et leurs types. Avec X seul, la casse de « No » est perdue. / Y through that chain keeps all twelve pairs and their types. X alone cannot recover the capitalization of “No”.
- **YAML ↔** · Sans protection dès l’envoi, `0019` devient l’entier `19` dans un sens. Dans l’autre, la clé texte `On` disparaît. / Without quotes from the first send, `0019` becomes the integer `19` one way. The other way, the string key `On` disappears.
- **PNG** · À 1 024, seul S convient. Entre 1 025 et 1 028 inclus, les deux scans opaques sont acceptés à tort après arrondi. Le centre transparent de T est exclu à tous les seuils. / At 1,024 only S qualifies. From 1,025 through 1,028, rounding wrongly admits both opaque scans. The transparent middle pixel in T is excluded at every threshold.

</details>

Ces tests portent sur ces fichiers et ces versions. Les dépendances sont à obtenir séparément. Une fois préparés, les tests fonctionnent hors ligne. Supprimez la copie de travail pour retirer les fichiers locaux de l’exercice.

The tests cover these files and versions. Dependencies are obtained separately. Once prepared, the tests work offline. Delete the working copy to remove the local exercise files.

## Participer · Contribute

[Signaler un écart · Report a discrepancy](https://github.com/PliQuartz/deux-lectures/issues)

Donnez la version du lecteur, le fichier témoin, le type ou la valeur attendue et le résultat obtenu. Pour proposer une modification, ajoutez un exemple fictif minimal et relancez les contrôles concernés. Évitez les fichiers personnels.

Include the reader version, sample name, expected type or value and actual result. For a change, add a small synthetic example and rerun the affected checks. Leave out private files.

PliQuartz · [Licence MIT](LICENSE)
