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
            if not f['colours']['groups']: errs.append(f"{tag}: no colours")
            if f['price']['status'] == 'checked' and not f['price'].get('checked'): errs.append(f"{tag}: checked price without a source")
            pr = f['price']
            if pr.get('cities') != ([] if pr.get('noCity') else ['Jaipur']): errs.append(f"{tag}: prices are Jaipur only, or marked as naming no city")
            pj = pr.get('jaipur')
            if pj:
                for r in pj['rows']:
                    if not isinstance(r.get('price'), int) or r['price'] < 100000: errs.append(f"{tag}: bad price for '{r.get('variant')}'")
                    if r.get('trim') is not None and r['trim'] not in f['trims']: errs.append(f"{tag}: price row '{r['variant']}' points to unknown trim '{r['trim']}'")
                if pj.get('from') != min(r['price'] for r in pj['rows']): errs.append(f"{tag}: 'from' price is not the lowest row")
print('\n'.join(errs) or f"OK: {sum(len(json.load(open(os.path.join(root,b['file'])))['models']) for b in brands)} models checked")
sys.exit(1 if errs else 0)
