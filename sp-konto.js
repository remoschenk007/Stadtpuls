/* SP_KONTO v1 (27.12.2026) — oben rechts auf jeder Seite: wer angemeldet ist, sieht seinen Avatar statt «MITMACHE».
   Antippen öffnet ein kleines Menü: Mis Konto und Uslogge. Wer nicht angemeldet ist, sieht weiterhin «MITMACHE».
   Eingebunden von sp_menu.py. */
(function(){
var SU='https://pnynkzrqnfoshojqfqxn.supabase.co',SK='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBueW5renJxbmZvc2hvanFmcXhuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU3MTg3NDEsImV4cCI6MjA5MTI5NDc0MX0.W3cOPU7lQKimHIYPc7ISuZGmOeV20GB3DEW-QdDJXZQ',KEY='sb-pnynkzrqnfoshojqfqxn-auth-token',MERK='sp_konto';
function lies(k){try{return JSON.parse(localStorage.getItem(k)||'null');}catch(e){return null;}}
function E(x){return String(x==null?'':x).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
var b=document.querySelector('.spm-nav .spm-cta');if(!b)return;
var s=lies(KEY),u=s&&s.user;if(!u||!u.id){try{localStorage.removeItem(MERK);}catch(e){}return;}

var css='.spkto a,.spkto button{-webkit-tap-highlight-color:transparent}.spkto{position:relative;display:inline-flex}.spkto-b{position:relative;width:44px;height:44px;padding:0;border:2px solid #c8ff00;border-radius:50%;background:#14141d;cursor:pointer;overflow:visible}.spkto-b>span{display:block;width:100%;height:100%;border-radius:50%;overflow:hidden}.spkto-b svg{display:block;width:100%;height:100%}'
+'.spkto-b::after{content:"";position:absolute;right:-2px;bottom:-2px;width:11px;height:11px;border-radius:50%;background:#c8ff00;border:2px solid #04040a}.spkto-b:focus-visible,.spkto-m a:focus-visible,.spkto-m button:focus-visible{outline:2px solid #00e0ff;outline-offset:2px}'
+'.spkto-m{position:absolute;right:0;top:54px;width:min(236px,calc(100vw - 100px));background:#0d0d15;border:1px solid #ffffff2e;border-radius:14px;padding:8px;z-index:99999;box-shadow:0 18px 50px #000000cc;text-align:left}.spkto-m[hidden]{display:none}'
+'.spkto-m p{margin:0;padding:10px 12px 12px;font:400 13px/1.5 "DM Mono",monospace;color:#bdb9ae;letter-spacing:0;text-transform:none}.spkto-m p b{display:block;color:#ffffff;font-size:15px;font-weight:500;overflow-wrap:anywhere}'
+'.spkto-m a,.spkto-m button{display:flex;align-items:center;width:100%;min-height:48px;box-sizing:border-box;padding:0 12px;border:0;border-top:1px solid #ffffff1a;border-radius:0;background:none;color:#e8e4d9;font:italic 900 22px/1 "Barlow Condensed",sans-serif;text-transform:uppercase;letter-spacing:0;text-decoration:none;cursor:pointer}.spkto-m a:hover{color:#c8ff00}.spkto-m button:hover{color:#ff2d00}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

var w=document.createElement('div');w.className='spkto';
w.innerHTML='<button type="button" class="spkto-b" aria-label="Mein Konto, angemeldet" aria-expanded="false"><span></span></button><div class="spkto-m" hidden><p>Angemeldet als<b></b></p><a href="/dashboard.html">Mis Konto</a><button type="button">Uslogge</button></div>';
b.replaceWith(w);
var k=w.querySelector('.spkto-b'),m=w.querySelector('.spkto-m');
function auf(o){m.hidden=!o;k.setAttribute('aria-expanded',o);}
k.addEventListener('click',function(e){e.stopPropagation();auf(m.hidden);});
document.addEventListener('click',function(e){if(!w.contains(e.target))auf(false);});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!m.hidden){auf(false);k.focus();}});
var o=document.querySelector('.spm-ov .spm-octa');if(o){o.textContent='Mis Konto →';o.setAttribute('href','/dashboard.html');}

/* Avatar: zuerst der gemerkte, dann der aktuelle aus dem Konto */
var P=lies(MERK);if(!P||P.id!==u.id)P={id:u.id,seed:0,vibe:null,name:''};
function mal(){if(window.spAvatar)k.firstChild.innerHTML=spAvatar(u.id+':'+(P.seed||0),P.vibe);m.querySelector('b').textContent=P.name||u.email||'';}
function lade(){
  fetch(SU+'/rest/v1/users?auth_id=eq.'+encodeURIComponent(u.id)+'&select=*&limit=1',{headers:{apikey:SK,Authorization:'Bearer '+s.access_token}}).then(function(r){return r.ok?r.json():null;}).then(function(d){
    if(!d||!d[0])return;P={id:u.id,seed:d[0].avatar_seed||0,vibe:d[0].vibe||null,name:d[0].nickname||''};try{localStorage.setItem(MERK,JSON.stringify(P));}catch(e){}mal();}).catch(function(){});
}
mal();if(window.spAvatar)lade();else{var j=document.createElement('script');j.src='/sp-avatar.js';j.onload=function(){mal();lade();};document.head.appendChild(j);}

m.querySelector('button').addEventListener('click',function(){
  this.disabled=true;
  var fertig=function(){try{localStorage.removeItem(KEY);localStorage.removeItem(MERK);}catch(e){}location.reload();};
  var t=setTimeout(fertig,2500),jetzt=lies(KEY)||s;
  fetch(SU+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:SK,Authorization:'Bearer '+jetzt.access_token}}).catch(function(){}).then(function(){clearTimeout(t);fertig();});
});
})();
