/* SP_SPONSOR v2 (30.12.2026) — Aafrag-Chnöpf (Pro: 1, Sponsor: alli) + Sponsor-Blöck
   Date chömed us locations.sponsor (jsonb), alli Felder freiwillig:
   { "aktuell":{"rubrik","art","titel","zeilen":[],"bis":"JJJJ-MM-TT","bild"},
     "knoepfe":[{"t","typ"}], "angebote":[{"t","s","cta","typ"}],
     "satz","satz_name","satz_rolle", "zeitleiste":[{"jahr","t"}], "instagram",
     "farbe":"gold" (susch rot), "kopf":true (Logo + Churztext im Bild), "ueber":"Über das Atelier",
     "bildtexte":["…"], "schritte":{"titel","liste":[{"t","s"}]}, "kollektion":[{"t","namen":[]}] }
   Profil-Vorlage rüefed: spS.hero / top / bottom / info */
(function(){
function E(x){return String(x==null?'':x).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function A(x){return Array.isArray(x)?x:[];}
function ok(v){return !!v&&new Date(v)>new Date();}
function spo(l){return !!(l&&l.boost_tier==='premium'&&ok(l.boost_until));}
function pro(l){return !!(l&&(ok(l.pro_bis)||(l.boost_tier&&ok(l.boost_until))));}
function D(l){var d=l&&l.sponsor;if(typeof d==='string'){try{d=JSON.parse(d);}catch(e){d=null;}}return d&&typeof d==='object'?d:{};}
function mail(l){var m=String((l&&l.email)||'').trim();return /^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i.test(m)?m:'';}
function tel(l){var t=String((l&&l.telefon)||'').replace(/[^\d+]/g,'');return t.length>=9?t:'';}
function img(u){return typeof u==='string'&&/^https:\/\/[^\s"'()<>]+$/.test(u)?u:'';}

/* Fertigi Mails (Hochdeutsch) */
var MAIL={
  tisch:['Tischreservation','ich möchte gerne einen Tisch reservieren.','Datum und Uhrzeit: \nAnzahl Personen: \nTelefon: '],
  termin:['Terminanfrage','ich möchte gerne einen Termin vereinbaren.','Wunschtermin: \nWorum geht es: \nTelefon: '],
  beratung:['Anfrage Beratung','ich interessiere mich für eine Beratung.','Worum geht es: \nTelefon: '],
  raum:['Anfrage Raummiete','ich möchte Ihren Raum für einen Anlass mieten.','Datum: \nAnzahl Gäste: \nArt des Anlasses: \nTelefon: '],
  anlass:['Anfrage Anlass','ich plane einen Anlass bei Ihnen.','Datum: \nAnzahl Gäste: \nArt des Anlasses: \nTelefon: '],
  kauf:['Anfrage zu einem Angebot','ich interessiere mich für Folgendes:','Was: \nTelefon: '],
  allgemein:['Anfrage','ich habe eine Anfrage:','\nTelefon: ']
};
function href(l,typ){var m=MAIL[typ]||MAIL.allgemein;
  return 'mailto:'+encodeURIComponent(mail(l)).replace('%40','@')+'?subject='+encodeURIComponent(m[0]+' – '+(l.name||'')+' (via Stadtpuls)')
    +'&body='+encodeURIComponent('Guten Tag\r\n\r\nIch habe Sie auf Stadtpuls gefunden '+m[1].replace(/^ich /,'und ')+'\r\n\r\n'+m[2].replace(/\n/g,'\r\n')+'\r\n\r\nFreundliche Grüsse\r\n');}

/* Hauptchnopf je nach Sparte, wenn nüt iitreit isch */
function main(l,kat){var s=String(l.subkategorie||'').toLowerCase();
  if(kat==='gastro')return /caf|kaffee|tea/.test(s)?{t:'Aafrag schicke',typ:'allgemein'}:{t:'Tisch reserviere',typ:'tisch'};
  if(kat==='nachtleben')return {t:'Tisch reserviere',typ:'tisch'};
  if(kat==='kultur')return /galerie|atelier|kunst/.test(s)?{t:'Beratig aafröge',typ:'beratung'}:{t:'Aafrag schicke',typ:'allgemein'};
  /* Termin nume, wo's Sinn macht (Coiffeur, Optik, Schmuck, Mass …) */
  if(kat!=='shopping'||/coiff|hoor|barber|beauty|kosmet|nail|massage|tattoo|studio|optik|brill|schmuck|uhr|schneider|mass|atelier|handw/.test(s))return {t:'Termin aafröge',typ:'termin'};
  return {t:'Aafrag schicke',typ:'allgemein'};}
var IM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h18v14H3zM3 6l9 7 9-7"/></svg>';
var IT='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>';
function buttons(l,kat){var o=[],m=mail(l),t=tel(l);
  if(m){var k=A(D(l).knoepfe).filter(function(b){return b&&b.t;});if(!k.length)k=[main(l,kat)];
    k.slice(0,spo(l)?2:1).forEach(function(b,i){o.push('<a class="sps-b'+(i?'':' p')+'" href="'+E(href(l,b.typ))+'">'+(i?'':IM)+E(b.t)+'</a>');});}
  if(t&&(spo(l)||!m))o.push('<a class="sps-b'+(m?'':' p')+'" href="tel:'+E(t)+'">'+IT+'Aalüte</a>');
  return o;}

var CSS='.sps-a{display:flex;gap:10px;flex-wrap:wrap;margin-top:20px}'
+'.sps-b{display:inline-flex;align-items:center;gap:9px;font-family:"Barlow Condensed",sans-serif;font-style:italic;font-weight:900;text-transform:uppercase;font-size:20px;line-height:1;padding:14px 19px;border-radius:11px;border:1.5px solid #ffffff66;background:#04040a99;color:#ffffff;text-decoration:none}'
+'.sps-b svg{width:18px;height:18px;flex:none}.sps-b.p{background:#f2c14e;border-color:#f2c14e;color:#04040a}body.np-spo .sps-b.p{background:#ff2d00;border-color:#ff2d00;color:#ffffff}'
+'.sps-b:hover{border-color:#ffffff}.sps-b:focus-visible,.sps-o:focus-visible{outline:2px solid #00e0ff;outline-offset:3px}'
+'.sps-n{border:1px solid #ff2d0080;border-radius:16px;overflow:hidden;display:grid;grid-template-columns:1fr 1fr;background:#0b0b12}.sps-n.ni{grid-template-columns:1fr}'
+'.sps-ni{min-height:270px;background:#14141d center/cover}.sps-nt{padding:24px}.sps-k{color:#ff5a36;font-size:12px}'
+'.sps-h{font-family:"Barlow Condensed",sans-serif;font-style:italic;font-weight:900;text-transform:uppercase;color:#ffffff;line-height:1}'
+'.sps-nt .sps-h{font-size:38px;margin:7px 0 13px;overflow-wrap:anywhere}.sps-nt ul{list-style:none;margin:0 0 17px;padding:0}.sps-nt li{font-size:14px;padding:7px 0;border-bottom:1px solid #ffffff17;color:#e8e4d9}'
+'.sps-e{display:inline-block;background:#c8ff00;color:#04040a;font-size:13px;font-weight:500;padding:5px 11px;border-radius:7px}'
+'.sps-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.sps-o{display:flex;flex-direction:column;gap:9px;background:#0b0b12;border:1px solid #ffffff1f;border-radius:14px;padding:19px;text-decoration:none;color:#e8e4d9}'
+'a.sps-o:hover{border-color:#ff2d00}.sps-o .sps-h{font-size:23px}.sps-o p{font-size:13px;line-height:1.6;color:#bdb9ae;flex:1;margin:0}.sps-o span{font-size:13px;color:#ff5a36}'
+'.sps-q{border-left:3px solid #ff2d00;margin:0 0 34px;padding:3px 0 3px 22px}.sps-q blockquote{margin:0;font-size:18px;line-height:1.65;color:#ffffff}.sps-q figcaption{margin-top:16px;font-size:13px;color:#ff5a36}.sps-q .sps-h{font-size:22px;margin-right:9px}'
+'.sps-t{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;border-top:2px solid #ff2d00}.sps-t div{position:relative;padding:15px 12px 0 0;font-size:13px;line-height:1.5;color:#bdb9ae}.sps-t div:before{content:"";position:absolute;top:-7px;left:0;width:12px;height:12px;border-radius:50%;background:#ff2d00}.sps-t .sps-h{display:block;font-size:28px;margin-bottom:4px}'
+'.sps-n,.sps-g,.sps-t{margin-bottom:38px}'
+'.np-pro .np-about{white-space:pre-line}.np-info a.sps-l{overflow-wrap:anywhere}'
+'body.np-spo.sps-gold .np-hero{border-bottom-color:#f2c14e}body.np-spo.sps-gold .np-sh .np-bar{background:#f2c14e}body.np-spo.sps-gold .np-info{border-color:#f2c14e59}body.np-spo.sps-gold .np-bk{border-color:#f2c14e59;background:linear-gradient(135deg,#f2c14e14,#f2c14e03)}body.np-spo.sps-gold .np-bk-l,body.np-spo.sps-gold .np-karte-th,body.np-spo.sps-gold .np-karte-a,body.np-spo.sps-gold .np-ph-t,body.np-spo.sps-gold .np-ph-l a,body.np-spo.sps-gold .np-irow .np-v a,body.np-spo.sps-gold .np-sub .np-pin,body.np-spo.sps-gold .sps-k,body.np-spo.sps-gold .sps-o span,body.np-spo.sps-gold .sps-q figcaption{color:#f2c14e}body.np-spo.sps-gold .np-bk-c span{border-color:#f2c14e66;color:#f2c14e}body.np-spo.sps-gold .np-ph{border-color:#f2c14e66;background:linear-gradient(135deg,#f2c14e14,#f2c14e03)}body.np-spo.sps-gold .np-chip.spo{background:#f2c14e;border-color:#f2c14e;color:#04040a}body.np-spo.sps-gold .np-chip.cat{background:#04040a99;border-color:#ffffff40;color:#e8e4d9}body.np-spo.sps-gold .np-cta.primary{background:#f2c14e;color:#04040a}body.np-spo.sps-gold .sps-b.p{background:#f2c14e;border-color:#f2c14e;color:#04040a}body.np-spo.sps-gold .sps-n{border-color:#f2c14e80}body.np-spo.sps-gold a.sps-o:hover{border-color:#f2c14e}body.np-spo.sps-gold .sps-q{border-left-color:#f2c14e}body.np-spo.sps-gold .sps-t{border-top-color:#f2c14e}body.np-spo.sps-gold .sps-t div:before{background:#f2c14e}body.np-spo.sps-gold .np-back:hover{color:#f2c14e}body.np-spo.sps-gold .np-mini a:hover{border-color:#f2c14e}'
+'.sps-lg{display:block;width:104px;height:auto;border-radius:10px;margin:0 0 14px}body.sps-kopf .np-hero{height:auto;min-height:clamp(300px,44vw,460px)}body.sps-kopf .np-hero-in{padding-top:96px}@media(max-width:760px){body.sps-kopf .np-hero-in{padding-top:120px}}.sps-ku{max-width:640px;margin:10px 0 0;font-size:15px;line-height:1.55;color:#e8e4d9}'
+'.np-gal button{position:relative}.sps-bt{position:absolute;left:0;right:0;bottom:0;padding:26px 12px 10px;background:linear-gradient(0deg,#04040ae6,#04040a00);color:#ffffff;font:400 13px/1.3 "DM Mono",monospace;text-align:left}'
+'.sps-s{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.sps-s li{background:#0b0b12;border:1px solid #ffffff1f;border-radius:14px;padding:17px 18px 19px}.sps-s .sps-h{display:block;font-size:36px;color:#ff5a36}.sps-s b{display:block;margin:9px 0 6px;font-weight:500;font-size:15px;color:#ffffff}.sps-s p{margin:0;font-size:13px;line-height:1.6;color:#bdb9ae}'
+'.sps-c h3{margin:18px 0 9px;font:500 13px/1.3 "DM Mono",monospace;color:#ff5a36}.sps-c h3:first-child{margin-top:0}.sps-c div{display:flex;flex-wrap:wrap;gap:7px}.sps-c span{padding:7px 13px;border:1px solid #ff5a3666;border-radius:30px;font-size:13px;line-height:1.2;color:#e8e4d9}.sps-c a{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-top:20px;padding:17px 18px;border:1px solid #ffffff2b;border-radius:13px;color:#e8e4d9;text-decoration:none;font-size:13px}.sps-c a .sps-h{padding:0;border:0;font-size:23px}'
+'body.sps-gold .sps-s .sps-h,body.sps-gold .sps-c h3{color:#f2c14e}body.sps-gold .sps-c div span{border-color:#f2c14e66;color:#f2c14e}body.sps-gold .sps-c a:hover{border-color:#f2c14e}@media(max-width:760px){.sps-s{grid-template-columns:1fr}.sps-lg{width:84px}.sps-ku{font-size:14px}}'
+'.sps-bar{display:none}@media(max-width:760px){.sps-n,.sps-g{grid-template-columns:1fr}.sps-ni{min-height:210px}.sps-nt .sps-h{font-size:33px}.sps-q{padding-left:16px}.sps-q blockquote{font-size:16px}'
+'.sps-bar{display:flex;gap:8px;position:fixed;left:0;right:0;bottom:0;z-index:900;padding:10px 14px calc(10px + env(safe-area-inset-bottom));background:#04040af5;border-top:1px solid #ffffff26}.sps-bar .sps-b{flex:1;justify-content:center;font-size:17px;padding:13px 8px}body.sps-hasbar{padding-bottom:76px}body.sps-hasbar .sps-a{display:none}}';
var st=document.createElement('style');st.id='sps-css';st.textContent=CSS;document.head.appendChild(st);

function sec(t,h){return '<section class="np-sec"><div class="np-sh"><span class="np-bar"></span><h2>'+t+'</h2></div>'+h+'</section>';}
function heute(){return new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Zurich'});}
var MO=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
var T={gastro:'Jetzt auf der Karte',nachtleben:'Als Nächstes',shopping:'Neu im Laden',kultur:'Jetzt zu sehen'};

window.spS={
  isSpo:spo,
  /* Farbe setze, Logo über de Name, Churztext drunder */
  farbe:function(l){document.body.classList.toggle('sps-gold',spo(l)&&D(l).farbe==='gold');document.body.classList.toggle('sps-kopf',spo(l)&&D(l).kopf===true);},
  kopf:function(l){var u=spo(l)&&D(l).kopf===true?img(D(l).logo):'';return u?'<img class="sps-lg" src="'+E(u)+'" alt="Logo '+E(l.name)+'">':'';},
  kurz:function(l){return spo(l)&&D(l).kopf===true&&l.beschreibung_kurz?'<p class="sps-ku">'+E(l.beschreibung_kurz)+'</p>':'';},
  ueber:function(l){var t=spo(l)&&D(l).ueber;return t?E(t):'';},
  bildtext:function(l,i){var t=spo(l)&&A(D(l).bildtexte)[i];return t?'<span class="sps-bt">'+E(t)+'</span>':'';},
  hero:function(l,kat){if(!pro(l))return '';var b=buttons(l,kat);return b.length?'<div class="sps-a">'+b.join('')+'</div>':'';},
  top:function(l,kat){if(!spo(l))return '';var d=D(l),h='',a=d.aktuell;
    if(a&&a.titel&&!(a.bis&&String(a.bis)<heute())){var u=img(a.bild),p=String(a.bis||'').split('-');
      h+=sec(a.rubrik?E(a.rubrik):T[kat]||'Aktuell','<div class="sps-n'+(u?'':' ni')+'">'+(u?'<div class="sps-ni" style="background-image:url(\''+E(u)+'\')"></div>':'')+'<div class="sps-nt">'
        +(a.art?'<div class="sps-k">'+E(a.art)+'</div>':'')+'<div class="sps-h">'+E(a.titel)+'</div>'
        +(A(a.zeilen).length?'<ul>'+A(a.zeilen).slice(0,8).map(function(z){return '<li>'+E(z)+'</li>';}).join('')+'</ul>':'')
        +(p.length===3?'<span class="sps-e">Bis '+(+p[2])+'. '+MO[p[1]-1]+'</span>':'')+'</div></div>');}
    var o=A(d.angebote).filter(function(x){return x&&x.t;}).slice(0,3),m=mail(l);
    if(o.length)h+=sec('Das kannst du hier machen','<div class="sps-g">'+o.map(function(x){var i='<div class="sps-h">'+E(x.t)+'</div><p>'+E(x.s)+'</p>';
      return m?'<a class="sps-o" href="'+E(href(l,x.typ))+'">'+i+'<span>'+E(x.cta||'Aafröge')+' →</span></a>':'<div class="sps-o">'+i+'</div>';}).join('')+'</div>');
    return h;},
  bottom:function(l,kat){if(!spo(l))return '';var d=D(l),h='',z=A(d.zeitleiste).filter(function(x){return x&&x.jahr;}).slice(0,4);
    if(d.satz)h+='<figure class="sps-q"><blockquote>«'+E(d.satz)+'»</blockquote>'+(d.satz_name?'<figcaption><span class="sps-h">'+E(d.satz_name)+'</span>'+E(d.satz_rolle||'')+'</figcaption>':'')+'</figure>';
    if(z.length)h+='<div class="sps-t">'+z.map(function(x){return '<div><span class="sps-h">'+E(x.jahr)+'</span>'+E(x.t)+'</div>';}).join('')+'</div>';
    var b=buttons(l,kat),bar='';if(b.length){document.body.classList.add('sps-hasbar');bar='<div class="sps-bar">'+(b.length>2?[b[0],b[b.length-1]]:b).join('')+'</div>';}
    var x='',S=d.schritte||{},sl=A(S.liste).filter(function(y){return y&&y.t;}).slice(0,3),K=A(d.kollektion).filter(function(y){return y&&y.t&&A(y.namen).length;}).slice(0,6);
    if(sl.length)x+=sec(E(S.titel||'So läuft es ab'),'<ol class="sps-s">'+sl.map(function(y,i){return '<li><span class="sps-h">'+(i+1)+'</span><b>'+E(y.t)+'</b><p>'+E(y.s||'')+'</p></li>';}).join('')+'</ol>');
    if(K.length){var w=/^https?:\/\/[^\s"'<>]+$/.test(l.website||'')?l.website:'';
      x+=sec('Kollektion','<div class="sps-c">'+K.map(function(y){return '<h3>'+E(y.t)+'</h3><div>'+A(y.namen).slice(0,24).map(function(n){return '<span>'+E(n)+'</span>';}).join('')+'</div>';}).join('')+(w?'<a href="'+E(w)+'" target="_blank" rel="noopener"><span class="sps-h">Kollektion ansehen</span>'+E(w.replace(/^https?:\/\/(www\.)?/,'').replace(/\/$/,''))+' →</a>':'')+'</div>');}
    return x+(h?sec(d.satz?'Unsere Haltung':'Unsere Geschichte',h):'')+bar;},
  info:function(l){if(!pro(l))return '';var m=mail(l),i=String(D(l).instagram||'').replace(/^@/,'');
    return (m?'<div class="np-irow"><span class="np-k">E-Mail</span><span class="np-v"><a class="sps-l" href="mailto:'+E(m)+'">'+E(m)+'</a></span></div>':'')
      +(/^[\w.]{2,40}$/.test(i)?'<div class="np-irow"><span class="np-k">Instagram</span><span class="np-v"><a class="sps-l" href="https://www.instagram.com/'+E(i)+'/" target="_blank" rel="noopener">@'+E(i)+'</a></span></div>':'');}
};
})();
