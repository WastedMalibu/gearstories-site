/* GearStories India site script */
{
  /* 5-year scheduled service costs (₹) load from data/service.json: one entry per car, each with its own source and date.
     Each year is [low, high]; equal values mean the source gives one figure. */
  var svc={}, svcOrder=[];
  var $=function(id){return document.getElementById(id);};
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  var store={get:function(k){try{return localStorage.getItem('gs_'+k);}catch(e){return null;}},set:function(k,v){try{localStorage.setItem('gs_'+k,v);}catch(e){}}};
  var inr=function(n){return '₹'+Math.round(n).toLocaleString('en-IN');};
  var rng2=function(a,b){return a===b?inr(a):inr(a)+'–'+inr(b);};
  $('yr').textContent=new Date().getFullYear();
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Hero monogram: sinks slower than the page as you scroll, so it melts away behind the words (off when reduced motion is on) */
  (function(){var h=document.querySelector('.hero'),pic=h&&h.querySelector('.hero-bg .mono'),t=0; if(!pic||reduce)return;
    function f(){t=0; var y=Math.min(Math.max(window.pageYOffset||0,0),h.offsetHeight); pic.style.transform='translate3d(0,'+(y*0.4).toFixed(1)+'px,0) scale('+(1+y/h.offsetHeight*0.06).toFixed(4)+')';}
    window.addEventListener('scroll',function(){if(!t)t=requestAnimationFrame(f);},{passive:true}); window.addEventListener('resize',f); f();})();
  var hasIO='IntersectionObserver' in window;

  /* Small toast and share helper (share links for the estimator and the variant finder) */
  function toast(t){var el=$('srToast'); if(!el)return; el.textContent=t; el.classList.add('show'); clearTimeout(toast.t); toast.t=setTimeout(function(){el.classList.remove('show');},2200);}
  function shareLink(hash,title){
    var url=location.href.split('#')[0]+hash;
    var keep=function(){try{history.replaceState(null,'',hash);}catch(e){} toast('Copy the link from your address bar');};
    if(navigator.share&&/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)){navigator.share({title:title,url:url}).catch(function(){});return;}
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(url).then(function(){toast('Link copied');},keep);}else keep();
  }

  /* Scroll reveal: script adds the class, so nothing hides if the script fails */
  var rvIO=(!reduce&&hasIO)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');rvIO.unobserve(e.target);}});},{rootMargin:'0px 0px -40px'}):null;
  function reveal(els,stagger){if(!rvIO)return; [].forEach.call(els,function(el,i){el.classList.add('rv'); if(stagger)el.style.transitionDelay=Math.min(i,7)*40+'ms'; rvIO.observe(el);});}
  reveal(document.querySelectorAll('.band .head,.sr-head,.reels h2,.about>div:first-child,.pillar,.dial'));

  /* Service cost estimator: the car list is built from the data file, grouped by brand, so new cars appear without code changes */
  var sSel=$('sModel');
  function svcLoad(d){
    var cars=(d&&d.cars)||[], groups={}, order=[];
    cars.forEach(function(c){svc[c.key]=c; if(!groups[c.brand]){groups[c.brand]=[];order.push(c.brand);} groups[c.brand].push(c);});
    order.sort(function(x,y){var ix=groups[x].some(function(c){return c.inShowroom;}),iy=groups[y].some(function(c){return c.inShowroom;}); return ix===iy?x.localeCompare(y):(ix?-1:1);});
    sSel.innerHTML=order.map(function(b){return '<optgroup label="'+esc(b)+(groups[b].some(function(c){return c.inShowroom;})?'':' (not in our showroom yet)')+'">'+groups[b].slice().sort(function(x,y){return x.n.localeCompare(y.n);}).map(function(c){return '<option value="'+esc(c.key)+'">'+esc(c.n.replace(new RegExp('^'+b+'\\s+'),''))+'</option>';}).join('')+'</optgroup>';}).join('');
    svcOrder=cars.map(function(c){return c.key;});
    var models=svcOrder.map(function(k){return svc[k].n.replace(/\s*\(.*\)$/,'');}).filter(function(v,i,a){return a.indexOf(v)===i;}).length;
    if($('statSvc'))$('statSvc').textContent=models;
    if($('svcChip'))$('svcChip').textContent=models+' cars · '+order.length+' brands';
    var savedCar=store.get('car'); sSel.value=(savedCar&&svc[savedCar])?savedCar:(svc.creta?'creta':svcOrder[0]);
    est();
  }
  var shown={lo:0,hi:0}, seen=reduce||!hasIO, raf=0;
  function countTo(lo,hi){
    var el=$('sTotal'), from={lo:shown.lo,hi:shown.hi}, t0=null;
    el.classList.toggle('long',lo!==hi);
    cancelAnimationFrame(raf);
    if(reduce||!seen){shown={lo:lo,hi:hi}; el.textContent=rng2(lo,hi); return;}
    var step=function(t){
      if(t0===null)t0=t; var k=Math.min(1,(t-t0)/450), e=1-Math.pow(1-k,3);
      var a=from.lo+(lo-from.lo)*e, b=from.hi+(hi-from.hi)*e;
      el.textContent=lo===hi?inr(a):inr(a)+'–'+inr(b);
      if(k<1)raf=requestAnimationFrame(step); else {shown={lo:lo,hi:hi}; el.textContent=rng2(lo,hi);}
    };
    raf=requestAnimationFrame(step);
  }
  function est(){
    var c=svc[sSel.value]; if(!c)return;
    if(est.ready)store.set('car',sSel.value);
    var lo=0,hi=0,max=0,mi=0;
    c.y.forEach(function(r,i){lo+=r[0];hi+=r[1];if(r[1]>max){max=r[1];mi=i;}});
    $('sTotalSr').textContent='Estimated 5-year total: '+rng2(lo,hi);
    countTo(lo,hi);
    var old=[].map.call($('sBars').querySelectorAll('.fill'),function(f){return f.style.width;});
    $('sBars').innerHTML=c.y.map(function(r,i){
      var w=Math.max(4,Math.round(r[1]/max*100));
      var start=seen&&!reduce?(old[i]||'0%'):(seen?w+'%':'0%');
      return '<div class="bar'+(i===mi?' max':'')+'"><span>Year '+(i+1)+'</span><div class="track"><div class="fill" data-w="'+w+'" style="width:'+start+'"></div></div><span class="amt">'+rng2(r[0],r[1])+'</span></div>';
    }).join('');
    if(seen)growBars();
    $('sNote').textContent=c.n+'. Service interval: '+c.k+'.'+(c.note?' '+c.note:'')+(c.src?' Source: '+c.src+'.':'');
  }
  function growBars(){
    var fills=$('sBars').querySelectorAll('.fill');
    void $('sBars').offsetWidth;
    requestAnimationFrame(function(){[].forEach.call(fills,function(f){f.style.width=f.getAttribute('data-w')+'%';});});
  }
  sSel.addEventListener('change',function(){est.ready=true; est();});
  var svcReady=fetch('data/service.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){svcLoad(d);return d;}).catch(function(){sSel.innerHTML='<option>Couldn\'t load the service data. Please refresh.</option>';return null;});
  if(!seen){
    var svIO=new IntersectionObserver(function(es){if(es[0].isIntersecting){svIO.disconnect(); seen=true; var t=shown; shown={lo:0,hi:0}; countTo(t.lo,t.hi); growBars();}},{threshold:.35});
    svIO.observe($('sBars'));
  }
  $('sShare').addEventListener('click',function(){if(svc[sSel.value])shareLink('#service/'+sSel.value,'GearStories service cost: '+svc[sSel.value].n);});

  /* News */
  var news=[],tag='All',firstNews=true;
  function drawNews(){
    var list=tag==='All'?news:news.filter(function(i){return i.tag===tag;});
    $('newsGrid').innerHTML=list.map(function(i){
      var u=/^https:\/\//.test(i.url)?i.url:'#';
      return '<article class="news"><span class="tag">'+esc(i.tag)+'</span><h3><a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(i.title)+'</a></h3>'+(i.summary?'<p>'+esc(i.summary)+'</p>':'')+'<span class="meta">'+esc(i.publisher)+' · '+esc(i.date)+'</span></article>';
    }).join('')||'<p class="note">No stories in this topic today.</p>';
    if(firstNews){firstNews=false; reveal($('newsGrid').querySelectorAll('.news'),true);}
  }
  function drawFilters(){
    var tags=['All'];
    news.forEach(function(i){if(i.tag&&tags.indexOf(i.tag)<0)tags.push(i.tag);});
    $('newsFilters').innerHTML=tags.map(function(t){return '<button type="button" aria-pressed="'+(t===tag)+'" data-t="'+esc(t)+'">'+esc(t)+'</button>';}).join('');
  }
  $('newsFilters').addEventListener('click',function(e){
    var b=e.target.closest('button'); if(!b)return;
    tag=b.getAttribute('data-t'); drawFilters(); drawNews();
  });
  fetch('news.json',{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(j){
    news=(j&&j.items)||[];
    if($('statNews'))$('statNews').textContent=news.length;
    if(j.updated)$('newsDate').textContent='Updated '+j.updated;
    drawFilters(); drawNews();
  }).catch(function(){$('newsGrid').innerHTML='<p class="note">Today\'s news couldn\'t load. Please refresh the page.</p>';});

  /* Variant finder: every Jaipur-priced version in the showroom (data/finder.json, built by scripts/build_finder.py) */
  var F={rows:[],keys:[],steps:[],svc:{}}, fields=['vBody','vFuel','vTrans','vPeople','vPri'];
  var rng=$('vBudget'), cityR=$('vCity'), style='mixed', sortBy='value', VALK=.25, BAND=.7;
  /* Weights are GearStories' judgement, shown in "How we score". Comfort and safety items are counted from each trim's brochure feature list. */
  var SAFE={airbags6:3,esc:3,adas:2,tpms:1,discs4:1,hillhold:.5};
  var COMF={sunroof:1,wireless:1,autoac:1,rearac:1,cruise:1,vent:1,ledhead:.5,alloys:.5,connected:1,push:.5,touch:1,rearcam:1,rearsens:.5,cam360:.5,paddles:.25};
  var STY={calm:{n:'Sedated foot',perf:.4,eff:2,run:1.5,drive:0},mixed:{n:'Mixed',perf:1,eff:1,run:1,drive:0},heavy:{n:'Heavy foot',perf:1.8,eff:.7,run:1,safe:1.2,drive:6},f1:{n:'F1 driver',perf:2.8,eff:.3,run:.6,drive:14}};
  /* Optional #1 priority: multiplies the weights it names (fam is rear AC vents and boot space, counted only when this priority is picked) */
  var PRI={any:{n:'No preference'},mileage:{n:'Mileage',eff:2.5,run:1.5},drive:{n:'Driving experience',perf:1.8,driveAdd:10},family:{n:'Family comfort',boot:1.8,comf:1.15,famAdd:18},safety:{n:'Safety',safe:2},tech:{n:'Features and tech',comf:1.8},cost:{n:'Low running cost',run:3,eff:1.4,war:2}};
  var SEG=['Hatchback','Sedan','Compact SUV','Mid-size SUV','Large SUV'];
  var NEXT={'Hatchback':['Compact SUV','Sedan'],'Sedan':['Mid-size SUV'],'Compact SUV':['Mid-size SUV'],'Mid-size SUV':['Large SUV'],'Large SUV':['Large SUV'],'MPV / van':['Large SUV','MPV / van'],'Pickup':['Large SUV']};
  function lakhTxt(l){return l>=100?'₹'+(l/100).toFixed(l>=1000?1:2).replace(/\.?0+$/,'')+' crore':'₹'+(Math.round(l*100)/100).toString()+' lakh';}
  function priceTxt(p){var l=p/1e5; return l>=100?'₹'+(l/100).toFixed(2)+' Cr':'₹'+l.toFixed(2)+' L';}
  function buildSteps(minP,maxP){
    var lo=Math.ceil(minP/5e4)*0.5, hi=Math.ceil(maxP/1e5), out=[], v=lo;
    while(v<30&&v<hi){out.push(+v.toFixed(2)); v+=0.5;}
    v=Math.max(v,30); while(v<100&&v<hi){out.push(v); v+=2.5;}
    v=Math.max(v,100); while(v<hi){out.push(v); v+=10;}
    out.push(hi); return out;
  }
  function budget(){return F.steps[+rng.value]||12;}
  function setBudget(l){var i=0; for(var k=0;k<F.steps.length;k++){if(F.steps[k]<=l)i=k;} rng.value=i;}
  function pctl(list,get){ /* percentile rank 0..1 for each row's value, nulls stay null */
    var vals=list.map(get).filter(function(v){return v!=null&&isFinite(v);}).sort(function(a,b){return a-b;}), n=vals.length;
    return function(v){ if(v==null||!n)return null; var lo=0,hi=n; while(lo<hi){var m=(lo+hi)>>1; if(vals[m]<v)lo=m+1; else hi=m;} var lo2=lo; hi=n; while(lo<hi){var m2=(lo+hi)>>1; if(vals[m2]<=v)lo=m2+1; else hi=m2;} return n<2?.5:((lo2+lo-1)/2)/(n-1); };
  }
  function pool(r){return r.fuel==='Electric'?'ev':(r.fuel==='CNG'?'cng':'liq');}
  function prep(){
    var R=F.rows, pPS=pctl(R,function(r){return r.ps;}), pPT=pctl(R,function(r){return r.kerb&&r.ps?r.ps/r.kerb*1000:null;});
    var pEff={}; ['ev','cng','liq'].forEach(function(k){pEff[k]=pctl(R.filter(function(r){return pool(r)===k;}),function(r){return r.eff;});});
    var pBoot=pctl(R,function(r){return r.boot;}), pGC=pctl(R,function(r){return r.gc;}), pRun=pctl(R,function(r){return r.svc?-r.svc:null;});
    R.forEach(function(r){
      var known=r.featKnown>0, f=r.fm;
      function grp(W){var s=0,w=0; for(var k in W){if(k==='discs4'&&f.discs4==null)continue; if(!known&&k!=='discs4')continue; s+=W[k]*(f[k]||0); w+=W[k];} return w?s/w:null;}
      r.c={safe:grp(SAFE),comf:known?grp(COMF):null,perf:r.ps==null?null:(r.kerb?(pPS(r.ps)+pPT(r.ps/r.kerb*1000))/2:pPS(r.ps)),
        eff:r.eff==null?(pool(r)==='ev'?null:.4):pEff[pool(r)](r.eff),boot:pBoot(r.boot),gc:pGC(r.gc),
        war:r.wy==null?null:(r.wy>=5?1:(r.wy>=3?(r.wkm===0?.75:.5):.2)),run:r.svc?pRun(-r.svc):null,
        drive:((f.paddles||0)*.4+({DCT:.35,AT:.2,CVT:.1,MT:.25,AMT:0})[r.gear||'MT']+(f.discs4||0)*.25),
        fam:known?(f.rearac||0)*.6+(pBoot(r.boot)==null?.4:pBoot(r.boot))*.4:null};
    });
  }
  function weights(){
    var c=+cityR.value/100, st=STY[style], ppl=+$('vPeople').value, pr=PRI[$('vPri').value]||PRI.any;
    var W={comf:26*(1+.15*c),safe:(22+8*(1-c))*(st.safe||1),perf:(12+8*(1-c))*st.perf,eff:(12+8*c)*st.eff,boot:8*(ppl>=5?1.5:1),gc:5,war:4,run:6*st.run,drive:st.drive,fam:0};
    for(var k in W){if(pr[k])W[k]*=pr[k];}
    W.drive+=pr.driveAdd||0; W.fam+=pr.famAdd||0;
    return W;
  }
  function score(r,W){var s=0,w=0; for(var k in W){var x=r.c[k]; if(x==null||!W[k])continue; s+=W[k]*x; w+=W[k];} return w?Math.round(s/w*1000)/10:0;}
  function reasons(r){
    var t=[], f=r.fm;
    if(f.airbags6>=1)t.push('6+ airbags'); if(f.adas>=1)t.push('ADAS'); if(f.esc>=1&&t.length<1)t.push('ESC');
    if(f.sunroof>=1)t.push('sunroof'); if(f.vent>=1)t.push('ventilated seats'); if(f.cam360>=1)t.push('360° camera');
    if(r.c.eff!=null&&r.c.eff>.7)t.push(effTxt(r)); if(r.c.perf!=null&&r.c.perf>.75)t.push(r.ps+' PS');
    if(r.c.boot!=null&&r.c.boot>.75)t.push(r.boot+' L boot');
    return t.slice(0,4);
  }
  function effTxt(r){return r.eff==null?'':(r.effU==='km'?r.eff+' km range':r.eff+' '+r.effU);}
  function famName(r){return !r.fn?r.mn:(r.fn.toLowerCase().indexOf(r.mn.toLowerCase())===0?r.fn:r.mn+' '+r.fn);}
  function fits(r,body,fuel,tr,ppl){return (body==='any'||r.seg===body)&&(fuel==='any'||r.fuel===fuel)&&(tr==='any'||r.tr===tr)&&(r.seats||5)>=ppl;}
  function showBudget(){$('vBudgetTxt').textContent=lakhTxt(budget()); var c=+cityR.value; $('vCityTxt').textContent=c+'% city · '+(100-c)+'% highway';}
  function pick(){
    showBudget();
    if(!F.rows.length)return;
    saveState();
    var W=weights(), bud=budget()*1e5, body=$('vBody').value, fuel=$('vFuel').value, tr=$('vTrans').value, ppl=+$('vPeople').value;
    F.rows.forEach(function(r){r.u=score(r,W);});
    var list=F.rows.filter(function(r){return r.p<=bud&&fits(r,body,fuel,tr,ppl);});
    /* Budget shapes the ranking. "Top" is the dearest car that fits your filters and budget (your budget, unless nothing you picked costs that much).
       Cars priced from 70% of the top come first; cheaper cars follow. Value judges price against that top, not in plain rupees:
       a car at the top gives up 25% of its score, one at half the top gives up 12.5%. */
    var top=list.length?Math.max.apply(null,list.map(function(r){return r.p;})):bud;
    list.forEach(function(r){r.val=r.u*(1-VALK*r.p/top); r.near=sortBy!=='price'&&r.p>=BAND*top;});
    var key=sortBy==='score'?function(r){return r.u;}:(sortBy==='price'?function(r){return -r.p;}:function(r){return r.val;});
    list.sort(function(a,b){return (b.near-a.near)||(key(b)-key(a))||a.p-b.p;});
    var seen={},out=[];
    list.forEach(function(r){var k=r.m+'|'+r.f; if(!seen[k]){seen[k]=1;out.push(r);}});
    var el=$('vOut');
    if(!out.length){
      var anyF=fields.some(function(id){return $(id).value!=='any'&&id!=='vPeople'&&id!=='vPri';});
      el.innerHTML='<div class="empty"><p class="note">Nothing in our showroom fits that yet. Try a higher budget, fewer people or set a filter to Any.</p>'+(anyF?'<button class="btn sm" type="button" data-reset>Reset filters</button>':'')+'</div>';
      drawEye(); return;
    }
    var shown=out.slice(0,8), bestVal=Math.max.apply(null,out.map(function(r){return r.val;}));
    var lead={value:'Best value for your budget',score:'Most car for your budget',price:'Lowest price that fits'}[sortBy];
    var nearN=out.filter(function(r){return r.near;}).length;
    el.innerHTML='<p class="vcount">'+out.length+' car'+(out.length>1?'s':'')+' and '+list.length+' versions fit. Showing the best version of each'+(nearN&&nearN<out.length?', with cars from '+priceTxt(BAND*top)+' first, close to the most you\'d spend here':'')+'.</p>'+shown.map(function(r,i){
      var vi=Math.round(r.val/bestVal*100), why=reasons(r), gaps=[];
      if(r.featKnown===0)gaps.push('trim features');
      return (i>0&&!r.near&&shown[i-1].near?'<p class="vsplit">Cheaper picks that still fit</p>':'')+'<div class="vcard'+(i===0?' top1':'')+'"><div class="vmain">'+(i===0?'<span class="best">'+lead+'</span>':'')+'<h4>'+esc(famName(r))+'</h4><div class="v">'+esc(r.v)+' · '+esc(r.fuel||'')+(r.gear?' '+esc(r.gear):'')+(r.ps?' · '+r.ps+' PS':'')+(r.seats?' · '+r.seats+' seats':'')+'</div>'+
        '<div class="vtags"><span class="vsc" title="GearStories score out of 100">Score '+Math.round(r.u)+'</span><span class="vvi" title="Score for the money, best in this list = 100">Value '+vi+'</span>'+why.map(function(w){return '<span>'+esc(w)+'</span>';}).join('')+'</div>'+
        (r.eff==null?'<div class="vgap">No published mileage figure, so we count mileage a little below average for its fuel.</div>':(r.effA?'<div class="vgap">Mileage: the ARAI figure listed by Autocar India, as the brochure gives none.</div>':''))+
        (gaps.length?'<div class="vgap">Not in the brochure: '+gaps.join(' and ')+', so not counted.</div>':'')+
        (r.nc?'<div class="vgap">Price from the maker\'s site, which names no city.</div>':'')+
        '</div><div class="price">'+priceTxt(r.p)+'</div></div>';
    }).join('');
    drawEye();
  }
  function saveState(){store.set('budgetL',budget()); store.set('city',cityR.value); store.set('style',style); store.set('sort',sortBy); fields.forEach(function(id){store.set(id,$(id).value);});}
  function pressGroup(id,attr,val){[].forEach.call($(id).querySelectorAll('button'),function(b){b.setAttribute('aria-pressed',b.getAttribute(attr)===val);});}
  $('vStyle').addEventListener('click',function(e){var b=e.target.closest('button'); if(!b)return; style=b.getAttribute('data-s'); pressGroup('vStyle','data-s',style); howDraw(); pick();});
  $('vSort').addEventListener('click',function(e){var b=e.target.closest('button'); if(!b)return; sortBy=b.getAttribute('data-o'); pressGroup('vSort','data-o',sortBy); pick();});
  rng.addEventListener('input',pick); cityR.addEventListener('input',function(){howDraw(); pick();});
  $('vOut').addEventListener('click',function(e){
    if(!e.target.closest('[data-reset]'))return;
    ['vBody','vFuel','vTrans'].forEach(function(id){$(id).value='any';}); pick(); $('vBody').focus();
  });
  $('vShare').addEventListener('click',function(){
    var q='b='+budget()+'&body='+encodeURIComponent($('vBody').value)+'&fuel='+encodeURIComponent($('vFuel').value)+'&tr='+encodeURIComponent($('vTrans').value)+'&ppl='+$('vPeople').value+'&city='+cityR.value+'&st='+style+'&o='+sortBy+($('vPri').value!=='any'?'&pr='+$('vPri').value:'');
    shareLink('#variant?'+q,'GearStories variant finder');
  });
  function howDraw(){
    var W=weights(), tot=0, k; for(k in W)tot+=W[k];
    var nm={comf:'Comfort and tech features',safe:'Safety kit',perf:'Performance (PS, and PS per tonne where the brochure gives kerb weight)',eff:'Mileage or EV range, against cars on the same fuel',boot:'Boot space',gc:'Ground clearance',war:'Standard warranty',run:'5-year service cost',drive:'Driver feel (paddles, gearbox, rear discs)',fam:'Family comfort (rear AC vents and boot space)'};
    var rows=Object.keys(W).filter(function(k){return W[k]>0;}).sort(function(a,b){return W[b]-W[a];}).map(function(k){return '<li><span>'+nm[k]+'</span><b>'+Math.round(W[k]/tot*100)+'%</b></li>';}).join('');
    $('vHowBody').innerHTML='<p>Each version gets a score out of 100. We rank each fact against every other priced version in our showroom, then weight it by how you drive, where you drive, who rides with you and your #1 priority if you pick one. Right now, for '+STY[style].n.toLowerCase()+', '+cityR.value+'% city driving'+($('vPri').value!=='any'?' and '+PRI[$('vPri').value].n.toLowerCase()+' first':'')+':</p><ul class="vw">'+rows+'</ul>'+
      '<p>Your budget shapes the list. We first show cars priced close to the most you would spend on what you picked: your budget, or the dearest car that fits your filters if nothing costs that much. A ₹2 crore hatchback search starts with the Golf GTI, not an ₹11 lakh hatch. Cars from 70% of that price come first, and cheaper picks that still fit follow.</p><p><b>Best value</b> then judges price against that figure, not in plain rupees: a car at the top gives up a quarter of its score, and one at half the price gives up an eighth. So a cheaper car wins only when it is nearly as good. <b>Most car</b> ranks on score alone. <b>Lowest price</b> ignores the band and starts from the cheapest.</p>'+
      '<p>Features are read from each trim\'s brochure feature list: 6 or more airbags, ESC, ADAS, disc brakes all round, tyre pressure monitor and hill hold count as safety; sunroof, wireless phone mirroring, auto climate, rear AC vents, cruise, ventilated seats, LED headlamps, alloys, connected car tech, push start, an 8-inch or bigger touchscreen, rear camera and sensors, 360° camera and paddles count as comfort. An item fitted only on some versions of a trim counts as part.</p>'+
      '<p>When a brochure leaves a fact out, that fact is skipped for that car rather than guessed, and the card says so. The weights are our judgement, not a maker or reviewer rating, and the percentages change as you move the sliders. Mileage comes from the brochure; where the brochure gives none, we use the ARAI figure listed by Autocar India, and where nobody publishes one we count it a little below average, so a missing figure never helps a car. The card says which. Service cost counts only where Spinny or V3Cars publish a 5-year figure for that car and engine.</p>';
  }
  /* Eyeing a car: same money or less elsewhere, trade-offs, and where to step up next */
  function drawEyeModels(){
    var opts={}, order=[];
    F.rows.forEach(function(r){var k=r.m+'|'+r.f; if(!opts[r.b]){opts[r.b]={n:r.bn,l:{}};order.push(r.b);} if(!opts[r.b].l[k])opts[r.b].l[k]=famName(r);});
    $('eModel').innerHTML='<option value="">Choose a car</option>'+order.map(function(b){var l=opts[b].l; return '<optgroup label="'+esc(opts[b].n)+'">'+Object.keys(l).sort(function(x,y){return l[x].localeCompare(l[y]);}).map(function(k){return '<option value="'+esc(k)+'">'+esc(l[k])+'</option>';}).join('')+'</optgroup>';}).join('');
  }
  $('eModel').addEventListener('change',function(){
    var k=this.value, vs=F.rows.filter(function(r){return r.m+'|'+r.f===k;}).sort(function(a,b){return a.p-b.p;});
    $('eVer').disabled=!vs.length;
    $('eVer').innerHTML=vs.length?vs.map(function(r){return '<option value="'+F.rows.indexOf(r)+'">'+esc(r.v)+' · '+priceTxt(r.p)+'</option>';}).join(''):'<option value="">Choose a car first</option>';
    store.set('eye',k); drawEye();
  });
  $('eVer').addEventListener('change',function(){store.set('eyeV',this.value); drawEye();});
  function diffs(a,b){ /* what b gives or takes compared with a, brochure facts only */
    var plus=[],minus=[];
    function cmp(x,y,unit,lab,better,tol){if(x==null||y==null)return; var d=y-x; if(Math.abs(d)<=tol)return; var t=(d>0?'+':'−')+Math.abs(Math.round(d*10)/10)+unit+' '+lab; ((better==='up')===(d>0)?plus:minus).push(t);}
    cmp(a.ps,b.ps,' PS','power','up',2);
    if(pool(a)===pool(b))cmp(a.eff,b.eff,' '+(a.effU||''),a.effU==='km'?'range':'mileage','up',.3);
    cmp(a.gc,b.gc,' mm','ground clearance','up',4); cmp(a.boot,b.boot,' L','boot','up',10); cmp(a.seats,b.seats,'','seats','up',0);
    if(a.featKnown&&b.featKnown){var ga=[],lo=[]; F.keys.forEach(function(k){var x=a.fm[k[0]]||0,y=b.fm[k[0]]||0; if(y>=1&&x<1)ga.push(k[1].toLowerCase()); if(x>=1&&y<1)lo.push(k[1].toLowerCase());});
      if(ga.length)plus.push('adds '+ga.slice(0,4).join(', ')+(ga.length>4?' and '+(ga.length-4)+' more':''));
      if(lo.length)minus.push('loses '+lo.slice(0,3).join(', ')+(lo.length>3?' and '+(lo.length-3)+' more':''));}
    if(a.eff!=null&&b.eff==null&&pool(a)===pool(b))minus.push('no published mileage');
    return {plus:plus,minus:minus};
  }
  function altCard(a,r,tag){
    var d=diffs(a,r);
    return '<div class="ealt"><div><span class="etag">'+tag+'</span><h4>'+esc(famName(r))+'</h4><div class="v">'+esc(r.v)+' · '+priceTxt(r.p)+' · Score '+Math.round(r.u)+'</div>'+
      (d.plus.length?'<p class="eplus">'+esc(d.plus.join('; '))+'</p>':'')+(d.minus.length?'<p class="eminus">'+esc(d.minus.join('; '))+'</p>':'')+'</div></div>';
  }
  function drawEye(){
    var i=$('eVer').value, a=F.rows[+i], el=$('eOut');
    if(i===''||!a){el.innerHTML='';return;}
    var ppl=+$('vPeople').value;
    function best(list){var seen={},o=[]; list.sort(function(x,y){return y.u-x.u||x.p-y.p;}).forEach(function(r){var k=r.m+'|'+r.f; if(!seen[k]){seen[k]=1;o.push(r);}}); return o;}
    var across=best(F.rows.filter(function(r){return r.m!==a.m&&r.p<=a.p&&r.p>=a.p*.8&&r.u>=a.u+4&&(r.seats||5)>=Math.min(ppl,a.seats||5);})).slice(0,3);
    var ups=NEXT[a.seg]||[], up=best(F.rows.filter(function(r){return r.m!==a.m&&ups.indexOf(r.seg)>=0&&r.p>a.p*1.1&&r.p<=a.p*1.6&&r.u>a.u;})).slice(0,2);
    var same=best(F.rows.filter(function(r){return r.m===a.m&&r.f===a.f&&r.p<=a.p*1.08&&r.p>a.p&&r.u>=a.u+3;}));
    el.innerHTML='<p class="eme">'+esc(famName(a))+' '+esc(a.v)+' scores <b>'+Math.round(a.u)+'</b> at '+priceTxt(a.p)+' for the way you drive.</p>'+
      (same.length?altCard(a,same[0],'Same car, small stretch'):'')+
      (across.length?'<h5>Same money or less, more car</h5>'+across.map(function(r){return altCard(a,r,r.seg);}).join(''):'<h5>Same money or less, more car</h5><p class="note">Nothing in our showroom beats it clearly at this price for the way you drive. Good pick.</p>')+
      (up.length?'<h5>Where you could step up next</h5>'+up.map(function(r){return altCard(a,r,r.seg);}).join(''):'');
  }
  /* Share-link routes: #service/<car> and #variant?b=&body=&fuel=&tr=&ppl=&city=&st=&o=&pr= (the showroom keeps #car/ and #compare) */
  function openShared(){
    var h=location.hash||'', m;
    if((m=h.match(/^#service\/([\w-]+)$/))){var k=m[1]; svcReady.then(function(){if(svc[k]){sSel.value=k; est(); go('service');}});}
    else if(/^#variant\?/.test(h)){
      var ps={}; h.slice(9).split('&').forEach(function(kv){var p=kv.split('=');if(p[0])ps[p[0]]=decodeURIComponent(p[1]||'');});
      var b=parseFloat(ps.b); if(!isNaN(b)){F.want=b; if(F.steps.length)setBudget(b);}
      [['vBody',ps.body],['vFuel',ps.fuel],['vTrans',ps.tr],['vPeople',ps.ppl],['vPri',ps.pr||'any']].forEach(function(x){var el=$(x[0]); if(x[1]&&[].some.call(el.options,function(o){return o.value===x[1];}))el.value=x[1];});
      if(ps.city&&!isNaN(+ps.city))cityR.value=ps.city;
      if(STY[ps.st]){style=ps.st; pressGroup('vStyle','data-s',style);}
      if(/^(value|score|price)$/.test(ps.o||'')){sortBy=ps.o; pressGroup('vSort','data-o',sortBy);}
      howDraw();
      pick(); go('variant');
    }
  }
  /* A shared link scrolls to its section, then keeps it in place while news, prices and fonts load above it (stops once the visitor scrolls or after 4s) */
  var goId=null,goT=0;
  function goNow(smooth){var el=$(goId); if(el)el.scrollIntoView({behavior:smooth&&!reduce?'smooth':'auto'});}
  function goStop(){goId=null;}
  function go(id){
    goId=id; clearTimeout(goT); goT=setTimeout(goStop,4000);
    setTimeout(function(){if(goId)goNow(true);},60);
    if(!go.ro&&window.ResizeObserver){go.ro=new ResizeObserver(function(){if(goId)goNow(false);}); go.ro.observe(document.body);}
    ['wheel','touchstart','keydown'].forEach(function(ev){window.addEventListener(ev,goStop,{passive:true,once:true});});
  }
  window.addEventListener('hashchange',openShared);
  openShared();
  /* A plain section link (#news, #variant...) opened from outside: keep it in place while content loads above it */
  if(/^#(news|service|variant|showroom|about)$/.test(location.hash))go(location.hash.slice(1));
  fields.forEach(function(id){$(id).addEventListener('change',pick);});
  $('vPri').addEventListener('change',howDraw);
  (function(){ /* restore last choices, unless a shared link already set them */
    if(/^#variant\?/.test(location.hash))return;
    fields.forEach(function(id){var v=store.get(id); if(v){var el=$(id); if([].some.call(el.options,function(o){return o.value===v;}))el.value=v;}});
    var c=store.get('city'); if(c&&!isNaN(+c))cityR.value=c;
    var st=store.get('style'); if(STY[st]){style=st; pressGroup('vStyle','data-s',style);}
    var so=store.get('sort'); if(/^(value|score|price)$/.test(so||'')){sortBy=so; pressGroup('vSort','data-o',sortBy);}
  })();
  howDraw();
  Promise.all([
    fetch('data/finder.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json();}),
    svcReady,
    fetch('data/brands.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null;}).catch(function(){return null;})
  ]).then(function(res){
    var j=res[0], sv=res[1], br=res[2], bn={};
    ((br&&br.brands)||[]).forEach(function(b){bn[b.id]=b.name;});
    F.keys=j.keys;
    var svcBy={}; ((sv&&sv.cars)||[]).forEach(function(c){if(c.match)c.match.forEach(function(m){svcBy[m]=c;});});
    F.rows=j.rows.map(function(a){
      var r={}; j.rowFields.forEach(function(k,i){r[k]=a[i];});
      var fm=j.fams[r.fi]; j.famFields.forEach(function(k,i){r[k]=fm[i];});
      r.bn=bn[r.b]||r.b; r.fm={}; j.keys.forEach(function(k,i){var c=r.feat.charAt(i); r.fm[k[0]]=c==='1'?1:(c==='h'?.5:0);});
      if(r.featKnown===0&&r.feat.charAt(j.keys.length-1)==='0')r.fm.discs4=null;
      r.tr=r.gear?(r.gear==='MT'?'Manual':'Automatic'):null; r.effA=r.effX!=null&&r.effX>=0; if(r.ps!=null)r.ps=Math.round(r.ps*10)/10;
      var sc=svcBy[r.m+'|'+r.f+'|'+r.fuel]||svcBy[r.m+'|'+r.fuel]||svcBy[r.m+'|'+r.f]||svcBy[r.m];
      if(sc){r.svc=sc.total; r.svcN=sc.n;}
      return r;
    });
    var ps=F.rows.map(function(r){return r.p;});
    F.steps=buildSteps(Math.min.apply(null,ps),Math.max.apply(null,ps));
    rng.min=0; rng.max=F.steps.length-1; rng.step=1;
    $('vMin').textContent=lakhTxt(F.steps[0]); $('vMax').textContent=lakhTxt(F.steps[F.steps.length-1]);
    var want=F.want||parseFloat(store.get('budgetL'))||12; setBudget(want);
    var ds=F.rows.map(function(r){return r.pd;}).filter(Boolean), uniq=ds.filter(function(v,i){return ds.indexOf(v)===i;});
    var dn=uniq.map(function(d){return new Date(d.replace(/(\d+) (\w+) (\d+)/,'$2 $1, $3'));}).sort(function(a,b){return a-b;});
    if(dn.length){var f=function(d){return d.getDate()+' '+d.toLocaleString('en-GB',{month:'short'});}; $('pUpd').textContent='Prices checked '+(f(dn[0])===f(dn[dn.length-1])?f(dn[0]):f(dn[0])+' to '+f(dn[dn.length-1]))+' '+dn[dn.length-1].getFullYear();}
    if($('statVar'))$('statVar').textContent=F.rows.length.toLocaleString('en-IN');
    prep(); drawEyeModels();
    var ek=store.get('eye'); if(ek&&[].some.call($('eModel').options,function(o){return o.value===ek;})){$('eModel').value=ek; $('eModel').dispatchEvent(new Event('change')); var ev=store.get('eyeV'); if(ev&&[].some.call($('eVer').options,function(o){return o.value===ev;}))$('eVer').value=ev;}
    showBudget(); pick();
  }).catch(function(){$('vOut').innerHTML='<p class="note">Prices couldn\'t load. Please refresh the page.</p>';});
}
