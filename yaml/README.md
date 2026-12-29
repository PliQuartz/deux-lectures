# YAML · Six clés, quatre libellés perdus

[Français](#fr) · [English · Six keys, four lost labels](#en) · [Sources](#sources)

## FR

**Quels libellés reste-t-il possible de récupérer ?** Lisez [X.yaml](X.yaml) et [Y.yaml](Y.yaml) comme du texte. Pour chaque fichier, recopiez la valeur écrite après `decline:` sous `en`, puis la clé devant « Non » sous `fr`. Pour retrouver `On`, `Off`, `Yes` et `No` avec cette casse, quel export garderiez-vous ? Notez votre choix.

**Puis vérifiez les types après lecture.** À quelles étapes les quatre libellés restent-ils du texte ? Dans chaque étape, distinguez la clé booléenne `false` qui doit donner « Test échoué » de la clé texte `'no'` qui doit donner « Non ». Depuis une copie neuve des sept fichiers avec les [deux sources décompressées](#sources), lancez le test hors ligne.

```sh
python -I -S -B -X utf8 essai.py fr
```

## EN

**Which export would you keep to recover the four button labels without retyping them?** Read [X.yaml](X.yaml) and [Y.yaml](Y.yaml) as plain text. Look for `On`, `Off`, `Yes` and `No` with that exact capitalization. For each file, copy the value printed after `decline:` under `en` and the key printed beside “Non” under `fr`. Write down your choice.

**Then check the types.** Which steps keep all four labels as strings? Under `fr`, check that the boolean key `false` gives “Test échoué” and the string key `'no'` gives “Non”. In a fresh copy of all seven files with the [two source archives unpacked](#sources), run the offline check.

```sh
python -I -S -B -X utf8 essai.py en
```

<details>
<summary>Vérifier son choix · Check your answer</summary>

**Y.yaml → CoreLoader → yaml.safe_dump → yaml.safe_load · 12/12**

| Étape · Step | FR · clés / keys | `fr[False]` | `fr['no']` | EN · clés / keys | `en['decline']` | EN · valeurs bool / bool values |
| --- | ---: | --- | --- | ---: | --- | ---: |
| A · [pupitre.yaml](pupitre.yaml) | 6 | Test échoué | Non | 6 | `'No'` | 0 |
| B · Y → `CoreLoader` | 6 | Test échoué | Non | 6 | `'No'` | 0 |
| C · Y → `safe_load` | 2 | Non | absente · missing | 6 | `false` | 4 |
| D · C → `safe_dump` → X | 2 | Non | absente · missing | 6 | `false` | 4 |
| E · B → `safe_dump` → `safe_load` | 6 | Test échoué | Non | 6 | `'No'` | 0 |

**FR** · La source A a déjà les guillemets utiles. `CoreDumper` les retire dans le premier export Y. B et C lisent **les mêmes octets**. En C, `false`, `off` et `no` deviennent une seule clé. La dernière valeur, « Non », l’emporte. Même collision pour `true`, `on` et `yes`. En anglais, quatre **valeurs** changent de type.

Si Y existe encore, relisez-le avec `CoreLoader` puis écrivez avec `yaml.safe_dump`. Contrôlez chaque clé, chaque valeur et leurs types chez le destinataire. Avec X seul, il faut une autre source ou ressaisir les libellés. `'No'` et `'NO'` produisent exactement le même D, `decline: false`.

**EN** · A already quotes the ambiguous text. `CoreDumper` drops the quotes in the first export Y. B and C read **the same bytes**. At C, `false`, `off` and `no` collapse into one key. The last value, “Non”, wins. The same happens to `true`, `on` and `yes`. In English, four **values** change type.

If you still have Y, read it with `CoreLoader` and write with `yaml.safe_dump`. Check every key, value and type with the receiving reader. With X alone, find another source or retype the labels. Both `'No'` and `'NO'` produce the same D, `decline: false`.

</details>

**Limite · Limit** — Pour `son: off`, `safe_load` donne le booléen faux et `CoreLoader` le texte « off ». / For `son: off`, `safe_load` returns boolean false and `CoreLoader` returns the string “off”.

Avec les deux lecteurs · With both readers — `son: false` → booléen / boolean · `son: 'off'` → texte / string.

## Aller-retour · Round trip

[Les deux casiers](../casiers.html) · [Two lockers](../casiers.html) · [RELAIS.md](RELAIS.md)

Dans le même dossier préparé pour `essai.py`, essayez d’envoyer deux codes au second lecteur et de les récupérer. Changez le premier lecteur, puis comparez les types après chaque étape.

In the same folder prepared for `essai.py`, try sending two codes to the other reader and getting them back. Switch the first reader and compare types after each step.

```sh
python -I -S -B -X utf8 relais.py
```

## Sources

[essai.py](essai.py) · Python 3.12.14 / 3.13.2 · [PyYAML 6.0.5](https://pypi.org/project/PyYAML/6.0.5/) · [yamlcore 0.1.1](https://pypi.org/project/yamlcore/0.1.1/)

Décompressez les deux archives PyPI à côté de `essai.py` en gardant les dossiers entiers. Aucune installation. Le test réécrit X et Y séparément en mémoire, puis vérifie les douze associations. Il utilise uniquement les exemples fournis. Aucun fichier modifié. Supprimez la copie de test pour tout retirer.

Unpack both PyPI source archives next to `essai.py`, keeping the folders intact. No installation needed. The test rewrites X and Y separately in memory, then checks all twelve pairs. It uses only the supplied examples and leaves files untouched. Delete the test copy to remove it.

| Archive | Dossier · Folder |
| --- | --- |
| [pyyaml-6.0.5.tar.gz](https://files.pythonhosted.org/packages/e8/84/61687654a726c5a28b92f74c70745ee9bf769167e0222135399fe183abbe/pyyaml-6.0.5.tar.gz) | `pyyaml-6.0.5/lib/yaml/` |
| [yamlcore-0.1.1.tar.gz](https://files.pythonhosted.org/packages/f2/ff/d96b723fe194349df8547f26324146bd3f60e7c0c5ccbc39717ebb462e86/yamlcore-0.1.1.tar.gz) | `yamlcore-0.1.1/yamlcore/` |

[YAML 1.1 · bool](https://yaml.org/type/bool.html) · [YAML 1.2.2 · Core](https://yaml.org/spec/1.2.2/#1032-tag-resolution) · [PyYAML API](https://pyyaml.org/wiki/PyYAMLDocumentation)

PliQuartz · Exemple fictif original · Original fictional example
