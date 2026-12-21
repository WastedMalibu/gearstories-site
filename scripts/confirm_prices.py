#!/usr/bin/env python3
"""Move a car's "prices checked" date forward when its prices were seen unchanged.

Usage:  python3 -I scripts/confirm_prices.py observations.json [--dry-run]

observations.json:
  {"date": "21 Dec 2026",
   "families": {"hyundai|grand-i10-nios": [559700, 638900, ...], ...}}

Each list is every ex-showroom price seen on that family's own price source
today (the page named in its "source"), one number per version.

A family's checked date moves only when the prices seen match the stored
Jaipur prices exactly, version for version (same count, same numbers).
Anything else is reported and left alone. This script never changes a price,
a version, a source or a note, and never moves a date backwards.
After it runs: normalise_units -> build_finder -> normalise_units -> check_data.
"""
import collections, datetime, json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def parse_date(s):
    return datetime.datetime.strptime(s, '%d %b %Y').date()


def write(path, raw, d):
    compact = not raw.lstrip().startswith('{\n')
    if compact:
        out = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
    else:
        indent = 1 if raw.startswith('{\n "') else 2
        out = json.dumps(d, ensure_ascii=False, indent=indent)
    with open(path, 'w') as fh:
        fh.write(out + ('\n' if raw.endswith('\n') else ''))


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    dry = '--dry-run' in sys.argv
    if len(args) != 1:
        sys.exit(__doc__)
    obs = json.load(open(args[0]))
    day = obs['date']
    new_day = parse_date(day)
    seen = obs['families']
    brands = json.load(open(os.path.join(ROOT, 'data/brands.json')))['brands']
    moved, same, skipped, mismatch, found = [], [], [], [], set()
    for b in brands:
        ix = json.load(open(os.path.join(ROOT, b['file'])))
        for m in ix['models']:
            path = os.path.join(ROOT, m['file'])
            raw = open(path).read()
            d = json.loads(raw, object_pairs_hook=collections.OrderedDict)
            changed = False
            for f in d['families']:
                key = b['id'] + '|' + f['id']
                if key not in seen:
                    continue
                found.add(key)
                p = f.get('price') or {}
                rows = (p.get('jaipur') or {}).get('rows') or []
                if not rows:
                    skipped.append((key, 'no stored prices'))
                    continue
                stored = sorted(r['price'] for r in rows)
                got = sorted(int(x) for x in seen[key])
                if stored != got:
                    extra = sorted((collections.Counter(got) - collections.Counter(stored)).elements())
                    missing = sorted((collections.Counter(stored) - collections.Counter(got)).elements())
                    mismatch.append((key, len(stored), len(got), missing, extra))
                    continue
                old = p.get('checked')
                if old and parse_date(old) >= new_day:
                    same.append((key, old))
                    continue
                p['checked'] = day
                changed = True
                moved.append((key, old, day))
            if changed and not dry:
                write(path, raw, d)
    for k in sorted(set(seen) - found):
        skipped.append((k, 'no such car in the data'))
    print('moved %d%s' % (len(moved), ' (dry run, nothing written)' if dry else ''))
    for k, o, n in moved:
        print('  %s: %s -> %s' % (k, o, n))
    if same:
        print('already this date or newer %d' % len(same))
    for k, why in skipped:
        print('SKIPPED %s: %s' % (k, why))
    for k, ns, ng, miss, extra in mismatch:
        print('NOT MOVED %s: stored %d prices, seen %d; stored only %s; seen only %s' % (k, ns, ng, miss, extra))
    sys.exit(1 if (mismatch or skipped) else 0)


if __name__ == '__main__':
    main()
