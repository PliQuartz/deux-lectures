# YAML · D’un lecteur à l’autre / Between readers

**FR** · La touche `"On"` et le résultat booléen `true` ouvrent deux casiers. Après un enregistrement par chaque outil, le suivant retrouve-t-il les deux codes à quatre chiffres ?

**EN** · The `"On"` button and the Boolean result `true` open different lockers. After each tool saves the file, does the next one still see both four-digit codes?

```yaml
"On": "0019"
true: "0017"
copies: 1
```

Python 3.12.14 / 3.13.2 · [PyYAML 6.0.5][p] · [yamlcore 0.1.1][c]

Décompressez les deux archives à côté de [relais.py](relais.py). Lancez le test dans ce dossier. Tout se passe en mémoire.

Unpack both archives next to [relais.py](relais.py). Run the test in that folder. It uses only in-memory examples.

```sh
python -I -S -B -X utf8 relais.py
```

| Écriture → lecture / Write → read | Perte / Loss |
| --- | --- |
| `safe_dump` → `CoreLoader` | `"0019"` → `19` (entier / integer) |
| `CoreDumper` → `safe_load` | `"On"` + `true` → `true` (3 clés → 2 / 3 keys → 2) |

## FR

Chaque outil relit sa propre sortie sans voir la perte. Repartez de la source intacte et vérifiez les types dans `data`. **À chaque réécriture**, même après `CoreLoader`, utilisez

```python
text = yaml.safe_dump(data, default_style='"')
```

Gardez les balises `!!bool` et `!!int`. Les deux lignes `OK 3/3` confirment les trois clés, leurs valeurs et leurs types à l’aller et au retour. Ajouter les guillemets après la perte ne rétablit ni les zéros ni la clé disparue.

- Pour une date en texte, écrivez `day: "2026-12-29"` dès le départ. Sans guillemets, `safe_load` crée une date dont la réécriture porte la balise `!!timestamp`. `CoreLoader` la refuse.
- Employées ensemble comme clés, `true` et `1` fusionnent chez `safe_load`. `CoreLoader` refuse le doublon.

## EN

Each tool can read its own output without seeing the loss. Start from the intact source and check the types in `data`. **Every time you save**, even after `CoreLoader`, use

```python
text = yaml.safe_dump(data, default_style='"')
```

Keep the `!!bool` and `!!int` tags. Both `OK 3/3` lines confirm that all three keys, their values and their types survive each round trip. Quoting too late cannot restore leading zeros or a missing key.

- For a date string, start with `day: "2026-12-29"`. Without quotes, `safe_load` creates a date. The next write adds `!!timestamp`, which `CoreLoader` rejects.
- As keys in the same mapping, `true` and `1` merge in `safe_load`. `CoreLoader` rejects the duplicate.

[p]: https://files.pythonhosted.org/packages/e8/84/61687654a726c5a28b92f74c70745ee9bf769167e0222135399fe183abbe/pyyaml-6.0.5.tar.gz
[c]: https://files.pythonhosted.org/packages/f2/ff/d96b723fe194349df8547f26324146bd3f60e7c0c5ccbc39717ebb462e86/yamlcore-0.1.1.tar.gz
