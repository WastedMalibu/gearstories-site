"""Check Showroom data files before publishing. Usage: python3 scripts/check_data.py"""
import json, os, sys
root = os.path.join(os.path.dirname(__file__), '..')
errs = []
brands = json.load(open(os.path.join(root, 'data/brands.json')))['brands']
for b in brands:
    ix = json.load(open(os.path.join(root, b['file'])))
    if len(ix['models']) != b['models']: errs.append(f"{b['id']}: brands.json says {b['models']} models, index has {len(ix['models'])}")
    for m in ix['models']:
        md = json.load(open(os.path.join(root, m['file'])))
        for f in md['families']:
            tag = f"{m['id']}/{f['id']}"
            n = len(f['trims'])
            if not n: errs.append(f"{tag}: no trims")
            for p in f['plan']:
                if len(p['cells']) != n: errs.append(f"{tag}: plan row '{p['label']}' has {len(p['cells'])} cells for {n} trims")
            for s in f['features']:
                for r in s['rows']:
                    if len(r['cells']) != n: errs.append(f"{tag}: '{r['label']}' has {len(r['cells'])} cells for {n} trims")
                    if not isinstance(r.get('page'), int): errs.append(f"{tag}: '{r['label']}' has no page")
            for g in f['specs']:
                for r in g['rows']:
                    if len(r['values']) != len(f['specCols']): errs.append(f"{tag}: spec '{r['label']}' value count")
            if not f['colours']['groups'] and not f['colours'].get('none'): errs.append(f"{tag}: no colours")
            if f['price']['status'] == 'checked' and not f['price'].get('checked'): errs.append(f"{tag}: checked price without a source")
            pr = f['price']
            if pr.get('cities') != ([] if pr.get('noCity') else ['Jaipur']): errs.append(f"{tag}: prices are Jaipur only, or marked as naming no city")
            pj = pr.get('jaipur')
            if pj:
                for r in pj['rows']:
                    if not isinstance(r.get('price'), int) or r['price'] < 100000: errs.append(f"{tag}: bad price for '{r.get('variant')}'")
                    if r.get('trim') is not None and r['trim'] not in f['trims']: errs.append(f"{tag}: price row '{r['variant']}' points to unknown trim '{r['trim']}'")
                if pj.get('from') != min(r['price'] for r in pj['rows']): errs.append(f"{tag}: 'from' price is not the lowest row")
# Every data file the page loads must be valid JSON (18 Dec)
for f in ['news.json', 'data/brands.json', 'data/finder.json', 'data/service.json', 'data/corrections.json', 'data/reviews.json', 'data/review-notes.json']:
    try: json.load(open(os.path.join(root, f), encoding='utf-8'))
    except Exception as e: errs.append(f"{f} is not valid JSON: {e}")
# Size alarm (18 Dec): warns before a new brand or brochure makes the site slow. Warnings don't stop a publish.
KB = 1024
LIMITS = [('data/finder.json', 400), ('data/service.json', 100), ('news.json', 60), ('index.html', 80),
          ('app.js', 150), ('showroom.js', 120), ('style.css', 100), ('showroom.css', 60)]
warns = []
for f, lim in LIMITS:
    sz = os.path.getsize(os.path.join(root, f))
    if sz > lim * KB: warns.append(f"{f} is {sz // KB} KB, over its {lim} KB limit")
for b in brands:
    for m in json.load(open(os.path.join(root, b['file'])))['models']:
        sz = os.path.getsize(os.path.join(root, m['file']))
        if sz > 250 * KB: warns.append(f"{m['file']} is {sz // KB} KB, over the 250 KB limit for one car")
for f in os.listdir(os.path.join(root, 'img')):
    sz = os.path.getsize(os.path.join(root, 'img', f))
    if sz > 150 * KB: warns.append(f"img/{f} is {sz // KB} KB, over the 150 KB limit for one image")
up = sum(os.path.getsize(os.path.join(root, f)) for f in ['index.html', 'style.css', 'showroom.css', 'app.js', 'showroom.js', 'news.json',
         'data/finder.json', 'data/service.json', 'data/brands.json', 'data/corrections.json', 'data/reviews.json', 'data/review-notes.json'])
if up > 900 * KB: warns.append(f"first-load files total {up // KB} KB before compression, over the 900 KB limit")
for w in warns: print('SIZE WARNING:', w)
print(f"Sizes: first-load files {up // KB} KB before compression; finder data {os.path.getsize(os.path.join(root, 'data/finder.json')) // KB} KB")
print('\n'.join(errs) or f"OK: {sum(len(json.load(open(os.path.join(root,b['file'])))['models']) for b in brands)} models checked")
sys.exit(1 if errs else 0)
