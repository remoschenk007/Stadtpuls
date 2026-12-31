/* SP_FIIRTIG v2 (31.12.2026) — Fiirtig im Kanton Züri: kei falsches «Jetzt offe».
   A dene Täg gälted d normale Öffnigsziite oft nöd. spFT() git de Name vom Tag zrugg, susch ''. */
(function(){
  function key(d){return (d.getMonth()+1)+'-'+d.getDate();}
  function ostere(y){var a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;return new Date(y,Math.floor(n/31)-1,n%31+1,12);}
  function zh(){return new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Zurich'}));}
  var FIX={'1-1':'Neujahr','1-2':'Berchtoldstag','5-1':'1. Mai','8-1':'1. August','12-24':'Heiligabend','12-25':'Weihnachten','12-26':'Stephanstag','12-31':'Silvester'};
  var BEW={'-2':'Karfreitag','0':'Ostern','1':'Ostermontag','39':'Auffahrt','49':'Pfingsten','50':'Pfingstmontag'};
  window.spFTof=function(d){
    var f=FIX[key(d)];if(f)return f;var o=ostere(d.getFullYear());
    for(var k in BEW){var x=new Date(o);x.setDate(x.getDate()+(+k));if(key(x)===key(d))return BEW[k];}
    return '';};
  window.spFT=function(){return window.spFTof(zh());};
  /* Am Feiertag: Filter ausblenden, die heute nicht stimmen, einen klaren Satz oben zeigen
     und bei jedem Lokal die normale Zeit von diesem Wochentag dazuschreiben. */
  var F=window.spFT();if(!F)return;
  var EN=['Su','Mo','Tu','We','Th','Fr','Sa'],DE=['So','Mo','Di','Mi','Do','Fr','Sa'],TAG=zh().getDay();
  function kurz(t){var m=/^(\d{1,2}):(\d{2})/.exec(t);return +m[1]+(m[2]==='00'?'':':'+m[2]);}
  function text(P){return P.length?'sonst '+P.map(function(p){return kurz(p[0])+'–'+(/^(00:00|0:00|23:59)/.test(p[1])?'24':kurz(p[1]));}).join(', ')+' Uhr':'sonst zu';}
  /* aus der Datenbank: ["Mo,Tu 11:30:00-14:00:00", …] */
  function ausDaten(a){if(typeof a==='string'){try{a=JSON.parse(a);}catch(e){a=[a];}}if(!Array.isArray(a)||!a.length)return '';var P=[],ok=false;
    a.forEach(function(x){var m=/^([A-Za-z,]+)\s+(\d{1,2}:\d{2})(?::\d{2})?-(\d{1,2}:\d{2})/.exec(String(x));if(!m)return;ok=true;if(m[1].split(',').indexOf(EN[TAG])>=0)P.push([m[2],m[3]]);});
    P.sort(function(x,y){return parseInt(x[0],10)-parseInt(y[0],10);});return ok?text(P):'';}
  /* auf dem Profil: aus der Tabelle, die schon dasteht */
  function ausTabelle(){var H=document.querySelectorAll('.np-sec h2');for(var i=0;i<H.length;i++){if(H[i].textContent.trim()!=='Öffnungszeiten')continue;var Z=H[i].closest('.np-sec').querySelectorAll('*');
      for(var j=0;j<Z.length;j++){var c=Z[j];if(c.children.length||c.textContent.trim()!==DE[TAG])continue;var t=c.parentNode.textContent,P=[],m,re=/(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/g;while((m=re.exec(t)))P.push([m[1],m[2]]);return P.length||/geschlossen|zu\b/i.test(t)?text(P):'';}}return '';}
  function lokal(id){try{return ALL.filter(function(l){return String(l.id)===id;})[0];}catch(e){return null;}}
  var ALT=': Zeiten prüfen';
  function schilder(){
    [].forEach.call(document.querySelectorAll('.b.zue,.np-chip'),function(b){if(b.textContent!==F+ALT)return;var k=b.closest('a.card,.card'),h=k&&k.querySelector('[data-typ="location"][data-id]'),l=h&&lokal(h.getAttribute('data-id')),t=k?(l?ausDaten(l.oeffnungszeiten):''):ausTabelle();
      b.textContent=t?F+', '+t:F+': Zeiten nachfragen';b.classList.add('ft-b');});
    var u=document.getElementById('n-clock');if(u&&u.textContent.indexOf(ALT)>=0)u.innerHTML=u.innerHTML.replace(F+ALT,F);
    var o=document.getElementById('st-open');if(o)o.parentNode.style.display='none';
    satz();}
  function satz(){if(document.querySelector('.ft-s'))return;var g=document.querySelector('.g-stats'),H=[].filter.call(document.querySelectorAll('.np-sec h2'),function(h){return h.textContent.trim()==='Öffnungszeiten';})[0];
    var d=document.createElement('p');d.className='ft-s';d.setAttribute('role','note');
    if(g){d.innerHTML='<b>Heute ist '+F+'.</b> Viele Lokale haben andere Zeiten. Schau kurz auf ihrer Website nach oder ruf an.';g.parentNode.insertBefore(d,g.nextSibling);}
    else if(H&&/\d:\d\d/.test(H.closest('.np-sec').textContent)){d.innerHTML='<b>Heute ist '+F+'.</b> Das hier sind die normalen Zeiten. Frag für heute lieber kurz nach.';var k=H.parentNode;k.parentNode.insertBefore(d,k.nextSibling);}}
  function ui(){var s=document.createElement('style');
    s.textContent='[data-q="offe"],[data-q="lang"]{display:none!important}'+(/shopping/.test(location.pathname)?'[data-q="x"]{display:none!important}':'')
      +'.ft-s{margin:22px 0 4px;padding:14px 18px;max-width:640px;background:#ffe600;color:#04040a;font:400 15px/1.5 "DM Mono",monospace;letter-spacing:0;text-transform:none}.ft-s b{font-weight:700}.np-sec .ft-s{margin:0 0 16px}.b.ft-b,.np-chip.ft-b{color:#ffe600;border-color:rgba(255,230,0,.55)}';document.head.appendChild(s);
    schilder();var w=0;new MutationObserver(function(){if(!w)w=requestAnimationFrame(function(){w=0;schilder();});}).observe(document.body,{childList:true,subtree:true});}
  if(document.body)ui();else document.addEventListener('DOMContentLoaded',ui);
})();
