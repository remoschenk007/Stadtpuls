/* SP_UMLEITUNG v1 (02.01.2027)
   Alte Adressen (gastro-profil.html?id=…, nachtleben-profil.html?slug=…, event-profil.html?id=…) springen sofort auf die schöne Adresse,
   bevor die Seite etwas anzeigt. Läuft nur auf den alten Adressen, nie auf den fertigen Profilseiten.
   Ziele kommen aus location-links.js und event-links.js (jede Nacht neu). */
(function(){
  var m=location.pathname.match(/\/([a-z-]+)-profil(?:\.html)?$/);if(!m||document.body&&document.body.dataset.locationId)return;
  var art=m[1],q=new URLSearchParams(location.search),k=q.get('id')||q.get('slug')||'',ziel='';
  var L=(art==='event'?window.SP_EVENT_LINKS:window.SP_LOCATION_LINKS)||null;
  if(k&&L){
    if(Object.prototype.hasOwnProperty.call(L,k))ziel=L[k];
    else if(art!=='event'){
      var ende='/'+k.toLowerCase()+'/',genau='/'+art+ende;
      for(var i in L){if(L[i]===genau){ziel=L[i];break;}if(!ziel&&L[i].slice(-ende.length)===ende)ziel=L[i];}
    }
  }
  if(ziel&&/^\/[a-z]/.test(ziel)){
    q.delete('id');q.delete('slug');var rest=q.toString();
    var c=document.querySelector('link[rel="canonical"]');if(c)c.href='https://depuls.ch'+ziel;
    location.replace(ziel+(rest?'?'+rest:'')+location.hash);return;
  }
  /* Kein Ziel (gelöscht oder noch nicht erstellt): Die Seite geht weiter, soll aber nicht in die Suche */
  if(L){var r=document.createElement('meta');r.name='robots';r.content='noindex';document.head.appendChild(r);}
})();
