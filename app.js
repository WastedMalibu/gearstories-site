/* GearStories India site script */
{
  /* 5-year scheduled service costs (₹). Source: Spinny 5-year running cost guides, updated Nov–Dec 2026 (XUV 7XO: V3Cars, as Spinny gives no yearly split).
     Each year is [low, high]; equal values mean the source gives one figure. */
  var svc={
    swift:{n:"Maruti Suzuki Swift (petrol)",k:"10,000 km or yearly",y:[[2500,3000],[3000,3500],[4000,4500],[5000,5000],[5000,6000]],note:"Year 4 includes a fuel filter change. Spinny's own stated total is lower than its yearly rows; this shows the yearly rows added up."},
    dzire:{n:"Maruti Suzuki Dzire (petrol)",k:"10,000 km",y:[[1900,2200],[1900,2200],[3500,3900],[6600,7200],[3500,3900]],note:"First two services are free labour. CNG costs a little more, about ₹19,000–21,700 over 5 years."},
    brezza:{n:"Maruti Suzuki Brezza (petrol)",k:"yearly",y:[[3500,4000],[4000,4500],[5000,6000],[6000,7000],[7000,8000]],note:"Year 4 includes brake pads and coolant."},
    gv:{n:"Maruti Suzuki Grand Vitara (petrol)",k:"yearly",y:[[2624,2624],[5806,5806],[5279,5279],[6666,6666],[5279,5279]],note:"Spinny lists these figures before GST."},
    i20:{n:"Hyundai i20",k:"yearly",y:[[2200,2200],[3000,3000],[7800,7800],[7200,7200],[6500,6500]],note:"Year 3 includes a ₹4,000 battery and year 4 ₹3,000 brake pads. The Turbo DCT costs about ₹3,000 more overall."},
    venue:{n:"Hyundai Venue (petrol)",k:"10,000 km",y:[[2500,3000],[3500,4000],[4000,4500],[3500,4000],[3500,4500]],note:"Diesel costs about ₹5,000–7,000 more over 5 years."},
    creta:{n:"Hyundai Creta (petrol)",k:"10,000 km or yearly",y:[[1832,1832],[2213,2213],[4805,4805],[4735,4735],[4354,4354]],note:"First two services are free labour. Diesel costs about 15 to 20% more."},
    punch:{n:"Tata Punch",k:"15,000 km",y:[[4200,4500],[4200,4500],[5500,6000],[4200,4500],[4700,5000]],note:"Tata's service interval is 15,000 km, so 5 services cover 75,000 km."},
    nexon:{n:"Tata Nexon",k:"15,000 km",y:[[6342,6342],[6342,6342],[7870,7870],[6342,6342],[6342,6342]],note:"Includes wheel alignment at each visit. 5 services cover 75,000 km."},
    xuv3xo:{n:"Mahindra XUV 3XO",k:"yearly",y:[[3960,3960],[4310,4310],[6710,6710],[9170,9170],[7430,7430]],note:"Figures include routine service plus extra items Spinny lists each year."},
    xuv7xop:{n:"Mahindra XUV 7XO (petrol manual)",k:"10,000 km or yearly",y:[[10198,10198],[4394,4394],[8914,8914],[7962,7962],[8914,8914]],note:"Year by year from V3Cars' XUV 7XO maintenance page (checked 16 Dec 2026), because Spinny gives only a 5-year total for this car (₹40,000 to ₹45,000 for petrol). Year 1 includes the first check at 2,000 km. The automatic is almost the same, about ₹40,290."},
    xuv7xod:{n:"Mahindra XUV 7XO (diesel manual)",k:"10,000 km or yearly",y:[[10454,10454],[4086,4086],[9042,9042],[8545,8545],[9042,9042]],note:"Year by year from V3Cars' XUV 7XO maintenance page (checked 16 Dec 2026). Spinny gives only a 5-year total for this car and says diesel can cost up to ₹60,000. Year 1 includes the first check at 2,000 km. The automatic costs more, about ₹49,162."},
    scorpion:{n:"Mahindra Scorpio N (petrol manual)",k:"10,000 km a year",y:[[5423,5423],[1491,1491],[6869,6869],[6341,6341],[10730,10730]],note:""},
    seltos:{n:"Kia Seltos",k:"10,000 km or yearly",y:[[1800,2300],[4200,4700],[4000,4500],[4800,6000],[3800,4300]],note:"First service is free labour. Spinny dates these estimates to June 2025."},
    amaze:{n:"Honda Amaze (petrol)",k:"10,000 km",y:[[2000,2500],[3000,3500],[5000,6000],[4000,5000],[5000,6000]],note:""},
    hector:{n:"MG Hector",k:"yearly",y:[[5629,5629],[5629,5629],[5785,5785],[8029,8029],[9995,9995]],note:"First three services are free labour."},
    hyryder:{n:"Toyota Urban Cruiser Hyryder",k:"yearly",y:[[2679,2679],[5700,5700],[5700,5700],[6756,6756],[5700,5700]],note:"First routine service is free. Costs vary between mild-hybrid, strong-hybrid and CNG versions."},
    hycross:{n:"Toyota Innova Hycross (hybrid)",k:"yearly, up to 50,000 km",y:[[2833,2833],[4836,4836],[6467,6467],[11911,11911],[6467,6467]],note:"Excludes tyres."},
    fortuner:{n:"Toyota Fortuner",k:"Toyota's recommended interval",y:[[2940,2940],[6803,6803],[8533,8533],[8623,8623],[4823,4823]],note:"Spinny lists these before GST and add-ons, so the bill will be higher."},
    kushaq:{n:"Skoda Kushaq",k:"15,000 km or yearly",y:[[3802,3802],[7177,7177],[6303,6303],[6733,6733],[6303,6303]],note:"Spinny's text states ₹33,215, but its yearly figures add up to this total."},
    slavia:{n:"Skoda Slavia",k:"15,000 km or yearly",y:[[3324,3324],[6524,6524],[5775,5775],[11766,11766],[5775,5775]],note:"First routine service is free. Listed before GST."},
    virtus:{n:"Volkswagen Virtus",k:"yearly",y:[[3325,3325],[6675,6675],[5502,5502],[8797,8797],[5502,5502]],note:"Spinny's stated total is ₹28,901; its yearly figures add up to this."},
    taigun:{n:"Volkswagen Taigun",k:"15,000 km or yearly",y:[[4723,4723],[8073,8073],[6450,6450],[9426,9426],[6450,6450]],note:"Year 1 labour is free, so that figure is parts only."}
  };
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

  /* Service cost estimator */
  var keys=Object.keys(svc);
  if($('statSvc'))$('statSvc').textContent=keys.map(function(k){return svc[k].n.replace(/\s*\(.*\)$/,'')}).filter(function(v,i,a){return a.indexOf(v)===i}).length;
  var sSel=$('sModel');
  var savedCar=store.get('car'); if(savedCar&&svc[savedCar])sSel.value=savedCar;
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
    store.set('car',sSel.value);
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
    $('sNote').textContent=c.n+'. Service interval: '+c.k+'.'+(c.note?' '+c.note:'');
  }
  function growBars(){
    var fills=$('sBars').querySelectorAll('.fill');
    void $('sBars').offsetWidth;
    requestAnimationFrame(function(){[].forEach.call(fills,function(f){f.style.width=f.getAttribute('data-w')+'%';});});
  }
  sSel.addEventListener('change',est);
  est();
  if(!seen){
    var svIO=new IntersectionObserver(function(es){if(es[0].isIntersecting){svIO.disconnect(); seen=true; var t=shown; shown={lo:0,hi:0}; countTo(t.lo,t.hi); growBars();}},{threshold:.35});
    svIO.observe($('sBars'));
  }
  $('sShare').addEventListener('click',function(){shareLink('#service/'+sSel.value,'GearStories service cost: '+svc[sSel.value].n);});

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
  var F={rows:[],keys:[],steps:[],svc:{}}, fields=['vBody','vFuel','vTrans','vPeople'];
  var rng=$('vBudget'), cityR=$('vCity'), style='mixed', sortBy='value';
  /* Weights are GearStories' judgement, shown in "How we score". Comfort and safety items are counted from each trim's brochure feature list. */
  var SAFE={airbags6:3,esc:3,adas:2,tpms:1,discs4:1,hillhold:.5};
  var COMF={sunroof:1,wireless:1,autoac:1,rearac:1,cruise:1,vent:1,ledhead:.5,alloys:.5,connected:1,push:.5,touch:1,rearcam:1,rearsens:.5,cam360:.5,paddles:.25};
  var STY={calm:{n:'Sedated foot',perf:.4,eff:2,run:1.5,drive:0},mixed:{n:'Mixed',perf:1,eff:1,run:1,drive:0},heavy:{n:'Heavy foot',perf:1.8,eff:.7,run:1,safe:1.2,drive:6},f1:{n:'F1 driver',perf:2.8,eff:.3,run:.6,drive:14}};
  var SEG=['Hatchback','Sedan','Compact SUV','Mid-size SUV','Large SUV'];
  var NEXT={'Hatchback':['Compact SUV','Sedan'],'Sedan':['Mid-size SUV'],'Compact SUV':['Mid-size SUV'],'Mid-size SUV':['Large SUV'],'Large SUV':['Large SUV'],'MPV / van':['Large SUV','MPV / van'],'Pickup':['Large SUV']};
  function lakhTxt(l){return l>=100?'₹'+(l/100).toFixed(l>=1000?1:2).replace(/\.?0+$/,'')+' crore':'₹'+(Math.round(l*100)/100).toString()+' lakh';}
  function priceTxt(p){var l=p/1e5; return l>=100?'₹'+(l/100).toFixed(2)+' Cr':'₹'+l.toFixed(2)+' L';}
  function buildSteps(minP,maxP){
    var lo=Math.floor(minP/5e4)*0.5, hi=Math.ceil(maxP/1e5), out=[], v=lo;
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
        eff:pEff[pool(r)](r.eff),boot:pBoot(r.boot),gc:pGC(r.gc),
        war:r.wy==null?null:(r.wy>=5?1:(r.wy>=3?(r.wkm===0?.75:.5):.2)),run:r.svc?pRun(-r.svc):null,
        drive:((f.paddles||0)*.4+({DCT:.35,AT:.2,CVT:.1,MT:.25,AMT:0})[r.gear||'MT']+(f.discs4||0)*.25)};
    });
  }
  function weights(){
    var c=+cityR.value/100, st=STY[style], ppl=+$('vPeople').value;
    return {comf:26*(1+.15*c),safe:(22+8*(1-c))*(st.safe||1),perf:(12+8*(1-c))*st.perf,eff:(12+8*c)*st.eff,boot:8*(ppl>=5?1.5:1),gc:5,war:4,run:6*st.run,drive:st.drive};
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
    F.rows.forEach(function(r){r.u=score(r,W); r.val=r.u/Math.sqrt(r.p/1e5);});
    var list=F.rows.filter(function(r){return r.p<=bud&&fits(r,body,fuel,tr,ppl);});
    var key=sortBy==='score'?function(r){return r.u;}:(sortBy==='price'?function(r){return -r.p;}:function(r){return r.val;});
    list.sort(function(a,b){return key(b)-key(a)||a.p-b.p;});
    var seen={},out=[];
    list.forEach(function(r){var k=r.m+'|'+r.f; if(!seen[k]){seen[k]=1;out.push(r);}});
    var el=$('vOut');
    if(!out.length){
      var anyF=fields.some(function(id){return $(id).value!=='any'&&id!=='vPeople';});
      el.innerHTML='<div class="empty"><p class="note">Nothing in our showroom fits that yet. Try a higher budget, fewer people or set a filter to Any.</p>'+(anyF?'<button class="btn sm" type="button" data-reset>Reset filters</button>':'')+'</div>';
      drawEye(); return;
    }
    var top=out.slice(0,8), bestVal=Math.max.apply(null,out.map(function(r){return r.val;}));
    var lead={value:'Best value for your budget',score:'Most car for your budget',price:'Lowest price that fits'}[sortBy];
    el.innerHTML='<p class="vcount">'+out.length+' car'+(out.length>1?'s':'')+' and '+list.length+' versions fit. Showing the best version of each.</p>'+top.map(function(r,i){
      var vi=Math.round(r.val/bestVal*100), why=reasons(r), gaps=[];
      if(r.eff==null)gaps.push('mileage'); if(r.featKnown===0)gaps.push('trim features');
      return '<div class="vcard'+(i===0?' top1':'')+'"><div class="vmain">'+(i===0?'<span class="best">'+lead+'</span>':'')+'<h4>'+esc(famName(r))+'</h4><div class="v">'+esc(r.v)+' · '+esc(r.fuel||'')+(r.gear?' '+esc(r.gear):'')+(r.ps?' · '+r.ps+' PS':'')+(r.seats?' · '+r.seats+' seats':'')+'</div>'+
        '<div class="vtags"><span class="vsc" title="GearStories score out of 100">Score '+Math.round(r.u)+'</span><span class="vvi" title="Score for the money, best in this list = 100">Value '+vi+'</span>'+why.map(function(w){return '<span>'+esc(w)+'</span>';}).join('')+'</div>'+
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
    var q='b='+budget()+'&body='+encodeURIComponent($('vBody').value)+'&fuel='+encodeURIComponent($('vFuel').value)+'&tr='+encodeURIComponent($('vTrans').value)+'&ppl='+$('vPeople').value+'&city='+cityR.value+'&st='+style+'&o='+sortBy;
    shareLink('#variant?'+q,'GearStories variant finder');
  });
  function howDraw(){
    var W=weights(), tot=0, k; for(k in W)tot+=W[k];
    var nm={comf:'Comfort and tech features',safe:'Safety kit',perf:'Performance (PS, and PS per tonne where the brochure gives kerb weight)',eff:'Mileage or EV range, against cars on the same fuel',boot:'Boot space',gc:'Ground clearance',war:'Standard warranty',run:'5-year service cost',drive:'Driver feel (paddles, gearbox, rear discs)'};
    var rows=Object.keys(W).filter(function(k){return W[k]>0;}).sort(function(a,b){return W[b]-W[a];}).map(function(k){return '<li><span>'+nm[k]+'</span><b>'+Math.round(W[k]/tot*100)+'%</b></li>';}).join('');
    $('vHowBody').innerHTML='<p>Each version gets a score out of 100. We rank each fact against every other priced version in our showroom, then weight it by how you drive. Right now, for '+STY[style].n.toLowerCase()+' and '+cityR.value+'% city driving:</p><ul class="vw">'+rows+'</ul>'+
      '<p><b>Best value</b> divides the score by the square root of the price, so a car that costs twice as much has to score about 1.4 times higher to tie. <b>Most car</b> ranks on score alone.</p>'+
      '<p>Features are read from each trim\'s brochure feature list: 6 or more airbags, ESC, ADAS, disc brakes all round, tyre pressure monitor and hill hold count as safety; sunroof, wireless phone mirroring, auto climate, rear AC vents, cruise, ventilated seats, LED headlamps, alloys, connected car tech, push start, an 8-inch or bigger touchscreen, rear camera and sensors, 360° camera and paddles count as comfort. An item fitted only on some versions of a trim counts as part.</p>'+
      '<p>When a brochure leaves a fact out, that fact is skipped for that car rather than guessed, and the card says so. The weights are our judgement, not a maker or reviewer rating, and the percentages change as you move the sliders. Service cost counts only where Spinny or V3Cars publish a 5-year figure.</p>';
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
    if(a.eff!=null&&b.eff==null&&pool(a)===pool(b))minus.push('mileage not in its brochure');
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
    var rs=(F.resale||{})[a.m];
    el.innerHTML='<p class="eme">'+esc(famName(a))+' '+esc(a.v)+' scores <b>'+Math.round(a.u)+'</b> at '+priceTxt(a.p)+' for the way you drive.</p>'+
      (same.length?altCard(a,same[0],'Same car, small stretch'):'')+
      (across.length?'<h5>Same money or less, more car</h5>'+across.map(function(r){return altCard(a,r,r.seg);}).join(''):'<h5>Same money or less, more car</h5><p class="note">Nothing in our showroom beats it clearly at this price for the way you drive. Good pick.</p>')+
      (up.length?'<h5>Where you could step up next</h5>'+up.map(function(r){return altCard(a,r,r.seg);}).join(''):'')+
      '<h5>Resale</h5><p class="note">'+(rs?esc(rs.text)+' <span class="esrc">'+esc(rs.src)+'</span>':'We haven\'t found a published resale figure for this car that we can cite, so we don\'t guess one.')+'</p>';
  }
  /* Share-link routes: #service/<car> and #variant?b=&body=&fuel=&tr=&ppl=&city=&st=&o= (the showroom keeps #car/ and #compare) */
  /* Share-link routes: #service/<car> and #variant?b=&body=&fuel=&tr= (the showroom keeps #car/ and #compare) */
  function openShared(){
    var h=location.hash||'', m;
    if((m=h.match(/^#service\/([\w-]+)$/))&&svc[m[1]]){sSel.value=m[1]; est(); go('service');}
    else if(/^#variant\?/.test(h)){
      var ps={}; h.slice(9).split('&').forEach(function(kv){var p=kv.split('=');if(p[0])ps[p[0]]=decodeURIComponent(p[1]||'');});
      var b=parseFloat(ps.b); if(!isNaN(b)){F.want=b; if(F.steps.length)setBudget(b);}
      [['vBody',ps.body],['vFuel',ps.fuel],['vTrans',ps.tr],['vPeople',ps.ppl]].forEach(function(x){var el=$(x[0]); if(x[1]&&[].some.call(el.options,function(o){return o.value===x[1];}))el.value=x[1];});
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
  (function(){ /* restore last choices */
    fields.forEach(function(id){var v=store.get(id); if(v){var el=$(id); if([].some.call(el.options,function(o){return o.value===v;}))el.value=v;}});
    var c=store.get('city'); if(c&&!isNaN(+c))cityR.value=c;
    var st=store.get('style'); if(STY[st]){style=st; pressGroup('vStyle','data-s',style);}
    var so=store.get('sort'); if(/^(value|score|price)$/.test(so||'')){sortBy=so; pressGroup('vSort','data-o',sortBy);}
  })();
  howDraw();
  Promise.all([
    fetch('data/finder.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json();}),
    fetch('data/service.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null;}).catch(function(){return null;}),
    fetch('data/brands.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null;}).catch(function(){return null;})
  ]).then(function(res){
    var j=res[0], sv=res[1], br=res[2], bn={};
    ((br&&br.brands)||[]).forEach(function(b){bn[b.id]=b.name;});
    F.keys=j.keys; F.resale=(sv&&sv.resale)||{};
    var svcBy={}; ((sv&&sv.cars)||[]).forEach(function(c){if(c.match)c.match.forEach(function(m){svcBy[m]=c;});});
    F.rows=j.rows.map(function(a){
      var r={}; j.rowFields.forEach(function(k,i){r[k]=a[i];});
      var fm=j.fams[r.fi]; j.famFields.forEach(function(k,i){r[k]=fm[i];});
      r.bn=bn[r.b]||r.b; r.fm={}; j.keys.forEach(function(k,i){var c=r.feat.charAt(i); r.fm[k[0]]=c==='1'?1:(c==='h'?.5:0);});
      if(r.featKnown===0&&r.feat.charAt(j.keys.length-1)==='0')r.fm.discs4=null;
      r.tr=r.gear?(r.gear==='MT'?'Manual':'Automatic'):null;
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
