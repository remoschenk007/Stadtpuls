/* NILS v2 · Natural Intelligence Language Search · Stadtpuls (17.12.2026)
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
    {q:['burger'],t:['burger'],c:[193]},
    // ── Schwiizer Chuchi ──
    {q:['schnitz','cordon','paniert','milanes'],t:['schnitzel','cordon bleu','paniert','milanese'],c:[184]},
    {q:['alpler','magron','makkaron','maccaron'],t:['alplermagronen','magronen','makkaroni','maccaroni'],c:[184]},
    {q:['wurst','bratwurs','cervelat','servela','olma','wienerli','schublig'],t:['wurst','cervelat','servelat','schublig','wienerli'],c:[184,195]},
    {q:['capuns','pizokel','bundner','graubund','engadin','gerstensupp'],t:['capuns','pizokel','bundner','graubund','engadin','gerstensuppe'],c:[184]},
    {q:['bircher','muesli','musli','granola','porridge','overnight'],t:['bircher','muesli','musli','granola','porridge'],c:[102]},
    {q:['chas','kase','cheese','fromage','chuechli','kasekuch'],t:['kase','cheese','fromage','chuechli','fondue','raclette'],c:[184]},
    {q:['fondue','fondu','raclette','raclett','rosti','gschnatz','geschnetz','zurcher','zuri-','schwiiz','schweiz','swiss','urchig','traditionell','hausmanns'],t:['fondue','raclette','rosti','geschnetz','gschnatz','zurcher','schweizer','swiss','zunfthaus','gutburgerlich','hausmannskost','traditionelle kuche'],c:[184]},
    {q:['oster','wiener','kaiserschmarr','strudel','gulasch','ungar','knodel'],t:['osterreich','wiener','kaiserschmarr','strudel','gulasch','ungar','knodel'],c:[]},
    // ── Italia ──
    {q:['pizz','piza','pinsa','calzone'],t:['pizz','holzofen','neapolit','napoli','pinsa','calzone'],c:[185]},
    {q:['pasta','spaghett','spaget','nudel','teigwar','lasagn','ravioli','tagliatell','gnocchi','penne','risott','carbonara','bolognes','pesto','tortellin','pappardell'],t:['pasta','spaghett','lasagn','ravioli','tagliatell','gnocchi','risott','teigwar','pinsa','carbonara','bolognes','tortellin','pappardell'],c:[185]},
    {q:['italien','italian','italo','tschingg','antipast','vitello','burrata','ossobuc','saltimbocc'],t:['italien','italian','trattoria','osteria','pizz','pasta','antipast','burrata','vitello','ossobuc','saltimbocc'],c:[185]},
    // ── Asie ──
    {q:['ramen','udon','nudelsupp','pho','noodle','soba'],t:['ramen','udon','nudelsupp','pho ','noodle','nudel','soba'],c:[188]},
    {q:['sushi','sushy','japan','izakaya','sashimi','tempura','yakitori','teriyaki','bento','onigiri','omakase','katsu'],t:['sushi','japan','izakaya','sashimi','maki','tempura','yakitori','teriyaki','bento','onigiri','omakase','katsu'],c:[188]},
    {q:['thai','padthai','tom yum','tomyum'],t:['thai'],c:[188]},
    {q:['chines','china','dim sum','dimsum','dumpling','teigtasch','gyoza','momo','wonton','peking','szechuan','sichuan'],t:['chines','china','dim sum','dumpling','szechuan','sichuan','kanton','gyoza','=momo','=momos','wonton','peking'],c:[188]},
    {q:['bao','baos'],t:['=bao','=baos','bao bun'],c:[188]},
    {q:['korea','kimchi','bibimbap','bulgogi'],t:['korea','kimchi','bibimbap','bulgogi'],c:[188]},
    {q:['vietnam','banh','bun bo'],t:['vietnam','banh','pho '],c:[188]},
    {q:['asia','asiat','wok'],t:['asia','asiat','wok','thai','japan','chines','korea','vietnam'],c:[188]},
    {q:['indisch','india','curry','tandoori','naan','dal','biryani','samosa','masala','tikka'],t:['indisch','india','indien','curry','tandoori','naan','masala','biryani','samosa','tikka'],c:[415]},
    // ── Amerika ──
    {q:['pomm','fritt','frites','fries'],t:['pommes','frites','fries','fritten'],c:[193]},
    {q:['chicken','poulet','huhn','hahn','gugger','wings','gockel','hendl'],t:['chicken','poulet','huhn','hahn','wings','hendl','gockel'],c:[195]},
    {q:['ameri','bbq','barbecue','smoke','pulled'],t:['ameri','bbq','barbecue','smoke','burger','ribs','pulled'],c:[193,195]},
    {q:['mexi','taco','burrito','nacho','quesadill','guacamol','enchilad','fajita'],t:['mexi','taco','burrito','nacho','quesadill','tex-mex','guacamol','enchilad','fajita'],c:[190]},
    {q:['peru','ceviche','sudamerik','latin','argentin','brasil','brazil','kolumb','venezol','arepa','empanad','churrasc'],t:['peru','ceviche','sudamerik','latin','argentin','brasil','brazil','kolumb','venezol','arepa','empanad','churrasc'],c:[]},
    // ── Rest vo de Wält ──
    {q:['falafel','hummus','kebab','kebap','doner','libanes','orient','levant','persisch','turk','mezze','meze','shawarma','schawarma','baklava','tabouleh','manakish'],t:['falafel','hummus','kebab','kebap','doner','liban','orient','levant','persi','turk','mezze','meze','syri','israel','shawarma','schawarma','baklava'],c:[189]},
    {q:['athiop','eritre','afrika','africa','injera','senegal','marokk','tajine','couscous'],t:['athiop','eritre','afrika','africa','injera','senegal','marokk','tajine','couscous'],c:[415]},
    {q:['georgi','khachapuri','ukrain','russisch','polnisch','pierogi','balkan','cevap','burek','borek'],t:['georgi','khachapuri','ukrain','russisch','polnisch','pierogi','balkan','cevap','burek','borek'],c:[415]},
    {q:['portug','bacalhau','nata'],t:['portug','bacalhau','pastel de nata'],c:[191]},
    {q:['tapas','paella','spani','spain','pintxo'],t:['tapas','paella','spani','spain','pintxo'],c:[186]},
    {q:['franz','french','bistro','brasserie','crepe','galette','flammkuch','tarte'],t:['franz','french','bistro','brasserie','crepe','galette','flammkuch'],c:[187,192]},
    {q:['griech','greek','gyros','souvlaki','tzatziki'],t:['griech','greek','gyros','souvlaki','tzatziki'],c:[191]},
    {q:['mediterr'],t:['mediterr'],c:[191]},
    // ── Fleisch, Fisch, Vegi ──
    {q:['fleisch','steak','beef','entrecote','rind','grill','metzg','fleischig','carnivor','spare','ribs','tatar','schwein','kalb','lamm','hirsch','wildger','wildsais','rehruck','wagyu'],t:['steak','fleisch','beef','entrecote','rind','grill','bbq','ribs','tatar','metzg','wagyu','braten','kalbs','lamm','hirsch','wildgericht','wildsaison','rehruck'],c:[195]},
    {q:['vegi','veggi','vegetar','fleischlos','gemus','salat'],t:['vegi','veggi','vegetar','vegan','pflanz','plant','gemuse','salat'],c:[197,409]},
    {q:['vegan','pflanz','plant'],t:['vegan','pflanz','plant-based','plant based'],c:[409]},
    {q:['fisch','fish','seafood','meeresfr','muschel','austern','crevett','lachs','calamar','tintenf','hummer','lobster','oktopus','octopus','scampi','gamba','egli','forell'],t:['fisch','fish','seafood','meeresfr','muschel','austern','crevett','lachs','forelle','egli','calamar','tintenf','hummer','lobster','oktopus','octopus','scampi','gamba'],c:[196]},
    {q:['gluten','zoliak','laktos','lactose','allerg'],t:['glutenfrei','gluten-frei','glutenfree','laktosefrei','zoliak','allergen'],c:[]},
    {q:['halal','koscher','kosher'],t:['halal','koscher','kosher'],c:[]},
    {q:['bio','biolog','regional','saison','nachhalt','farm'],t:['bio ','bio-','biolog','regional','saisonal','nachhaltig','farm to table','hofladen'],c:[]},
    // ── Zmorge, Kafi, Süesses ──
    {q:['brunch','fruhstuck','zmorge','zmorg','breakfast','gipfeli','croissant','pancake','eggs','benedict'],t:['brunch','fruhstuck','zmorge','breakfast','gipfeli','croissant','pancake','eggs'],c:[102]},
    {q:['kaffee','kafi','cafe','coffee','espresso','cappuccino','flat white','latte','chai','matcha'],t:['kaffee','kafi','cafe','coffee','espresso','rostere','barista','matcha','chai'],c:[102]},
    {q:['kuchen','torte','dessert','sussi','suss','glace','glacé','gelat','patisser','backer','bakery','zvieri','tiramisu','panna cotta','waffel','schoggi','schokolad','pralin','macaron','cupcake','donut','zimtschneck'],t:['=kuchen','torte','dessert','glace','gelato','patisser','backer','bakery','geback','konditor','sussigkeit','tiramisu','waffel','schoggi','schokolad','pralin','macaron','cupcake','donut','zimtschnecke'],c:[102]},
    {q:['bowl','poke','hawai','healthy','gsund','gesund','smoothie','juice','acai'],t:['bowl','poke','hawai','healthy','gesund','superfood','smoothie','juice','acai'],c:[]},
    {q:['bagel','sandwich','sandwic','panini','wrap','toast','takeaway','imbiss','snack','streetfood','foodtruck'],t:['bagel','sandwich','panini','wrap','takeaway','take away','take-away','imbiss','snack','street food','streetfood','food truck','foodtruck'],c:[]},
    // ── Trinke ──
    {q:['apero','aperitiv','aperitif','apericena','happyhour','spritz','aperol'],t:['apero','aperitiv','aperitif','happy hour','spritz','aperol'],c:[1459,1465]},
    {q:['afterwork','feierabend'],t:['afterwork','after work','after-work','feierabend'],c:[1459]},
    {q:['wein','wine','vino','champagn','prosecco','schaumwein','weinbar'],t:['wein','wine','vino','naturwein','sommelier','champagn','prosecco'],c:[1465]},
    {q:['cocktail','drink','gin','negroni','mixolog','mojito','margarita','whisk','rum','tequila','mezcal','martini'],t:['cocktail','drink','gin tonic',' gin ','mixolog','spritz','whisk','tequila','mezcal','martini','mojito'],c:[1438]},
    {q:['bier','beer','craft','brau','pint','ipa','lager','weizen'],t:['bier','beer','craft','brau','pint','zapf'],c:[1444]},
    // ── Ort & Stimmig ──
    {q:['terrass','draus','garte','outdoor','sunne','sonne','aussicht','rooftop','dach','seeblick','seesicht','fluss','limmat'],t:['terrass','garten','outdoor','draussen','sonne','aussicht','rooftop','dachterrasse','innenhof','seeblick','am see','seesicht','seeufer','limmat','am fluss'],c:[1462]},
    {q:['romant','date','kerze'],t:['romant','kerzen','intim','gemutlich'],c:[]},
    {q:['party','tanz','club','disco','techno','electro','dj'],t:['party','tanz','club','disco','techno','electro',' dj '],c:[]},
    {q:['geburi','geburtstag','gruppe','grupp','firmen','fest','feier','hochzeit','bankett','saal','private','separee'],t:['gruppe','geburtstag','bankett','saal','separee','private dining','hochzeit','firmenanl','feier'],c:[]},
    {q:['spat','late','mitternacht','24h','nachts'],t:['bis spat','late night','mitternacht','24 stunden','durchgehend','bis 2 uhr','bis 3 uhr','bis 4 uhr'],c:[]},
    {q:['sonntag','sunntig'],t:['sonntag'],c:[]},
    {q:['rollstuhl','rollst','barrierefrei'],t:['rollstuhl','barrierefrei'],c:[]},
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
  /* SP_RANK v1 (23.12.2026): «Bekannt für» vo aktive Pro-Lokal zählt wie de Name */
  function isPro(o){var n=new Date();if(o.pro_bis&&new Date(o.pro_bis)>n)return true;return !!(o.boost_tier&&o.boost_until&&new Date(o.boost_until)>n);}
  function spez(o){return (isPro(o)&&Array.isArray(o.pro_spezialitaeten))?norm(o.pro_spezialitaeten.join(' · ')):'';}
  function bkHit(z,w){if(!z||w.length<3)return false;if(z.indexOf(w)>=0)return true;var g=group(w);
    if(g)for(var i=0;i<g.t.length;i++)if(has(z,g.t[i]))return true;return false;}
  function tier(o,w){
    var n=norm(o._s||''),d=txt(o),g=group(w);
    if(n.indexOf(w)>=0)return 3;
    if(bkHit(spez(o),w))return 3;
    if(g){
      for(var i=0;i<g.t.length;i++)if(has(n,g.t[i]))return 3;
      if(d)for(i=0;i<g.t.length;i++)if(has(d,g.t[i]))return 2;
      if(w.length>=4&&d&&d.indexOf(w)>=0)return 2;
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
    bk:function(o,q){var z=spez(o);if(!z)return 0;
      var t=norm(q).split(/\s+/).filter(function(w){return w&&!STOPSET[w]&&!/^\d+$/.test(w)&&w!=='kreis';});
      for(var i=0;i<t.length;i++)if(bkHit(z,t[i]))return 1;return 0;},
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
