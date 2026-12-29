/* SP_VORSCHAU v1 (29.12.2026): das Profil als Vorschau und das Vorher-Nachher.
   Wird von akquise.html (für dich) und vorschau.html (für den Kunden) gebraucht. So sehen beide genau dasselbe. */
(function(){
var E=function(x){return String(x==null?'':x).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
var A=function(x){return Array.isArray(x)?x:[];},T=function(x,n){return typeof x==='string'?x.trim().slice(0,n||300):typeof x==='number'?String(x):'';};
var url=function(u){return typeof u==='string'&&/^https:\/\/[^\s"'()<>\\]+$/.test(u)?u:'';};
var bg=function(u){u=url(u);return u?' style="background-image:url(\''+E(u)+'\')"':'';};
var css=document.createElement('style');css.textContent=`:root{color-scheme:dark;--k:#04040a;--w:#f2efe8;--g:#a8a59c;--l:#24242f;--f:#101018;--rot:#ff2d00;--gut:#c8ff00;--cy:#00e0ff}
*{box-sizing:border-box;min-width:0;margin:0}[hidden]{display:none!important}
html,body{height:100%}body{background:var(--k);color:var(--w);font:16px/1.5 Inter,system-ui,sans-serif;overflow-x:clip}
button,input,textarea{font:inherit;color:inherit}button{cursor:pointer;border:0;background:none;text-align:left}
:focus-visible{outline:2px solid var(--cy);outline-offset:2px}
h1,h2,h3,.bc{font-family:'Barlow Condensed',Impact,sans-serif;font-style:italic;font-weight:900;line-height:1;text-transform:uppercase}
.g{color:var(--g)}.s{font-size:14px}
.b{min-height:48px;padding:0 18px;border-radius:12px;background:#1c1c27;font-weight:600;display:inline-flex;align-items:center;justify-content:center;gap:9px;text-align:center;line-height:1.25}.b:hover{background:#2b2b39}
.b.gut{background:var(--gut);color:var(--k)}.b.rot{background:var(--rot);color:#fff}.b.sw{background:var(--k);color:#fff}
svg{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
.sch{display:flex;gap:6px;margin-bottom:16px}.sch button{flex:1;min-height:44px;border-radius:11px;background:#1c1c27;font-weight:600;font-size:15px;text-align:center}.sch button.on{background:var(--w);color:var(--k)}
.pc{container-type:inline-size}.pf .hd{position:relative;min-height:170px;display:flex;align-items:flex-end;padding:22px 18px;background:#1b1b26 center/cover}.pf.s1 .hd{min-height:330px}.pf.s2 .hd{min-height:480px}.pf .hd::before{content:'';position:absolute;inset:0;background:linear-gradient(0deg,#04040a 3%,#04040a99 45%,#04040a11 85%)}.pf .hd>div{position:relative;width:100%}.pf.s0 .hd::before{display:none}
.pf h2{font-size:clamp(38px,11cqw,104px);line-height:.88}.pf.s2 h2{font-size:clamp(44px,12.5cqw,124px)}.pf .hd p{margin-top:10px;max-width:52ch;color:#dcd9d1}.lo{width:78px;border-radius:10px;display:block;margin-bottom:12px}
.ch{display:flex;flex-wrap:wrap;gap:6px}.ch span{border:1px solid #ffffff3d;border-radius:16px;padding:3px 11px;font-size:14px}.ch.kopf{margin-bottom:10px}.ch .mk{background:var(--t);border-color:var(--t);color:var(--k);font-weight:600}
.pf .in{padding:clamp(18px,4cqw,40px);display:grid;gap:30px}.ha{display:grid;gap:30px}.pf section h3{font-size:clamp(26px,4.4cqw,38px);margin-bottom:12px}.pf section p+p{margin-top:10px}.pf section>p{max-width:64ch}
.bk{background:var(--t);color:var(--k);border-radius:16px;padding:18px 20px;font-weight:500}.bk>b{font-size:clamp(34px,6cqw,56px);display:block;margin:3px 0 12px}.bk .ch span{border-color:#04040a80}
.gal{display:grid;grid-template-columns:1fr 1fr;gap:8px}.gal i{aspect-ratio:4/3;border-radius:10px;background:center/cover;display:flex;align-items:flex-end;overflow:hidden}.gal em{font-style:normal;font-size:13px;width:100%;padding:20px 10px 7px;background:linear-gradient(0deg,#04040ad9,#04040a00)}
.buh{border-radius:16px;overflow:hidden;background:#1b1b26;display:grid}.buh i{min-height:220px;background:center/cover}.buh>div{padding:20px}.buh h4{font-size:36px;margin:2px 0 10px}.pf ul{list-style:none;padding:0}.pf li{padding:8px 0;border-top:1px solid #ffffff1f;font-size:15px}
.ma,.wg{display:grid;gap:8px}.ma div{background:#1b1b26;border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:6px}.ma h4{font-size:24px}.ma p{font-size:15px;color:#c9c6be;flex:1;margin:0!important}.ma b{color:var(--t);font-weight:600}.wg div{border-top:3px solid var(--t);padding-top:10px;display:grid;align-content:start}.wg b{font-size:42px;color:var(--t)}.wg strong{font-weight:600}.wg span{font-size:14px;color:#c9c6be}
.ko{display:grid;gap:16px}.ko strong{display:block;font-weight:600;margin-bottom:7px;color:var(--t)}.zi{font-size:clamp(36px,7cqw,66px);line-height:.95;padding:8px 0}
.pf aside{align-self:start;position:sticky;top:84px;background:#14141d;border-radius:16px;padding:18px}.pf dl{display:grid;grid-template-columns:84px minmax(0,1fr);gap:9px 10px;font-size:15px}.pf dt{color:var(--g)}.pf dd{margin:0;overflow-wrap:anywhere}.kf1,.kf2{width:100%;margin-top:16px}.kf1{background:var(--t)!important;color:var(--k)}.kf2{margin-top:8px}.pf.s0 aside{position:static;background:none;padding:0}
@container(min-width:760px){.pf .in{grid-template-columns:minmax(0,1fr) 280px}.pf.s0 .in{grid-template-columns:minmax(0,1fr)}.gal{grid-template-columns:repeat(3,1fr)}.buh{grid-template-columns:1fr 1fr}.ma,.wg{grid-template-columns:repeat(3,1fr)}.lo{width:104px}}
.lb{background:#2a2a35;border:0;color:#b9b6ae;font-size:14px;display:flex;align-items:center;justify-content:center;text-align:center;padding:12px;border-radius:10px;aspect-ratio:4/3}.pf .hd.leer2{background:#2a2a35;min-height:300px}.hd .bl{position:absolute;top:20px;left:18px;right:18px;font-size:14px;color:#b9b6ae}
.pf li.pz{display:flex;justify-content:space-between;gap:14px}.pf [contenteditable]{outline-offset:4px;border-radius:4px}.pf [contenteditable]:hover{box-shadow:0 0 0 2px #ffffff40}
#kv{position:fixed;inset:0;z-index:40;background:var(--k);overflow-y:auto;overscroll-behavior:contain}
.kb{position:sticky;top:0;z-index:4;background:var(--cy);color:var(--k);display:flex;justify-content:space-between;align-items:center;gap:14px;padding:8px clamp(16px,3vw,34px);font-weight:600;font-size:15px}
.kn{max-width:1040px;margin:0 auto;padding:clamp(20px,2.6vw,34px) 16px 150px}.kn h1{font-size:clamp(40px,6.2vw,72px);line-height:.88;margin-bottom:10px}.kn .un{font-size:18px;color:#d8d5cc;max-width:54ch;margin-bottom:18px}
.vn{position:relative;border-radius:22px;overflow:clip;background:#0a0a12;touch-action:pan-y;cursor:ew-resize;user-select:none;-webkit-user-select:none}.vn .vo{position:absolute;inset:0;background:#1a1a22;clip-path:inset(0 calc(100% - var(--x)) 0 0)}.vn .vo .hd{background:#26262f;min-height:330px}.vn .vo h2{color:#aaa79f}.vn .vo .pc{color:#aaa79f}.vn img{pointer-events:none}.aus{font-size:clamp(28px,4.6vw,48px);max-width:9.5em;padding:30px clamp(18px,4vw,40px);color:#6f6d78}
.vn .gr{position:absolute;top:0;bottom:0;left:var(--x);width:4px;margin-left:-2px;background:#fff}.vn #vx{position:sticky;top:48vh;margin-top:200px;width:72px;height:72px;margin-left:-34px;border-radius:50%;background:#fff;color:var(--k);display:grid;place-items:center;box-shadow:0 4px 24px #000a;touch-action:none}.vn.ganz .gr{opacity:0;pointer-events:none}.vn #vx b{font:700 27px/1 Inter}.vn #vx em{position:absolute;top:23px;right:80px;font-style:normal;font-weight:600;font-size:14px;background:var(--k);color:#fff;border-radius:8px;padding:3px 9px}.vn #vx .n{right:auto;left:80px;background:var(--t);color:var(--k)}
.gt{font-size:clamp(34px,5vw,54px);margin:54px 0 18px}.zl{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}.zl div{background:#15151e;border-radius:14px;padding:16px;display:flex;flex-direction:column;justify-content:space-between;gap:12px;min-height:128px}.zl span{color:#8f8c84;text-decoration:line-through}.zl b{font-size:29px;color:var(--t)}
.fi{display:grid;gap:8px}.sf{border:2px solid #fff;border-radius:14px;padding:14px 18px;font-size:18px}.t1,.t2{display:flex;align-items:center;gap:16px;border-radius:14px;padding:14px 18px;background:#15151e}.t1{background:var(--t);color:var(--k);padding:14px}.t1 i{width:84px;height:84px;border-radius:10px;background:center/cover;flex:none}.t1 div{flex:1}.fi .bc{display:block;font-size:23px}.t1 .bc{font-size:clamp(27px,4vw,40px)}.t1 em{font-style:normal;font-weight:600;background:var(--k);color:#fff;border-radius:8px;padding:4px 11px;font-size:14px}.t2{opacity:.55}.fi p{color:#c9c6be;max-width:64ch;margin-top:8px}@media(max-width:560px){.t1{flex-wrap:wrap}.t1 i{width:58px;height:58px}}
.kf{position:fixed;inset:auto 0 0;background:#101018;border-top:3px solid var(--t);padding:12px 16px max(12px,env(safe-area-inset-bottom));z-index:5}.kf>div{max-width:1008px;margin:0 auto;display:flex;align-items:center;gap:14px}.kf .sch{margin:0;flex:0 0 220px}.kf .sch .on{background:var(--t)}.kf p{flex:1;line-height:1.3}.kf .b{background:var(--t);color:var(--k);min-height:54px}
@media(max-width:700px){.kf>div{flex-wrap:wrap;gap:8px 12px}.kf .sch{flex:1 1 100%}.kf p{font-size:14px}.kn{padding-bottom:190px}}
.pf .ma{grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr))!important}.ma h4,.ma p,.wg strong,.wg span,.pf li,.ko,.t1 span,.gal em{overflow-wrap:break-word;hyphens:auto}@media(max-width:350px){.t1 .bc{font-size:21px}.t1 em{order:3}}
.zl{grid-template-columns:repeat(3,minmax(0,1fr))}.zl b{overflow-wrap:break-word;hyphens:auto}@media(max-width:700px){.zl{grid-template-columns:repeat(2,minmax(0,1fr))}.zl div{padding:14px}.zl b{font-size:24px}}@media(max-width:350px){.zl b{font-size:21px}}
.pf .hd.mb{min-height:260px}.vn .vo .hd.mb{background-color:#26262f;background-size:cover;background-position:center}.pf.s0 .hd.mb::before{display:block}.vn .vo .hd.mb h2{color:#f2efe8}
.pf .hd.oh{background:linear-gradient(150deg,#22222e,#0c0c14)}.pf.s1 .hd.oh{min-height:230px}.pf.s2 .hd.oh{min-height:280px}.buh.ohne{grid-template-columns:minmax(0,1fr)!important}.buh .lb{border-radius:0;aspect-ratio:auto;min-height:220px}
.pf h2,.kn h1{overflow-wrap:break-word}.lo{height:auto;max-height:120px;object-fit:contain}.kf .ja p{flex:1 1 320px}.kf a,.hw a{color:inherit;text-decoration:underline;text-underline-offset:3px}.hw{margin-top:54px;padding-top:18px;border-top:1px solid var(--l);color:var(--g);font-size:14px;max-width:70ch}
.t1 b.bc{overflow-wrap:break-word;hyphens:none}@media(max-width:560px){.t1{position:relative}.t1 .bc{font-size:26px}.t1 em{order:3;margin-left:74px}.t1 div{flex:1 1 60%}}@media(max-width:350px){.t1 .bc{font-size:23px}}
.go{background:#1f1f24;border-radius:16px;padding:20px 22px;max-width:680px}.g0{display:flex;align-items:center;gap:12px;margin-bottom:12px}.g0 img{width:34px;height:34px;border-radius:50%;flex:none}.g0 div{min-width:0}.g0 b{display:block;font-weight:500;font-size:15px;line-height:1.35}.g0 span{display:block;color:#b5b2aa;font-size:13.5px;line-height:1.35;overflow-wrap:anywhere}.go strong{display:block;color:#99c3ff;font-weight:400;font-size:21px;line-height:1.3;margin-bottom:6px;overflow-wrap:break-word}.go p{color:#c9c6be;font-size:15px;line-height:1.55}.g1{color:#c9c6be;max-width:64ch;margin-top:16px}
.kf .still{background:#24242f;color:var(--w)}.kf p b{font-weight:600}.t1 b.bc,.t2 b.bc{font-weight:900}
@media(max-width:700px){.kf .ja p{flex:1 1 100%}.kf .ja .b{flex:1}.vn #vx{width:60px;height:60px;margin-left:-28px}.vn #vx em{top:18px;right:66px}.vn #vx .n{left:66px}}
`;document.head.appendChild(css);

/* Jede Branche hat eigene Bausteine. Der Inhalt kommt pro Betrieb. h = beste Zeit zum Anrufen */
var BR={
 gastro:{n:'Restaurant',held:'Spezialität des Hauses',liste:'Aus der Karte',neu:'Diese Woche',knopf:'Tisch reservieren',kat:'Essen und Trinken',h:[14,17],zeit:'14 bis 17 Uhr'},
 bar:{n:'Bar oder Club',held:'Unser Cocktail',liste:'An der Bar',neu:'Die nächsten Abende',knopf:'Platz sichern',kat:'Nachtleben',h:[16,20],zeit:'ab 16 Uhr'},
 cafe:{n:'Café',held:'Unser Kaffee',liste:'Kaffee und Kuchen',neu:'Frisch aus der Vitrine',knopf:'Tisch reservieren',kat:'Essen und Trinken',h:[14,17],zeit:'14 bis 17 Uhr'},
 laden:{n:'Laden',held:'Bekannt für',liste:'Kollektion',neu:'Neu im Laden',knopf:'Termin anfragen',kat:'Shopping',h:[9,12],zeit:'am Morgen'},
 kultur:{n:'Galerie oder Kulturort',held:'Jetzt zu sehen',liste:'Programm',neu:'Als Nächstes',knopf:'Besuch anfragen',kat:'Kultur',h:[13,17],zeit:'am Nachmittag'},
 coiffeur:{n:'Coiffeur',held:'Bekannt für',liste:'Schnitte und Preise',neu:'Neu im Salon',knopf:'Termin buchen',kat:'Beauty und Wellness',h:[8,12],zeit:'am Morgen'},
 beauty:{n:'Kosmetik oder Nagelstudio',held:'Unser Look',liste:'Behandlungen und Preise',neu:'Neue Designs',knopf:'Termin buchen',kat:'Beauty und Wellness',h:[8,12],zeit:'am Morgen'},
 wellness:{n:'Massage oder Spa',held:'Unsere Behandlung',liste:'Behandlungen und Dauer',neu:'Neu bei uns',knopf:'Termin buchen',kat:'Beauty und Wellness',h:[11,14],zeit:'über Mittag'},
 sport:{n:'Sport und Fitness',held:'Unser Training',liste:'Kurse und Abos',neu:'Neue Kurse',knopf:'Probetraining buchen',kat:'Sport',h:[13,16],zeit:'am Nachmittag'},
 gewerbe:{n:'Gewerbe',held:'Bekannt für',liste:'Leistungen',neu:'Aktuelle Arbeit',knopf:'Offerte anfragen',kat:'Gewerbe und Service',h:[8,11],zeit:'am Morgen'}};
var br=function(k){return BR[k&&k.branche]||BR.gastro;};
var REIHE=['highlight','neu','text','angebote','bilder','schritte','liste','satz'];

/* Nur sauberer Inhalt kommt hinein: bekannte Felder, nur Text, nur sichere Bild-Adressen */
function sauber(o){o=o&&typeof o==='object'?o:{};var h=o.highlight||{},l=o.liste||{},k=o.kontakt||{},n=o.neu||{},s=o.schritte||{},g=o.heute||{},r={};
 r.kurz=T(o.kurz,220);r.logo=url(o.logo);r.titelbild=url(o.titelbild);r.chips=A(o.chips).map(function(x){return T(x,40);}).filter(Boolean).slice(0,3);
 r.highlight={label:T(h.label,40),titel:T(h.titel,70),worte:A(h.worte).map(function(x){return T(x,40);}).filter(Boolean).slice(0,4)};
 r.text=A(typeof o.text==='string'?[o.text]:o.text).map(function(x){return T(x,900);}).filter(Boolean).slice(0,4);
 r.bilder=A(o.bilder).map(function(b){return typeof b==='string'?{t:T(b,60),u:''}:{t:T(b&&b.t,60),u:url(b&&b.u)};}).filter(function(b){return b.t||b.u;}).slice(0,6);
 r.liste={titel:T(l.titel,50),gruppen:A(l.gruppen).map(function(x){return {t:T(x&&x.t,50),z:A(x&&x.z).map(function(z){return Array.isArray(z)?[T(z[0],70),T(z[1],30)]:[T(z,70),''];}).filter(function(z){return z[0];}).slice(0,14)};}).filter(function(x){return x.z.length;}).slice(0,5)};
 r.kontakt={};['adresse','website','telefon','email','instagram','zeiten'].forEach(function(f){r.kontakt[f]=T(k[f],160);});
 r.knopf=T(o.knopf,40);r.neu={label:T(n.label,40),art:T(n.art,50),titel:T(n.titel,70),zeilen:A(n.zeilen).map(function(x){return T(x,90);}).filter(Boolean).slice(0,5),bild:url(n.bild)};
 r.angebote=A(o.angebote).map(function(a){return A(a).map(function(x){return T(x,140);});}).filter(function(a){return a[0];}).slice(0,3);
 r.schritte={titel:T(s.titel,60),z:A(s.z).map(function(a){return A(a).map(function(x){return T(x,110);});}).filter(function(a){return a[0];}).slice(0,3)};
 r.satz=T(o.satz,160);r.suche=T(o.suche,60);
 r.heute={da:g.da!==false,text:T(g.text,500),bild:url(g.bild),adresse:T(g.adresse,160),website:T(g.website,120),telefon:T(g.telefon,40)};
 r.reihenfolge=A(o.reihenfolge).filter(function(x,i,a){return REIHE.indexOf(x)>=0&&a.indexOf(x)===i;});REIHE.forEach(function(x){if(r.reihenfolge.indexOf(x)<0)r.reihenfolge.push(x);});
 r.offen=A(o.offen).map(function(q){return Array.isArray(q)?[T(q[0],200),!!q[1]]:[T(q,200),false];}).filter(function(q){return q[0];}).slice(0,8);
 return r;}

var hatSponsor=function(p){return !!(p.neu.titel||p.angebote.length||p.schritte.z.length||p.satz);};
var FA=['#cfcbc1','#f2c14e','#ff4a22'];
var chips=function(a){return a.length?'<div class="ch">'+a.map(function(t){return '<span>'+E(t)+'</span>';}).join('')+'</div>':'';};
var teil=function(t,h){return '<section><h3>'+t+'</h3>'+h+'</section>';};

/* Ein Profil zeichnen. st: 0 = heute oder gratis, 1 = Pro, 2 = Sponsor. ed: du darfst Texte antippen und ändern */
function profil(k,st,ed){var p=k.profil,b=br(k),hl=function(f){return ed?' contenteditable="plaintext-only" spellcheck="false" data-ed="'+f+'"':'';},kreis=k.kreis?'Kreis '+k.kreis:'';
 if(!st){var g=p.heute;return '<div class="pc"><div class="pf s0"><div class="hd'+(g.bild?' mb':'')+'"'+bg(g.bild)+'><div><div class="ch kopf"><span>'+E(b.kat)+'</span>'+(kreis?'<span>'+kreis+'</span>':'')+'</div><h2>'+E(k.name)+'</h2></div></div><div class="in"><div class="ha"><p>'+E(g.text||(k.art?k.art+' in Zürich.':'Betrieb in Zürich.'))+'</p></div><aside><dl>'+[['Adresse',g.adresse],['Website',g.website],['Telefon',g.telefon]].filter(function(a){return a[1];}).map(function(a){return '<dt>'+a[0]+'</dt><dd>'+E(a[1])+'</dd>';}).join('')+'</dl></aside></div></div></div>';}
 var sp=st===2,ph=function(t){return ed?'<div class="lb">'+E(t||'Bild fehlt')+'</div>':'';},B={
  highlight:function(){return p.highlight.titel||ed?'<div class="bk"><span'+hl('highlight.label')+'>'+E(p.highlight.label||b.held)+'</span><b class="bc"'+hl('highlight.titel')+'>'+E(p.highlight.titel||'Noch leer')+'</b>'+chips(p.highlight.worte)+'</div>':'';},
  neu:function(){var n=p.neu;return sp&&n.titel?teil(E(n.label||b.neu),'<div class="buh'+(url(n.bild)||ed?'':' ohne')+'">'+(url(n.bild)?'<i'+bg(n.bild)+'></i>':ed?'<div class="lb">Bild zu «'+E(n.titel)+'»</div>':'')+'<div>'+(n.art?'<span class="g">'+E(n.art)+'</span>':'')+'<h4 class="bc"'+hl('neu.titel')+'>'+E(n.titel)+'</h4><ul>'+n.zeilen.map(function(z){return '<li>'+E(z)+'</li>';}).join('')+'</ul></div></div>'):'';},
  text:function(){return p.text.length?'<section>'+p.text.map(function(t,i){return '<p'+hl('text.'+i)+'>'+E(t)+'</p>';}).join('')+'</section>':ed?'<section><p class="g">Noch kein Text</p></section>':'';},
  angebote:function(){return sp&&p.angebote.length?teil('Das kannst du hier machen','<div class="ma">'+p.angebote.map(function(a){return '<div><h4 class="bc">'+E(a[0])+'</h4><p>'+E(a[1])+'</p><b>'+E(a[2]||'Anfragen')+'</b></div>';}).join('')+'</div>'):'';},
  bilder:function(){var a=ed?p.bilder:p.bilder.filter(function(x){return x.u;});return a.length?teil('Eindrücke','<div class="gal">'+a.map(function(x){return x.u?'<i'+bg(x.u)+'>'+(x.t?'<em>'+E(x.t)+'</em>':'')+'</i>':ph(x.t);}).join('')+'</div>'):'';},
  schritte:function(){return sp&&p.schritte.z.length?teil(E(p.schritte.titel||'So läuft es ab'),'<div class="wg">'+p.schritte.z.map(function(a,i){return '<div><b class="bc">'+(i+1)+'</b><strong>'+E(a[0])+'</strong><span>'+E(a[1])+'</span></div>';}).join('')+'</div>'):'';},
  liste:function(){var l=p.liste;return l.gruppen.length?teil(E(l.titel||b.liste),'<div class="ko">'+l.gruppen.map(function(x){var pr=x.z.some(function(z){return z[1];});return '<div>'+(x.t?'<strong>'+E(x.t)+'</strong>':'')+(pr?'<ul>'+x.z.map(function(z){return '<li class="pz"><span>'+E(z[0])+'</span><span>'+E(z[1])+'</span></li>';}).join('')+'</ul>':chips(x.z.map(function(z){return z[0];})))+'</div>';}).join('')+'</div>'):'';},
  satz:function(){return sp&&p.satz?'<p class="bc zi">«<span'+hl('satz')+'>'+E(p.satz)+'</span>»</p>':'';}};
 var ko=[['Adresse','adresse'],['Offen','zeiten'],['Website','website'],['Telefon','telefon'],['E-Mail','email'],['Instagram','instagram']].filter(function(a){return p.kontakt[a[1]];});
 return '<div class="pc"><div class="pf s'+st+'" style="--t:'+FA[st]+'"><div class="hd'+(p.titelbild?'':' oh')+'"'+bg(p.titelbild)+'>'+(ed&&!p.titelbild?'<span class="bl">Titelbild fehlt noch</span>':'')+'<div>'+(p.logo?'<img class="lo" src="'+E(p.logo)+'" alt="Logo von '+E(k.name)+'">':'')
 +'<div class="ch kopf"><span class="mk">'+(sp?'Sponsor'+(k.kreis?' vom Kreis '+k.kreis:''):'Pro')+'</span>'+(p.chips.length?p.chips:[k.art].filter(Boolean)).concat(kreis?[kreis]:[]).map(function(t){return '<span>'+E(t)+'</span>';}).join('')+'</div><h2>'+E(k.name)+'</h2>'+(p.kurz||ed?'<p'+hl('kurz')+'>'+E(p.kurz||'Ein Satz über den Betrieb')+'</p>':'')+'</div></div><div class="in"><div class="ha">'
 +p.reihenfolge.map(function(x){return B[x]();}).join('')+'</div><aside><dl>'+ko.map(function(a){return '<dt>'+a[0]+'</dt><dd>'+E(p.kontakt[a[1]])+'</dd>';}).join('')+'</dl><span class="b kf1">'+E(p.knopf||b.knopf)+'</span>'+(sp&&p.kontakt.telefon?'<span class="b kf2">Anrufen</span>':'')+'</aside></div></div></div>';}

/* So wie die echte Profilseite Titel, Adresse und Text an Google gibt (generate_location_pages.py) */
var ORT={gastro:'gastro',cafe:'gastro',bar:'nachtleben',laden:'shopping',kultur:'kultur',coiffeur:'wellness-sport',beauty:'wellness-sport',wellness:'wellness-sport',sport:'wellness-sport',gewerbe:'gewerbe'};
function google(k){var p=k.profil,t=[p.kurz].concat(p.text).filter(Boolean).join(' ').replace(/\s+/g,' ').trim(),n=k.name.normalize('NFKD').replace(/[^\x00-\x7f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
 if(t.length>155)t=t.slice(0,155).replace(/\s+\S*$/,'').replace(/[\s,;:.]+$/,'')+' …';
 return t?'<h2 class="gt">So sieht es bei Google aus</h2><div class="go"><div class="g0"><img src="/favicon.svg" alt=""><div><b>Stadtpuls</b><span>depuls.ch › '+(ORT[k.branche]||'gastro')+(p.heute.da?'':' › '+E(n))+'</span></div></div><strong>'+E(k.name)+': '+E(k.art||br(k).n)+' in Zürich'+(k.kreis?', Kreis '+k.kreis:'')+' | Stadtpuls</strong><p>'+E(t)+'</p></div><p class="g1">So bereiten wir Ihr Profil für Google und die KI-Suche auf, mit Ihrem eigenen Text. Das ist ein Beispiel. Wann und wo Google es zeigt, entscheidet Google selbst.</p>':'';}

/* Was neu dazukommt, ehrlich gezählt */
function zahlen(k,st){var p=k.profil,g=p.heute,b=p.bilder.filter(function(x){return x.u;}).length+(p.titelbild?1:0),w=p.highlight.worte.length+(p.highlight.titel?1:0),l=p.liste.gruppen.reduce(function(s,x){return s+x.z.length;},0),kh=['adresse','website','telefon'].filter(function(f){return g[f];}).length,kn=Object.keys(p.kontakt).filter(function(f){return p.kontakt[f]&&f!=='zeiten';}).length,Z=[],n=function(z,e,m){return z+' '+(z===1?e:m);};
 if(p.text.length)Z.push([g.text.length>80?'Text von uns':'1 Satz','Ihr eigener Text']);
 if(b>(g.bild?1:0))Z.push([n(g.bild?1:0,'Bild','Bilder'),n(b,'Bild','Bilder')+(p.logo?' und Logo':'')]);
 if(w)Z.push(['0 Stichworte',n(w,'Stichwort','Stichworte')]);if(l)Z.push(['Keine Liste',n(l,'Eintrag','Einträge')+' in «'+(p.liste.titel||br(k).liste)+'»']);
 if(kn>kh)Z.push([n(kh,'Kontakt','Kontakte'),n(kn,'Kontakt','Kontakte')+' und Knopf']);if(st===2&&p.angebote.length)Z.push(['0 Angebote',n(p.angebote.length,'Angebot','Angebote')+' zum Anfragen']);
 return Z;}

/* Die ganze Seite für den Kunden. o = {ruf:function(antwort) → Promise<boolean>, zu:function, oben:HTML} */
function seite(el,k,o){o=o||{};k.profil=sauber(k.profil);var p=k.profil,spo=hatSponsor(p),st=o.st&&spo?o.st:spo&&o.st!==1?2:1,frage='',zieht=false,laeuft=false,da=p.heute.da,erst=(k.person||'').trim(),eins=+k.kreis===1;
 var $=function(s){return el.querySelector(s);};
 var fuss=function(){var t=FA[st];if(k.antwort==='pro'||k.antwort==='sponsor')return '<div class="kf" style="--t:#c8ff00"><div><p><b>Danke, das freut mich.</b> Ihre Bestellung ist angekommen. Ich melde mich bei Ihnen und schicke die Rechnung. Remo</p></div></div>';
  if(frage)return '<div class="kf" style="--t:'+t+'"><div class="ja"><p><b>'+(frage==='pro'?'Pro-Profil bestellen: CHF 249 für 1 Jahr.':frage==='sponsor'?'Sponsor bestellen: CHF 720 für 3 Monate, danach CHF 240 im Monat.':'Für den Kreis 1 mitbieten?')+'</b> '+(frage==='bieten'?'Das ist noch unverbindlich. Ich melde mich bei Ihnen.':'Sie erhalten eine Rechnung. Ist sie bezahlt, geht Ihr Profil online. '+(frage==='pro'?'Es verlängert sich um 1 Jahr, wenn Sie nicht vorher kündigen. Wir erinnern Sie rechtzeitig.':'Nach den 3 Monaten monatlich kündbar.')+' Es gelten unsere <a href="/agb.html" target="_blank" rel="noopener">AGB</a>.')+'</p><button class="b still" data-v="nein">Zurück</button><button class="b" data-v="'+frage+'">'+(frage==='bieten'?'Ja, melden Sie sich':'Jetzt bestellen')+'</button></div></div>';
  return '<div class="kf" style="--t:'+t+'"><div>'+(spo?'<div class="sch"><button data-v="s1" class="'+(st===1?'on':'')+'">Pro</button><button data-v="s2" class="'+(st===2?'on':'')+'">Sponsor</button></div>':'')+'<p>'+(k.antwort==='bieten'&&st===2?'<b>Danke.</b> Ich melde mich bei Ihnen wegen des Platzes im Kreis 1.':st===1?'<b>CHF 249 für 1 Jahr.</b> Das sind rund CHF 21 im Monat.':eins?'<b>Nur ein Platz im Kreis 1.</b> Er wird versteigert, ab CHF 720 für 3 Monate.':'<b>Nur ein Platz'+(k.kreis?' im Kreis '+k.kreis:'')+'.</b> CHF 240 im Monat, Start mit 3 Monaten.')+'</p>'+(k.antwort==='bieten'&&st===2?'':'<button class="b" data-v="'+(st===1?'fpro':eins?'fbieten':'fsponsor')+'">'+(st===1?'Ja, so möchte ich es':eins?'Ich möchte mitbieten':'Ja, ich will den Platz')+'</button>')+'</div></div>';};
 function zeichne(neu){var y=neu?0:el.scrollTop,x=neu?92:+$('.vn').dataset.x,Z=zahlen(k,st),su=p.suche||(p.highlight.titel||'').toLowerCase(),b1=(p.bilder.find(function(b){return b.u;})||{}).u||p.titelbild;
  el.innerHTML=(o.oben||'')+'<div class="kn" style="--t:'+FA[st]+'"><h1>So könnte '+E(k.name)+' aussehen</h1><p class="un">Guten Tag'+(erst?' '+E(erst):'')+'. Ziehen Sie den Strich nach links und rechts, und scrollen Sie nach unten. Links '+(da?'Ihr Profil, wie es heute auf Stadtpuls steht':'ein Gratis-Eintrag auf Stadtpuls')+', rechts, was daraus werden kann.</p>'
  +'<div class="vn" data-x="'+x+'" style="--x:'+x+'%"><div class="na">'+profil(k,st)+'</div><div class="vo">'+profil(k,0)+'<p class="bc aus">Hier hört '+(da?'Ihr Profil heute':'der Gratis-Eintrag')+' auf.</p></div><div class="gr"><div id="vx" role="slider" tabindex="0" aria-label="Vorher und nachher vergleichen" aria-valuemin="4" aria-valuemax="96" aria-valuenow="'+x+'"><em>'+(da?'Heute':'Gratis')+'</em><b>‹ ›</b><em class="n">Neu</em></div></div></div>'
  +(Z.length?'<h2 class="gt">Das kommt neu dazu</h2><div class="zl">'+Z.map(function(a){return '<div><span>'+E(a[0])+'</span><b class="bc">'+E(a[1])+'</b></div>';}).join('')+'</div>':'')
  +(su?'<h2 class="gt">So findet man Sie</h2><div class="fi"><div class="sf">'+E(su)+'</div><div class="t1">'+(b1?'<i'+bg(b1)+'></i>':'')+'<div><b class="bc">'+E(k.name)+'</b><span>'+E(p.highlight.label||br(k).held)+': '+E(p.highlight.titel)+'</span></div><em>Partner</em></div><div class="t2"><div><b class="bc">Ein anderer Betrieb</b><span>ohne Stichwort</span></div></div><p>Beispiel für die Suche auf Stadtpuls. Ihre Stichworte bringen Sie dort nach oben, wo jemand genau das sucht.'+(st===2?' Als Sponsor stehen Sie zusätzlich auf der Startseite, als einziger Betrieb aus Ihrem Kreis.':'')+'</p></div>':'')
  +google(k)
  +'<p class="hw">Diese Vorschau ist privat und nur über Ihren Link erreichbar. Wir sehen, ob sie geöffnet wurde. Mehr dazu im <a href="/datenschutz.html" target="_blank" rel="noopener">Datenschutz</a>. Gefällt Ihnen etwas nicht, sagen Sie es mir einfach.</p></div>'+fuss();
  el.scrollTop=y;gleit();}
 var gleit=function(){var v=$('.vn');if(!v)return;var h=innerHeight,u=$('.aus').getBoundingClientRect().bottom,q=Math.max(0,Math.min(1,(h*.62-u)/(h*.42)));v.style.setProperty('--x',v.dataset.x*(1-q)+'%');v.classList.toggle('ganz',q>.97);};
 var zieh=function(x){var v=$('.vn');if(!v)return;x=Math.max(4,Math.min(96,x));v.dataset.x=x;$('#vx').setAttribute('aria-valuenow',Math.round(x));gleit();};
 var zug=function(e){var v=$('.vn');if(!v||v.classList.contains('ganz'))return;var b=v.getBoundingClientRect();zieh((e.clientX-b.left)/b.width*100);};
 el.onscroll=gleit;window.addEventListener('resize',gleit);
 el.onpointerdown=function(e){var v=e.target.closest('.vn');if(!v)return;laeuft=false;zieht=true;try{v.setPointerCapture(e.pointerId);}catch(x){}if(e.target.closest('#vx')||e.pointerType==='mouse')zug(e);};
 el.onpointermove=function(e){if(zieht)zug(e);};el.onpointerup=el.onpointercancel=function(){zieht=false;};
 el.onkeydown=function(e){if(e.target.id==='vx'&&/^Arrow(Left|Right)$/.test(e.key)){e.preventDefault();laeuft=false;zieh(+$('.vn').dataset.x+(e.key==='ArrowLeft'?-4:4));}};
 el.onclick=function(e){var b=e.target.closest('[data-v]');if(!b)return;var v=b.dataset.v;
  if(v==='zu')return o.zu&&o.zu();if(v==='s1'||v==='s2'){st=+v[1];frage='';return zeichne();}if(v==='nein'){frage='';return zeichne();}
  if(v[0]==='f'){frage=v.slice(1);return zeichne();}
  b.disabled=true;Promise.resolve(o.ruf?o.ruf(v):false).then(function(ok){if(ok){k.antwort=v;frage='';zeichne();}else{b.disabled=false;$('.kf p').textContent='Das hat gerade nicht geklappt. Bitte nochmals tippen oder mich kurz anrufen.';}});};
 zeichne(true);
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)zieh(34);else{var t0=performance.now();laeuft=true;requestAnimationFrame(function lauf(t){if(!laeuft||!$('.vn'))return;var q=Math.min(1,Math.max(0,(t-t0-700)/1700));zieh(92-58*(1-Math.pow(1-q,3)));if(q<1)requestAnimationFrame(lauf);else laeuft=false;});}
 return {weg:function(){laeuft=false;window.removeEventListener('resize',gleit);el.innerHTML='';el.onscroll=el.onclick=el.onpointerdown=el.onpointermove=el.onpointerup=el.onpointercancel=el.onkeydown=null;}};}

window.SPV={google:google,E:E,url:url,BR:BR,br:br,sauber:sauber,profil:profil,seite:seite,hatSponsor:hatSponsor,FA:FA};
})();
