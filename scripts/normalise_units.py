"""Normalise units across data/: power shown as PS first (brochure kW in brackets),
petrol/diesel mileage as kmpl, and showroom-card psMin/psMax rebuilt from Max power rows.
Run from the repo root after adding or rebuilding a brand:
    python3 scripts/normalise_units.py
"""
import json,glob,re,sys
K=1.35962
def fmt(x):
    s=f"{x:.1f}"; return s[:-2] if s.endswith('.0') else s
NUM=r'(\d+(?:\.\d+)?)'
def conv(v):
    o=v
    v=re.sub(NUM+r'\s*kW\s*\|\s*'+NUM+r'\s*PS', lambda m:f"{m.group(2)} PS ({m.group(1)} kW)", v)
    # kW (NUM hp) -> PS from kW
    v=re.sub(NUM+r'\s*kW\s*\(\s*[\d.]+\s*hp\s*\)', lambda m:f"{fmt(float(m.group(1))*K)} PS ({m.group(1)} kW)", v)
    # kW (NUM PS) -> PS (kW)
    v=re.sub(NUM+r'\s*kW\s*\(\s*'+NUM+r'\s*PS\s*\)', lambda m:f"{m.group(2)} PS ({m.group(1)} kW)", v)
    # kW @ ... (NUM PS) at end
    v=re.sub(NUM+r'\s*kW(\s*@[^();]*?)\s*\(\s*'+NUM+r'\s*PS\s*\)', lambda m:f"{m.group(3)} PS ({m.group(1)} kW){m.group(2).rstrip()}", v)
    # bare kW not already followed by ' kW)' context and not kWh
    def bare(m):
        return f"{fmt(float(m.group(1))*K)} PS ({m.group(1)} kW)"
    v=re.sub(r'(?<![\d.(])'+NUM+r'\s*kW(?!h)(?!\))', bare, v)
    v=re.sub(r'PS \(([\d.]+) kW\)@', r'PS (\1 kW) @', v)
    return v,(v!=o)
POWER=re.compile(r'power|motor',re.I)
def ispower(lab): return bool(POWER.search(lab)) and 'steer' not in lab.lower() and 'window' not in lab.lower() and 'seat' not in lab.lower()
conv_fams={}
changes=[]
for f in sorted(glob.glob('data/*/*.json')):
    if f.endswith('index.json'): continue
    try:d=json.load(open(f))
    except: continue
    if 'families' not in d: continue
    ch=False
    for fam in d['families']:
        derived=False
        for sec in fam.get('specs',[]):
            for r in sec.get('rows',[]):
                if not ispower(r.get('label','')): continue
                nv=[]
                for v in r['values']:
                    before_has_ps='PS' in v
                    n,c=conv(v)
                    if c:
                        changes.append((f,fam['id'],r['label'],v,n)); ch=True
                        # derived if new PS numbers not present before
                        if re.search(r'kW',v) and (not before_has_ps or 'hp' in v or len(re.findall('PS',n))>len(re.findall('PS',v))): derived=True
                    nv.append(n)
                r['values']=nv
                if r.get('unit') in ('kW',): r['unit']=''
        if derived:
            conv_fams[(f,fam['id'])]=1
            note="Power in PS is worked out from the brochure's kW figure (1 kW = 1.36 PS); the brochure's own kW figure is shown in brackets."
            fl=fam.setdefault('flags',[])
            if note not in fl: fl.append(note)
    if ch:
        raw=open(f).read()
        if raw.startswith('{\n'): out=json.dumps(d,indent=1,ensure_ascii=False)
        else: out=json.dumps(d,ensure_ascii=False,separators=(',',':'))
        open(f,'w').write(out+('\n' if raw.endswith('\n') else ''))

# mileage: km/l -> kmpl (CNG km/kg and EV range in km stay as they are)
for f in glob.glob('data/*/*.json'):
    s=open(f).read(); t=re.sub(r'km/l\b','kmpl',s)
    if t!=s: open(f,'w').write(t)
def fmt2(x):
    x=round(x,1); return int(x) if x==int(x) else x
for idx in sorted(glob.glob('data/*/index.json')):
    raw=open(idx).read(); d=json.loads(raw); ch=False
    for m in d.get('models',[]):
        car=json.load(open(m['file']))
        ps=[]
        for fam in car['families']:
            for sec in fam.get('specs',[]):
                for r in sec['rows']:
                    if r['label']=='Max power':
                        sysr=[x for x in sec['rows'] if x['label']=='Total system max power']
                        sysv=sysr[0]['values'] if sysr else []
                        for i,v in enumerate(r['values']):
                            if i<len(sysv) and re.search(r'[\d.]+ PS',sysv[i]): v=sysv[i]
                            for seg in re.split(r';|\+',v):
                                if seg.strip().lower().startswith(('front','engine')): continue
                                mm=re.search(r'([\d.]+) PS',seg)
                                if mm: ps.append(float(mm.group(1)))
        if not ps: print('NOPS',m['id']); continue
        lo,hi=fmt2(min(ps)),fmt2(max(ps))
        if True:
            m['psMin']=lo; m['psMax']=hi
            for k in ('kwMin','kwMax'): m.pop(k,None)
            ch=True
    if ch:
        out=json.dumps(d,indent=1,ensure_ascii=False) if raw.startswith('{\n') else json.dumps(d,ensure_ascii=False,separators=(',',':'))
        open(idx,'w').write(out+('\n' if raw.endswith('\n') else ''))
