/* GearStories Showroom: loads data/brands.json, then one brand index, then one model file on demand. */
(function(){
  'use strict';
  var $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
  var cache={}, brands=[], brandIdx=null, curBrand=null, body='All', cur=null, KEY='gs_cmp2';
  var cmp=[]; try{cmp=JSON.parse(localStorage.getItem(KEY)||'[]')||[]}catch(e){cmp=[]}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(cmp))}catch(e){} cmpBtn()}
  function get(url){ if(!cache[url]) cache[url]=fetch(url,{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}); return cache[url]; }
  function toast(t){var el=$('#srToast'); el.textContent=t; el.classList.add('show'); clearTimeout(toast.t); toast.t=setTimeout(function(){el.classList.remove('show')},1800)}
  function cite(p,src){return '<span class="sr-cite" title="'+esc(src||'Brochure')+'">p.'+esc(p)+'</span>'}
  function inr(n){return '₹'+Number(n).toLocaleString('en-IN')}
  function lakh(n){return n>=10000000?'₹'+String(Math.floor(n/100000)/100)+' crore':'₹'+String(Math.floor(n/1000)/100)+' lakh'}
  function status(v,full){
    v=(v==null?'':String(v)).trim();
    if(v==='')return '<span class="st q">Not stated</span>';
    if(v==='-')return '<span class="st n">'+(full?'Not offered':'—')+'</span>';
    if(v==='S'||v==='Yes')return '<span class="st y"><i>✓</i>'+(full?'Standard':'')+'</span>';
    if(/^S\b|^S[\^#*~@&]/.test(v))return '<span class="st y"><i>✓</i>'+esc(v.replace(/^S\s*/,''))+'</span>';
    return '<span class="st q">'+esc(v)+'</span>';
  }
  function cellCls(v){v=(v||'').trim(); return v==='-'?'d':(v===''?'':(/^S|Yes/.test(v)?'s':''))}

  // ---------- grid ----------
  function init(){
    var sec=$('#showroom'); if(!sec) return;
    get('data/brands.json').then(function(b){
      brands=(b.brands||[]).slice().sort(function(x,y){var a=norm(x.name),c=norm(y.name);return a<c?-1:a>c?1:0}); if(!brands.length) return;
      $('#srBrands').innerHTML=brands.map(function(x,i){return '<button class="sr-pill y" type="button" data-b="'+esc(x.id)+'" aria-pressed="false">'+esc(x.name)+' <span class="n">'+x.models+'</span></button>'}).join('');
      $('#srBrands').addEventListener('click',function(e){var t=e.target.closest('[data-b]'); if(!t)return; if(search.on){search.on=false; search.q=''; $('#srQ').value=''; $('#showroom').classList.remove('searching');} loadBrand(t.getAttribute('data-b'))});
      door();
    }).then(route).catch(function(){ $('#srGrid').innerHTML='<p class="sr-note">The showroom could not load just now. Please refresh the page.</p>'});
    $('#srBodies').addEventListener('click',function(e){var t=e.target.closest('[data-body]'); if(!t)return; body=t.getAttribute('data-body'); $$('#srBodies [data-body]').forEach(function(x){x.setAttribute('aria-pressed',x===t)}); grid(); resetShow()});
    $('#srReset').addEventListener('click',function(){search.on=false; search.q=''; $('#srQ').value=''; $('#showroom').classList.remove('searching'); body='All'; curBrand=null; brandIdx=null; door(); $('#srBrands').scrollIntoView({block:'nearest',behavior:'smooth'}); toast('Showroom cleared. Pick a door.')});
    $('#srGrid').addEventListener('click',function(e){var d=e.target.closest('[data-door]'); if(d){loadBrand(d.getAttribute('data-door')); $('#srBrands').scrollIntoView({block:'nearest',behavior:'smooth'}); return;} var t=e.target.closest('[data-m]'); if(!t)return; var mid=t.getAttribute('data-m'), bid=t.getAttribute('data-b')||curBrand.id, mm=(bid===curBrand.id&&!search.on)?brandIdx.models.filter(function(x){return x.id===mid})[0]:null, ev=(body==='Electric'&&mm&&mm.body!=='Electric')?mm.families.filter(function(f){return f.kind==='ev'})[0]:null; location.hash='#car/'+bid+'/'+mid+(ev?'/'+ev.id:'')});
    var qT=0; $('#srQ').addEventListener('input',function(){var v=this.value.trim(); clearTimeout(qT); qT=setTimeout(function(){var was=search.on; search.q=v; search.on=norm(v).length>0; $('#showroom').classList.toggle('searching',search.on); if(search.on||was)grid(); resetShow();},160)});
    effLoad();
    window.addEventListener('hashchange',route);
    $('#srCmpBtn').addEventListener('click',function(){location.hash='#compare'});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&$('#srSheet').classList.contains('open'))close()});
    cmpBtn();
    // Show the Compare button only while the showroom is on screen
    if('IntersectionObserver' in window){new IntersectionObserver(function(es){document.body.classList.toggle('in-sr',es[0].isIntersecting)},{rootMargin:'0px 0px -30% 0px'}).observe(sec)} else document.body.classList.add('in-sr');
  }
  function loadBrand(id){
    var b=brands.filter(function(x){return x.id===id})[0]; curBrand=b;
    $$('#srBrands [data-b]').forEach(function(x){x.setAttribute('aria-pressed',x.getAttribute('data-b')===id)});
    var bx=$('#srBrands'), ab=$('#srBrands [aria-pressed="true"]'); if(ab&&bx.scrollWidth>bx.clientWidth+4){try{bx.scrollTo({left:ab.offsetLeft-bx.offsetLeft-(bx.clientWidth-ab.offsetWidth)/2,behavior:'smooth'})}catch(e){bx.scrollLeft=ab.offsetLeft-bx.offsetLeft}}
    return get(b.file).then(function(ix){brandIdx=ix; var bodies=['All'].concat(ix.models.map(function(m){return m.body}).filter(function(v,i,a){return a.indexOf(v)===i})); if(bodies.indexOf('Electric')<0&&ix.models.some(isEV))bodies.push('Electric');
      $('#srBodies').innerHTML=bodies.map(function(x){return '<button class="sr-pill" type="button" data-body="'+esc(x)+'" aria-pressed="'+(x===body)+'">'+esc(x)+'</button>'}).join('');
      grid(); resetShow();});
  }
  /* A brand added in the last 21 days (brands.json "added", YYYY-MM-DD) gets a New tag on its door */
  function isNew(b){if(!b.added)return false; var t=Date.parse(b.added+'T00:00:00+05:30'); return !isNaN(t)&&Date.now()-t<21*864e5}
  /* No brand chosen yet: a welcome with one door per brand, A to Z. Past six brands the doors go compact so they keep fitting as brands are added */
  function door(){
    $$('#srBrands [data-b]').forEach(function(x){x.setAttribute('aria-pressed','false')});
    $('#srBodies').innerHTML=''; var tot=brands.reduce(function(n,b){return n+(b.models||0)},0);
    $('#srAsOf').textContent=tot+' models · '+brands.length+' brands';
    $('#srGrid').innerHTML='<div class="sr-door"><p class="sr-dk">Welcome in</p><h3>Tell me! <span>Which door are we going into?</span></h3><p class="sr-dp">Pick a brand to walk in, or search any car by name.</p>'+
      '<div class="sr-doors'+(brands.length>6?' many':'')+'">'+brands.map(function(b){var nw=isNew(b);return '<button type="button" class="sr-dr" data-door="'+esc(b.id)+'"'+(nw?' aria-label="'+esc(b.name)+', new, '+b.models+' models"':'')+'><span class="dr-p" aria-hidden="true"><i></i></span>'+(nw?'<span class="dr-new" aria-hidden="true">New</span>':'')+'<span class="dr-n">'+esc(b.name)+'</span><span class="dr-c">'+b.models+' models</span></button>'}).join('')+'</div></div>';
    resetShow();
  }
  function resetShow(){var r=$('#srReset'); if(r)r.hidden=!(curBrand||search.on);}
  function trimTxt(m){var fl=(m.families||[]).filter(function(f){return f.kind==='fleet'}); if(!fl.length)return String(m.trims); var n=0; (m.families||[]).forEach(function(f){if(f.kind!=='fleet')n+=f.trims}); return n+' + '+(fl.every(function(f){return /^Tour\b/.test(f.name)})?'Tour':'fleet')}
  // Best brochure mileage per model, from the finder's data (fetch shared with app.js); a star marks an ARAI figure the brochure lacks
  var EFF=null;
  function effLoad(){
    var pr=window.gsFinder||get('data/finder.json');
    pr.then(function(j){
      var out={}, fi=j.famFields, ri=j.rowFields, x=function(a,k,f){return a[f.indexOf(k)]};
      j.rows.forEach(function(a){
        var fm=j.fams[x(a,'fi',ri)], key=x(fm,'b',fi)+'|'+x(fm,'m',fi), e=x(a,'eff',ri), u=x(a,'effU',ri), fuel=x(a,'fuel',ri), star=x(a,'effX',ri)>=0;
        if(e==null||!u)return;
        var kind=fuel==='Electric'?'ev':(u==='kmpl'?'liq':'cng'), o=out[key]||(out[key]={});
        var c=o[kind]; if(!c||e>c.v||(e===c.v&&c.star&&!star))o[kind]={v:e,u:u,star:star};
      });
      EFF=out; if(brandIdx||search.on)grid(true);
    }).catch(function(){EFF={}; if(brandIdx)grid();});
  }
  function effRow(bid,m){
    if(!EFF)return '<span class="row"><span>Mileage</span><b>…</b></span>';
    var o=EFF[bid+'|'+m.id]||{}, ice=(m.fuels||[]).some(function(f){return f!=='Electric'}), ev=m.body==='Electric'||(m.fuels?!ice:(!o.liq&&!o.cng&&!!o.ev)), c=ev?o.ev:(o.liq||o.cng);
    if(c&&c.star)$('#srStar').hidden=false;
    var v=c?(c.u!=='km'?'Up to ':'')+String(c.v).replace(/\.0$/,'')+' '+c.u+(c.star?'*':''):'Not in brochure';
    return '<span class="row"><span>'+(ev?'Range':'Mileage')+'</span><b'+(c?'':' class="na"')+(c&&c.star?' title="ARAI figure listed by Autocar India, not from the brochure"':'')+'>'+esc(v)+'</b></span>';
  }
  function card(m,bid,bname){
    var fam=m.families.filter(function(f){return f.kind!=='base'}).map(function(f){return f.name}).join(' · ');
    var pu=m.psMin?'PS':(m.kwMin?'kW':'PS'), lo=m.psMin||m.kwMin, hi=m.psMin?m.psMax:m.kwMax; var ps=lo?(lo===hi?lo:lo+'–'+hi):'—';
    return '<button type="button" class="sr-card" data-b="'+esc(bid)+'" data-m="'+esc(m.id)+'" data-flip-id="'+esc(bid+'|'+m.id)+'"><span class="body">'+(bname?esc(bname)+' · ':'')+(m.channel?esc(m.channel)+' · ':'')+esc(m.body)+' · '+esc(m.fuels.join(', '))+'</span><h3>'+esc(m.name)+'</h3><span class="fams">'+(fam?'Also: '+esc(fam):'&nbsp;')+'</span>'+
      '<span class="rows"><span class="row"><span>Power</span><b>'+(ps==='—'?'—':esc(String(ps).replace('.0',''))+' '+pu)+'</b></span>'+effRow(bid,m)+'<span class="row"><span>Length</span><b>'+(m.length?esc(m.length)+' mm':'—')+'</b></span><span class="row"><span>Trims</span><b>'+esc(trimTxt(m))+'</b></span></span>'+
      '<span class="pfoot">'+(m.fromJaipur?'<span class="pl">From</span><b>'+lakh(m.fromJaipur)+'</b><span class="pc">ex-showroom '+(m.priceNoCity?'(no city named)':'Jaipur')+'</span>':'<span class="pl">Price</span><b class="na">Not listed yet</b>')+'</span></button>';
  }
  // Search every brand at once (the brand indexes are small and load on the first search)
  var search={on:false,q:'',all:null,fz:null};
  var fuseP=null, FH='sha384-jW+hAkzhRRnc5jsAFxsLkIxjcDi21dLsLrfJOwxbINN+4X6AwpIalvHkzDpniL28';
  function fuseLoad(){
    if(window.Fuse)return Promise.resolve();
    if(fuseP)return fuseP;
    var list=['https://cdn.jsdelivr.net/npm/fuse.js@7.1.0/dist/fuse.basic.min.js','https://unpkg.com/fuse.js@7.1.0/dist/fuse.basic.min.js'];
    fuseP=new Promise(function(res,rej){var i=0;(function next(){if(i>=list.length){fuseP=null;return rej(new Error('fuse'));} var el=document.createElement('script'); el.src=list[i++]; el.integrity=FH; el.crossOrigin='anonymous'; el.onload=function(){window.Fuse?res():next()}; el.onerror=function(){el.remove();next()}; document.head.appendChild(el);})();});
    return fuseP;
  }
  function allIdx(){ if(!search.all) search.all=Promise.all(brands.map(function(b){return get(b.file).then(function(ix){return {b:b,ix:ix}})})); return search.all; }
  function norm(t){t=String(t||''); if(t.normalize)t=t.normalize('NFD').replace(/[\u0300-\u036f]/g,''); return t.toLowerCase().replace(/[^a-z0-9]+/g,'')}
  function grid(now){
    if(!search.on&&!brandIdx)return door();
    if(search.on){
      var q=norm(search.q);
      return allIdx().then(function(all){
        if(!search.on||norm(search.q)!==q)return;
        var hits=[]; all.forEach(function(x){x.ix.models.forEach(function(m){var hay=norm(x.b.name+' '+m.name+' '+m.families.map(function(f){return f.name}).join(' ')); if(hay.indexOf(q)>=0||norm(m.name+x.b.name).indexOf(q)>=0)hits.push({m:m,b:x.b})})});
        var show=function(hits,close){
          if(!search.on||norm(search.q)!==q)return;
          $('#srAsOf').textContent=close?(hits.length===1?'1 close match':hits.length+' close matches'):hits.length+(hits.length===1?' car matches':' cars match');
          var ht=hits.map(function(h){return card(h.m,h.b.id,h.b.name)}).join('')||'<p class="sr-note">No car in our showroom matches "'+esc(search.q)+'" yet. Try a shorter name, like Creta or Thar.</p>';
          if(close&&hits.length)ht='<p class="sr-note sr-close">No exact match for "'+esc(search.q)+'", so here are the closest names.</p>'+ht;
          cardsIn(redraw(ht)||now);
        };
        if(hits.length||q.length<4)return show(hits,false);
        // Typo-tolerant fallback (Fuse.js, loaded on the first search that finds nothing exact)
        fuseLoad().then(function(){
          if(!search.fz){var items=[]; all.forEach(function(x){x.ix.models.forEach(function(m){items.push({m:m,b:x.b,k:[norm(m.name),norm(x.b.name+m.name)].concat(m.families.map(function(f){return norm(f.name)}))})})}); search.fz=new window.Fuse(items,{keys:['k'],threshold:0.4,ignoreLocation:true,minMatchCharLength:2,includeScore:true});}
          var r=search.fz.search(q), best=r.length?r[0].score:0;
          show(r.filter(function(x){return x.score<=best+0.1}).slice(0,6).map(function(x){return x.item}),true);
        }).catch(function(){show([],false)});
      });
    }
    var ms=brandIdx.models.filter(function(m){return body==='All'||m.body===body||(body==='Electric'&&isEV(m))});
    $('#srAsOf').textContent=brandIdx.models.length+' models · from '+brandIdx.name+' brochures';
    cardsIn(redraw(ms.map(function(m){return card(m,curBrand.id,'')}).join(''))||now);
  }
  /* Redraw the grid; cars already on screen glide to their new places (see gsFlip in app.js). True when they did. */
  function redraw(html){var g=$('#srGrid'), fl=!!g.querySelector('.sr-card')&&!!window.gsFlipOn&&window.gsFlipOn(); (window.gsFlip||function(a,b,f){f()})(g,'.sr-card[data-flip-id]',function(){g.innerHTML=html}); return fl}
  function cardsIn(now){
    var cards=$$('#srGrid .sr-card');
    if(now){cards.forEach(function(c){c.classList.add('in')}); return;}
    if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -40px'}); cards.forEach(function(c,i){c.style.transitionDelay=(i%4)*50+'ms';io.observe(c)})} else cards.forEach(function(c){c.classList.add('in')});
  }

  // EVs listed as a version of their petrol car
  function isEV(m){return m.fuels&&m.fuels.indexOf('Electric')>=0}
  function moved(ix,mid){return (ix.moved||[]).filter(function(x){return x.from===mid})[0]}

  // ---------- routing ----------
  function route(){
    var h=decodeURIComponent(location.hash||'');
    if(h==='#compare') return openCompare();
    var m=h.match(/^#car\/([\w-]+)\/([\w-]+)(?:\/([\w-]+))?(?:\/(.+))?$/);
    if(m){ if(!curBrand&&!search.on&&brands.some(function(x){return x.id===m[1]}))loadBrand(m[1]); return openModel(m[1],m[2],m[3],m[4]); }
    if($('#srSheet').classList.contains('open')) close(true);
  }
  function close(fromRoute){
    var s=$('#srSheet'); s.classList.remove('open'); document.body.classList.remove('sr-lock','sr-car');
    if(!fromRoute){ history.pushState('', document.title, location.pathname+location.search+'#showroom'); }
  }
  function sheet(title,html){
    var s=$('#srSheet'); s.innerHTML='<div class="sr-top"><div class="wrap"><span class="ttl">'+esc(title)+'</span><button class="sr-x" type="button" aria-label="Close">×</button></div><div class="wrap" id="srTopx"></div></div>'+html;
    $('.sr-x',s).addEventListener('click',function(){close()});
    s.classList.add('open'); document.body.classList.add('sr-lock'); document.body.classList.toggle('sr-car',title!=='Compare'); s.scrollTop=0; s.focus();
  }

  // ---------- model sheet ----------
  function openModel(bid,mid,fid,trim){
    var b=brands.filter(function(x){return x.id===bid})[0]; if(!b) return;
    get(b.file).then(function(ix){var meta=ix.models.filter(function(x){return x.id===mid})[0];
      if(!meta){var mv=moved(ix,mid); if(mv){history.replaceState('',document.title,location.pathname+location.search+'#car/'+bid+'/'+mv.to+'/'+mv.family+(trim?'/'+encodeURIComponent(trim):'')); return openModel(bid,mv.to,mv.family,trim)} return}
      return get(meta.file).then(function(m){render(b,ix,m,fid,trim)})})
      .catch(function(){sheet('Showroom','<div class="wrap sr-hero"><p>This car could not load. Please try again.</p></div>')});
  }
  function render(b,ix,m,fid,trim){
    var f=m.families.filter(function(x){return x.id===fid})[0]||m.families[0];
    var ti=Math.max(0,f.trims.indexOf(trim)); trim=f.trims[ti];
    cur={b:b,m:m,f:f,ti:ti};
    var chan=((ix.models||[]).filter(function(x){return x.id===m.id})[0]||{}).channel;
    var src=f.source.label;
    var kpi=function(label){for(var g=0;g<f.specs.length;g++)for(var r=0;r<f.specs[g].rows.length;r++){var row=f.specs[g].rows[r]; if(row.label===label) return row}};
    var pw=kpi('Max power'), tq=kpi('Max torque'), len=kpi('Overall length'), wb=kpi('Wheelbase'), rng=kpi('Range (MIDC P1+P2, ARAI)')||kpi('Range*')||kpi('Range (MIDC P1+P2)')||kpi('Range (ARAI)');
    var sys=kpi('Total system max power'), one=function(y){var n=+y.replace(/[^\d.]/g,'');return String(Math.round(n*10)/10)};
    var unitOf=function(re){return pw?pw.values.map(function(v,i){var sv=sys&&sys.values[i]; if(sv&&re.test(sv)){re.lastIndex=0; v=sv} re.lastIndex=0; var x=v.match(re);return x?x.map(one).join(' / '):''}).filter(Boolean):[]};
    var ps=unitOf(/[\d.]+ ?PS\b/g), pwu='PS'; if(!ps.length){ps=unitOf(/[\d.]+ ?kW/g); pwu='kW';}
    var uniq=function(a){return a.filter(function(v,i){return a.indexOf(v)===i})};
    var kp=[
      [ps.length?uniq(ps).join(' / ')+' '+pwu:'—','Max power'+(f.specCols.length>1?' by powertrain':'')],
      rng?[uniq(rng.values).join(' / ')+' km','Claimed range']:[ (tq&&tq.values[0]&&!/Not stated/.test(tq.values[0]))?uniq([].concat.apply([],tq.values.map(function(v){if(tq.unit==='Nm'&&/^[\d.]+$/.test(v))v=v+' Nm';return (v.match(/[\d.]+ ?Nm/g)||[]).map(function(x){return x.replace(/ ?Nm/,'')})}))).join(' / ')+' Nm':'—','Max torque'],
      [len?len.values[0]+' mm':'—','Length'],
      [wb?wb.values[0]+' mm':'—','Wheelbase']];
    var famPills=m.families.length>1?'<div class="sr-fams">'+m.families.map(function(x){return '<a class="sr-pill" aria-pressed="'+(x===f)+'" href="#car/'+b.id+'/'+m.id+'/'+x.id+'">'+esc(x.name)+(x.kind==='fleet'?' · fleet/taxi':'')+'</a>'}).join('')+'</div>':'';
    var inCmp=cmp.some(function(c){return c.m===m.id&&c.f===f.id&&c.t===trim});
    var html='<div class="wrap">'+
      '<div class="sr-hero"><div class="k">'+esc(b.name)+(chan?' · '+esc(chan):'')+' · '+esc(m.body)+(f.kind==='nline'?' · N Line':f.kind==='fleet'?' · Fleet / taxi':f.kind==='ev'?' · Electric':'')+'</div><h2>'+esc(f.name)+'</h2><div class="sub">'+esc(f.trims.length)+' trim'+(f.trims.length>1?'s':'')+' · '+esc(f.specCols.join(' · '))+'</div>'+famPills+
      '<div class="sr-kpis">'+kp.map(function(k){return '<div class="sr-kpi"><b>'+esc(k[0]).split(' / ').map(function(v,i,a){return '<span class="nw">'+v+(i<a.length-1?' /':'')+'</span>'}).join(' ')+'</b><span>'+esc(k[1])+'</span></div>'}).join('')+'</div>'+
      '<p class="sr-note">Every figure below is taken from the '+esc(src)+' unless a note beside it names another source. The small page tag next to each section shows where to find it.</p></div>'+
      '<nav class="sr-nav" aria-label="Sections">'+[['ov','Trims'],['sp','Specifications'],['fe','Features'],['co','Colours'],['wa','Warranty'],['pr','Price'],['nt','Notes']].map(function(x,i){return '<a href="#" data-to="sr-'+x[0]+'"'+(i?'':' class="on"')+'>'+x[1]+'</a>'}).join('')+'</nav></div>';
    // trims & plan
    html+='<section class="sr-sec wrap" id="sr-ov"><h3>Trims and powertrains</h3><p class="lead">Pick a trim above to see exactly what it gets. Highlighted cells show the gearboxes each trim is sold with.'+cite(f.plan.length?(f.features[0]&&f.features[0].rows[0]?f.features[0].rows[0].page:f.specPage):f.specPage,src)+'</p>'+
      (f.plan.length?'<div class="sr-scroll"><table class="sr-tbl sr-plan"><thead><tr><th>Powertrain</th>'+f.trims.map(function(t,i){return '<th class="'+(i===ti?'cur':'')+'">'+esc(t)+'</th>'}).join('')+'</tr></thead><tbody>'+
      f.plan.map(function(p){return '<tr><th>'+esc(p.label)+'</th>'+p.cells.map(function(c,i){var on=c&&c!=='-';return '<td class="'+(on?'on ':'')+(i===ti?'cur':'')+'">'+esc(on?(c==='Yes'||c==='S'?'✓':c):'—')+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>':'<p>'+esc(f.trims.join(', '))+'</p>')+
      '<p style="margin-top:22px"><button type="button" class="sr-add'+(inCmp?' on':'')+'" id="srAdd">'+(inCmp?'Added to compare':'Add '+esc(trim)+' to compare')+'</button></p></section>';
    // specs
    html+='<section class="sr-sec wrap" id="sr-sp"><h3>Specifications</h3><p class="lead">As printed in the brochure\'s technical specifications table.'+cite(f.specPage,src)+'</p><div class="sr-scroll"><table class="sr-tbl"><thead><tr><th>Item</th>'+f.specCols.map(function(c){return '<th>'+esc(c)+'</th>'}).join('')+'</tr></thead><tbody>'+
      f.specs.map(function(g){return '<tr class="grp"><td colspan="'+(1+f.specCols.length)+'">'+esc(g.group)+'</td></tr>'+g.rows.map(function(r){
        var same=r.values.every(function(v){return v===r.values[0]});
        var tds=same?'<td colspan="'+f.specCols.length+'">'+esc(r.values[0])+(r.unit?' <span style="color:var(--muted)">'+esc(r.unit)+'</span>':'')+'</td>':r.values.map(function(v){return '<td>'+esc(v)+(r.unit&&v?' <span style="color:var(--muted)">'+esc(r.unit)+'</span>':'')+'</td>'}).join('');
        return '<tr><th>'+esc(r.label)+(r.note?'<div style="color:var(--muted);font-size:12px;margin-top:4px">'+esc(r.note)+'</div>':'')+'</th>'+tds+'</tr>'}).join('')}).join('')+'</tbody></table></div>'+
      (f.accessories?'<p class="sr-note">Dealer-fit accessory options listed in the leaflet: '+esc(f.accessories.items.join('; '))+'.'+cite(f.accessories.page,src)+'</p>':'')+'</section>';
    // features
    var total=0,std=0,known=0; f.features.forEach(function(s){s.rows.forEach(function(r){total++; if((r.cells[ti]||'')!=='')known++; if(/^S|Yes/.test(r.cells[ti]||''))std++})});
    html+='<section class="sr-sec wrap" id="sr-fe"><h3>Features</h3><p class="lead">'+(known?'<b style="color:#fff">'+std+'</b> of '+total+' listed features are fitted to the '+esc(trim)+'. Switch to all trims to see the full matrix.':'The brochure lists these '+total+' features without saying which trims get them, so each one shows as not stated.')+'</p>'+
      '<div class="sr-tools"><input class="sr-search" id="srQ" type="search" placeholder="Search features, for example sunroof or ADAS" aria-label="Search features"><button class="sr-pill" type="button" id="srOnly" aria-pressed="false">Fitted only</button><button class="sr-pill" type="button" id="srMx" aria-pressed="false">All trims</button></div><div id="srFeat"></div></section>';
    // colours
    html+='<section class="sr-sec wrap" id="sr-co"><h3>Colours</h3><p class="lead">'+(f.colours.none?esc(f.colours.note||'The brochure does not list colours.'):'Names as listed in the brochure. Swatches are an approximate guide to the tone; '+(f.colours.note?esc(f.colours.note):'see the brochure for exact availability by trim.'))+'</p>'+
      f.colours.groups.map(function(g){return '<div class="sr-cgrp"><h4>'+esc(g.name)+cite(g.page,src)+'</h4>'+(g.interior?'<p class="int">Interior: '+esc(g.interior)+'</p>':'<p class="int"></p>')+'<div class="sr-cols">'+
        g.items.map(function(c){var nm=c.name.replace(/\s*\(new\)/i,'');return '<div class="sw"><span class="dot'+(c.matte?' m':'')+'" style="background:'+esc(c.hex)+'">'+(c.roof?'<span class="roof" style="background:'+esc(c.roof)+'"></span>':'')+'</span><span>'+esc(nm)+(c.new?' <small style="color:var(--y)">New</small>':'')+(c.matte?'<br><small>Matte</small>':'')+'</span></div>'}).join('')+'</div></div>'}).join('')+
      (f.knight?'<div class="sr-flag">'+esc(f.knight.text)+cite(f.knight.page,src)+'</div>':'')+'</section>';
    // warranty
    html+='<section class="sr-sec wrap" id="sr-wa"><h3>Warranty</h3><p class="lead">From the brochure\'s disclaimer and ownership pages'+(f.warranty.items.some(function(w){return w.src})?', with the maker\'s own warranty page where the brochure is silent (source under each item)':'')+'.'+cite(f.warranty.page,src)+'</p><div class="sr-cards2">'+
      f.warranty.items.map(function(w){return '<div class="sr-box"><b>'+esc(w.label)+'</b><p>'+esc(w.text)+'</p>'+(w.src?'<p style="color:var(--muted);font-size:12px;margin-top:8px">'+esc(w.src)+'</p>':'')+'</div>'}).join('')+'</div></section>';
    // price (Jaipur, or the maker's own no-city price where it has no Jaipur page)
    var pr=f.price, pj=pr.jaipur, nc=!!pr.noCity, inJ=nc?'':' in Jaipur', colJ=nc?'Ex-showroom (no city named)':'Ex-showroom, Jaipur';
    html+='<section class="sr-sec wrap" id="sr-pr"><h3>Price</h3>';
    if(pj&&pj.rows.length){
      var mine=pj.rows.filter(function(r){return r.trim===trim}), low=mine.length?Math.min.apply(null,mine.map(function(r){return r.price})):null;
      html+='<p class="lead">'+(nc?'Tentative ex-showroom prices from '+esc(pr.source)+', checked on '+esc(pr.checked)+'. The price in your city may differ, so confirm with your dealer before you book.':'Tentative ex-showroom prices in Jaipur, checked on '+esc(pr.checked)+' on '+esc(pr.source)+'. Prices change often, so confirm with your dealer before you book.')+'</p>'+
        '<div class="sr-cards2"><div class="sr-box"><b>'+esc(trim)+'</b><p>'+(low!==null?'<span class="big">'+inr(low)+'</span><br><span style="color:var(--muted);font-size:13px">Starting price'+inJ+', across '+mine.length+' version'+(mine.length>1?'s':'')+' listed below</span>':esc(b.name)+'\'s '+(nc?'':'Jaipur ')+'price list has no version under this trim name.')+'</p></div>'+
        (pj.rows.length<2?'':'<div class="sr-box"><b>'+esc(f.name)+' range</b><p><span class="big">'+inr(pj.from)+'</span><br><span style="color:var(--muted);font-size:13px">Lowest of '+pj.rows.length+' versions listed'+(nc?'':' for Jaipur')+'</span></p></div>')+'</div>'+
        (mine.length<pj.rows.length?'<div class="sr-tools" style="margin-top:22px"><button class="sr-pill" type="button" id="srPrAll" aria-pressed="false">Show all '+pj.rows.length+' versions</button></div>':'<div style="height:22px"></div>')+
        '<div class="sr-scroll"><table class="sr-tbl sr-price" id="srPrT"><thead><tr><th>Version (as '+esc(b.name)+' lists it)</th><th>Trim</th><th>'+colJ+'</th></tr></thead><tbody>'+
        pj.rows.map(function(r){var on=r.trim===trim; return '<tr class="'+(on?'cur':'')+'"'+(on?'':' hidden')+'><th>'+esc(r.variant)+(r.dualTone?' <span class="sr-tag">Dual tone</span>':'')+'</th><td>'+(r.trim?esc(r.trim):'<span style="color:var(--muted)">Not in the brochure</span>')+'</td><td class="pr">'+inr(r.price)+'</td></tr>'}).join('')+
        '</tbody></table></div>'+(pj.note?'<p class="sr-note">'+esc(pj.note)+'</p>':'')+
        (pr.brochure?'<p class="sr-note">The fleet leaflet prints ₹'+pr.brochure.value.toLocaleString('en-IN')+' ex-showroom without naming a city; the Jaipur figure above is '+esc(b.name)+'\'s current one.</p>':'');
    } else html+='<p class="lead">A Jaipur price is not available yet. We publish one only after checking it against a dated Jaipur price source'+(pr.note?'. '+esc(pr.note):'')+'.</p>';
    html+='</section>';
    // notes
    html+='<section class="sr-sec wrap" id="sr-nt"><h3>Notes and sources</h3>'+(f.flags||[]).map(function(x){return '<div class="sr-flag">'+esc(x)+'</div>'}).join('')+
      (f.footnotes.length?'<p class="lead" style="margin-top:22px">Footnotes and symbols from the brochure:</p><ul class="sr-foot" style="padding-top:0;padding-bottom:0">'+f.footnotes.map(function(n){return '<li>'+esc(n)+'</li>'}).join('')+'</ul>':'')+
      '<p class="sr-foot">Source: '+esc(src)+' ('+esc(b.maker||b.name)+'). Specifications can change without notice; confirm with your dealer before you buy. Feature names are kept as the brochure prints them.</p></section>';
    sheet(m.name,html);
    $('#srTopx').innerHTML='<div class="sr-trims" role="group" aria-label="Trim">'+f.trims.map(function(t,i){return '<button type="button" class="sr-trim" data-i="'+i+'" aria-pressed="'+(i===ti)+'">'+esc(t)+'</button>'}).join('')+'</div>';
    $('#srTopx').addEventListener('click',function(e){var t=e.target.closest('[data-i]'); if(!t)return; var y=$('#srSheet').scrollTop; history.replaceState('', '', '#car/'+b.id+'/'+m.id+'/'+f.id+'/'+encodeURIComponent(f.trims[+t.getAttribute('data-i')])); render(b,ix,m,f.id,f.trims[+t.getAttribute('data-i')]); $('#srSheet').scrollTop=y;});
    $('#srAdd').addEventListener('click',function(){addCmp(m,f,trim,this)});
    var pa=$('#srPrAll'); if(pa)pa.addEventListener('click',function(){var on=this.getAttribute('aria-pressed')!=='true';this.setAttribute('aria-pressed',on);this.textContent=on?'Show '+trim+' only':'Show all '+f.price.jaipur.rows.length+' versions';$$('#srPrT tbody tr').forEach(function(tr){tr.hidden=!on&&!tr.classList.contains('cur')})});
    var st={q:'',only:false,mx:false}; drawFeat(f,ti,st);
    $('#srQ').addEventListener('input',function(){st.q=this.value.toLowerCase();drawFeat(f,ti,st)});
    $('#srOnly').addEventListener('click',function(){st.only=!st.only;this.setAttribute('aria-pressed',st.only);drawFeat(f,ti,st)});
    $('#srMx').addEventListener('click',function(){st.mx=!st.mx;this.setAttribute('aria-pressed',st.mx);drawFeat(f,ti,st)});
    $$('.sr-nav a').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();var t=document.getElementById(a.getAttribute('data-to'));if(t)$('#srSheet').scrollTo({top:t.offsetTop-130,behavior:'smooth'})})});
    if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){$$('.sr-nav a').forEach(function(a){a.classList.toggle('on',a.getAttribute('data-to')===e.target.id)})}})},{root:$('#srSheet'),rootMargin:'-45% 0px -50% 0px'}); $$('.sr-sec').forEach(function(s){io.observe(s)})}
  }
  function drawFeat(f,ti,st){
    var out=f.features.map(function(s,si){
      var rows=s.rows.filter(function(r){var txt=(r.label+' '+(r.cat||'')).toLowerCase(); if(st.q&&txt.indexOf(st.q)<0)return false; if(st.only&&!/^S|Yes/.test(r.cells[ti]||''))return false; return true});
      if(!rows.length)return '';
      var pages=rows.map(function(r){return r.page}).filter(function(v,i,a){return a.indexOf(v)===i});
      var body;
      if(st.mx){ body='<div class="sr-scroll"><table class="sr-tbl sr-mx"><thead><tr><th>Feature</th>'+f.trims.map(function(t,i){return '<th class="'+(i===ti?'cur':'')+'">'+esc(t)+'</th>'}).join('')+'</tr></thead><tbody>'+
        rows.map(function(r){return '<tr><th>'+(r.cat?'<span style="color:var(--muted);font-size:12px">'+esc(r.cat)+'</span><br>':'')+esc(r.label)+'</th>'+r.cells.map(function(c,i){return '<td class="'+cellCls(c)+(i===ti?' cur':'')+'">'+(c==='S'||c==='Yes'?'●':c==='-'?'—':c===''?'<span title="Not stated in brochure">n/s</span>':esc(c))+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>';
      } else body=rows.map(function(r){var v=r.cells[ti]; return '<div class="sr-f'+(v==='-'?' dim':'')+'"><span>'+(r.cat?'<span class="c">'+esc(r.cat)+'</span>':'')+esc(r.label)+'</span>'+status(v,true)+'</div>'}).join('');
      return '<details class="sr-acc"'+((si<1||st.q)?' open':'')+'><summary>'+esc(s.section)+'<span class="n">'+rows.length+' items · p.'+pages.join(', ')+'</span></summary><div class="in">'+body+'</div></details>';
    }).join('');
    $('#srFeat').innerHTML=out||'<p class="sr-empty">No features match.</p>';
  }

  // ---------- compare ----------
  function addCmp(m,f,t,btn){
    var i=-1; cmp.forEach(function(c,k){if(c.m===m.id&&c.f===f.id&&c.t===t)i=k});
    if(i>=0){cmp.splice(i,1); btn.classList.remove('on'); btn.textContent='Add '+t+' to compare'; save(); return}
    if(cmp.length>=4){toast('Compare holds 4 trims. Remove one first.');return}
    cmp.push({b:cur.b.id,m:m.id,f:f.id,t:t,n:f.name+' '+t}); btn.classList.add('on'); btn.textContent='Added to compare'; save(); toast('Added. Open Compare at the bottom right.');
  }
  function cmpBtn(){var b=$('#srCmpBtn'); if(!b)return; b.textContent='Compare ('+cmp.length+')'; b.classList.toggle('show',cmp.length>0)}
  function openCompare(){
    if(!cmp.length){sheet('Compare','<div class="wrap sr-hero"><h2>Compare</h2><div class="sr-empty">Open any car, pick a trim and choose “Add to compare”. You can compare up to four trims from different cars.</div></div>');return}
    Promise.all(cmp.map(function(c){var b=brands.filter(function(x){return x.id===c.b})[0]; return get(b.file).then(function(ix){var mv=moved(ix,c.m); if(mv){c.m=mv.to; c.f=mv.family; save()} var meta=ix.models.filter(function(x){return x.id===c.m})[0]; return get(meta.file)}).then(function(m){var f=m.families.filter(function(x){return x.id===c.f})[0]; return {c:c,m:m,f:f,ti:f.trims.indexOf(c.t)}})}))
    .then(function(items){
      var spec=function(it,label){for(var g=0;g<it.f.specs.length;g++)for(var r=0;r<it.f.specs[g].rows.length;r++){var row=it.f.specs[g].rows[r];if(row.label===label){var u=row.values.filter(function(v,i,a){return v!=='-'&&a.indexOf(v)===i}); if(!u.length)return '—';return u.join(' / ')+(row.unit&&u[0]&&!/Not stated/.test(u[0])?' '+row.unit:'')}}return '—'};
      var plan=function(it){var ps=it.f.plan.filter(function(p){var c=p.cells[it.ti];return c&&c!=='-'}); var t=ps.map(function(p){var c=p.cells[it.ti];return p.label+(c!=='Yes'&&c!=='S'?' ('+c+')':'')}).join('; '); if(!t)return it.f.specCols.join('; '); var col=it.f.specCols[it.ti]; if(col&&it.f.trims.join('|')===it.f.specCols.join('|')&&!/petrol|diesel|cng|hybrid|kwh|electric|battery/i.test(t))t=col+': '+t; return t};
      var price=function(it){var pj=it.f.price&&it.f.price.jaipur;if(!pj)return '—';var r=pj.rows.filter(function(x){return x.trim===it.c.t});return r.length?'From '+inr(Math.min.apply(null,r.map(function(x){return x.price})))+' ('+(it.f.price.noCity?'no city named':'Jaipur')+', tentative)':'—'};
      var keys=[['Price',price],['Powertrains',plan],['Max power',function(it){return spec(it,'Max power')}],['Hybrid system power',function(it){return spec(it,'Total system max power')}],['Max torque',function(it){return spec(it,'Max torque')}],['Transmission',function(it){return spec(it,'Type')}],
        ['Length',function(it){return spec(it,'Overall length')}],['Width',function(it){return spec(it,'Overall width')}],['Height',function(it){return spec(it,'Overall height')}],['Wheelbase',function(it){return spec(it,'Wheelbase')}],
        ['Fuel tank',function(it){return spec(it,'Fuel tank capacity')}],['Battery',function(it){return spec(it,'Battery')}],['Range',function(it){var v=spec(it,'Range (MIDC P1+P2, ARAI)');return v==='—'?spec(it,'Range (ARAI)'):v}],['Rear brakes',function(it){return spec(it,'Rear brakes')}],
        ['Colours',function(it){var n=0;it.f.colours.groups.forEach(function(g){n+=g.items.length});return n+' listed'}],
        ['Warranty',function(it){return it.f.warranty.items.map(function(w){return w.label+': '+w.text}).join(' · ')}]];
      var norm=function(s){return s.toLowerCase().replace(/[\^#*~@&]+/g,'').replace(/\s+/g,' ').trim()};
      var feats={}, order=[];
      items.forEach(function(it,k){it.f.features.forEach(function(s){s.rows.forEach(function(r){var key=s.section+'|'+norm((r.cat?r.cat+' – ':'')+r.label); if(!feats[key]){feats[key]={s:s.section,l:(r.cat?r.cat+' – ':'')+r.label,v:[]};order.push(key)} feats[key].v[k]=r.cells[it.ti]})})});
      var html='<div class="wrap"><div class="sr-hero"><div class="k">Compare</div><h2>Side by side</h2><div class="sr-tools" style="margin-top:22px"><button class="sr-pill" type="button" id="srDiff" aria-pressed="false">Only differences</button></div><p style="color:var(--muted);font-size:14px;margin-top:14px">Key specifications are shown for the whole car. Where it has more than one engine or battery, the figures for each are separated by “/”; the Powertrains row shows which ones this trim gets.</p></div>'+
        '<div class="sr-scroll"><table class="sr-tbl sr-cmp" id="srCmpT"><thead><tr><th></th>'+items.map(function(it,k){return '<th>'+esc(it.m.name)+(it.c.t===it.m.name?'':' <span style="color:var(--y)">'+esc(it.c.t)+'</span>')+'<small>'+(it.f.name===it.m.name?'':esc(it.f.name)+' · ')+esc(it.f.source.label)+'</small><button class="rm" type="button" data-rm="'+k+'">Remove</button></th>'}).join('')+'</tr></thead><tbody>'+
        '<tr class="grp"><td colspan="'+(items.length+1)+'">Key specifications</td></tr>'+
        keys.map(function(kk){var vals=items.map(kk[1]); if(vals.every(function(v){return v==='—'}))return ''; var diff=vals.some(function(v){return v!==vals[0]}); return '<tr data-d="'+diff+'"><th>'+esc(kk[0])+'</th>'+vals.map(function(v){return '<td>'+esc(v)+'</td>'}).join('')+'</tr>'}).join('');
      var lastS='';
      order.forEach(function(key){var x=feats[key]; if(x.s!==lastS){html+='<tr class="grp"><td colspan="'+(items.length+1)+'">'+esc(x.s)+'</td></tr>';lastS=x.s}
        var vals=items.map(function(_,k){return x.v[k]}); var diff=vals.some(function(v){return v!==vals[0]});
        html+='<tr data-d="'+diff+'"><th>'+esc(x.l)+'</th>'+vals.map(function(v){return '<td>'+(v===undefined?'<span class="st n" title="Not listed in this car\'s brochure">Not listed</span>':status(v,true))+'</td>'}).join('')+'</tr>'});
      html+='</tbody></table></div><p class="sr-foot">“Not listed” means that car\'s brochure has no row with this name; brochures word some features differently, so check the car\'s own sheet before deciding.</p></div>';
      sheet('Compare',html);
      $('#srDiff').addEventListener('click',function(){var on=this.getAttribute('aria-pressed')!=='true';this.setAttribute('aria-pressed',on);$$('#srCmpT tbody tr[data-d]').forEach(function(tr){tr.hidden=on&&tr.getAttribute('data-d')==='false'})});
      $$('[data-rm]').forEach(function(b){b.addEventListener('click',function(){cmp.splice(+b.getAttribute('data-rm'),1);save();openCompare()})});
    }).catch(function(){sheet('Compare','<div class="wrap sr-hero"><p>Compare could not load. Please try again.</p></div>')});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init); else init();
})();
