/* GearStories India site script */
{
  /* Grey placeholders: an element marked data-ld drops the mark the first time its content changes (24 Dec) */
  Array.prototype.forEach.call(document.querySelectorAll('[data-ld]'),function(el){
    if(!window.MutationObserver){el.removeAttribute('data-ld');return;}
    var o=new MutationObserver(function(){el.removeAttribute('data-ld');o.disconnect();});
    o.observe(el,{childList:true,subtree:true,characterData:true});
  });
  /* 5-year scheduled service costs (₹) load from data/service.json: one entry per car, each with its own source and date.
     Each year is [low, high]; equal values mean the source gives one figure. */
  var svc={}, svcOrder=[];
  var $=function(id){return document.getElementById(id);};
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  var store={get:function(k){try{return localStorage.getItem('gs_'+k);}catch(e){return null;}},set:function(k,v){try{localStorage.setItem('gs_'+k,v);}catch(e){}},del:function(k){try{localStorage.removeItem('gs_'+k);}catch(e){}}};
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
  reveal(document.querySelectorAll('.band .head,.sr-head,.about>div:first-child,.pillar,.dial'));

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
  var news=[],tag='All',firstNews=true, LEAD={'Launch':6,'Price change':5,'Upcoming':5,'Safety':4,'EV':4,'Review':3,'Comparison':3,'Spy shots':3,'Sales':2};
  function fig(id,big,small){var el=$(id); if(el)el.innerHTML=esc(big)+(small?'<small>'+esc(small)+'</small>':'');}
  function drawNews(){
    var list=tag==='All'?news:news.filter(function(i){return i.tag===tag;});
    if(tag==='All'&&list.length>=10)list=list.slice(0,Math.floor(list.length/5)*5); /* full rows of 5 on wide screens */
    var li=-1; /* front page: the strongest story leads (launches and price moves first, a summary helps) */
    if(tag==='All'&&list.length>=5){var bs=-1; list.forEach(function(i,k){var sc=(LEAD[i.tag]||1)+(i.summary?4:0); if(sc>bs){bs=sc;li=k;}}); if(li>0){list=list.slice(); list.unshift(list.splice(li,1)[0]);} li=0;}
    $('newsGrid').innerHTML=list.map(function(i,k){
      var u=/^https:\/\//.test(i.url)?i.url:'#';
      return '<article class="news'+(k===li?' lead':'')+'" data-tag="'+esc(String(i.tag||'News').toLowerCase().replace(/[^a-z0-9]+/g,'-'))+'">'+(k===li?'<span class="kick">Lead story</span>':'')+'<span class="tag">'+esc(i.tag)+'</span><h3><a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(i.title)+'</a></h3>'+(i.summary?'<p>'+esc(i.summary)+'</p>':'')+'<span class="meta">'+esc(i.publisher)+' · '+esc(i.date)+'</span></article>';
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
    if(j.updated){$('newsDate').textContent='Updated '+j.updated; var nd=new Date(String(j.updated).replace(/(\d+) (\w+) (\d+)/,'$2 $1, $3')); $('newsDay').textContent=isNaN(nd)?j.updated:nd.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});}
    drawFilters(); drawNews();
  }).catch(function(){$('newsGrid').innerHTML='<p class="note">Today\'s news couldn\'t load. Please refresh the page.</p>';});

  /* Variant finder: every Jaipur-priced version in the showroom (data/finder.json, built by scripts/build_finder.py) */
  var F={rows:[],keys:[],steps:[],svc:{},ready:false,ans:[]}, fields=['vBody','vFuel','vTrans','vPeople','vPri'];
  var rng=$('vBudget'), cityR=$('vCity'), style='mixed';
  /* Weights are GearStories' judgement, shown in "How we score". Comfort and safety items are counted from each trim's brochure feature list. */
  var SAFE={airbags6:3,esc:3,adas:2,tpms:1,discs4:1,hillhold:.5};
  var COMF={sunroof:1,wireless:1,autoac:1,rearac:1,cruise:1,vent:1,ledhead:.5,alloys:.5,connected:1,push:.5,touch:1,rearcam:1,rearsens:.5,cam360:.5,paddles:.25};
  var STY={calm:{n:'Sedated foot',perf:.4,eff:2,run:1.5,drive:0},mixed:{n:'Mixed',perf:1,eff:1,run:1,drive:0},heavy:{n:'Heavy foot',perf:1.8,eff:.7,run:1,safe:1.2,drive:6},f1:{n:'F1 driver',perf:2.8,eff:.3,run:.6,drive:14}};
  /* Optional #1 priority: multiplies the weights it names (fam is rear AC vents and boot space, counted only when this priority is picked) */
  var PRI={any:{n:'No preference'},mileage:{n:'Mileage',eff:2.5,run:1.5,own:.6},drive:{n:'Driving experience',perf:1.8,driveAdd:10,own:.8},family:{n:'Family comfort',boot:1.8,comf:1.15,famAdd:18,own:1.3},safety:{n:'Safety',safe:2},tech:{n:'Features and tech',comf:1.8},cost:{n:'Low running cost',run:3,eff:1.4,war:2,own:.5}};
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
  /* How "grown-up" a car feels to own: its length (3.4 m counts 0, 5 m counts full) and its class. A bigger, better-equipped car you can afford ranks above a fully loaded smaller one. */
  var OWNSEG={'Hatchback':0,'Sedan':.3,'Compact SUV':.4,'Pickup':.6,'Mid-size SUV':.65,'MPV / van':.75,'Large SUV':1};
  var PICKBAND=.8, STRETCH=1.15, CLEAR=5, SAMEBRAND=3;
  /* Everyday kit that almost every car at a given price has; only these can count as "typical for its price" */
  var BASICKIT={wireless:1,autoac:1,cruise:1,ledhead:1,alloys:1,connected:1,push:1,touch:1,rearcam:1,rearsens:1};
  function pool(r){return r.fuel==='Electric'?'ev':(r.fuel==='CNG'?'cng':'liq');}
  function prep(){
    var R=F.rows, pPS=pctl(R,function(r){return r.ps;}), pPT=pctl(R,function(r){return r.kerb&&r.ps?r.ps/r.kerb*1000:null;}), pNm=pctl(R,function(r){return r.nm;});
    var pEff={}; ['ev','cng','liq'].forEach(function(k){pEff[k]=pctl(R.filter(function(r){return pool(r)===k;}),function(r){return r.eff;});});
    var pBoot=pctl(R.filter(function(r){return (r.seats||5)<=5;}),function(r){return r.boot;}), pGC=pctl(R,function(r){return r.gc;}), pRun=pctl(R,function(r){return r.svc?-r.svc:null;});
    /* A comfort item that no trim of a car lists may simply be left out of its brochure (big-money brochures list little).
       For everyday kit only (not sunroof, ventilated seats, 360 camera, rear AC or paddles, and never safety items, never pickups): when 75% or more of cars
       at a similar price list it, we count it at that share and say "typical for its price" on the card. */
    var listed={}, known=R.filter(function(r){return r.featKnown>0;}).sort(function(a,b){return a.p-b.p;});
    function lb(v){var a=0,b=known.length; while(a<b){var m=(a+b)>>1; if(known[m].p<v)a=m+1; else b=m;} return a;}
    R.forEach(function(r){var s=listed[r.fi]||(listed[r.fi]={}); for(var k in r.fm){if(r.fm[k])s[k]=1;}});
    R.forEach(function(r){
      r.fx=r.fm; r.typ=[];
      if(!(r.featKnown>0)||r.seg==='Pickup')return;
      var miss=Object.keys(BASICKIT).filter(function(k){return !listed[r.fi][k];}); if(!miss.length)return;
      var lo=lb(r.p*.75), hi=lb(r.p*1.25+1), peers=known.slice(lo,hi).filter(function(q){return q.fi!==r.fi;});
      if(peers.length<15)peers=known.filter(function(q){return q.fi!==r.fi;}).sort(function(a,b){return Math.abs(Math.log(a.p/r.p))-Math.abs(Math.log(b.p/r.p));}).slice(0,15);
      var fx={}, k; for(k in r.fm)fx[k]=r.fm[k];
      F.keys.forEach(function(kk){var k=kk[0]; if(!BASICKIT[k]||listed[r.fi][k])return; var sh=peers.reduce(function(s,q){return s+(q.fm[k]||0);},0)/peers.length; if(sh>=.75){fx[k]=Math.round(sh*100)/100; r.typ.push(kk[1].toLowerCase());}});
      r.fx=fx;
    });
    R.forEach(function(r){
      var known=r.featKnown>0, f=r.fx, lp=r.len?Math.max(0,Math.min(1,(r.len-3400)/1600)):null, sg=OWNSEG[r.seg];
      function grp(W){var s=0,w=0; for(var k in W){if(k==='discs4'&&f.discs4==null)continue; if(!known&&k!=='discs4')continue; s+=W[k]*(f[k]||0); w+=W[k];} return w?s/w:null;}
      r.c={safe:grp(SAFE),comf:known?grp(COMF):null,perf:r.ps==null?null:avg([pPS(r.ps),r.kerb?pPT(r.ps/r.kerb*1000):null,r.nm?pNm(r.nm):null]),
        eff:r.eff==null?(pool(r)==='ev'?null:.4):pEff[pool(r)](r.eff),boot:(r.seats||5)>5?null:pBoot(r.boot),gc:pGC(r.gc),
        war:r.wy==null?null:(r.wy>=5?1:(r.wy>=3?(r.wkm===0?.75:.5):.2)),run:r.svc?pRun(-r.svc):null,
        drive:((f.paddles||0)*.4+({DCT:.35,AT:.2,CVT:.1,MT:.25,AMT:0})[r.gear||'MT']+(f.discs4||0)*.25),
        fam:known?(f.rearac||0)*.6+((r.seats||5)>5||pBoot(r.boot)==null?.4:pBoot(r.boot))*.4:null,
        own:sg==null&&lp==null?null:(lp==null?sg:(sg==null?lp:.7*lp+.3*sg)),
        tough:(r.awd?.65:0)+(r.nm?pNm(r.nm)*.35:.1)};
    });
  }
  function avg(a){var s=0,n=0; a.forEach(function(x){if(x!=null&&isFinite(x)){s+=x;n++;}}); return n?s/n:null;}
  /* Go-anywhere ability (4x4 and pulling power) counts only when you are shopping for the cars it matters in */
  var TOUGH={'Large SUV':10,'Pickup':12,suv:4,'Mid-size SUV':3};
  function weights(){
    var c=+cityR.value/100, st=STY[style], ppl=+$('vPeople').value, pr=PRI[$('vPri').value]||PRI.any;
    var W={comf:26*(1+.15*c),safe:(22+8*(1-c))*(st.safe||1),perf:(12+8*(1-c))*st.perf,eff:(12+8*c)*st.eff,boot:8*(ppl>=5?1.5:1),gc:0,war:4,run:6*st.run,drive:st.drive,fam:0,own:16*(ppl>=5?1.15:1)};
    for(var k in W){if(pr[k])W[k]*=pr[k];}
    W.drive+=pr.driveAdd||0; W.fam+=pr.famAdd||0; W.tough=TOUGH[$('vBody').value]||0;
    return W;
  }
  function score(r,W){var s=0,w=0; for(var k in W){var x=r.c[k]; if(x==null||!W[k])continue; s+=W[k]*x; w+=W[k];} return w?Math.round(s/w*1000)/10:0;}
  function fits(r,body,fuel,tr,ppl){return (body==='any'||r.seg===body||(body==='suv'&&/SUV/.test(r.seg)))&&(fuel==='any'||r.fuel===fuel)&&(tr==='any'||r.tr===tr)&&(r.seats||5)>=ppl;}
  function fkey(r){return r.m+'|'+r.f;}
  function uniq(a){var s={},o=[]; a.forEach(function(r){if(!s[fkey(r)]){s[fkey(r)]=1;o.push(r);}}); return o;}
  /* The plan behind the results. "Top" is the dearest version that fits your filters and budget.
     Our pick: versions from 75% of top, each score trimmed by up to 15% for price, so a cheaper one wins only when it is nearly as good.
     Spend less: cheaper cars that still fit, judged harder on price. Stretch: up to 15% over your budget, only when clearly better.
     Bigger car: a longer car or a bigger class that fits your budget, usually in a simpler trim. */
  function plan(W,bud,body,fuel,tr,ppl){
    F.rows.forEach(function(r){r.u=score(r,W);});
    var ok=F.rows.filter(function(r){return fits(r,body,fuel,tr,ppl);}), list=ok.filter(function(r){return r.p<=bud;});
    if(!list.length)return {list:list,ok:ok};
    var top=Math.max.apply(null,list.map(function(r){return r.p;})), band=PICKBAND*top;
    list.forEach(function(r){r.val=r.u*(1-.15*r.p/top); r.cheap=r.u*(1-.4*r.p/top);});
    var inBand=uniq(list.filter(function(r){return r.p>=band;}).sort(function(a,b){return b.val-a.val||a.p-b.p;})), bl=inBand[0];
    /* Up to two cheaper cars (from 60% of the top price) that score clearly higher (CLEAR points or more) than the best in the band join the podium */
    var cb={}, clear=uniq(list.filter(function(r){return r.p<band&&r.p>=.6*top&&r.u>=bl.u+CLEAR;}).sort(function(a,b){return b.u-a.u||a.p-b.p;})).filter(function(r){if(cb[r.b])return false; cb[r.b]=1; return true;}).slice(0,2);
    /* Pick the podium one place at a time, so the three picks are real choices: one model never shows twice (Fortuner and Legender count as one),
       a car from a brand already on it needs to be SAMEBRAND points better, and unless you asked for an EV only one electric car makes the podium */
    var pool=clear.map(function(r){return {r:r,k:r.u+100};}).concat(inBand.map(function(r){return {r:r,k:r.val};})), picks=[], brands={}, models={}, evs=0;
    while(picks.length<3&&pool.length){
      var bi=-1,bk=-1e9; pool.forEach(function(x,i){if(models[x.r.b+'|'+x.r.m]||(fuel!=='Electric'&&evs&&x.r.fuel==='Electric'))return; var k=x.k-(brands[x.r.b]?SAMEBRAND:0); if(k>bk){bk=k;bi=i;}});
      if(bi<0)break; var x=pool.splice(bi,1)[0]; picks.push(x.r); brands[x.r.b]=1; models[x.r.b+'|'+x.r.m]=1; if(x.r.fuel==='Electric')evs++;
    }
    if(!picks.length)picks=inBand.slice(0,1);
    var lead=picks[0], used={}; picks.forEach(function(r){used[fkey(r)]=1;});
    var less=uniq(list.filter(function(r){return r.p<band&&r.p<lead.p&&r.u>=lead.u*.75&&!used[fkey(r)]&&!models[r.b+'|'+r.m];}).sort(function(a,b){return b.cheap-a.cheap||a.p-b.p;})).slice(0,3);
    less.forEach(function(r){used[fkey(r)]=1;});
    var cap=bud*STRETCH, str=uniq(ok.filter(function(r){return r.p>bud&&r.p<=cap&&r.u>=lead.u+3;}).sort(function(a,b){return b.u*(1-.15*b.p/cap)-a.u*(1-.15*a.p/cap)||a.p-b.p;})).slice(0,2);
    var big=list.filter(function(r){return !used[fkey(r)]&&r.c.own!=null&&lead.c.own!=null&&(r.len&&lead.len?(r.len>=lead.len+150||(OWNSEG[r.seg]>OWNSEG[lead.seg]&&r.len>=lead.len)):OWNSEG[r.seg]>OWNSEG[lead.seg])&&r.u>=lead.u-8;})
      .sort(function(a,b){return b.c.own-a.c.own||b.u-a.u;})[0]||null;
    return {list:list,ok:ok,top:top,band:band,picks:picks,less:less,str:str,big:big};
  }
  /*END-CORE*/
  function reasons(r){
    var t=[], f=r.fm;
    if(f.airbags6>=1)t.push('6+ airbags'); if(f.adas>=1)t.push('ADAS'); if(f.esc>=1&&t.length<1)t.push('ESC');
    if(f.sunroof>=1)t.push('sunroof'); if(f.vent>=1)t.push('ventilated seats'); if(f.cam360>=1)t.push('360° camera');
    if(r.c.eff!=null&&r.c.eff>.7)t.push(effTxt(r)); if(r.c.perf!=null&&r.c.perf>.75)t.push(r.ps+' PS');
    if(r.c.boot!=null&&r.c.boot>.75)t.push(r.boot+' L boot'); if(r.awd)t.unshift(/awd|qwd|all.wheel|dual motor/i.test(r.v)||r.fuel==='Electric'?'AWD':'4x4');
    return t.slice(0,4);
  }
  function effTxt(r){return r.eff==null?'':(r.effU==='km'?r.eff+' km range':r.eff+' '+r.effU);}
  function famName(r){return !r.fn?r.mn:(r.fn.toLowerCase().indexOf(r.mn.toLowerCase())===0?r.fn:r.mn+' '+r.fn);}
  function showBudget(){$('vBudgetTxt').textContent=lakhTxt(budget()); var c=+cityR.value; $('vCityTxt').textContent=c+'% city · '+(100-c)+'% highway';}
  function moneyTxt(n){if(n>=1e7)return '₹'+(Math.round(n/1e5)/100).toFixed(2).replace(/\.?0+$/,'')+' crore'; return n>=1e5?'₹'+(Math.round(n/1e3)/100).toFixed(2).replace(/\.?0+$/,'')+' lakh':'₹'+(Math.round(n/1e3)*1e3).toLocaleString('en-IN');}
  var SEGN={'Hatchback':'hatchback','Sedan':'sedan','Compact SUV':'compact SUV','Mid-size SUV':'mid-size SUV','Large SUV':'large SUV','MPV / van':'people carrier','Pickup':'pickup'};
  function nice(t){return t.replace(/\badas\b/gi,'ADAS').replace(/\bled\b/gi,'LED').replace(/android auto \/ carplay/gi,'Android Auto / Apple CarPlay').replace(/\bac\b/gi,'AC').replace(/\besc\b/gi,'ESC').replace(/\bev\b/gi,'EV');}
  /* diffs() lines in plain words: "−145 PS power" reads "145 PS less power" */
  function said(l){return l.map(function(t){return nice(t.replace(/^([+−])([\d.]+) (\S*) ?(.*)$/,function(m,sg,n,u,lab){var w=sg==='+'?' more ':(lab?' less ':' fewer '); return lab?n+' '+u+w+lab:n+w+u;}));});}
  function missList(r,W,n){var o=[]; for(var k in W){if(!((r.fm[k]||0)>=.5))o.push(k);} o.sort(function(a,b){return W[b]-W[a];}); return o.slice(0,n).map(function(k){for(var i=0;i<F.keys.length;i++)if(F.keys[i][0]===k)return nice(F.keys[i][1].toLowerCase()); return k;});}
  function featList(r,W,n){var o=[]; for(var k in W){if((r.fm[k]||0)>=1)o.push(k);} o.sort(function(a,b){return W[b]-W[a];}); return o.slice(0,n).map(function(k){for(var i=0;i<F.keys.length;i++)if(F.keys[i][0]===k)return nice(F.keys[i][1].toLowerCase()); return k;});}
  /* Plain-words notes, judged against the other cars that fit your budget and filters (not the whole showroom) */
  function mentor(r,P,W,full){
    var tot=0,k; for(k in W)tot+=W[k];
    var city=+cityR.value, hard=style==='heavy'||style==='f1', ppl=+$('vPeople').value, pos=[], neg=[];
    if(!P.rel){P.rel={}; for(k in W){if(W[k]>0)P.rel[k]=pctl(P.list,(function(k){return function(x){return x.c[k];};})(k));}}
    for(k in W){if(!(W[k]>0)||r.c[k]==null)continue; var q=P.rel[k](r.c[k]); if(q==null)continue; var imp=W[k]/tot;
      if(q>=.7&&r.c[k]>=.35)pos.push([imp*(q-.5),k]); if(q<=.3)neg.push([imp*(.5-q),k]);}
    pos.sort(function(a,b){return b[0]-a[0];}); neg.sort(function(a,b){return b[0]-a[0];});
    var SAY={
      own:function(){return 'Bigger than most cars at this price: '+(r.len/1000).toFixed(2)+' m long'+(r.seg!=='Hatchback'?', a '+SEGN[r.seg]:'')+'.';},
      comf:function(){var l=featList(r,COMF,3); return 'Well kitted for the price'+(l.length?': '+l.join(', '):'')+'.';},
      safe:function(){var l=featList(r,SAFE,3); return 'Strong safety kit for the money'+(l.length?': '+l.join(', '):'')+'.';},
      perf:function(){return r.ps+' PS, '+(hard?'enough for the way you drive.':'so highway overtakes come easy.');},
      eff:function(){return effTxt(r)+(r.effA?' (ARAI)':'')+(city>=60?', which helps in city traffic.':', good for long runs.');},
      boot:function(){return r.boot+' litre boot'+(ppl>=5?', room for everyone\'s bags.':'.');},
      gc:function(){return r.gc+' mm ground clearance, easy over bad roads and speed breakers.';},
      war:function(){return r.wy+'-year standard warranty'+(r.wkm===0?' with no km limit.':'.');},
      run:function(){return 'Cheaper to service than most: about '+moneyTxt(r.svc)+' over 5 years.';},
      drive:function(){var l=[]; if((r.fm.paddles||0)>=1)l.push('paddle shifters'); if(r.gear==='DCT')l.push('a quick dual-clutch gearbox'); if((r.fm.discs4||0)>=1)l.push('disc brakes all round'); return l.length?'Fun to drive: '+l.join(', ')+'.':null;},
      fam:function(){return (r.fm.rearac||0)>=1?'Rear AC vents'+(r.boot?' and a '+r.boot+' litre boot':'')+' for the family.':null;},
      tough:function(){return r.awd?'Four-wheel drive'+(r.nm?' and '+r.nm+' Nm of torque':'')+', so rough roads and steep climbs are no trouble.':(r.nm?r.nm+' Nm of torque for easy pulling with a full load.':null);}};
    var LOSE={
      own:function(){return 'A little smaller than most cars at this price.';},
      comf:function(){return 'A few fewer comfort features than others at this price.';},
      safe:function(){var l=missList(r,SAFE,3); return l.length?'The brochure doesn\'t list '+l.join(', ')+', so on paper it is lighter on safety than others here.':'Lighter on safety kit than others here.';},
      perf:function(){return 'Modest power ('+r.ps+' PS)'+(hard||city<50?', so highway overtakes need a little planning.':'.');},
      eff:function(){return r.eff==null?null:'Mileage is on the lower side ('+effTxt(r)+').';},
      boot:function(){return r.boot?'The boot is on the small side ('+r.boot+' litres).':null;},
      gc:function(){return r.gc?'Lowish ground clearance ('+r.gc+' mm), so take speed breakers slowly.':null;},
      war:function(){return 'Its standard warranty is shorter than most.';},
      run:function(){return 'Servicing costs a bit more than most (about '+moneyTxt(r.svc)+' over 5 years).';},
      drive:function(){return null;}, tough:function(){return null;}, fam:function(){return 'A little less room and comfort for the family than some others here.';}};
    var n=full?2:1, why=[], lose=[];
    pos.forEach(function(x){if(why.length<n){var t=SAY[x[1]](); if(t)why.push(t);}});
    neg.forEach(function(x){if(lose.length<n){var t=LOSE[x[1]](); if(t)lose.push(t);}});
    var know=[];
    if(r.effA)know.push('Mileage is the ARAI figure Autocar India lists, as the brochure gives none.');
    else if(r.eff==null&&pool(r)!=='ev')know.push('No published mileage figure, so we count it a little below average.');
    if(r.typ&&r.typ.length)know.push('The brochure doesn\'t list '+nice(r.typ.slice(0,3).join(', '))+(r.typ.length>3?' and more':'')+'. Most cars at this price have '+(r.typ.length>1?'them':'it')+', so we count '+(r.typ.length>1?'them':'it')+' as likely, not confirmed.');
    if(r.featKnown===0)know.push('Its brochure has no trim-wise feature list, so features aren\'t counted.');
    if(r.nc)know.push('Price is from the maker\'s site, which names no city.');
    if(r.fuel==='Electric')know.push('Easiest to live with if you can charge at home or at work.');
    return '<dl class="vmen">'+(why.length?'<dt>Why this suits you</dt><dd>'+esc(why.join(' '))+'</dd>':'')+
      (full||lose.length?'<dt>What you give up</dt><dd>'+esc(lose.length?lose.join(' '):'Nothing major next to the others here.')+'</dd>':'')+
      (know.length&&full?'<dt>Worth knowing</dt><dd>'+esc(know.join(' '))+'</dd>':'')+'</dl>'+(!full&&know.length?'<div class="vgap">'+esc(know.join(' '))+'</div>':'');
  }
  function told(bud,body,ppl,P){
    var city=+cityR.value, b=body==='any'?'any body type':(body==='suv'?'an SUV':'a '+(SEGN[body]||body));
    var where=city>=70?'mostly city driving':(city<=30?'mostly highway driving':'a mix of city and highway');
    var t='You told us: up to '+lakhTxt(bud/1e5)+', '+b+', '+({2:'one or two people',4:'three or four people',5:'five people',6:'six people',7:'seven or more'}[ppl]||ppl+' people')+', '+where+' and a '+STY[style].n.toLowerCase()+' style'+($('vPri').value!=='any'?', with '+PRI[$('vPri').value].n.toLowerCase()+' first':'')+'.';
    var more=P.top<bud*.9?' The dearest car that fits is '+priceTxt(P.top)+', so we start there.':'';
    return '<div class="vtop"><p>'+esc(t)+esc(more)+'</p><p class="vsub">So here is the most car you can own for that money, a cheaper choice if you would rather save, and what a little more gets you. '+P.list.length+' versions of '+uniq(P.list).length+' cars fit.</p></div>';
  }
  /* Reviewers say: short points in our own words (data/review-notes.json, kept by the daily review run) and links to the reviews themselves (data/reviews.json). Never changes the score. */
  var MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function revDate(d){var m=/^(\d{4})-(\d{2})/.exec(d||''); return m?MON[+m[2]-1]+' '+m[1]:'';}
  function revHTML(r){
    var key=r.b+'|'+r.f, notes=(F.notes&&F.notes[key])||[], links=((F.rev&&F.rev[key])||[]).filter(function(x){return /^https:\/\//.test(x.u);}).slice(0,2);
    notes=notes.filter(function(x){return x&&x.t;}).slice(0,2);
    if(!notes.length&&!links.length)return '';
    var src=[]; notes.forEach(function(x){if(x.src&&src.indexOf(x.src)<0)src.push(x.src);});
    var h='<div class="vrev">';
    if(notes.length)h+='<p><b>Reviewers say</b> '+esc(notes.map(function(x){return x.t;}).join(' '))+(src.length?' <span class="vrev-s">('+esc(src.join(', '))+'. Not from the brochure.)</span>':'')+'</p>';
    if(links.length)h+='<p class="vrev-l">'+(notes.length?'Read: ':'<b>Read the reviews</b> ')+links.map(function(x){return '<a href="'+esc(x.u)+'" target="_blank" rel="noopener">'+esc(x.p+' '+String(x.k||'review').toLowerCase()+(revDate(x.d)?', '+revDate(x.d):''))+'</a>';}).join(' · ')+'</p>';
    return h+'</div>';
  }
  var CUP='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v4.5a5 5 0 0 1-10 0z"/><path d="M7 6H4.5v1.2A3.3 3.3 0 0 0 7.6 10.5M17 6h2.5v1.2a3.3 3.3 0 0 1-3.1 3.3"/><path d="M12 13.5V17M8.5 20.5h7M9.5 17h5v3.5h-5z"/></svg>';
  var MEDAL=[['gold','Gold','Best pick'],['silver','Silver','Runner-up'],['bronze','Bronze','Honourable mention']];
  function medal(i){var m=MEDAL[i]; return '<span class="trophy t-'+m[0]+'"><i>'+CUP+'</i><span><b>'+m[1]+'</b> · '+m[2]+'</span></span>';}
  /* Show more: keeps long lists short; the button opens the block right after it */
  function moreWrap(html,n,what){return n?'<button class="vshowmore" type="button" data-more aria-expanded="false"><span>Show '+n+' more '+what+'</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button><div class="vmorebox" hidden>'+html+'</div>':'';}
  document.addEventListener('click',function(e){var b=e.target.closest('[data-more]'); if(!b)return; var box=b.nextElementSibling, op=box.hidden; box.hidden=!op; b.setAttribute('aria-expanded',op); var s=b.querySelector('span'); if(!b.dataset.t)b.dataset.t=s.textContent; s.textContent=op?'Show fewer':b.dataset.t; if(!op)b.scrollIntoView({block:'nearest',behavior:reduce?'auto':'smooth'});});
  function vcard(r,cls,label,sub,body){
    return '<div class="vcard'+(cls?' '+cls:'')+'" data-flip-id="'+esc(r.m+'|'+r.f+'|'+r.v)+'"><div class="vmain">'+(label?(/^<span class="trophy/.test(label)?label:'<span class="best">'+label+'</span>'):'')+'<h4>'+esc(famName(r))+'</h4><div class="v">'+esc(r.v)+' · '+esc(r.fuel||'')+(r.gear?' '+esc(r.gear):'')+(r.ps?' · '+r.ps+' PS':'')+(r.seats?' · '+r.seats+' seats':'')+'</div>'+
      '<div class="vtags"><span class="vsc" title="GearStories score out of 100">Score '+Math.round(r.u)+'</span>'+reasons(r).map(function(w){return '<span>'+esc(w)+'</span>';}).join('')+'</div>'+body+revHTML(r)+
      '</div><div class="price">'+priceTxt(r.p)+(sub?'<span class="psub">'+sub+'</span>':'')+'</div></div>';
  }
  /* Before the questions are done the list stays empty: a gauge fills as each answer is registered, and the results come at the end */
  function waitDraw(){
    var n=F.ans.filter(Boolean).length, t=GUIDE.length, el=$('vOut'), fr=n/t;
    if(!el.querySelector('.vwait')){
      el.innerHTML='<div class="vwait"><div class="vgauge" aria-hidden="true"><svg viewBox="0 0 200 120"><path class="g-tr" d="M20 110a80 80 0 0 1 160 0" pathLength="100"/><path class="g-on" d="M20 110a80 80 0 0 1 160 0" pathLength="100"/><g class="g-tk"></g><g class="g-nd"><path d="M100 110L100 42"/><circle cx="100" cy="110" r="7"/></g></svg><span class="g-n"></span></div>'+
        '<p class="vw-kick">Variant finder</p><h3 class="vw-h">Secs away from your next long trip!</h3><p class="vw-p"></p><ul class="vw-ans" aria-live="polite"></ul><p class="vw-src"></p></div>';
      var tk=''; for(var i=0;i<=10;i++){var ang=Math.PI*(1-i/10), x1=100+80*Math.cos(ang), y1=110-80*Math.sin(ang), x2=100+(i%5?70:64)*Math.cos(ang), y2=110-(i%5?70:64)*Math.sin(ang); tk+='<line x1="'+x1.toFixed(1)+'" y1="'+y1.toFixed(1)+'" x2="'+x2.toFixed(1)+'" y2="'+y2.toFixed(1)+'"/>';}
      el.querySelector('.g-tk').innerHTML=tk;
    }
    var w=el.querySelector('.vwait');
    w.querySelector('.g-on').style.strokeDashoffset=100-fr*100;
    w.querySelector('.g-nd').style.transform='rotate('+(-90+fr*180)+'deg)';
    w.querySelector('.g-n').innerHTML='<b>'+n+'</b>/'+t;
    w.querySelector('.vw-p').textContent=n?(n<t?(t-n===1?'One more answer and your list is ready.':(t-n)+' more answers and your list is ready.'):'Lining up your picks…'):'Answer six quick questions. Your gold, silver and bronze picks show up here the moment you finish.';
    w.querySelector('.vw-ans').innerHTML=F.ans.map(function(x,i){return x?'<li style="animation-delay:'+(i===n-1?0:-1)+'s"><span>'+esc(GUIDE[i].k)+'</span>'+esc(x)+'</li>':'';}).join('');
    w.querySelector('.vw-src').textContent=F.rows.length?'We score '+F.rows.length.toLocaleString('en-IN')+' versions on brochure specs and our latest prices'+(Object.keys(F.notes||{}).some(function(k){return (F.notes[k]||[]).length;})?', with reviewers\' notes beside the picks':'')+'. '+$('pUpd').textContent+'.':'';
  }
  function pick(){
    showBudget();
    if(!F.rows.length)return;
    saveState();
    var W=weights(), bud=budget()*1e5, body=$('vBody').value, fuel=$('vFuel').value, tr=$('vTrans').value, ppl=+$('vPeople').value;
    var P=plan(W,bud,body,fuel,tr,ppl), el=$('vOut');
    if(!F.ready){waitDraw(); drawEye(); return;}
    var fresh=!!el.querySelector('.vwait');
    if(!P.picks){
      var anyF=['vBody','vFuel','vTrans'].some(function(id){return $(id).value!=='any';});
      var cheapest=P.ok.length?Math.min.apply(null,P.ok.map(function(r){return r.p;})):0;
      el.innerHTML='<div class="empty"><p class="note">Nothing in our showroom fits that yet.'+(cheapest?' The cheapest car that matches what you picked is '+priceTxt(cheapest)+'.':' Try fewer people or set a filter to Any.')+'</p>'+(anyF?'<button class="btn sm" type="button" data-reset>Reset filters</button>':'')+'</div>';
      drawEye(); return;
    }
    var lead=P.picks[0], h=told(bud,body,ppl,P), x='', xn=0;
    h+='<p class="vsplit first">Your podium</p>'+P.picks.map(function(r,i){return vcard(r,'tr'+i+(i===0?' top1':''),medal(i),i>0&&r.p<lead.p?moneyTxt(lead.p-r.p)+' less':(i>0&&r.p>lead.p?moneyTxt(r.p-lead.p)+' more':''),mentor(r,P,W,i===0));}).join('');
    if(P.big){var d=diffs(lead,P.big); xn++;
      x+='<p class="vsplit">Bigger car, simpler trim</p>'+vcard(P.big,'','',P.big.p<lead.p?moneyTxt(lead.p-P.big.p)+' less':(P.big.p>lead.p?moneyTxt(P.big.p-lead.p)+' more':''),
        '<dl class="vmen"><dt>Next to '+esc(famName(lead))+'</dt><dd>'+esc((d.plus.length?'Gives you '+said(d.plus).join('; ')+'. ':'')+(d.minus.length?'But '+said(d.minus).join('; ')+'.':''))+'</dd></dl>');}
    xn+=P.less.length+P.str.length;
    if(P.less.length)x+='<p class="vsplit">Spend less</p>'+P.less.map(function(r){var d=diffs(lead,r);
      return vcard(r,'','','saves '+moneyTxt(lead.p-r.p),'<dl class="vmen"><dt>Next to our pick</dt><dd>'+esc((r.u>=lead.u+1?'It scores '+Math.round(r.u-lead.u)+' points higher and saves '+moneyTxt(lead.p-r.p):'You save '+moneyTxt(lead.p-r.p))+(d.minus.length?'. Trade-off: '+said(d.minus.slice(0,2)).join('; '):'')+'.')+'</dd></dl>');}).join('');
    if(P.str.length)x+='<p class="vsplit">Stretch a little</p>'+P.str.map(function(r){var d=diffs(lead,r);
      return vcard(r,'','',moneyTxt(r.p-bud)+' over budget','<dl class="vmen"><dt>Worth the wait?</dt><dd>'+esc('Save '+moneyTxt(r.p-bud)+' more and you get '+famName(r)+' '+r.v+(d.plus.length?': '+said(d.plus.slice(0,3)).join('; '):'')+'.'+(d.minus.length?' The catch: '+said(d.minus.slice(0,1)).join('')+'.':''))+'</dd></dl>');}).join('');
    var html=h+moreWrap(x,xn,xn===1?'option':'options');
    (window.gsFlip||function(a,b,f){f();})(el,'.vcard[data-flip-id]',function(){el.innerHTML=html;});
    F.lastPicks=P.picks.slice(0,3); if(window.gsRadarPodium)window.gsRadarPodium();
    F.last={bud:budget(),fuel:fuel,tr:tr,picks:P.picks.map(function(r){return r.bn+' '+famName(r)+' '+r.v;})}; if(window.gsConsultFill)window.gsConsultFill();
    if(fresh){el.classList.remove('vin'); void el.offsetWidth; el.classList.add('vin');}
    sumDraw(); drawEye();
  }
  function saveState(){store.set('budgetL',budget()); store.set('city',cityR.value); store.set('style',style); fields.forEach(function(id){store.set(id,$(id).value);});}
  function pressGroup(id,attr,val){[].forEach.call($(id).querySelectorAll('button'),function(b){b.setAttribute('aria-pressed',b.getAttribute(attr)===val);});}
  $('vStyle').addEventListener('click',function(e){var b=e.target.closest('button'); if(!b)return; style=b.getAttribute('data-s'); pressGroup('vStyle','data-s',style); howDraw(); pick();});
  rng.addEventListener('input',pick); cityR.addEventListener('input',function(){howDraw(); pick();});
  $('vOut').addEventListener('click',function(e){
    if(!e.target.closest('[data-reset]'))return;
    ['vBody','vFuel','vTrans'].forEach(function(id){$(id).value='any';}); pick(); $('vBody').focus();
  });
  $('vShare').addEventListener('click',function(){
    var q='b='+budget()+'&body='+encodeURIComponent($('vBody').value)+'&fuel='+encodeURIComponent($('vFuel').value)+'&tr='+encodeURIComponent($('vTrans').value)+'&ppl='+$('vPeople').value+'&city='+cityR.value+'&st='+style+($('vPri').value!=='any'?'&pr='+$('vPri').value:'');
    shareLink('#variant?'+q,'GearStories variant finder');
  });
  function howDraw(){
    var W=weights(), tot=0, k; for(k in W)tot+=W[k];
    var nm={comf:'Comfort and tech features',safe:'Safety kit',perf:'Performance (PS, torque, and PS per tonne where the brochure gives kerb weight)',tough:'Go-anywhere ability (four-wheel drive and torque)',eff:'Mileage or EV range, against cars on the same fuel',boot:'Boot space (cars with up to 5 seats)',gc:'Ground clearance',war:'Standard warranty',run:'5-year service cost',drive:'Driver feel (paddles, gearbox, rear discs)',fam:'Family comfort (rear AC vents and boot space)',own:'Size and class: how much car you own'};
    var rows=Object.keys(W).filter(function(k){return W[k]>0;}).sort(function(a,b){return W[b]-W[a];}).map(function(k){return '<li><span>'+nm[k]+'</span><b>'+Math.round(W[k]/tot*100)+'%</b></li>';}).join('');
    $('vHowBody').innerHTML='<p>Each version gets a score out of 100. We rank each fact against every other priced version in our showroom, then weight it by how you drive, where you drive, who rides with you and your #1 priority if you pick one. Right now, for '+STY[style].n.toLowerCase()+', '+cityR.value+'% city driving'+($('vPri').value!=='any'?' and '+PRI[$('vPri').value].n.toLowerCase()+' first':'')+':</p><ul class="vw">'+rows+'</ul>'+
      '<p><b>Size and class</b> counts because owning a bigger, more grown-up car matters to most buyers. It is the car\'s length (3.4 m counts nothing, 5 m counts full) and its class, from hatchback up to large SUV. So at ₹6 lakh a base WagonR or Swift ranks above a top Alto K10, and the Alto shows under Spend less.</p>'+
      '<p><b>Our pick for you</b> comes from cars priced from 80% of the most you would spend on what you picked: your budget, or the dearest car that fits your filters if nothing costs that much. A ₹2 crore hatchback search starts with the Golf GTI. Within that band, a cheaper car wins only when it is nearly as good. If a cheaper car (from 60% of that price) scores 5 points or more above the best in that band, it joins the podium too. The three podium cars are always three different models; a second car from the same brand has to be clearly better to get in, and unless you pick Electric as your fuel, only one EV makes the podium, because an EV suits you best when you can charge at home. <b>Spend less</b> shows cheaper cars that still fit, judged harder on price. <b>Stretch a little</b> shows cars up to 15% over your budget, only when they score clearly higher. <b>Bigger car, simpler trim</b> shows a longer car, or one a class up, that fits your budget and scores close to our pick.</p>'+
      '<p>The notes on each card compare it with the other cars that fit your search, not the whole showroom, and use brochure facts only.</p>'+
      '<p>Features are read from each trim\'s brochure feature list: 6 or more airbags, ESC, ADAS, disc brakes all round, tyre pressure monitor and hill hold count as safety; sunroof, wireless phone mirroring, auto climate, rear AC vents, cruise, ventilated seats, LED headlamps, alloys, connected car tech, push start, an 8-inch or bigger touchscreen, rear camera and sensors, 360° camera and paddles count as comfort. An item fitted only on some versions of a trim counts as part. Some brochures, mostly for costly cars, leave everyday kit out. When no trim of a car lists an everyday item (auto climate, LED headlamps, alloys, push start, rear camera and the like) and 75% or more of cars at a similar price list it, we count it at that share and the card says so. Sunroof, ventilated seats, 360° camera, rear AC, paddles and every safety item are never filled in this way.</p>'+
      '<p>When a brochure leaves any other fact out, it is skipped for that car rather than guessed. The weights are our judgement, not a maker or reviewer rating. Mileage comes from the brochure; where the brochure gives none, we use the ARAI figure listed by Autocar India, and where nobody publishes one we count it a little below average, so a missing figure never helps a car. Service cost counts only where Spinny or V3Cars publish a 5-year figure for that car and engine.</p>'+
      '<p><b>Go-anywhere ability</b> counts only when you look for an SUV or pickup: four-wheel drive from the version name or brochure, plus torque from the brochure. It weighs most for large SUVs and pickups, so a Fortuner or Scorpio N 4WD is judged on what its buyers want, not only on gadgets.</p><p>Boot space is compared only between cars with up to 5 seats, because 6 and 7-seat brochures measure it in different ways (some with the third row up, some with it folded or removed). Ground clearance is not scored, because most brochures do not give it; it still shows on car pages and comparisons.</p>';
  }
  /* Guided start: six tap answers fill the same filters; the full form stays under "More filters" */
  var GUIDE=[
    {q:'What can you spend?',k:'Budget',h:'Ex-showroom price. You can fine-tune it later.',o:[['Under ₹6 lakh',6],['₹6 to 10 lakh',10],['₹10 to 15 lakh',15],['₹15 to 25 lakh',25],['₹25 to 50 lakh',50],['Above ₹50 lakh',9999]],set:function(v){if(F.steps.length)setBudget(v); else F.want=v;}},
    {q:'What kind of car?',k:'Car type',o:[['Open to anything','any'],['Hatchback','Hatchback'],['Sedan','Sedan'],['SUV','suv'],['7-seater or van','MPV / van']],id:'vBody'},
    {q:'Who usually rides with you?',k:'Who rides',o:[['Just me, or two of us','2'],['3 or 4 people','4'],['5 people','5'],['6 people','6'],['7 or more','7']],id:'vPeople'},
    {q:'Where do you drive most?',k:'Roads',o:[['Mostly in the city','80'],['A bit of both','50'],['Mostly on highways','20']],set:function(v){cityR.value=v;}},
    {q:'How do you drive?',k:'Style',o:[['Sedated foot','calm','Easy on the pedal'],['Mixed','mixed','A bit of everything'],['Heavy foot','heavy','Quick overtakes'],['F1 driver','f1','Power and grip']],set:function(v){style=v; pressGroup('vStyle','data-s',v);}},
    {q:'What matters most to you?',k:'Priority',h:'Optional. Pick one, or carry on.',o:[['Nothing in particular','any'],['Mileage','mileage'],['Driving experience','drive'],['Family comfort','family'],['Safety','safety'],['Features and tech','tech'],['Low running cost','cost']],id:'vPri'}
  ], gi=0;
  function guideDraw(){
    var g=GUIDE[gi];
    $('vGuide').innerHTML='<span class="gstep">Question '+(gi+1)+' of '+GUIDE.length+'</span><h3 id="gQ">'+esc(g.q)+'</h3>'+(g.h?'<p class="note gh">'+esc(g.h)+'</p>':'')+
      '<div class="vstyles gopts" role="group" aria-labelledby="gQ">'+g.o.map(function(o,i){return '<button type="button" data-i="'+i+'">'+(o[2]?'<b>'+esc(o[0])+'</b><span>'+esc(o[2])+'</span>':esc(o[0]))+'</button>';}).join('')+'</div>'+
      '<div class="gnav">'+(gi>0?'<button class="btn ghost sm" type="button" data-back>Back</button>':'<span></span>')+'<button class="glink" type="button" data-skip>Skip, show all filters</button></div>';
  }
  function guideShow(on){
    $('vGuide').hidden=!on; $('vSum').hidden=on;
    if(on){gi=0; guideDraw();} else sumDraw();
  }
  function sumDraw(){
    if($('vSum').hidden)return;
    var body=$('vBody'), c=+cityR.value, bits=['Up to '+lakhTxt(budget()),body.value==='any'?'Any body type':body.options[body.selectedIndex].text,$('vPeople').options[$('vPeople').selectedIndex].text,c>=70?'Mostly city':(c<=30?'Mostly highway':'City and highway'),STY[style].n];
    if($('vPri').value!=='any')bits.push(PRI[$('vPri').value].n+' first');
    $('vSumTxt').textContent=bits.join(' · ');
  }
  $('vGuide').addEventListener('click',function(e){
    var b=e.target.closest('button'); if(!b)return;
    if(b.hasAttribute('data-back')){gi=Math.max(0,gi-1); F.ans.length=gi; guideDraw(); pick(); return;}
    if(b.hasAttribute('data-skip')){store.set('guided','1'); F.ready=true; guideShow(false); $('vMore').open=true; pick(); return;}
    var g=GUIDE[gi], o=g.o[+b.getAttribute('data-i')], v=o[1]; F.ans[gi]=o[0]; F.ans.length=gi+1;
    if(g.id)$(g.id).value=v; else g.set(v);
    howDraw(); pick();
    if(++gi<GUIDE.length){guideDraw(); var h=$('vGuide').querySelector('button'); if(h)h.focus({preventScroll:true});}
    else{store.set('guided','1'); F.ready=true; guideShow(false); pick(); if(window.innerWidth<900)$('vOut').scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});}
  });
  $('vRedo').addEventListener('click',function(){F.ready=false; F.ans=[]; guideShow(true); pick(); $('vMore').open=false; var h=$('vGuide').querySelector('button'); if(h)h.focus();});
  /* Start over: every finder choice back to its default, saved choices forgotten, guided questions from the top */
  $('vReset').addEventListener('click',function(){
    ['budgetL','city','style','guided','eye','eyeV','lad'].concat(fields).forEach(function(k){store.del(k);});
    ['vBody','vFuel','vTrans','vPri'].forEach(function(id){$(id).value='any';}); $('vPeople').value='5';
    cityR.value=70; style='mixed'; pressGroup('vStyle','data-s',style); F.want=null; if(F.steps.length)setBudget(12); F.ready=false; F.ans=[]; $('vOut').innerHTML='';
    $('eModel').value=''; $('eVer').innerHTML='<option value="">Choose a car first</option>'; $('eVer').disabled=true; $('eOut').innerHTML='';
    $('lModel').value=''; $('lBud').innerHTML='<option value="">Choose a car first</option>'; $('lBud').disabled=true; $('lOut').innerHTML=''; $('lShare').hidden=true;
    if(/^#variant\?/.test(location.hash)){try{history.replaceState(null,'','#variant');}catch(e){}}
    $('vMore').open=false; $('vHow').open=false;
    howDraw(); pick(); guideShow(true);
    var h=$('vGuide').querySelector('button'); if(h)h.focus({preventScroll:true});
    $('variant').scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});
    toast('Finder cleared. Question 1 is ready when you are.');
  });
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
      (d.plus.length?'<p class="eplus">'+esc(said(d.plus).join('; '))+'</p>':'')+(d.minus.length?'<p class="eminus">'+esc(said(d.minus).join('; '))+'</p>':'')+'</div></div>';
  }
  function drawEye(){
    var i=$('eVer').value, a=F.rows[+i], el=$('eOut');
    drawLad();
    if(i===''||!a){el.innerHTML='';return;}
    var ppl=+$('vPeople').value;
    function best(list){var seen={},o=[]; list.sort(function(x,y){return y.u-x.u||x.p-y.p;}).forEach(function(r){var k=r.m+'|'+r.f; if(!seen[k]){seen[k]=1;o.push(r);}}); return o;}
    var across=best(F.rows.filter(function(r){return r.m!==a.m&&r.p<=a.p&&r.p>=a.p*.8&&r.u>=a.u+4&&(r.seats||5)>=Math.min(ppl,a.seats||5);})).slice(0,3);
    var ups=NEXT[a.seg]||[], up=best(F.rows.filter(function(r){return r.m!==a.m&&ups.indexOf(r.seg)>=0&&r.p>a.p*1.1&&r.p<=a.p*1.6&&r.u>a.u;})).slice(0,2);
    var same=best(F.rows.filter(function(r){return r.m===a.m&&r.f===a.f&&r.p<=a.p*1.08&&r.p>a.p&&r.u>=a.u+3;}));
    var rest=across.slice(1).map(function(r){return altCard(a,r,r.seg);}).join('')+(up.length?'<h5>Where you could step up next</h5>'+up.map(function(r){return altCard(a,r,r.seg);}).join(''):''), rn=Math.max(0,across.length-1)+up.length;
    el.innerHTML='<p class="eme">'+esc(famName(a))+' '+esc(a.v)+' scores <b>'+Math.round(a.u)+'</b> at '+priceTxt(a.p)+' for the way you drive.</p>'+
      (same.length?altCard(a,same[0],'Same car, small stretch'):'')+
      (across.length?'<h5>Same money or less, more car</h5>'+altCard(a,across[0],across[0].seg):'<h5>Same money or less, more car</h5><p class="note">Nothing in our showroom beats it clearly at this price for the way you drive. Good pick.</p>')+
      moreWrap(rest,rn,rn===1?'car':'cars');
  }
  /* Know the car already: one car's versions as a ladder up to your budget, with what each step adds, a sweet spot and soft "could skip" notes. Scores use the same weights as the finder. */
  function ladKey(r){return r.b+'|'+r.m;}
  function drawLadModels(){
    var opts={}, order=[];
    F.rows.forEach(function(r){if(!opts[r.b]){opts[r.b]={n:r.bn,l:{}};order.push(r.b);} if(!opts[r.b].l[ladKey(r)])opts[r.b].l[ladKey(r)]=r.mn;});
    $('lModel').innerHTML='<option value="">Choose a car</option>'+order.map(function(b){var l=opts[b].l; return '<optgroup label="'+esc(opts[b].n)+'">'+Object.keys(l).sort(function(x,y){return l[x].localeCompare(l[y]);}).map(function(k){return '<option value="'+esc(k)+'">'+esc(l[k])+'</option>';}).join('')+'</optgroup>';}).join('');
  }
  function ladRows(k){return F.rows.filter(function(r){return ladKey(r)===k;}).sort(function(a,b){return a.p-b.p;});}
  function ladBudOpts(k,keep){
    var vs=ladRows(k), seen={}, o=[];
    vs.forEach(function(r){var l=Math.ceil(r.p/5e4)/2; if(!seen[l]){seen[l]=1;o.push(l);}});
    var el=$('lBud'); el.disabled=!vs.length;
    el.innerHTML=vs.length?o.map(function(l,i){return '<option value="'+l+'">'+(i===o.length-1?'Any, up to the top version':'Up to '+lakhTxt(l))+'</option>';}).join(''):'<option value="">Choose a car first</option>';
    if(vs.length){var pickV=o[o.length-1]; if(keep){o.forEach(function(l){if(l<=keep)pickV=l;});} el.value=pickV;}
  }
  function ladName(r){if(!r.fn||r.fn.toLowerCase()===r.mn.toLowerCase())return r.v; var f=r.fn.toLowerCase().indexOf(r.mn.toLowerCase()+' ')===0?r.fn.slice(r.mn.length+1):r.fn; return f+' '+r.v;}
  function drawLad(){
    var k=$('lModel').value, el=$('lOut'), sh=$('lShare');
    if(!k){el.innerHTML=''; sh.hidden=true; return;}
    var all=ladRows(k); if(!all.length){el.innerHTML=''; sh.hidden=true; return;}
    var W=weights(), fuel=$('vFuel').value, tr=$('vTrans').value, note='';
    all.forEach(function(r){r.lu=score(r,W);});
    var vs=all.filter(function(r){return (fuel==='any'||r.fuel===fuel)&&(tr==='any'||r.tr===tr);});
    if(!vs.length){vs=all; note='No version matches your fuel and gearbox filters, so all versions are shown.';}
    else if(vs.length<all.length)note='Showing '+[fuel!=='any'?fuel.toLowerCase():'',tr!=='any'?tr.toLowerCase():''].filter(Boolean).join(' ')+' versions, as set in your filters.';
    /* fold paint-only options (dual tone with the same kit) into the version below them */
    var rungs=[];
    vs.forEach(function(r){var prev=rungs[rungs.length-1];
      if(prev&&/dual.?tone|\bdt\b|two.?tone/i.test(r.v)&&prev.fi===r.fi&&prev.fuel===r.fuel&&prev.gear===r.gear&&prev.feat===r.feat&&r.p-prev.p<=prev.p*.03){prev.dual=r; return;}
      rungs.push(r);});
    var bud=parseFloat($('lBud').value)*1e5||Infinity, inB=rungs.filter(function(r){return r.p<=bud;});
    if(!inB.length){inB=rungs.slice(0,1);}
    var topP=inB[inB.length-1].p, sweet=inB.slice().sort(function(a,b){return b.lu*(1-.15*b.p/topP)-a.lu*(1-.15*a.p/topP)||a.p-b.p;})[0];
    function pt(r){return (r.fuel||'')+' '+(r.tr||'');}
    function rung(r,i,list){
      /* each step is measured against the last cheaper version with the same fuel and gearbox, so a petrol manual is never judged against a diesel automatic */
      var prev=null, h='', step='', tag='', j; for(j=rungs.indexOf(r)-1;j>=0;j--){if(pt(rungs[j])===pt(r)){prev=rungs[j];break;}}
      if(prev){var d=diffs(prev,r), extra=r.p-prev.p, du=r.lu-prev.lu;
        step=(extra>0?moneyTxt(extra)+' more':(extra<0?moneyTxt(-extra)+' less':'Same price'))+(d.plus.length?': '+said(d.plus.slice(0,3)).join('; '):'')+(d.minus.length?'. But '+said(d.minus.slice(0,1)).join(''):'')+'.';
        if(extra>=3e4&&du<1&&!d.plus.length)tag='<p class="lr-n">Could skip: adds little for the money.</p>';
        else if(extra>0&&extra<=Math.max(25000,prev.p*.03)&&d.plus.length)tag='<p class="lr-n lr-ok">Small step for what it adds.</p>';}
      return '<li class="lr'+(r===sweet?' sweet':'')+'">'+(r===sweet?'<span class="best">Sweet spot</span>':'')+
        '<div class="lr-h"><b>'+esc(ladName(r))+'</b><span class="lr-p">'+priceTxt(r.p)+'</span></div>'+
        '<div class="v">'+esc(r.fuel||'')+(r.gear?' '+esc(r.gear):'')+(r.ps?' · '+r.ps+' PS':'')+' · Score '+Math.round(r.lu)+(r.dual?' · dual tone '+moneyTxt(r.dual.p-r.p)+' more':'')+'</div>'+
        (step?'<p class="lr-d">'+esc(step)+'</p>':'<p class="lr-d">'+(rungs[0]===r?'Where this car starts.':'The cheapest '+esc(((r.fuel||'')+' '+(r.tr||'')).trim().toLowerCase())+' version.')+'</p>')+tag+'</li>';
    }
    var SHOW=5, cut=Math.max(0,inB.length-SHOW), lo=inB.slice(0,cut), hi=inB.slice(cut);
    if(lo.indexOf(sweet)>=0){lo=lo.filter(function(r){return r!==sweet;}); hi=[sweet].concat(inB.slice(Math.max(0,inB.length-SHOW+1)).filter(function(r){return r!==sweet;})); lo=inB.filter(function(r){return hi.indexOf(r)<0;});}
    var over=rungs.filter(function(r){return r.p>bud&&r.p<=bud*1.1;})[0];
    var html='<p class="eme">'+esc(inB[0].mn)+': '+inB.length+' version'+(inB.length>1?'s':'')+' up to '+(bud===Infinity||inB.length===rungs.length?'the top one':lakhTxt(bud/1e5))+'. The sweet spot is '+esc(ladName(sweet))+' at '+priceTxt(sweet.p)+'.</p>'+(note?'<p class="note lr-f">'+esc(note)+'</p>':'');
    html+=moreWrap('<ol class="lad">'+lo.map(function(r){return rung(r);}).join('')+'</ol>',lo.length,lo.length===1?'version':'versions');
    html+='<ol class="lad">'+hi.map(function(r){return rung(r);}).join('')+'</ol>';
    if(over){var d=diffs(inB[inB.length-1],over); html+='<h5>Just over your budget</h5><ol class="lad"><li class="lr"><div class="lr-h"><b>'+esc(ladName(over))+'</b><span class="lr-p">'+priceTxt(over.p)+'</span></div><div class="v">'+esc(over.fuel||'')+(over.gear?' '+esc(over.gear):'')+(over.ps?' · '+over.ps+' PS':'')+' · Score '+Math.round(over.lu)+'</div><p class="lr-d">'+esc(moneyTxt(over.p-inB[inB.length-1].p)+' more'+(d.plus.length?': '+said(d.plus.slice(0,3)).join('; '):'')+'.')+'</p></li></ol>';}
    el.innerHTML=html; sh.hidden=false;
  }
  $('lModel').addEventListener('change',function(){ladBudOpts(this.value); store.set('lad',this.value); drawLad();});
  $('lBud').addEventListener('change',drawLad);
  $('lShare').addEventListener('click',function(){
    var q='car='+encodeURIComponent($('lModel').value)+'&b='+$('lBud').value+($('vFuel').value!=='any'?'&fuel='+encodeURIComponent($('vFuel').value):'')+($('vTrans').value!=='any'?'&tr='+encodeURIComponent($('vTrans').value):'')+'&st='+style;
    shareLink('#versions?'+q,'GearStories version ladder');
  });
  /* Share-link routes: #service/<car> and #variant?b=&body=&fuel=&tr=&ppl=&city=&st=&pr= (the showroom keeps #car/ and #compare) */
  function openShared(){
    var h=location.hash||'', m;
    if((m=h.match(/^#service\/([\w-]+)$/))){var k=m[1]; svcReady.then(function(){if(svc[k]){sSel.value=k; est(); go('service');}});}
    else if(/^#versions\?/.test(h)){
      var lp={}; h.slice(10).split('&').forEach(function(kv){var p=kv.split('=');if(p[0])lp[p[0]]=decodeURIComponent(p[1]||'');});
      [['vFuel',lp.fuel],['vTrans',lp.tr]].forEach(function(x){var el=$(x[0]); if(x[1]&&[].some.call(el.options,function(o){return o.value===x[1];}))el.value=x[1];});
      if(STY[lp.st]){style=lp.st; pressGroup('vStyle','data-s',style);}
      var run=function(){if(!F.rows.length)return setTimeout(run,200); if(lp.car&&[].some.call($('lModel').options,function(o){return o.value===lp.car;})){$('lModel').value=lp.car; ladBudOpts(lp.car,parseFloat(lp.b)); drawLad(); go('vLad');}};
      run();
    }
    else if(/^#variant\?/.test(h)){
      var ps={}; h.slice(9).split('&').forEach(function(kv){var p=kv.split('=');if(p[0])ps[p[0]]=decodeURIComponent(p[1]||'');});
      var b=parseFloat(ps.b); if(!isNaN(b)){F.want=b; if(F.steps.length)setBudget(b);}
      [['vBody',ps.body],['vFuel',ps.fuel],['vTrans',ps.tr],['vPeople',ps.ppl],['vPri',ps.pr||'any']].forEach(function(x){var el=$(x[0]); if(x[1]&&[].some.call(el.options,function(o){return o.value===x[1];}))el.value=x[1];});
      if(ps.city&&!isNaN(+ps.city))cityR.value=ps.city;
      if(STY[ps.st]){style=ps.st; pressGroup('vStyle','data-s',style);}
      F.ready=true; if(!$('vGuide').hidden)guideShow(false);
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
  if(/^#(news|service|variant|consult|showroom|about)$/.test(location.hash))go(location.hash.slice(1));
  fields.forEach(function(id){$(id).addEventListener('change',pick);});
  $('vPri').addEventListener('change',howDraw);
  (function(){ /* restore last choices, unless a shared link already set them */
    if(/^#variant\?/.test(location.hash))return;
    fields.forEach(function(id){var v=store.get(id); if(v){var el=$(id); if([].some.call(el.options,function(o){return o.value===v;}))el.value=v;}});
    var c=store.get('city'); if(c&&!isNaN(+c))cityR.value=c;
    var st=store.get('style'); if(STY[st]){style=st; pressGroup('vStyle','data-s',style);}
  })();
  F.ready=!!store.get('guided')||/^#variant\?/.test(location.hash);
  guideShow(!F.ready);
  /* A link to the hash already in the address bar fires no hashchange, so fire it by hand */
  function goHash(h){if(location.hash===h)window.dispatchEvent(new Event('hashchange')); else location.hash=h;}
  $('hFind').addEventListener('submit',function(e){
    e.preventDefault();
    goHash('#variant?b='+$('hBud').value+'&body='+encodeURIComponent($('hBody').value)+'&fuel=any&tr=any&ppl='+$('hPpl').value);
  });
  /* Corrections log */
  (function(){var b=$('qaMore'); if(!b)return; b.addEventListener('click',function(){var q=b.previousElementSibling, op=!q.classList.contains('all'); q.classList.toggle('all',op); b.setAttribute('aria-expanded',op); b.querySelector('span').textContent=op?'Show fewer':'Show 2 more questions'; if(!op)b.scrollIntoView({block:'nearest',behavior:reduce?'auto':'smooth'});});})();
  fetch('data/corrections.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(j){
    var it=(j&&j.items)||[], li=function(x){var d=new Date(x.d+'T00:00:00'); return '<li><time datetime="'+esc(x.d)+'">'+esc(isNaN(d)?x.d:d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}))+'</time>'+esc(x.t)+'</li>';};
    $('fixList').innerHTML=it.slice(0,2).map(li).join('')||'<li>No corrections yet.</li>';
    if(it.length>2)$('fixList').insertAdjacentHTML('afterend',moreWrap('<ol>'+it.slice(2).map(li).join('')+'</ol>',it.length-2,it.length-2===1?'change':'changes'));
  }).catch(function(){$('fixList').innerHTML='<li>The log couldn\'t load. Please refresh the page.</li>';});
  howDraw();
  Promise.all([
    (window.gsFinder=fetch('data/finder.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json();})),
    svcReady,
    fetch('data/brands.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null;}).catch(function(){return null;}),
    fetch('data/reviews.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null;}).catch(function(){return null;}),
    fetch('data/review-notes.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null;}).catch(function(){return null;})
  ]).then(function(res){
    var j=res[0], sv=res[1], br=res[2], bn={};
    F.rev=(res[3]&&res[3].cars)||{}; F.notes=(res[4]&&res[4].cars)||{};
    ((br&&br.brands)||[]).forEach(function(b){bn[b.id]=b.name;});
    F.keys=j.keys;
    var svcBy={}; ((sv&&sv.cars)||[]).forEach(function(c){if(c.match)c.match.forEach(function(m){svcBy[m]=c;});});
    F.rows=j.rows.map(function(a){
      var r={}; j.rowFields.forEach(function(k,i){r[k]=a[i];});
      var fm=j.fams[r.fi]; j.famFields.forEach(function(k,i){r[k]=fm[i];});
      r.bn=bn[r.b]||r.b; r.len=r.len?(+r.len||null):null; r.fm={}; j.keys.forEach(function(k,i){var c=r.feat.charAt(i); r.fm[k[0]]=c==='1'?1:(c==='h'?.5:0);});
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
    prep(); drawEyeModels(); drawLadModels();
    var lk=store.get('lad'); if(lk&&!/^#versions\?/.test(location.hash)&&[].some.call($('lModel').options,function(o){return o.value===lk;})){$('lModel').value=lk; ladBudOpts(lk);}
    var ek=store.get('eye'); if(ek&&[].some.call($('eModel').options,function(o){return o.value===ek;})){$('eModel').value=ek; $('eModel').dispatchEvent(new Event('change')); var ev=store.get('eyeV'); if(ev&&[].some.call($('eVer').options,function(o){return o.value===ev;}))$('eVer').value=ev;}
    showBudget(); pick();
    rdInit();
  }).catch(function(){$('vOut').innerHTML='<p class="note">Prices couldn\'t load. Please refresh the page.</p>';});


  /* ---------- Motion: results glide to their new places (GSAP core + Flip only, loaded after the page is idle).
     Off when Reduce Motion is on; if GSAP doesn't load, lists simply redraw in place. ---------- */
  var gsLoad=function(list){return new Promise(function(res,rej){var i=0;(function next(){if(i>=list.length)return rej(new Error('load failed')); var it=list[i++], s=document.createElement('script'); s.src=it[0]; if(it[1]){s.integrity=it[1]; s.crossOrigin='anonymous';} s.onload=function(){res();}; s.onerror=function(){s.remove(); next();}; document.head.appendChild(s);})();});};
  var GS={ready:false};
  (function(){
    if(reduce||!window.Promise)return;
    var V='3.13.0', H={'gsap.min.js':'sha384-HOvlOYPIs/zjoIkWUGXkVmXsjr8GuZLV+Q+rcPwmJOVZVpvTSXQChiN4t9Euv9Vc','Flip.min.js':'sha384-lg3+EgIwmxYq9YD4ix279pdUEasqmOS17fF+2mI/NEg6JHkawYaWYpJ6nKZenPOy'};
    var src=function(f){return [['https://cdn.jsdelivr.net/npm/gsap@'+V+'/dist/'+f,H[f]],['https://cdnjs.cloudflare.com/ajax/libs/gsap/'+V+'/'+f,H[f]]];};
    var go=function(){gsLoad(src('gsap.min.js')).then(function(){return gsLoad(src('Flip.min.js'));}).then(function(){if(window.gsap&&window.Flip){gsap.registerPlugin(Flip); GS.ready=true;}}).catch(function(){});};
    var later=function(){(window.requestIdleCallback||function(f){setTimeout(f,600);})(go,{timeout:3000});};
    if(document.readyState==='complete')later(); else window.addEventListener('load',later);
  })();
  /* Redraw a list; cards that carry the same data-flip-id before and after glide from their old place, new ones fade in */
  window.gsFlipOn=function(){return GS.ready;};
  window.gsFlip=function(box,sel,draw){
    if(!GS.ready||!box){draw(); return;}
    var old=[].slice.call(box.querySelectorAll(sel)), ids=old.map(function(e){return e.getAttribute('data-flip-id');}).join('|');
    if(!old.length){draw(); return;}
    var st=Flip.getState(old); draw();
    var nu=[].slice.call(box.querySelectorAll(sel));
    if(!nu.length||nu.map(function(e){return e.getAttribute('data-flip-id');}).join('|')===ids)return;
    nu.forEach(function(e){e.style.transition='none';});
    Flip.from(st,{targets:nu,duration:.55,ease:'power3.inOut',stagger:.025,absolute:false,
      onEnter:function(els){return gsap.fromTo(els,{opacity:0,y:12},{opacity:1,y:0,duration:.35,ease:'power2.out'});},
      onComplete:function(){nu.forEach(function(e){e.style.transition='';});}});
  };

  /* ---------- Radar compare: two or three versions on one chart (Chart.js, loaded when the section comes near).
     Each axis runs from the lowest to the highest figure among every version of the same body type in our data;
     price is flipped so the cheapest reaches furthest out. Missing figures are left off, never drawn as zero. ---------- */
  var rdInit=function(){};
  (function(){
    var box=$('radar'); if(!box)return;
    var COL=['#0F2A22','#B08A2E','#A3380B'], SHAPE=['circle','rectRot','triangle'], picks=[null,null,null], chart=null, lib=null;
    var AX=[
      {k:'ps',n:'Power',t:'ps',f:function(r){return r.ps+' PS';}},
      {k:'eff',n:'Mileage',t:'mileage',f:function(r){return effTxt(r)+(r.effA?'*':'');}},
      {k:'boot',n:'Boot',t:'boot',f:function(r){return r.boot+' litres';}},
      {k:'gc',n:'Ground clearance',lab:['Ground','clearance'],t:'gc',f:function(r){return r.gc+' mm';}},
      {k:'p',n:'Price',lab:['Price','(cheaper = out)'],t:'exshow',flip:true,f:function(r){return priceTxt(r.p);}}
    ];
    function rows(){return F.rows||[];}
    function fill(i){
      var m=$('rdM'+i), v=$('rdV'+i), k=m.value, vs=rows().filter(function(r){return r.m+'|'+r.f===k;}).sort(function(a,b){return a.p-b.p;});
      v.disabled=!vs.length;
      v.innerHTML=vs.length?vs.map(function(r){return '<option value="'+rows().indexOf(r)+'">'+esc(r.v)+' · '+priceTxt(r.p)+'</option>';}).join(''):'<option value="">'+(i<2?'Choose a car first':'Optional')+'</option>';
    }
    function read(){picks=[0,1,2].map(function(i){var v=$('rdV'+i).value; return v===''||$('rdV'+i).disabled?null:rows()[+v]||null;}); store.set('rd',JSON.stringify(picks.map(function(r){return r?r.m+'|'+r.f+'|'+r.v:'';})));}
    function chosen(){return picks.filter(Boolean);}
    function range(list,ax,unit){
      var segs={}; list.forEach(function(r){segs[r.seg]=1;});
      var vals=rows().filter(function(r){return segs[r.seg]&&r[ax.k]!=null&&(ax.k!=='eff'||r.effU===unit);}).map(function(r){return r[ax.k];});
      return vals.length?[Math.min.apply(null,vals),Math.max.apply(null,vals)]:null;
    }
    function score(list,ax,r){
      var v=r[ax.k]; if(v==null)return null;
      var rg=range(list,ax,r.effU); if(!rg)return null;
      var t=rg[1]===rg[0]?.5:(v-rg[0])/(rg[1]-rg[0]); if(ax.flip)t=1-t;
      return Math.round(20+80*t);
    }
    function table(list){
      var head='<thead><tr><th scope="col"><span class="sr">Spec</span></th>'+list.map(function(r,i){return '<th scope="col"><span class="rd-sw" style="background:'+COL[i]+'"></span>'+esc(r.bn+' '+famName(r))+'<small>'+esc(r.v)+'</small></th>';}).join('')+'</tr></thead>';
      var body=AX.map(function(ax){
        var have=list.filter(function(r){return r[ax.k]!=null;}), same=ax.k!=='eff'||have.every(function(r){return r.effU===have[0].effU;});
        var best=have.length>1&&same?(ax.flip?Math.min:Math.max).apply(null,have.map(function(r){return r[ax.k];})):null;
        return '<tr><th scope="row">'+esc(ax.n)+'</th>'+list.map(function(r){
          if(r[ax.k]==null)return '<td class="na">Not published</td>';
          var b=best!=null&&r[ax.k]===best; return '<td'+(b?' class="rd-best"':'')+'>'+esc(ax.f(r))+(b?'<span class="sr"> (best of these)</span>':'')+'</td>';}).join('')+'</tr>';
      }).join('');
      $('rdTbl').innerHTML=head+'<tbody>'+body+'</tbody>';
      var units={}; list.forEach(function(r){if(r.eff!=null)units[r.effU]=1;});
      $('rdFoot').innerHTML='<p>Bold marks the best of these cars on each row.'+(Object.keys(units).length>1?' Mileage in different units (kmpl, km/kg or km of range) isn\'t compared, so that row has no best.':'')+'</p>'+
        list.map(function(r){return '<p>'+esc(r.bn+' '+famName(r))+' price: ex-showroom '+(r.nc?'(no city named)':'Jaipur')+', from '+esc(r.pso||'our price list')+(r.pd?', checked '+esc(r.pd):'')+'.</p>';}).join('')+
        (list.some(function(r){return r.effA&&r.eff!=null;})?'<p>* Not from the brochure: the ARAI-certified figure that Autocar India lists, because the brochure gives none.</p>':'')+
        '<p>Power, boot and ground clearance are the brochure figures. "Not published" means we have no figure for that version yet.</p>';
    }
    function scaleTxt(list){
      if(list.length<2)return '';
      var segs=[]; list.forEach(function(r){if(segs.indexOf(r.seg)<0)segs.push(r.seg);});
      return 'Compared against every '+segs.join(' and ')+' version in our data ('+rows().filter(function(r){return segs.indexOf(r.seg)>=0;}).length.toLocaleString('en-IN')+' versions). Each car\'s mileage is placed among cars with the same unit.';
    }
    function draw(){
      var list=chosen();
      $('rdReset').hidden=!picks.some(Boolean)&&![0,1,2].some(function(i){return $('rdM'+i).value;});
      $('rdHint').textContent=list.length<2?'Pick at least two cars to draw the chart.':'';
      $('rdOut').hidden=list.length<2;
      if(list.length<2){if(chart){chart.destroy(); chart=null;} return;}
      table(list);
      $('rdScale').textContent=scaleTxt(list);
      $('rdLeg').innerHTML=list.map(function(r,i){return '<span><i style="background:'+COL[i]+'"></i>'+esc(r.bn+' '+famName(r))+'</span>';}).join('');
      $('rdCan').setAttribute('aria-label','Radar chart comparing '+list.map(function(r){return r.bn+' '+famName(r)+' '+r.v;}).join(', ')+'. The table beside it gives every figure.');
      if(!window.Chart)return need();
      var ds=list.map(function(r,i){return {label:r.bn+' '+famName(r),data:AX.map(function(ax){return score(list,ax,r);}),raw:AX.map(function(ax){return r[ax.k]==null?'not published':ax.f(r);}),
        borderColor:COL[i],backgroundColor:COL[i]+'1F',pointBackgroundColor:COL[i],pointBorderColor:'#FFFFFF',pointStyle:SHAPE[i],pointRadius:5,pointHoverRadius:7,borderWidth:2.5,spanGaps:false};});
      if(chart){chart.data.datasets=ds; chart.update(reduce?'none':undefined); return;}
      var narrow=innerWidth<420;
      chart=new Chart($('rdCan'),{type:'radar',data:{labels:AX.map(function(a){return a.lab||a.n;}),datasets:ds},
        options:{responsive:true,maintainAspectRatio:true,aspectRatio:1,animation:reduce?false:{duration:450,easing:'easeOutCubic'},layout:{padding:4},
          plugins:{legend:{display:false},tooltip:{backgroundColor:'#0F2A22',titleColor:'#F4EFE4',bodyColor:'#F4EFE4',padding:10,
            callbacks:{title:function(it){return AX[it[0].dataIndex].n;},label:function(it){return it.dataset.label+': '+it.dataset.raw[it.dataIndex];}}}},
          scales:{r:{min:0,max:100,ticks:{display:false,stepSize:20},grid:{color:'#E2DACA'},angleLines:{color:'#E2DACA'},
            pointLabels:{color:'#17201C',font:{family:'Inter',size:narrow?12:14,weight:'600'},padding:narrow?6:10}}}}});
    }
    function need(){
      if(lib)return;
      $('rdLoad').hidden=false; $('rdLoad').innerHTML='<span class="sr">Loading the chart…</span><span class="rd-ph" aria-hidden="true"></span>';
      var H='sha384-dug+JxfBvklEQdJ4AYuBBAIScUz0bVN73xpy273gcAwHjb3qI0fXmuYNaNfdyYJG';
      lib=gsLoad([['https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.js',H],['https://unpkg.com/chart.js@4.4.1/dist/chart.umd.js',H]])
        .then(function(){$('rdLoad').hidden=true; draw();})
        .catch(function(){$('rdLoad').textContent='The chart didn\'t load on this visit. The table of figures still works.';});
    }
    rdInit=function(){
      var opts={}, order=[];
      rows().forEach(function(r){var k=r.m+'|'+r.f; if(!opts[r.b]){opts[r.b]={n:r.bn,l:{}}; order.push(r.b);} if(!opts[r.b].l[k])opts[r.b].l[k]=famName(r);});
      var html=order.map(function(b){var l=opts[b].l; return '<optgroup label="'+esc(opts[b].n)+'">'+Object.keys(l).sort(function(x,y){return l[x].localeCompare(l[y]);}).map(function(k){return '<option value="'+esc(k)+'">'+esc(l[k])+'</option>';}).join('')+'</optgroup>';}).join('');
      [0,1,2].forEach(function(i){
        $('rdM'+i).innerHTML='<option value="">'+(i<2?'Choose a car':'Add a third car (optional)')+'</option>'+html; fill(i);
        $('rdM'+i).addEventListener('change',function(){fill(i); read(); draw();});
        $('rdV'+i).addEventListener('change',function(){read(); draw();});
      });
      var saved=[]; try{saved=JSON.parse(store.get('rd')||'[]')||[];}catch(e){}
      saved.forEach(function(s,i){if(!s||i>2)return; var r=rows().filter(function(x){return x.m+'|'+x.f+'|'+x.v===s;})[0]; if(!r)return; $('rdM'+i).value=r.m+'|'+r.f; fill(i); $('rdV'+i).value=String(rows().indexOf(r));});
      read(); draw();
      $('rdReset').addEventListener('click',function(){
        [0,1,2].forEach(function(i){$('rdM'+i).value=''; fill(i);});
        read(); store.del('rd'); draw();
        $('rdM0').focus();
      });
      var podium=$('rdPod'); podium.addEventListener('click',function(){
        var P=F.lastPicks||[]; if(P.length<2)return;
        [0,1,2].forEach(function(i){var r=P[i]; $('rdM'+i).value=r?r.m+'|'+r.f:''; fill(i); if(r)$('rdV'+i).value=String(rows().indexOf(r));});
        read(); draw();
      });
      if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting;})){io.disconnect(); if(chosen().length>=2)need();}},{rootMargin:'600px 0px'}); io.observe(box);}
    };
    window.gsRadarPodium=function(){var b=$('rdPod'); if(b)b.hidden=!(F.lastPicks&&F.lastPicks.length>=2);};
  })();

  /* Free 15-minute call: builds a WhatsApp click-to-chat message from the form. Nothing is sent to or kept by this site.
     The number and the free-slot count live in data/consult.json and are changed by hand. */
  (function(){
    var form=$('cForm'); if(!form)return;
    var C={num:'',left:null,total:10}, BUDS=[[6,'Under ₹6 lakh'],[8,'₹6–8 lakh'],[10,'₹8–10 lakh'],[12,'₹10–12 lakh'],[15,'₹12–15 lakh'],[20,'₹15–20 lakh'],[30,'₹20–30 lakh'],[50,'₹30–50 lakh'],[1e9,'Above ₹50 lakh']];
    var touched=false;
    function finTxt(){var L=F.last; if(!L)return ''; var bits=[lakhTxt(L.bud)+' budget']; if(L.fuel!=='any')bits.push(L.fuel.toLowerCase()); if(L.tr!=='any')bits.push(L.tr.toLowerCase()); return bits.join(', ')+(L.picks.length?'; top picks '+L.picks.slice(0,3).join(', '):'');}
    window.gsConsultFill=function(){
      if(!$('cFinWrap'))return; var t=finTxt(); $('cFinWrap').hidden=!t; $('cFinTxt').textContent=t;
      if(!touched&&F.last){for(var i=0;i<BUDS.length;i++){if(F.last.bud<=BUDS[i][0]){$('cBud').value=BUDS[i][1]; break;}}}
    };
    $('cBud').addEventListener('change',function(){touched=true;});
    /* Floating reminder: shows once the visitor scrolls past the cover and hides while the call section is on screen or a car page is open.
       The × hides it for 45 seconds; it comes back until it has been closed 3 times, then stays away for the visit. */
    var PILL_BACK=45000, PILL_MAX=3;
    function pill(left){
      var p=$('cPill'); if(!p)return;
      var n=0; try{n=+sessionStorage.getItem('gs_pillN')||0;}catch(e){}
      if(left===0||n>=PILL_MAX){p.hidden=true; return;}
      $('cPillN').textContent=left!=null?'· '+left+' left':'· limited slots';
      if(pill.on)return; pill.on=true; p.hidden=false;
      var inView=false, backAt=0, sec=$('consult'), hdr=document.querySelector('.top');
      function place(){if(hdr)document.documentElement.style.setProperty('--hdr',hdr.offsetHeight+'px');}
      function show(){p.classList.toggle('on',!p.hidden&&!inView&&Date.now()>=backAt&&(window.pageYOffset||0)>Math.min(600,window.innerHeight*.8));}
      if(window.IntersectionObserver&&sec)new IntersectionObserver(function(es){inView=es[0].isIntersecting; show();},{threshold:.15}).observe(sec);
      window.addEventListener('scroll',show,{passive:true}); window.addEventListener('resize',function(){place(); show();});
      place(); show();
      $('cPillX').addEventListener('click',function(){
        n++; try{sessionStorage.setItem('gs_pillN',String(n));}catch(e){}
        p.classList.remove('on');
        if(n>=PILL_MAX){setTimeout(function(){p.hidden=true;},300); return;}
        backAt=Date.now()+PILL_BACK; setTimeout(show,PILL_BACK+50);
      });
    }
    function draw(){
      var open=/^\d{10,15}$/.test(C.num), full=C.left!=null&&C.left<=0, s=$('cSlots');
      if(C.left!=null){s.hidden=false; s.innerHTML='<i aria-hidden="true"></i>'+esc(full?'All '+C.total+' free slots are taken':C.left+' of '+C.total+' free slots left');}
      if(full){pill(0); form.innerHTML='<p class="c-full">All '+esc(C.total)+' free calls are booked for now. Follow <a href="https://www.instagram.com/gearstories.in/" target="_blank" rel="noopener">@gearstories.in</a> to hear when more open.</p>'; return;}
      $('cGo').disabled=!open; $('cGo').querySelector('span').textContent=open?'Message Bhaskar on WhatsApp':'Opening soon';
      pill(C.left);
    }
    fetch('data/consult.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(j){
      C.num=String(j.whatsapp||'').replace(/\D/g,''); C.total=+j.slotsTotal||10; C.left=j.slotsLeft==null?null:+j.slotsLeft; draw();
    }).catch(function(){draw();});
    form.addEventListener('submit',function(e){
      e.preventDefault(); if(!/^\d{10,15}$/.test(C.num))return;
      var need=[['cName','your name'],['cCity','your city'],['cBud','a budget'],['cUse','what the car is for']], miss=[];
      need.forEach(function(n){var el=$(n[0]), bad=!el.value.trim(); el.setAttribute('aria-invalid',bad); if(bad)miss.push(n[1]);});
      var err=$('cErr');
      if(miss.length){err.hidden=false; err.textContent='Please add '+(miss.length>1?miss.slice(0,-1).join(', ')+' and '+miss[miss.length-1]:miss[0])+'.'; $(need.filter(function(n){return !$(n[0]).value.trim();})[0][0]).focus(); return;}
      err.hidden=true;
      var m='Hi Bhaskar, I\'d like a free 15-minute car call.\nName: '+$('cName').value.trim()+'\nCity: '+$('cCity').value.trim()+'\nBudget: '+$('cBud').value+'\nThe car is for: '+$('cUse').value.toLowerCase();
      var t=finTxt(); if(t&&$('cFin').checked)m+='\nFrom the GearStories variant finder: '+t;
      window.open('https://wa.me/'+C.num+'?text='+encodeURIComponent(m),'_blank','noopener');
    });
  })();
}
