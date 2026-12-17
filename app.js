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

  /* Variant finder */
  var B={JX:"Ex-showroom, Jaipur",MX:"Ex-showroom, Mahindra website (no city named)",OR:"On-road, New Delhi",EX:"Ex-showroom, New Delhi",NS:"CarDekho list price (basis not stated)"};
  var cars=[];
  var rng=$('vBudget'),fields=['vBody','vFuel','vTrans'];
  var sb=store.get('budget'); if(sb&&!isNaN(+sb))rng.value=sb;
  fields.forEach(function(id){var v=store.get(id); if(v){var el=$(id); if([].some.call(el.options,function(o){return o.value===v;}))el.value=v;}});
  function chipCls(k){return k==='OR'?'k-or':(k==='NS'?'k-ns':'k-ex');}
  function showBudget(){$('vBudgetTxt').textContent='₹'+(+rng.value).toFixed(1)+' lakh';}
  function pick(){
    showBudget();
    var bud=+rng.value,body=$('vBody').value,fuel=$('vFuel').value,tr=$('vTrans').value;
    store.set('budget',rng.value); fields.forEach(function(id){store.set(id,$(id).value);});
    if(!cars.length)return;
    var list=cars.filter(function(c){return c.p<=bud&&(body==='any'||c.b===body)&&(fuel==='any'||c.f===fuel)&&(tr==='any'||c.t===tr);});
    list.sort(function(a,b){return b.p-a.p;});
    var seen={},out=[];
    list.forEach(function(c){if(!seen[c.m]){seen[c.m]=1;out.push(c);}});
    var el=$('vOut');
    if(!out.length){
      var anyF=fields.some(function(id){return $(id).value!=='any';});
      el.innerHTML='<div class="empty"><p class="note">Nothing matches yet. Try a higher budget or set a filter to Any.</p>'+(anyF?'<button class="btn sm" type="button" data-reset>Reset filters</button>':'')+'</div>';
      return;
    }
    el.innerHTML=out.slice(0,8).map(function(c,i){
      return '<div class="vcard'+(i===0?' top1':'')+'"><div>'+(i===0?'<span class="best">Most car for your budget</span>':'')+'<h4>'+esc(c.m)+'</h4><div class="v">'+esc(c.v)+' · '+esc(c.f)+' · '+esc(c.t)+'</div><span class="bchip '+chipCls(c.k)+'">'+esc(c.w)+'</span></div><div class="price">₹'+(+c.p).toFixed(2)+' L</div></div>';
    }).join('');
  }
  rng.addEventListener('input',pick);
  $('vOut').addEventListener('click',function(e){
    if(!e.target.closest('[data-reset]'))return;
    fields.forEach(function(id){$(id).value='any';}); pick(); $('vBody').focus();
  });
  $('vShare').addEventListener('click',function(){
    var q='b='+encodeURIComponent(rng.value)+'&body='+encodeURIComponent($('vBody').value)+'&fuel='+encodeURIComponent($('vFuel').value)+'&tr='+encodeURIComponent($('vTrans').value);
    shareLink('#variant?'+q,'GearStories variant finder');
  });

  /* Share-link routes: #service/<car> and #variant?b=&body=&fuel=&tr= (the showroom keeps #car/ and #compare) */
  function openShared(){
    var h=location.hash||'', m;
    if((m=h.match(/^#service\/([\w-]+)$/))&&svc[m[1]]){sSel.value=m[1]; est(); go('service');}
    else if(/^#variant\?/.test(h)){
      var ps={}; h.slice(9).split('&').forEach(function(kv){var p=kv.split('=');if(p[0])ps[p[0]]=decodeURIComponent(p[1]||'');});
      var b=parseFloat(ps.b); if(!isNaN(b))rng.value=Math.min(+rng.max,Math.max(+rng.min,b));
      [['vBody',ps.body],['vFuel',ps.fuel],['vTrans',ps.tr]].forEach(function(x){var el=$(x[0]); if(x[1]&&[].some.call(el.options,function(o){return o.value===x[1];}))el.value=x[1];});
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
  showBudget();
  fetch('prices.json',{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(j){
    if(j&&j.basis_codes)for(var k in j.basis_codes)B[k]=j.basis_codes[k];
    cars=((j&&j.cars)||[]).map(function(c){return {m:c.model,v:c.variant,p:+c.price_lakh,b:c.body,f:c.fuel,t:c.transmission,w:B[c.basis]||c.basis,k:c.basis};});
    if($('statVar'))$('statVar').textContent=cars.length;
    if(j.updated)$('pUpd').textContent='Prices checked '+j.updated;
    pick();
  }).catch(function(){$('vOut').innerHTML='<p class="note">Prices couldn\'t load. Please refresh the page.</p>';});
}
