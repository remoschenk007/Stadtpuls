/* NILS · Natural Intelligence Language Search · Stadtpuls (17.12.2026)
   Suecht nöd nur im Name, sondern au i de Beschriibig und kennt Gricht.
   «Pizza» findet Pizzerias, Holzofe, Neapolitanisch und italienischi Lokal.
   Eifachi Regle im Browser, kei KI, kei Choste. */
(function(){
  'use strict';
  var norm=function(s){return String(s||'').toLowerCase()
    .replace(/<[^>]*>/g,' ').replace(/&[a-z]+;/g,' ')
    .replace(/[àáâ]/g,'a').replace(/[èéê]/g,'e').replace(/[ìíî]/g,'i').replace(/[òóô]/g,'o').replace(/[ùúû]/g,'u')
    .replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ß/g,'ss').replace(/ç/g,'c').replace(/ñ/g,'n')
    .replace(/\s+/g,' ');};

  // Wörter, wo i ganze Sätz vorchömed und nüt säged («Ich han Luscht uf Pizza»)
  var STOP=('ich i mir mich du er sie es mer mir wir ihr han ha hab habe hät hesch hätt hett het luscht lust bock gluscht '+
    'uf auf an am im in ins is ufs zum zur zu ze bi bei mit ohni ohne und oder aber de der die das dr d s es e en ein eine einen '+
    'eis öppis oppis etwas was wo wie wer gits gibt git hets hats suche suech suechi such finde find gern gerne hüt hut heute '+
    'jetzt grad gad bitte pls please some want need guet gut gute guets gutes gueti feini feine fein lecker beste bescht best '+
    'esse essen ässe asse trinke trinken möcht mocht möchte mochte will wett wott würd wurd isch ist sind si no noch mal mol '+
    'irgendwo irgendwie es paar chli chlii bissel bitzli restaurant restaurants beiz beize lokal lokale ort orte für fur vo von '+
    'öppe oppe so en dr den dem kuche kuchi kueche kuchen- cuisine food').split(' ');
  var STOPSET={};STOP.forEach(function(w){STOPSET[norm(w)]=1;});

  // q = Wort-Aafäng i de Suechi · t = Begriff im Text · c = Küchi-Kategorie als Ersatz (schwächer)
  var G=[
    {q:['pizz'],t:['pizz','holzofen','neapolit','napoli'],c:[185]},
    {q:['pasta','spaghett','nudel','teigwar','lasagn','ravioli','tagliatell','gnocchi','penne','risott'],t:['pasta','spaghett','lasagn','ravioli','tagliatell','gnocchi','risott','teigwar','pinsa'],c:[185]},
    {q:['italien','italian','italo','tschingg'],t:['italien','italian','trattoria','osteria','pizz','pasta'],c:[185]},
    {q:['ramen','udon','nudelsupp','pho','noodle'],t:['ramen','udon','nudelsupp','pho ','noodle','nudel'],c:[188]},
    {q:['sushi','japan','izakaya','sashimi'],t:['sushi','japan','izakaya','sashimi','maki'],c:[188]},
    {q:['thai'],t:['thai'],c:[188]},
    {q:['chines','china','dim sum','dimsum','dumpling','teigtasch'],t:['chines','china','dim sum','dumpling','szechuan','sichuan','kanton'],c:[188]},
    {q:['korea','kimchi','bibimbap'],t:['korea','kimchi','bibimbap'],c:[188]},
    {q:['vietnam','banh'],t:['vietnam','banh','pho '],c:[188]},
    {q:['asia','asiat'],t:['asia','asiat','wok','thai','japan','chines','korea','vietnam'],c:[188]},
    {q:['indisch','india','curry','tandoori','naan','dal'],t:['indisch','india','indien','curry','tandoori','naan','masala'],c:[415]},
    {q:['burger'],t:['burger'],c:[193]},
    {q:['ameri','bbq','barbecue','smoke'],t:['ameri','bbq','barbecue','smoke','burger','ribs'],c:[193,195]},
    {q:['fleisch','steak','beef','entrecote','rind','grill','metzg','fleischig','carnivor','spare'],t:['steak','fleisch','beef','entrecote','rind','grill','bbq','ribs','tatar','metzg','wagyu','braten','kalbs','lamm'],c:[195]},
    {q:['vegi','veggi','vegetar','fleischlos','gemus','salat'],t:['vegi','veggi','vegetar','vegan','pflanz','plant','gemuse','salat'],c:[197,409]},
    {q:['vegan','pflanz','plant'],t:['vegan','pflanz','plant-based','plant based'],c:[409]},
    {q:['fisch','fish','seafood','meeresfr','muschel','austern','crevett','lachs'],t:['fisch','fish','seafood','meeresfr','muschel','austern','crevett','lachs','forelle','egli'],c:[196]},
    {q:['fondue','raclette','rosti','gschnatz','geschnetz','zurcher','schwiiz','schweiz','swiss','urchig','traditionell'],t:['fondue','raclette','rosti','geschnetz','gschnatz','zurcher','schweizer','swiss','zunfthaus','gutbürgerlich','gutburgerlich'],c:[184]},
    {q:['mexi','taco','burrito','nacho','quesadill'],t:['mexi','taco','burrito','nacho','quesadill','tex-mex'],c:[190]},
    {q:['falafel','hummus','kebab','kebap','doner','libanes','orient','levant','persisch','turk','mezze','meze'],t:['falafel','hummus','kebab','kebap','doner','liban','orient','levant','persi','turk','mezze','meze','syri','israel'],c:[189]},
    {q:['tapas','paella','spani','spain'],t:['tapas','paella','spani','spain'],c:[186]},
    {q:['franz','french','bistro','brasserie'],t:['franz','french','bistro','brasserie'],c:[187,192]},
    {q:['griech','greek','gyros','souvlaki'],t:['griech','greek','gyros','souvlaki'],c:[191]},
    {q:['mediterr'],t:['mediterr'],c:[191]},
    {q:['gourmet','fine dining','sterne','michelin','gault'],t:['gourmet','fine dining','sterne','michelin','gault','punkte'],c:[194]},
    {q:['brunch','fruhstuck','zmorge','zmorg','breakfast','gipfeli','croissant'],t:['brunch','fruhstuck','zmorge','breakfast','gipfeli','croissant'],c:[102]},
    {q:['kaffee','kafi','cafe','coffee','espresso','cappuccino','flat white'],t:['kaffee','kafi','cafe','coffee','espresso','rostere','barista'],c:[102]},
    {q:['kuchen','torte','dessert','sussi','suss','glace','gelato','patisser','backer','bakery','zvieri'],t:['=kuchen','torte','dessert','glace','gelato','patisser','backer','bakery','geback','konditor','sussigkeit'],c:[102]},
    {q:['bowl','poke','healthy','gsund','gesund'],t:['bowl','poke','healthy','gesund','superfood'],c:[]},
    {q:['wein','wine','vino'],t:['wein','wine','vino','naturwein','sommelier'],c:[1465]},
    {q:['cocktail','drink','gin','negroni','mixolog'],t:['cocktail','drink','gin tonic',' gin ','mixolog','spritz'],c:[1438]},
    {q:['bier','beer','craft','brau','pint'],t:['bier','beer','craft','brau','pint','zapf'],c:[1444]},
    {q:['terrass','draus','garte','outdoor','sunne','sonne','aussicht','rooftop','dach'],t:['terrass','garten','outdoor','draussen','sonne','aussicht','rooftop','dachterrasse','innenhof','seeblick','am see','seesicht','seeufer'],c:[1462]},
    {q:['romant','date'],t:['romant','kerzen','intim','gemutlich'],c:[]},
    {q:['gunstig','billig','budget','preiswert','cheap'],t:['gunstig','preiswert','budget','fair','cheap','mittagsmenu'],c:[]},
    {q:['zmittag','mittag','lunch','business'],t:['mittag','lunch','business','tagesmenu','mittagsmenu'],c:[]},
    {q:['kind','familie','family'],t:['kinder','familie','family','spielplatz'],c:[]},
    {q:['hund','dog'],t:['hund','dog'],c:[]},
    {q:['live','musig','musik','konzert','jazz'],t:['livemusik','live musik','live-musik','live-act','konzert','jazz',' dj '],c:[1441]}
  ];
  // '=wort' heisst: nur als ganzes Wort (Kuchen ja, Küchenchef nei)
  G.forEach(function(g){g.q=g.q.map(norm);g.t=g.t.map(function(t){t=norm(t);return t.charAt(0)==='='?new RegExp('(^|[^a-z])'+t.slice(1)+'($|[^a-z])'):t;});});
  function has(x,t){return typeof t==='string'?x.indexOf(t)>=0:t.test(x);}
  function group(w){
    if(w.length<3)return null;
    for(var i=0;i<G.length;i++){var g=G[i];
      for(var j=0;j<g.q.length;j++){var a=g.q[j];
        if(w.indexOf(a)===0||(w.length>=4&&a.indexOf(w)===0)||(a.length>=5&&w.indexOf(a)>0))return g;}}
    return null;
  }

  var DESC={},loaded=false,loading=false,waiters=[],CACHE={},CQ='';
  function txt(o){return DESC[o.id]||'';}
  function tier(o,w){
    var n=norm(o._s||''),d=txt(o),g=group(w);
    if(g){
      for(var i=0;i<g.t.length;i++)if(has(n,g.t[i]))return 3;
      if(d)for(i=0;i<g.t.length;i++)if(has(d,g.t[i]))return 2;
      if(g.c&&g.c.indexOf(+o.zt_subkategorie_id)>=0)return 1;
      return 0;
    }
    if(n.indexOf(w)>=0)return 3;
    if(w.length>=4&&d&&d.indexOf(w)>=0)return 2;
    return 0;
  }
  var N={
    stop:function(w){return !!STOPSET[norm(w)];},
    hit:function(o,w){return tier(o,norm(w))>0;},
    rank:function(o,q){
      if(q!==CQ){CACHE={};CQ=q;}
      if(CACHE[o.id]!=null)return CACHE[o.id];
      var t=norm(q).split(/\s+/).filter(function(w){return w&&!STOPSET[w]&&!/^\d+$/.test(w)&&w!=='kreis';}),s=0;
      for(var i=0;i<t.length;i++)s+=tier(o,t[i]);
      return CACHE[o.id]=s;
    },
    // get = d Lade-Funktion vo de Siite, kats = 'gastro,nachtleben'
    load:function(get,kats,cb){
      if(loaded){return;}
      if(cb)waiters.push(cb);
      if(loading)return;loading=true;
      get('locations?select=id,beschreibung,beschreibung_kurz&aktiv=eq.true&kategorie=in.('+kats+')&limit=2000')
        .then(function(rows){(rows||[]).forEach(function(r){DESC[r.id]=norm((r.beschreibung_kurz||'')+' '+(r.beschreibung||''));});
          loaded=true;CACHE={};CQ='';waiters.splice(0).forEach(function(f){try{f();}catch(e){}});})
        .catch(function(e){loading=false;console.warn('Nils',e);});
    }
  };
  window.spNils=N;
})();
