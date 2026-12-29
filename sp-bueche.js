/* SP_BUECHE v1 (24.12.2026) — Preis-Siite: Paket wähle → Lokal sueche → richtigi Siite, s Paket gaht mit.
   Chnöpf: <a data-paket="pro|featured|boost|premium">. Bruucht SU, SK und PER ('mt'|'jahr') vo partners.html */
(function(){
var N={pro:'Pro-Profil',featured:'Featured',boost:'Boost',premium:'Sponsor'},C={pro:'#f2c14e',featured:'#c8ff00',boost:'#00e0ff',premium:'#ff2d00'};
var K={gastro:'Essen & Trinken',nachtleben:'Nachtleben',shopping:'Shopping',kultur:'Kultur',wellness:'Beauty & Wellness',sport:'Sport',gewerbe:'Gewerbe & Service'};
var paket='',t=null,seq=0,rows=[],vergeh=null,zrugg=null;
function E(x){return String(x==null?'':x).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function per(){return typeof PER!=='undefined'&&PER==='jahr'?'jahr':'mt';}
function get(p){return fetch(SU+'/rest/v1/'+p,{headers:{apikey:SK,Authorization:'Bearer '+SK}}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();});}
function q(neu){return paket==='pro'?'pro=1':'paket='+paket+'&dauer='+per();}
function ziel(l){
  if(!l)return '/mitmache/?'+q();
  if(paket!=='pro'&&l.quelle==='self-serve')return '/platzierung.html?id='+encodeURIComponent(l.id)+'&typ=location&name='+encodeURIComponent(l.name)+'&kreis='+encodeURIComponent(l.kreis||'')+'&'+q();
  return '/mein-lokal/?id='+encodeURIComponent(l.id)+'&'+q();
}
var css='.bu{position:fixed;inset:0;z-index:100001;background:#04040af2;display:none;overflow-y:auto;padding:22px 16px}.bu.on{display:block}'
+'.bu-b{max-width:560px;margin:4vh auto;background:#0b0b12;border:1px solid var(--bc);border-top:4px solid var(--bc);border-radius:18px;padding:26px 22px;font-family:"DM Mono",monospace;color:#e8e4d9}'
+'.bu-h{display:flex;justify-content:space-between;gap:14px;align-items:flex-start}.bu h2{margin:4px 0 0;font-family:"Barlow Condensed",sans-serif;font-style:italic;font-weight:900;text-transform:uppercase;font-size:38px;line-height:1;color:#ffffff}'
+'.bu-p{font-size:13px;color:var(--bc)}.bu-x{width:44px;height:44px;flex:none;border:1px solid #ffffff33;border-radius:8px;background:none;color:#e8e4d9;font-size:22px;cursor:pointer}'
+'.bu input{box-sizing:border-box;width:100%;margin-top:18px;background:#14141d;border:1px solid #ffffff40;border-radius:11px;padding:16px;font:16px "DM Mono",monospace;color:#ffffff}.bu input::placeholder{color:#918e85}'
+'.bu-r{margin-top:10px}.bu-i{display:block;width:100%;box-sizing:border-box;text-align:left;background:none;border:0;border-bottom:1px solid #ffffff1f;padding:14px 6px;cursor:pointer;color:#e8e4d9;font:14px/1.5 "DM Mono",monospace}.bu-i:hover{background:#ffffff0d}.bu-i b{display:block;font-size:16px;font-weight:500;color:#ffffff}'
+'.bu-m{font-size:13px;line-height:1.65;color:#bdb9ae;padding:14px 4px}.bu-n{display:block;margin-top:16px;border:1.5px solid var(--bc);border-radius:12px;padding:16px;text-decoration:none;color:#e8e4d9;font-size:13px;line-height:1.5}.bu-n b{display:block;font-family:"Barlow Condensed",sans-serif;font-style:italic;font-weight:900;text-transform:uppercase;font-size:22px;color:var(--bc)}'
+'.bu button:focus-visible,.bu a:focus-visible,.bu input:focus-visible{outline:2px solid #00e0ff;outline-offset:2px}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var o=document.createElement('div');o.className='bu';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Lokal suchen');document.body.appendChild(o);
function $(s){return o.querySelector(s);}
function preis(){try{if(paket==='pro')return 'CHF '+P.pro+' pro Jahr';var x=P[paket];return per()==='jahr'?'CHF '+x.jahr+' pro Monat, jährlich bezahlt':'CHF '+x.mt+' pro Monat, Start 3 Monate';}catch(e){return '';}}
function open(p){
  paket=p;rows=[];zrugg=document.activeElement;o.style.setProperty('--bc',C[p]);
  o.innerHTML='<div class="bu-b"><div class="bu-h"><div><div class="bu-p">'+N[p]+' · '+E(preis())+(p==='pro'?'':' · Pro inklusiv')+'</div><h2>Wie heisst dein Lokal?</h2></div><button type="button" class="bu-x" aria-label="Schliessen">×</button></div>'
   +'<input type="search" autocomplete="off" placeholder="Name eingeben …" aria-label="Name deines Lokals"><div class="bu-r" aria-live="polite"><div class="bu-m">Viele Lokale sind schon auf Stadtpuls. Suche deins, dann musst du nicht alles neu eintippen.</div></div>'
   +'<a class="bu-n" href="'+ziel(null)+'"><b>Mein Lokal ist noch nicht dabei →</b>Leg das Profil neu an, '+N[p]+' ist schon ausgewählt.</a></div>';
  o.classList.add('on');document.documentElement.style.overflow='hidden';$('input').focus();
  if(p==='premium'&&!vergeh)get('locations?select=id,kreis,boost_until&aktiv=eq.true&boost_tier=eq.premium&boost_until=gt.'+encodeURIComponent(new Date().toISOString())).then(function(d){vergeh=d;}).catch(function(){});
}
function close(){o.classList.remove('on');document.documentElement.style.overflow='';if(zrugg&&zrugg.focus)zrugg.focus();}
function suech(v){
  var s=v.replace(/[*%(),."\\]/g,' ').trim().replace(/\s+/g,'*'),me=++seq,r=$('.bu-r');
  if(s.length<2){r.innerHTML='';return;}
  get('locations?select=id,name,adresse,kreis,kategorie,quelle&aktiv=eq.true&name=ilike.*'+encodeURIComponent(s)+'*&order=name&limit=8').then(function(d){
    if(me!==seq)return;rows=d;
    r.innerHTML=d.length?d.map(function(l,i){return '<button type="button" class="bu-i" data-i="'+i+'"><b>'+E(l.name)+'</b>'+E([l.adresse,l.kreis?'Kreis '+l.kreis:'',K[l.kategorie]||''].filter(Boolean).join(' · '))+'</button>';}).join(''):'<div class="bu-m">Nichts gefunden. Versuche einen Teil des Namens oder leg das Profil neu an.</div>';
  }).catch(function(){if(me===seq)r.innerHTML='<div class="bu-m">Die Suche geht gerade nicht. Versuche es nochmals.</div>';});
}
o.addEventListener('input',function(e){clearTimeout(t);var v=e.target.value;t=setTimeout(function(){suech(v);},220);});
o.addEventListener('click',function(e){
  if(e.target===o||e.target.closest('.bu-x'))return close();
  if(e.target.closest('[data-boost]')){var v=$('input').value;open('boost');$('input').value=v;return suech(v);}
  var b=e.target.closest('.bu-i[data-i]');if(!b)return;var l=rows[+b.dataset.i];
  /* SP_SPONSOR v1: Kreis 1 wird versteigert, sonst 1 pro Kreis. Wer selbst Sponsor ist, sieht auf der nächsten Seite seine Laufzeit */
  var eigen=(vergeh||[]).some(function(x){return x.id===l.id;}),auk=String(l.kreis)==='1',weg=(vergeh||[]).some(function(x){return String(x.kreis)===String(l.kreis)&&x.id!==l.id;});
  var pz='/platzierung.html?id='+encodeURIComponent(l.id)+'&typ=location&name='+encodeURIComponent(l.name)+'&kreis='+encodeURIComponent(l.kreis||'')+'&'+q();
  if(paket==='premium'&&eigen){location.href=pz;return;}
  if(paket==='premium'&&l.kreis&&(auk||weg)){
    $('.bu-r').innerHTML='<div class="bu-m">'+(auk?'Der Sponsor-Platz im <b>Kreis 1</b> wird versteigert. Darum hat er keinen festen Preis.':'Der Sponsor-Platz im <b>Kreis '+E(l.kreis)+'</b> ist im Moment vergeben. Es gibt nur einen pro Kreis.')+'</div><a class="bu-i" style="text-decoration:none" href="'+E(pz)+'"><b>'+(auk?'Für die nächste Runde anmelden →':'Sag mir Bescheid →')+'</b>'+(auk?'Gratis und unverbindlich. Du erfährst es zuerst, wenn es losgeht.':'Wir schreiben dir, sobald der Platz frei wird.')+'</a><button type="button" class="bu-i" data-boost="1"><b>Boost ansehen →</b>Die Nummer 2: oben in deiner Kategorie und auf der Kreis-Seite.</button>';return;}
  location.href=ziel(l);
});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&o.classList.contains('on'))close();});
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('[data-paket]');if(a&&N[a.dataset.paket]){e.preventDefault();open(a.dataset.paket);}});
window.spBueche=open;
})();
