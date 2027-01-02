#!/usr/bin/env python3
"""Build data/finder.json: one row per Jaipur-priced version in the showroom.

Every figure comes from the showroom car files (brochure facts) or from
data/finder-extra.json (facts not in the brochure, each with its source and date).
Rerun after any brand is added or rebuilt:  python3 scripts/build_finder.py
"""
import json, re, os, sys, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

def load(p): return json.load(open(p, encoding='utf-8'))
EXTRA = load('data/finder-extra.json') if os.path.exists('data/finder-extra.json') else {}

# ---------- text helpers ----------
def low(s): return (s or '').lower()

def fuel_of(t):
    t = low(t)
    if re.search(r'kwh|\bev\b|\.ev|electric|\be\d\b', t): return 'Electric'
    if re.search(r'hybrid|\bhev\b|e-cvt|ecvt', t): return 'Hybrid'
    if 'cng' in t: return 'CNG'
    if re.search(r'diesel|crdi|\bdsl\b|mhawk|\bd\d{2}\b|mstallion d|tdi|\bd\b', t): return 'Diesel'
    if re.search(r'petrol|mpi|gdi|tsi|tgdi|mstallion|revotron|k1[25]|z12|turbo|vvt|\bpetrol\b', t): return 'Petrol'
    return None

GEAR_PATTERNS = [
    ('DCT', r'\bdct\b|\bdca\b|\bdsg\b|dual.clutch'),
    ('AMT', r'\bamt\b|\bags\b|auto gear shift'),
    ('CVT', r'\bcvt\b|\bivt\b|e-cvt|ecvt'),
    ('AT',  r'\bat\b|\btc\b|automatic|\d\s?at\b'),
    ('MT',  r'\bmt\b|\bimt\b|manual|\d\s?mt\b'),
]
def gear_of(t):
    t = low(t)
    for g, p in GEAR_PATTERNS:
        if re.search(p, t): return g
    return None

def nums(s):
    return [float(x.replace(',', '')) for x in re.findall(r'\d[\d,]*\.?\d*', s or '')]

def first_num_before(s, unit):
    m = re.search(r'(\d[\d,]*\.?\d*)\s*' + unit, s or '', re.I)
    return float(m.group(1).replace(',', '')) if m else None

# ---------- key features (the common list the value score counts) ----------
# Each: id, label shown on the site, regex on the feature label, optional regex the cell must match
KEY = [
    ('airbags6', '6 or more airbags', None),
    ('esc',      'Electronic stability control', r'\besc\b|\besp\b|electronic stability|vehicle stability|\bvsc\b|\bvsm\b|dynamic stability'),
    ('adas',     'ADAS driver assists', r'\badas\b|autonomous emergency|\baeb\b|lane keep|adaptive cruise|forward collision|level 2|toyota safety sense|travel assist|suzuki connect safety'),
    ('cam360',   '360-degree camera', r'360|surround view|around view|panoramic view monitor'),
    ('rearcam',  'Rear camera', r'rear(view)? (parking )?camera|reverse (parking )?camera|reversing camera|rear view camera|back camera|camera with (dynamic )?guide|parking camera'),
    ('sunroof',  'Sunroof', r'sunroof|moonroof|sky ?roof|panoramic (glass )?roof'),
    ('wireless', 'Wireless Android Auto / CarPlay', r'wireless (android|apple|smartphone|phone projection|carplay)|wireless.*(android auto|carplay)'),
    ('autoac',   'Automatic climate control', r'automatic (climate|temperature|air|ac)|fully automatic|auto (climate|ac)|climate control|\bfatc\b|dual.zone'),
    ('rearac',   'Rear AC vents', r'rear (ac|a/c|air[- ]?con)|rear.*vents?|2nd row (ac|vents?)|second row (ac|vents?)|roof.mounted (ac|vents?)'),
    ('cruise',   'Cruise control', r'cruise'),
    ('vent',     'Ventilated seats', r'ventilat'),
    ('tpms',     'Tyre pressure monitor', r'tpms|tyre pressure|tire pressure'),
    ('ledhead',  'LED headlamps', r'led (projector )?head|bi-led|led headl|matrix led|full led|led reflector head|led multi'),
    ('alloys',   'Alloy wheels', r'alloy'),
    ('connected','Connected car tech', r'connected car|bluelink|i-?connect|adrenox|blue ?sense|suzuki connect|toyota i-?connect|myvolkswagen|connect app|telematics|\bovt\b|over.the.air'),
    ('hillhold', 'Hill hold', r'hill (hold|start|assist)|\bhac\b|\bhsa\b'),
    ('push',     'Push-button start', r'push (button )?start|engine start.stop button|keyless (go|start)|smart key|start/stop button|push.button'),
    ('rearsens', 'Rear parking sensors', r'rear parking sensor|parking sensors?|reverse parking sensor|parking assist|reverse sensor|park(ing)? distance'),
    ('touch',    'Touchscreen (8 inch or more)', r'touch ?screen|infotainment|display audio|smartplay|touch'),
    ('paddles',  'Paddle shifters', r'paddle'),
]
KEYW = {k: 1.0 for k, _, _ in KEY}
KEYW.update({'airbags6': 2.0, 'esc': 2.0, 'adas': 1.5, 'cam360': 1.0, 'paddles': 0.5})

def cell_state(c):
    """1 fitted, 0.5 optional or on some versions only, 0 not fitted, None not stated"""
    if c is None: return None
    s = str(c).strip()
    if s in ('', '?', 'NA', 'N/A', 'n/a'): return None
    sl = s.lower()
    if s in ('-', '–', '—', 'No', 'no', '×', 'x', 'X', 'Not available', '0'): return 0
    if sl.startswith('optional') or s in ('O', 'Opt', 'Opt.') or sl.startswith('o ') or sl.startswith('acc') or 'accessor' in sl: return 0.5
    if re.search(r'only|\*|\^|some|select', sl) and not sl.startswith('yes'): return 0.75
    return 1

def touch_ok(label, cell):
    t = low(label + ' ' + str(cell))
    t = re.sub(r'\d+\s*(speaker|w\b|watt)', '', t)
    sizes = [float(x) / 2.54 for x in re.findall(r'(\d+\.?\d*)\s*cm', t)]
    sizes += [float(x) for x in re.findall(r'(\d+\.?\d*)\s*(?:"|”|inch|in\b|-inch)', t)]
    sizes = [x for x in sizes if 5 <= x <= 16]
    return (max(sizes) >= 7.9) if sizes else True

def trim_features(fam, ti):
    """Return {key: state} for trim index ti, plus how many feature rows have a known cell"""
    out = {}; known = 0; airb = {'front': 0, 'side': 0, 'curtain': 0, 'six': 0, 'knee': 0}
    for sec in fam.get('features') or []:
        for r in sec.get('rows') or []:
            cells = r.get('cells') or []
            c = cells[ti] if ti < len(cells) else None
            st = cell_state(c)
            if st is not None: known += 1
            lab = low(r.get('label')) + ' ' + low(r.get('cat'))
            cl = low(c)
            if 'airbag' in lab or 'airbag' in cl:
                if st:
                    if re.search(r'\b(6|six|7|seven|8|eight|9|10)\b', lab + ' ' + cl): airb['six'] = max(airb['six'], st)
                    if 'side' in lab or 'side' in cl: airb['side'] = max(airb['side'], st)
                    if 'curtain' in lab or 'curtain' in cl: airb['curtain'] = max(airb['curtain'], st)
                    if 'knee' in lab: airb['knee'] = max(airb['knee'], st)
            for k, _, rx in KEY:
                if not rx or st is None: continue
                if not re.search(rx, lab) and not (k == 'ledhead' and 'head' in lab and 'led' in cl) and not (k == 'alloys' and 'wheel' in lab and 'alloy' in cl):
                    continue
                if k == 'ledhead' and st and not re.search(r'led', lab) and 'led' not in cl: continue
                if k == 'alloys' and st and 'alloy' not in lab and 'alloy' not in cl: continue
                if k == 'alloys' and ('steel' in cl or 'cover' in cl) and 'alloy' not in cl: st2 = 0
                else: st2 = st
                if k == 'touch' and st2 and not touch_ok(lab, c): continue
                if k == 'rearsens' and 'front' in lab and 'rear' not in lab: continue
                if k == 'rearcam' and '360' in lab: continue
                if k == 'vent' and re.search(r'disc|brake', lab): continue
                out[k] = max(out.get(k, 0), st2)
    six = max(airb['six'], min(airb['side'], airb['curtain']) if airb['side'] and airb['curtain'] else 0)
    if six or any(airb.values()): out['airbags6'] = max(out.get('airbags6', 0), six)
    return out, known

# ---------- spec rows ----------
def spec_rows(fam):
    for g in fam.get('specs') or []:
        for r in g.get('rows') or []:
            yield low(r.get('label')), r

def find_row(fam, rx, avoid=None):
    for lab, r in spec_rows(fam):
        if re.search(rx, lab) and not (avoid and re.search(avoid, lab)):
            return r
    return None

def col_profile(name, fam, i):
    t = low(name)
    fr = find_row(fam, r'^fuel( type)?$|^fuel$')
    if fr and i < len(fr['values']): t += ' ' + low(fr['values'][i])
    er = find_row(fam, r'^engine( type)?$|^engine$|motor')
    return t

def pick_col(fam, variant, trim_plan):
    cols = fam.get('specCols') or []
    if len(cols) <= 1: return 0
    v = low(variant) + ' ' + low(trim_plan)
    vf = fuel_of(v); best = (-99, 0)
    vdisp = re.findall(r'\b(\d\.\d)\s?l?\b', v)
    vkwh = re.findall(r'(\d+\.?\d*)\s?kwh', v)
    for i, c in enumerate(cols):
        ct = col_profile(c, fam, i); s = 0
        cf = fuel_of(ct)
        if vf and cf: s += 3 if vf == cf else -3
        if vf is None and cf == 'Petrol': s += 1
        if 'turbo' in ct or 'tgdi' in ct or 'tsi' in ct:
            s += 2 if re.search(r'turbo|tgdi|tsi|\bgt\b|n line|\bn\d+\b|1\.0|1\.5 t', v) else -1
        elif re.search(r'turbo|tgdi', v): s -= 1
        cdisp = re.findall(r'\b(\d\.\d)\s?l?\b', ct)
        if vdisp and cdisp: s += 2 if set(vdisp) & set(cdisp) else -1
        ck = re.findall(r'(\d+\.?\d*)\s?kwh', ct)
        if vkwh and ck: s += 3 if set(vkwh) & set(ck) else -2
        if re.search(r'long range|\blr\b', v) and re.search(r'long range|\blr\b', ct): s += 2
        if re.search(r'medium range|\bmr\b', v) and re.search(r'medium range|\bmr\b', ct): s += 2
        g = gear_of(v); cg = gear_of(ct)
        if g and cg: s += 1 if g == cg else -1
        if s > best[0]: best = (s, i)
    return best[1]

def pick_for_gear(s, gear, fuel=None):
    """From a mixed string like '25.35 kmpl (MT); 26.25 kmpl (AMT)' pick the part for this gearbox"""
    if not s: return s
    parts = re.split(r';|\|', s)
    if len(parts) == 1: return s
    def gtag(p):
        return gear_of(p)
    for p in parts:
        if gear and gtag(p) == gear: return p
    if gear in ('AT', 'CVT', 'DCT', 'AMT'):
        for p in parts:
            if gtag(p) in ('AT', 'CVT', 'DCT', 'AMT'): return p
    if fuel == 'CNG':
        for p in parts:
            if 'cng' in low(p): return p
    if fuel and fuel != 'CNG':
        for p in parts:
            if 'cng' not in low(p) and 'petrol mode' not in low(p): return p
    return parts[0]

def ps_of(s, gear, fuel):
    s2 = pick_for_gear(s, gear, fuel)
    if fuel == 'CNG' and 'cng' in low(s):
        m = re.search(r'cng[^;]*?(\d[\d.]*)\s*ps', low(s))
        if m: return float(m.group(1))
    v = first_num_before(s2, 'PS')
    if v is None: v = first_num_before(s, 'PS')
    return v

def eff_of(s, gear, fuel):
    s2 = pick_for_gear(s, gear, fuel)
    if fuel == 'Electric':
        v = first_num_before(s2, 'km') ; return (v, 'km') if v else (None, None)
    if fuel == 'CNG':
        v = first_num_before(s2, r'km\s*/\s*kg') or first_num_before(s, r'km\s*/\s*kg')
        return (v, 'km/kg') if v else (None, None)
    v = first_num_before(s2, 'kmpl') or first_num_before(s2, r'km\s*/\s*l')
    if v is None and 'kmpl' not in low(s2):
        n = [x for x in nums(s2) if 5 < x < 40]
        v = n[0] if n else None
    return (v, 'kmpl') if v else (None, None)

def val_at(r, i):
    if not r: return None
    vals = r.get('values') or []
    if not vals: return None
    v = vals[i] if i < len(vals) else vals[0]
    if v in (None, '', '-', '–'): return None
    u = r.get('unit') or ''
    return (str(v) + (' ' + u if u else '')).strip()

def range_first(s, lo, hi):
    if not s: return None
    n = [x for x in nums(s) if lo <= x <= hi]
    return n[0] if n else None

# ---------- body and size ----------
def seg_of(body, length):
    if body == 'Hatchback': return 'Hatchback'
    if body == 'Sedan': return 'Sedan'
    if body in ('MPV', 'Van'): return 'MPV / van'
    if body == 'Pickup': return 'Pickup'
    try: L = float(length)
    except Exception: L = None
    if body in ('SUV', 'Electric') and L:
        if body == 'Electric' and L < 4000 and L < 3900: return 'Hatchback'
        if L <= 4000: return 'Compact SUV'
        if L <= 4450: return 'Mid-size SUV'
        return 'Large SUV'
    return body

def main():
    brands = load('data/brands.json')['brands']
    out = []; models = []; warn = []
    for b in brands:
        idx = load(b['file'])
        for m in idx['models']:
            car = load(m['file'])
            ex = EXTRA.get('models', {}).get(m['id'], {})
            if ex.get('skip'): continue
            for fam in car['families']:
                j = (fam.get('price') or {}).get('jaipur')
                if not j or not j.get('rows'): continue
                trims = fam.get('trims') or []
                plan = fam.get('plan') or []
                seatR = find_row(fam, r'seat(ing|s)?( capacity)?$|^seating|seating capacity|no\.? of seats|^seats')
                powR = find_row(fam, r'max(imum)? power|^power|system power|combined power|motor power', avoid=r'motor power')
                sysR = find_row(fam, r'system (max(imum)? )?power|total system|combined power')
                if not powR: powR = find_row(fam, r'power')
                effR = find_row(fam, r'fuel efficiency|fuel economy|mileage|range|efficiency', avoid=r'turning|driving range of|charging')
                bootR = find_row(fam, r'boot|luggage|cargo')
                gcR = find_row(fam, r'ground clearance')
                kwR = find_row(fam, r'kerb weight|curb weight|unladen weight')
                gbR = find_row(fam, r'gearbox|transmission')
                rbR = find_row(fam, r'rear brake')
                drvR = find_row(fam, r'^drive$|^drive type$|^driveline$|^drivetrain$|four.wheel drive|^4x4 system$|^4wd')
                tqR = find_row(fam, r'max(imum)? torque|^torque|peak torque|system torque|combined torque', avoid=r'motor torque|front motor|rear motor')
                segBody = ex.get('body') or m['body']
                seg = seg_of(segBody, m.get('length'))
                for r in j['rows']:
                    v = r['variant']; trim = r.get('trim')
                    if v in (ex.get('skipVersions') or {}): continue  # priced, but matches no brochure trim
                    ti = trims.index(trim) if trim in trims else None
                    tplan = ' '.join(p['label'] for p in plan if ti is not None and ti < len(p.get('cells') or []) and cell_state(p['cells'][ti]))
                    ci = pick_col(fam, v, '')
                    if fam.get('specByTrim') and ti is not None and ti < len(fam.get('specCols') or []): ci = ti
                    colname = (fam.get('specCols') or [''])[ci] if fam.get('specCols') else ''
                    fuel = ('Electric' if fam.get('kind') == 'ev' else None) or fuel_of(v) or fuel_of(col_profile(colname, fam, ci)) or (m['fuels'][0] if len(m.get('fuels') or []) == 1 else None)
                    if fuel is None and m.get('fuels') and set(m['fuels']) <= {'Petrol', 'CNG'}: fuel = 'Petrol'
                    if fuel is None and m['body'] == 'Electric': fuel = 'Electric'
                    gear = gear_of(v)
                    if not gear and fuel == 'Electric': gear = 'AT'
                    if not gear:
                        gb = low(val_at(gbR, ci) or '') + ' ' + low(colname)
                        gs = {g for g, p in GEAR_PATTERNS if re.search(p, gb)}
                        if 'AT' in gs and len(gs) == 2 and (gs - {'AT'}) <= {'DCT', 'CVT', 'AMT'}: gs = gs - {'AT'}  # e.g. '7-speed DSG automatic'
                        if gs == {'MT'}: gear = 'MT'
                        elif len(gs) == 1: gear = gs.pop()
                    if not gear and fuel == 'Hybrid': gear = 'CVT'
                    if not gear and any(gear_of(x['variant']) not in (None, 'MT') for x in j['rows']) and fuel != 'Electric': gear = 'MT'
                    gear = ex.get('gear', {}).get(v, gear) or ex.get('gearAll')
                    trans = None if not gear else ('Manual' if gear == 'MT' else 'Automatic')
                    ps = ps_of(val_at(powR, ci), gear, fuel)
                    if sysR is not None and sysR is not powR and fuel == 'Hybrid':
                        sv = val_at(sysR, ci)
                        if sv and sv.strip() not in ('-', '—'):
                            ps2 = ps_of(sv, gear, fuel)
                            if ps2: ps = ps2
                    e, eu = eff_of(val_at(effR, ci), gear, fuel)
                    seats = range_first(val_at(seatR, ci), 2, 9)
                    for n_, names_ in re.findall(r'\b([2-9])\s*\(([^)]+)\)', val_at(seatR, ci) or ''):  # "5 (Lounge); 7 (Sportline, Selection L&K)"
                        if any(low(x.strip()) and low(x.strip()) in low(v) for x in re.split(r',|\band\b', names_)): seats = int(n_); break
                    seatsSrc = 'brochure' if seats else None
                    msv = re.search(r'\b([2-9])\s?(s|str|seater|cc)\b', low(v))
                    if msv: seats, seatsSrc = int(msv.group(1)), 'name'
                    elif 'lounge' in low(v) and m['id'] == 'alcazar': seats, seatsSrc = 6, 'name'
                    elif fam.get('id') == 'scorpio-classic' and not seats: seats, seatsSrc = 7, 'brochure'
                    if not seats and ex.get('seats'):
                        seats = ex['seats']['n']; seatsSrc = 'extra'
                    boot = range_first(val_at(bootR, ci), 50, 3000)
                    gc = range_first(val_at(gcR, ci), 100, 400)
                    kw = range_first(val_at(kwR, ci), 600, 4000)
                    rb = low(val_at(rbR, ci) or '')
                    tq_s = val_at(tqR, ci)
                    nm = first_num_before(pick_for_gear(tq_s, gear, fuel) if tq_s else None, 'Nm') or first_num_before(tq_s, 'Nm')
                    if nm is not None and not (40 <= nm <= 1500): nm = None
                    # four-wheel drive: the version name decides when it says; then a brochure drive row that names only 4WD/AWD;
                    # then, if sibling versions name their drive, an unnamed one is the 2WD base
                    DRV_ON = r'4x4|\b4wd\b|\bawd\b|\bqwd\b|4motion|all.wheel|four.wheel|\bdual motor\b|allgrip pro'
                    if re.search(r'4x2|\b2wd\b|\brwd\b|\bfwd\b', low(v)): awd = 0
                    elif re.search(DRV_ON, low(v)): awd = 1
                    else:
                        dci = ti if ti is not None and (fam.get('specCols') or []) == trims else ci  # the priced trim's own column when trims and spec columns match
                        dv = low(val_at(drvR, dci) or '')
                        if dv and re.search(DRV_ON, dv) and not re.search(r'2wd|rwd|fwd|rear.wheel|front.wheel|\bor\b|\bon\b|/', dv): awd = 1
                        else: awd = 0
                    feats, known = trim_features(fam, ti) if ti is not None else ({}, 0)
                    if rb: feats['discs4'] = 1 if 'disc' in rb and 'drum' not in rb else (0.5 if 'disc' in rb else 0)
                    if fuel == 'Electric' and 'paddles' not in feats: pass
                    w = (fam.get('warranty') or {}).get('items') or []
                    wt = next((i.get('text') for i in w if low(i.get('label')).startswith('standard')), None)
                    wy = None; wkm = None
                    if wt:
                        my = re.search(r'(\d+)\s*(years?|yrs?)', low(wt)); wy = int(my.group(1)) if my else None
                        if 'unlimited' in low(wt): wkm = 0
                        else:
                            mk = re.search(r'(\d[\d,]*)\s*km', low(wt)); wkm = int(mk.group(1).replace(',', '')) if mk else None
                    row = {
                        'b': b['id'], 'm': m['id'], 'mn': m['name'], 'f': fam['id'], 'fn': fam.get('name') if fam.get('name') != m['name'] else None,
                        'v': v, 't': trim, 'p': r['price'], 'seg': seg, 'fuel': fuel, 'gear': gear, 'tr': trans,
                        'ps': ps, 'eff': e, 'effU': eu, 'seats': seats, 'seatsSrc': seatsSrc, 'boot': boot, 'gc': gc, 'kerb': kw,
                        'wy': wy, 'wkm': wkm, 'feat': {k: v2 for k, v2 in feats.items() if v2}, 'featKnown': known,
                        'len': m.get('length'), 'ch': m.get('channel'),
                        'pd': (fam.get('price') or {}).get('checked'), 'nc': bool((fam.get('price') or {}).get('noCity')),
                        'pso': re.split(r' \(|, which', (fam.get('price') or {}).get('source') or '')[0] or None,
                        'ps2': None, 'nm': nm, 'awd': awd
                    }
                    if ex.get('eff') and not e:
                        k2 = ex['eff'].get(v) or ex['eff'].get(fuel + '/' + str(gear)) or ex['eff'].get(fuel)
                        if k2: row['eff'], row['effU'], row['effSrc'] = k2['v'], k2['u'], 'extra'
                    if row['eff'] is None and ex.get('effRules'):
                        for rule in ex['effRules']:
                            if rule.get('fam') and rule['fam'] != fam['id']: continue
                            if rule.get('vre') and not re.search(rule['vre'], v): continue
                            if rule['fuel'] != fuel or gear not in rule['gear']: continue
                            if rule.get('ps') is not None and (ps is None or abs(ps - rule['ps']) > 0.6): continue
                            row['eff'], row['effU'], row['effSrc'] = rule['v'], rule['u'], rule['src']; break
                    out.append(row)
                    for k in ('fuel', 'gear', 'ps'):
                        if row[k] is None: warn.append((m['id'], v, k))
    keys = [k for k, _, _ in KEY] + ['discs4']
    fams = []; fidx = {}; rows = []; esrc = []
    FAMF = ['b', 'm', 'mn', 'f', 'fn', 'seg', 'len', 'ch', 'pd', 'nc', 'wy', 'wkm', 'pso']
    ROWF = ['fi', 'v', 't', 'p', 'fuel', 'gear', 'ps', 'eff', 'effU', 'seats', 'seatsSrc', 'boot', 'gc', 'kerb', 'feat', 'featKnown', 'effX', 'nm', 'awd']
    for r in out:
        fk = tuple(r[k] for k in FAMF)
        if fk not in fidx: fidx[fk] = len(fams); fams.append(list(fk))
        fs = ''.join('1' if r['feat'].get(k, 0) >= 1 else ('h' if r['feat'].get(k, 0) > 0 else '0') for k in keys)
        rr = dict(r); rr['fi'] = fidx[fk]; rr['feat'] = fs
        es = r.get('effSrc')
        if es and es != 'extra':
            if es not in esrc: esrc.append(es)
            rr['effX'] = esrc.index(es)
        else: rr['effX'] = -1
        for k in ('ps', 'eff', 'boot', 'gc', 'kerb', 'nm'):
            if isinstance(rr[k], float) and rr[k].is_integer(): rr[k] = int(rr[k])
        rows.append([rr[k] for k in ROWF])
    json.dump({'schema': 2, 'built': datetime.date.today().isoformat(),
               'keys': [[k, l] for k, l, _ in KEY] + [['discs4', 'Disc brakes on all four wheels']],
               'famFields': FAMF, 'fams': fams, 'rowFields': ROWF, 'rows': rows, 'effSources': esrc,
               'seatNotes': {k: v['seats']['src'] for k, v in EXTRA.get('models', {}).items() if v.get('seats')}},
              open('data/finder.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('rows', len(out), 'warnings', len(warn))
    if '-v' in sys.argv:
        for w_ in warn: print(' ', w_)

if __name__ == '__main__':
    main()
