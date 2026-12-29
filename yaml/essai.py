"""PliQuartz · Compare the two supplied YAML exports without writing any files."""
from importlib.metadata import version
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent
if sys.argv[1:] not in ([], ["fr"], ["en"]):
    sys.exit("python -I -S -B -X utf8 essai.py [fr|en]")


def text(fr, en):
    return en if sys.argv[1:] == ["en"] else fr


if sys.flags.no_site:
    sys.path.extend([str(ROOT / "pyyaml-6.0.5/lib"), str(ROOT / "yamlcore-0.1.1")])
try:
    if (version("PyYAML"), version("yamlcore")) != ("6.0.5", "0.1.1"):
        raise ImportError
    import yaml
    from yamlcore import CoreDumper, CoreLoader
except ImportError:
    sys.exit("PyYAML 6.0.5 + yamlcore 0.1.1 · " + text("Voir README.md", "See README.md"))

OPTIONS = dict(encoding="utf-8", allow_unicode=True, sort_keys=False)
WANTED = {
    "en": {True: "Test passed", False: "Test failed", "start_button": "On",
           "stop_button": "Off", "accept": "Yes", "decline": "No"},
    "fr": {True: "Test réussi", False: "Test échoué", "on": "Allumé",
           "off": "Éteint", "yes": "Oui", "no": "Non"},
}
LOST = {
    "en": {True: "Test passed", False: "Test failed", "start_button": True,
           "stop_button": False, "accept": True, "decline": False},
    "fr": {True: "Oui", False: "Non"},
}


def read(name):
    path = ROOT / name
    if path.is_symlink() or not path.is_file():
        raise OSError
    return path.read_bytes().decode("utf-8-sig").replace("\r\n", "\n").encode("utf-8")


def core(data):
    return yaml.load(data, Loader=CoreLoader)


def rewrite(data):
    # This route receives just one export. No label comes from the answer key.
    return yaml.safe_dump(core(data), **OPTIONS)


def pairs(labels):
    # Python considers True and 1 equal. Keep both types in the comparison.
    if isinstance(labels, dict):
        return {(type(k), k): (type(v), v) for k, v in labels.items()}
    return None


def same(doc, ref):
    return (isinstance(doc, dict) and doc.keys() == ref.keys()
            and all(pairs(doc[k]) == pairs(ref[k]) for k in ref))


def check(condition, step):
    if not condition:
        sys.exit(text("Résultat inattendu · ", "Unexpected result · ") + step)


def show(step, doc, expected):
    check(same(doc, expected), step)
    fr, en = doc["fr"], doc["en"]
    changed = sum(type(v) is not str for v in en.values())
    no = fr.get("no", text("absente", "missing"))
    print(f"{step}   fr {len(fr)}   false → {fr[False]:12}   'no' → {no:7}   "
          f"en {len(en)}   decline → {en['decline']!r:5}   {changed} bool")


def main():
    samples = {name: read(name) for name in ("X.yaml", "Y.yaml")}
    outputs = {name: rewrite(data) for name, data in samples.items()}
    received = {name: yaml.safe_load(data) for name, data in outputs.items()}
    winners = [name for name, doc in received.items() if same(doc, WANTED)]
    if len(winners) != 1:
        sys.exit(text(f"X / Y · {len(winners)} copies complètes. Une seule attendue.",
                      f"X / Y · {len(winners)} complete copies. Expected exactly one."))
    good = winners[0]
    other = next(name for name in samples if name != good)

    # Replay the original handoff independently, including the lossy rewrite.
    a = read("pupitre.yaml")
    check(same(yaml.safe_load(a), WANTED), "A · safe_load")
    show("A", core(a), WANTED)
    b = yaml.dump(core(a), Dumper=CoreDumper, **OPTIONS)
    check(b == samples[good], "B · " + good)
    show("B", core(b), WANTED)
    c = yaml.safe_load(b)
    show("C", c, LOST)
    d = yaml.safe_dump(c, **OPTIONS)
    check(d == samples[other] and same(core(d), LOST) and same(received[other], LOST), "D")
    show("D", yaml.safe_load(d), LOST)
    check(same(core(outputs[good]), WANTED), "E · CoreLoader")
    show("E", received[good], WANTED)

    # Two different spellings collapse to the same bytes at D.
    first = [yaml.dump({"en": {"decline": s}}, Dumper=CoreDumper, **OPTIONS) for s in ("No", "NO")]
    late = [yaml.safe_dump(yaml.safe_load(x), **OPTIONS) for x in first]
    check(late[0] == late[1] and yaml.safe_load(late[0])["en"]["decline"] is False, "No / NO · D")
    check([yaml.safe_load(rewrite(x))["en"]["decline"] for x in first] == ["No", "NO"], "No / NO · E")
    check(yaml.safe_load("son: off")["son"] is False
          and yaml.safe_load(rewrite("son: off"))["son"] == "off", "son: off")
    for load in (core, yaml.safe_load):
        check(load("son: false")["son"] is False and load("son: 'off'")["son"] == "off", "son")
    print(f"B = {good}   D = {other}   E = {good} → CoreLoader → safe_dump → safe_load")
    print(text("12/12 associations et types vérifiés.", "12/12 pairs and types verified."))
    print("No / NO → D → decline: false     son: off → safe_load → False · CoreLoader → 'off'")


if __name__ == "__main__":
    try:
        main()
    except (OSError, UnicodeError, yaml.YAMLError):
        sys.exit(text("Vérifier les trois exemples YAML.", "Check the three YAML examples."))
