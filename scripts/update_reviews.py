"""Collect review and comparison links for the cars in the GearStories showroom.

Reads the public RSS feeds of leading Indian auto publishers, keeps stories whose
title reads as a review, first drive, long-term report or comparison, matches them
to showroom cars by name, and merges them into data/reviews.json (newest 6 per car,
nothing older than two years). Only the publisher's own title, date and link are
kept: no review text is copied. Uses only the Python standard library.

The reviewer points shown on the site ("Reviewers say") are kept separately in
data/review-notes.json, written in GearStories' own words by the daily review run.
"""
import json
import re
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from update_news import fetch, parse_date, IST, BIKE, SKIP_URL  # noqa: E402
from html import unescape  # noqa: E402
import xml.etree.ElementTree as ET  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "reviews.json"
FINDER = ROOT / "data" / "finder.json"
KEEP = 6
MAX_AGE = timedelta(days=730)

FEEDS = [
    ("Autocar India", ["https://www.autocarindia.com/rss/car-reviews"]),
    ("Autocar India", ["https://www.autocarindia.com/rss/car-first-drives"]),
    ("Autocar India", ["https://www.autocarindia.com/rss/car-long-termers"]),
    ("Autocar India", ["https://www.autocarindia.com/rss/features"]),
    ("Team-BHP", ["https://www.team-bhp.com/rss-feed"]),
    ("MotorBeam", ["https://www.motorbeam.com/category/cars/feed/", "https://www.motorbeam.com/feed/"]),
    ("Evo India", ["https://www.evoindia.com/feed"]),
    ("Rushlane", ["https://www.rushlane.com/feed"]),
    ("CarTOQ", ["https://www.cartoq.com/feed/"]),
]

KIND = [
    ("Comparison", r"\bvs\.?\b|versus|compared|comparison|shootout"),
    ("Long-term", r"long[- ]term|ownership|\d[\d,]* ?km (review|report|update)"),
    ("First drive", r"first drive|drive review|driven\b"),
    ("Review", r"\breview\b|road test"),
]

# Other names people write for our cars. Keys are brand|family ids from finder.json.
ALIASES = {
    "hyundai|grand-i10-nios": ["Grand i10 Nios", "i10 Nios"],
    "hyundai|creta-ev": ["Creta Electric", "Creta EV"],
    "maruti-suzuki|wagon-r": ["WagonR", "Wagon R"],
    "maruti-suzuki|s-presso": ["S-Presso", "S Presso", "SPresso"],
    "maruti-suzuki|e-vitara": ["e Vitara", "eVitara", "e-Vitara"],
    "mahindra|xuv-3xo": ["XUV 3XO", "XUV3XO"],
    "mahindra|xuv-3xo-ev": ["XUV 3XO EV", "XUV3XO EV"],
    "mahindra|xuv-7xo": ["XUV 7XO", "XUV7XO"],
    "mahindra|be-6": ["BE 6", "BE6"],
    "mahindra|bolero-neo-plus": ["Bolero Neo+", "Bolero Neo Plus"],
    "mahindra|thar-og": ["Thar OG", "Thar(?! R[Oo][Xx][Xx])"],
    "tata|tiago-ev": ["Tiago.ev", "Tiago EV"],
    "tata|punch-ev": ["Punch.ev", "Punch EV"],
    "tata|nexon-ev": ["Nexon.ev", "Nexon EV"],
    "tata|curvv-ev": ["Curvv.ev", "Curvv EV"],
    "tata|sierra-ev": ["Sierra.ev", "Sierra EV"],
    "tata|harrier-ev": ["Harrier.ev", "Harrier EV"],
    "tata|tigor-ev": ["Tigor.ev", "Tigor EV"],
    "toyota|taisor": ["Urban Cruiser Taisor", "Taisor"],
    "toyota|hyryder": ["Urban Cruiser Hyryder", "Hyryder"],
    "toyota|urban-cruiser-ebella": ["Urban Cruiser Ebella", "Ebella"],
    "toyota|innova-hycross": ["Innova Hycross", "Hycross"],
    "toyota|innova-crysta": ["Innova Crysta", "Crysta"],
    "toyota|land-cruiser-300": ["Land Cruiser 300", "Land Cruiser", "LC300", "LC 300"],
    "toyota|fortuner-legender": ["Fortuner Legender", "Legender"],
    "mahindra|thar-roxx": ["Thar Roxx", "Thar ROXX"],
    "mahindra|scorpio-n": ["Scorpio N", "Scorpio-N"],
    "volkswagen|golf-gti": ["Golf GTI", "Golf"],
}
# Names too vague to match alone: these families need a more specific name.
SKIP_PLAIN = {"hyundai|aura-prime-sd", "hyundai|nios-prime-hb", "tata|sierra-dark"}


def names():
    j = json.loads(FINDER.read_text(encoding="utf-8"))
    ff = j["famFields"]
    out = []
    for fam in j["fams"]:
        d = dict(zip(ff, fam))
        key = f"{d['b']}|{d['f']}"
        if key in SKIP_PLAIN:
            continue
        cands = ALIASES.get(key) or [d["fn"] or d["mn"]]
        for c in cands:
            pat = c if "(?" in c else re.escape(c).replace(r"\ ", r"[ -]?")
            out.append((len(c), key, re.compile(r"(?<![\w.])" + pat + r"(?![\w+.])")))  # case-sensitive: "packs a punch" is not the Punch
    out.sort(key=lambda x: -x[0])  # most specific names first: Creta N Line before Creta
    return out


def kind_of(title):
    for k, pat in KIND:
        if re.search(pat, title, re.I):
            return k
    return None


def match(title, pats):
    """Return the showroom cars a title is about, most specific name winning."""
    hits, taken = [], []
    for _, key, rx in pats:
        for m in rx.finditer(title):
            if any(m.start() < b and a < m.end() for a, b in taken):
                continue
            taken.append((m.start(), m.end()))
            if key not in hits:
                hits.append(key)
    return hits


def read(url):
    root = ET.fromstring(fetch(url))
    for it in root.iter("item"):
        title = unescape((it.findtext("title") or "").strip())
        link = (it.findtext("link") or "").strip()
        when = parse_date(it.findtext("pubDate"))
        if title and link.startswith("https://") and when:
            yield title, link, when


def main():
    now = datetime.now(timezone.utc)
    pats = names()
    old = {}
    if OUT.exists():
        try:
            old = json.loads(OUT.read_text(encoding="utf-8")).get("cars", {})
        except ValueError:
            old = {}
    cars = {k: list(v) for k, v in old.items()}
    added = 0
    for publisher, urls in FEEDS:
        for url in urls:
            try:
                n = 0
                for title, link, when in read(url):
                    if now - when > MAX_AGE or BIKE.search(title) or SKIP_URL.search(link):
                        continue
                    kind = kind_of(title)
                    if not kind:
                        continue
                    for key in match(title, pats):
                        lst = cars.setdefault(key, [])
                        if any(x["u"] == link for x in lst):
                            continue
                        lst.append({"t": title, "p": publisher, "d": when.astimezone(IST).strftime("%Y-%m-%d"), "u": link, "k": kind})
                        n += 1
                print(f"{publisher}: {n} new review links ({url})")
                added += n
                break
            except Exception as e:  # one broken feed should not stop the others
                print(f"{publisher}: skipped {url} ({e})", file=sys.stderr)
    cut = (now - MAX_AGE).astimezone(IST).strftime("%Y-%m-%d")
    for key in list(cars):
        lst = sorted((x for x in cars[key] if x["d"] >= cut), key=lambda x: x["d"], reverse=True)[:KEEP]
        if lst:
            cars[key] = lst
        else:
            del cars[key]
    data = {"updated": now.astimezone(IST).strftime("%-d %b %Y"), "cars": dict(sorted(cars.items()))}
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{added} new links; {sum(len(v) for v in cars.values())} links for {len(cars)} cars")


if __name__ == "__main__":
    main()
