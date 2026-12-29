"""PliQuartz · Two readers, two locker codes. In-memory example only."""
from datetime import date
from importlib.metadata import version
from pathlib import Path
import sys

if sys.argv[1:]:
    sys.exit("python -I -S -B -X utf8 relais.py")

here = Path(__file__).resolve().parent
sys.path.extend([str(here / "pyyaml-6.0.5/lib"), str(here / "yamlcore-0.1.1")])
try:
    if (version("PyYAML"), version("yamlcore")) != ("6.0.5", "0.1.1"):
        raise ImportError
    import yaml
    from yamlcore import CoreDumper, CoreLoader
except ImportError:
    sys.exit("PyYAML 6.0.5 + yamlcore 0.1.1 · RELAIS.md")

source = b'''"On": "0019"
true: "0017"
copies: 1
'''
wanted = {"On": "0019", True: "0017", "copies": 1}


def core(data):
    return yaml.load(data, Loader=CoreLoader)


def send(data):
    return yaml.safe_dump(data, default_style='"').encode("utf-8")


def check(actual, expected):
    # Compare flat mappings by key, value and exact type. True == 1 in Python.
    def pairs(doc):
        return {(type(k), k): (type(v), v) for k, v in doc.items()}

    if pairs(actual) != pairs(expected):
        raise AssertionError((actual, expected))


def round_trip(data, expected):
    for read, receive in ((yaml.safe_load, core), (core, yaml.safe_load)):
        first = read(data)
        check(first, expected)
        second = receive(send(first))
        check(second, expected)
        check(read(send(second)), expected)


def rejected(data, reason):
    try:
        core(data)
    except yaml.constructor.ConstructorError as error:
        if reason in error.problem:
            return
        raise
    raise AssertionError(reason)


# Each writer can read its own output. What reaches the other reader?
plain = yaml.safe_dump(yaml.safe_load(source)).encode("utf-8")
other = yaml.dump(core(source), Dumper=CoreDumper).encode("utf-8")
check(yaml.safe_load(plain), wanted)
check(core(other), wanted)
for route, received, loss in (
    ("safe_dump -> CoreLoader", core(plain), {"On": 19, True: "0017", "copies": 1}),
    ("CoreDumper -> safe_load", yaml.safe_load(other), {True: "0017", "copies": 1}),
):
    check(received, loss)
    check(yaml.safe_load(send(received)), loss)
    check(core(send(received)), loss)
    print("PERTE / LOSS", route, received)

round_trip(source, wanted)
print("\ndefault_style\n" + send(yaml.safe_load(source)).decode("utf-8"))
print("OK 3/3  safe_load -> CoreLoader -> safe_load")
print("OK 3/3  CoreLoader -> safe_load -> CoreLoader")

# Limits: a date already parsed as a date, and colliding dictionary keys.
day = yaml.safe_load(b"day: 2026-12-29")
check(day, {"day": date(2026, 12, 29)})
check(core(b"day: 2026-12-29"), {"day": "2026-12-29"})
rejected(send(day), "timestamp")
round_trip(b'day: "2026-12-29"', {"day": "2026-12-29"})
collision = b"true: a\n1: b\n"
check(yaml.safe_load(collision), {True: "b"})
rejected(collision, "duplicate key")
print("Refus attendus / Expected rejections  CoreLoader  !!timestamp  |  true / 1")
