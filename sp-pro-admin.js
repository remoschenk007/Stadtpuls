/* SP_PRO_ADMIN v1 (18.12.2026) — Pro i de Zentrale (zentrale.html + kommandozentrale.html)
   Bruucht vo de Siite: SU, H (Operator-Login) · optional: toast(), audit() */
(function(){
function e(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function hdr(x){return Object.assign({},H,{'Content-Type':'application/json'},x||{});}
async function get(p){var r=await fetch(SU+'/rest/v1/'+p,{headers:hdr()});if(!r.ok)throw new Error('http '+r.status);return r.json();}
async function patch(t,id,b){var r=await fetch(SU+'/rest/v1/'+t+'?id=eq.'+encodeURIComponent(id),{method:'PATCH',headers:hdr({Prefer:'return=minimal'}),body:JSON.stringify(b)});return r.ok;}
function msg(m,k){if(typeof toast==='function')toast(m,k);else alert(m);}
function log(a,t,id,d){try{if(typeof audit==='function')audit(a,t,id,d);}catch(x){}}
var GOLD='#f2c14e';

/* Block uf de Freischalte-Charte (Profil + Änderig) */
window.spProEditBlock=function(r){
  if(!r||!r.pro_gewuenscht)return '';
  var sp=Array.isArray(r.pro_spezialitaeten)?r.pro_spezialitaeten:[],gal=Array.isArray(r.pro_galerie)?r.pro_galerie:[],k=r.pro_karte_url||'';
  /* SP_PAKET v1: Pro isch i jedere Sichtbarkeit inklusiv → kei separati Rechnig */
  var ink='';try{var lid=String(r.location_id||''),v=(typeof VERKAUF!=='undefined'?VERKAUF:[]).find(function(x){return x.listing_typ!=='event'&&x.status!=='abgelehnt'&&(lid?String(x.listing_id)===lid:(!x.listing_id&&x.listing_name===r.name));})||(typeof BOOSTS!=='undefined'?BOOSTS:[]).find(function(x){return lid&&x.status==='aktiv'&&String(x.ziel_id)===lid;});if(v)ink=({featured:'Featured',boost:'Boost',premium:'Sponsor'})[v.tier]||v.tier;}catch(x){}
  var h='<div style="border:1px solid '+GOLD+'66;background:'+GOLD+'0d;border-radius:10px;padding:10px 12px;margin:8px 0">'
   +'<div style="font-size:10px;letter-spacing:2px;color:'+GOLD+';text-transform:uppercase;margin-bottom:6px">'+(ink?'★ Pro ist in '+e(ink)+' inklusive · KEINE eigene Rechnung':'★ Pro gewünscht · Rechnung schicken')+'</div>';
  if(sp.length)h+='<div style="font-size:12px;margin-bottom:6px">Bekannt für: '+sp.map(function(x,i){return '<b style="color:'+(i?'#e8e4d9':GOLD)+'">'+e(x)+'</b>';}).join(' · ')+'</div>';
  if(gal.length)h+='<div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:6px">'+gal.map(function(u){return '<a href="'+e(u)+'" target="_blank" rel="noopener"><img src="'+e(u)+'" alt="" style="width:64px;height:48px;object-fit:cover;border-radius:5px"></a>';}).join('')+'</div>';
  if(k)h+='<div style="font-size:12px"><a href="'+e(k)+'" target="_blank" rel="noopener" style="color:'+GOLD+'">Karte ansehen</a></div>';
  if(!sp.length&&!gal.length&&!k)h+='<div style="font-size:12px;color:#8a877f">Der Inhalt kommt später über «Mis Lokal».</div>';
  h+='<div style="font-size:11px;color:#8a877f;margin-top:6px">Beim Freischalten werden die Pro-Inhalte übernommen. '+(ink?'Online, sobald das Paket '+e(ink)+' freigeschaltet ist.':'Online erst, wenn du unter «Kunden» die Zahlung bestätigst.')+'</div></div>';
  return h;
};

/* Nach «Übernäh → live» vo ere Änderig: Pro-Inhält is Lokal kopiere */
window.spProAfterLive=async function(editId){
  try{
    var j=await get('self_serve_edit?id=eq.'+encodeURIComponent(editId)+'&select=location_id,pro_gewuenscht,pro_spezialitaeten,pro_galerie,pro_karte_url&limit=1');
    var r=j&&j[0];if(!r||!r.pro_gewuenscht||!r.location_id)return;
    var ok=await patch('locations',r.location_id,{pro_spezialitaeten:r.pro_spezialitaeten||null,pro_galerie:r.pro_galerie||null,pro_karte_url:r.pro_karte_url||null});
    msg(ok?'Pro-Inhalte übernommen. Freischalten unter «Kunden».':'Pro-Inhalte: Fehler beim Übernehmen',ok?'ok':'');
  }catch(x){msg('Pro-Inhalte: '+(x.message||x));}
};

/* Liste «Pro» */
window.spProList=async function(el){
  el.innerHTML='<div class="loading">Lade …</div>';
  try{
    var now=new Date();
    var L=await get('locations?or=(pro_bis.not.is.null,pro_galerie.not.is.null,pro_spezialitaeten.not.is.null,pro_karte_url.not.is.null)&select=id,name,kategorie,kreis,pro_bis,boost_tier,boost_until,pro_spezialitaeten,pro_galerie,pro_karte_url&order=name.asc&limit=500');
    var W=[];try{W=await get('self_serve_profile?pro_gewuenscht=eq.true&status=eq.live&select=id,name,kreis,kontakt_vorname,kontakt_name,kontakt_email,kontakt_tel,created_at&order=created_at.desc&limit=100');}catch(x){}
    function st(l){
      if(l.pro_bis&&new Date(l.pro_bis)>now)return ['#c8ff00','Aktiv bis '+new Date(l.pro_bis).toLocaleDateString('de-CH')];
      if(l.boost_tier&&l.boost_until&&new Date(l.boost_until)>now)return ['#00e0ff','Im Paket inklusive'];
      if(l.pro_bis)return ['#ff2d00','Abgelaufen am '+new Date(l.pro_bis).toLocaleDateString('de-CH')];
      return [GOLD,'Wartet auf Zahlung'];
    }
    var h='<div style="font-size:12px;color:#8a877f;margin-bottom:12px">Pro kostet CHF 249 pro Jahr. «Bezahlt» schaltet 1 Jahr frei oder verlängert um 1 Jahr.</div>';
    if(!L.length&&!W.length)h+='<div class="empty">Noch kein Pro-Lokal.</div>';
    h+=L.map(function(l){var s=st(l),lbl=e((l.name||'').replace(/'/g,'’'));
      var n=(l.pro_galerie||[]).length;
      return '<div class="mrow"><div class="mrow-top"><div><div class="mrow-src">PRO · '+e(l.kategorie||'')+' · Kreis '+(l.kreis||'?')+'</div><div class="mrow-meta">'+n+' Bilder'+(l.pro_karte_url?' · Karte':'')+((l.pro_spezialitaeten||[]).length?' · '+e(l.pro_spezialitaeten[0]):'')+'</div></div>'
        +'<span class="kibadge" style="color:'+s[0]+';border-color:'+s[0]+'66">'+e(s[1])+'</span></div>'
        +'<div class="mrow-text"><b>'+e(l.name||'')+'</b></div>'
        +'<div class="mrow-actions"><button class="btn btn-ok" onclick="spProPay(\''+l.id+'\',\''+lbl+'\')">✓ Bezahlt → +1 Jahr</button>'
        +(l.pro_bis?'<button class="btn btn-no" onclick="spProStop(\''+l.id+'\',\''+lbl+'\')">Pro stoppen</button>':'')+'</div></div>';}).join('');
    if(W.length)h+='<div style="font-size:10px;letter-spacing:2px;text-transform:uppercase;color:#6c6a63;margin:20px 0 8px">Neue Profile mit Pro-Wunsch · Rechnung schicken, Inhalt kommt über «Mis Lokal»</div>'
      +W.map(function(w){return '<div class="mrow"><div class="mrow-text"><b>'+e(w.name||'')+'</b> · Kreis '+(w.kreis||'?')+'<br><span style="font-size:12px;color:#8a877f">'+e([((w.kontakt_vorname||'')+' '+(w.kontakt_name||'')).trim(),w.kontakt_email,w.kontakt_tel].filter(Boolean).join(' · '))+'</span></div></div>';}).join('');
    el.innerHTML=h;
  }catch(x){el.innerHTML='<div class="empty">Pro-Liste nicht geladen: '+e(x.message||x)+'</div>';}
};
window.spProPay=async function(id,label){
  if(!confirm('«'+label+'» hat bezahlt? Pro für 1 Jahr freischalten oder verlängern?'))return;
  try{var j=await get('locations?id=eq.'+encodeURIComponent(id)+'&select=pro_bis&limit=1');var cur=j&&j[0]&&j[0].pro_bis?new Date(j[0].pro_bis):null;
    var base=cur&&cur>new Date()?cur:new Date();var bis=new Date(base);bis.setFullYear(bis.getFullYear()+1);
    var ok=await patch('locations',id,{pro_bis:bis.toISOString()});
    msg(ok?'Pro aktiv bis '+bis.toLocaleDateString('de-CH'):'Fehler beim Speichern',ok?'ok':'');
    if(ok)log('Pro bezahlt','locations',id,label+' bis '+bis.toISOString().slice(0,10));
    var el=document.getElementById('free-list');if(el&&typeof freeF!=='undefined'&&freeF==='pro')spProList(el);
  }catch(x){msg('Fehler: '+(x.message||x));}
};
window.spProStop=async function(id,label){
  if(!confirm('Pro für «'+label+'» stoppen? Die Inhalte bleiben gespeichert, sind aber nicht mehr sichtbar.'))return;
  var ok=await patch('locations',id,{pro_bis:null});msg(ok?'Pro gestoppt':'Fehler',ok?'ok':'');
  if(ok)log('Pro gestoppt','locations',id,label);
  var el=document.getElementById('free-list');if(el&&typeof freeF!=='undefined'&&freeF==='pro')spProList(el);
};
})();
