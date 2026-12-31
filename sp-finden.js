/* sp-finden.js — SP_FINDEN v14 (31.12.2026): «Was suechsch?» auf der Startseite.
   Sucht in allen Lokalen, Läden und Events, direkt im Browser. Was jemand tippt, wird nirgends hingeschickt.
   Mit Schalter Liste | Karte: 12 Kreise als farbige, einzelne Teile, gezeichnet statt gepunktet. Kein Kartendienst, alles selber gezeichnet.
   Zum Orientieren: See, Limmat, Sihl, Hauptstrassen, Bahnhöfe, Plätze und gezeichnete Wahrzeichen aus /sp-karte.json (© OpenStreetMap), geladen erst mit der Karte.
   Knopf: <button type="button" data-sp-finden>  ·  Daten werden erst beim Öffnen geladen.
   Türschild mit drei Seiten (Offen & zu, Jetzt offen, Jetzt zu): filtert nach den eingetragenen Öffnungszeiten, geht auch getippt («pizza offen»). An Feiertagen schweigt es.
   Direkt verlinkbar: depuls.ch/?q=pizza+kreis+4  ·  Zurück-Taste schliesst die Suche, nach einem Profil ist sie wieder da. */
(function(){
var SU='https://pnynkzrqnfoshojqfqxn.supabase.co/rest/v1/',SK='sb_publishable_T8XzRIhQymVgGn2sqZPdpA_LK0a_iyH';
var PROFIL={gastro:'/gastro-profil.html?id=',nachtleben:'/nachtleben-profil.html?id=',shopping:'/shopping-profil.html?id=',kultur:'/kultur-profil.html?id=',wellness:'/wellness-sport-profil.html?id=',sport:'/wellness-sport-profil.html?id=',gewerbe:'/gewerbe-profil.html?id='};
var KAT={gastro:['Gastro','#ff4a22'],nachtleben:['Nachtlebe','#00e0ff'],shopping:['Shopping','#ffe600'],kultur:['Kultur','#ff8fd0'],wellness:['Beauty','#ff8fd0'],sport:['Sport','#00e0ff'],gewerbe:['Gewerbe','#efe9d8'],event:['Event','#b79bff']};
var SUB={102:'Café',184:'Schweizerisch',185:'Italienisch',186:'Spanisch',187:'Französisch',188:'Asiatisch',189:'Nahost',190:'Mexikanisch',191:'Mediterran',192:'Bistro',193:'American',194:'Gourmet',195:'Grill',196:'Fisch',197:'Vegi',409:'Vegan',415:'World Food',101:'Restaurant',103:'Bar',1438:'Cocktailbar',1441:'Music Bar',1444:'Pub',1447:'Restaurant-Bar',1450:'Hotelbar',1456:'Kulturbar',1459:'After Work',1462:'Outdoor-Bar',1465:'Weinbar',1468:'Quartierbar',127:'Mode',128:'Design',129:'Uhren & Schmuck',130:'Souvenirs',131:'Food & Deli',132:'Markt',418:'Weihnachtsmarkt',416:'Warenhaus',417:'Shopping-Center',1090:'Velo & Sport'};
var EVK={party:'Party',konzert:'Konzert',klassik:'Klassik & Oper',comedy:'Comedy',buehne:'Theater & Show',kunst:'Kunst & Ausstellung',fuehrig:'Führung & Vortrag',kurs:'Kurs & Workshop',food:'Essen & Trinken',sport:'Sport & Gesundheit',familie:'Familie & Kids',freiziit:'Freizeit & Leute'};
/* Was Leute tippen → was in unseren Texten steht. Links genau das Wort, rechts gleichwertige Wörter. */
var SYN=[
['avantgarde avantgard avantgardistisch avant extravagant ausgefallen edgy','avantgard|extravagan|ausgefallen|designer|concept store|unkonvention|einzigartig'],
['mode kleider chleider fashion klamotten outfit','mode|fashion|kleider|boutique|designer|streetwear|denim|jeans|schneider'],
['boutique butik buttique boutiquen','boutique|mode|fashion'],
['schuhe schue schuh sneaker sneakers','schuh|sneaker|shoe'],
['leder lederjacke lederjacken','leder|avery'],
['designer design','design'],
['vintage secondhand brocki brockenhaus gebraucht','vintage|second hand|secondhand|brocki|brocken|flohmarkt|antik'],
['schmuck ring ringe kette juwelier uhr uhren','schmuck|juwel|bijou|uhren|goldschmied'],
['pizza pizzas pizzeria','pizz'],['pasta teigwaren','pasta|italienisch'],
['italiener italienisch italiano italie italien','italien|trattoria|ristorante'],
['burger burgers hamburger','burger|american'],['sushi japaner japanisch ramen','sushi|japan|ramen'],
['asiate asiatisch chinese thai chinesisch vietnamesisch','asiat|thai|china|chines|vietnam|korea'],
['inder indisch curry','indisch|indien|curry'],['fondue raclette chäs käse schweizer schwiizer','fondue|raclette|schweizerisch|käse'],
['fleisch steak grill','steak|grill|fleisch'],['fisch fische meeresfrüchte','fisch|meeresfrücht|seafood'],
['vegan vegi vegetarisch','vegan|vegi|vegetar'],['kebab döner falafel libanesisch','kebab|döner|falafel|nahost|liban|orient'],
['mexikaner tacos taco','mexik|taco'],['spanier tapas','spanisch|tapas'],
['cafe café kafi kaffee kaffi coffee cappuccino','café|kaffee|coffee|kafi|rösterei'],
['zmorge frühstück brunch','brunch|frühstück|zmorge'],['glace gelato eis gelateria','glace|gelat|eis '],['kuchen torte dessert konditorei bäckerei beck brot gipfeli','konditor|confiser|bäcker|bakery|kuchen|torte|patisser'],
['bar bars drinks drink cocktail cocktails apero apéro','bar|cocktail|drinks|apéro'],['wein vino weinbar','wein|vino|enothek'],['bier pub beer','bier|pub|brauerei'],
['club clubs tanzen disco party usgang ausgang feiern','club|party|disco|techno'],['jazz livemusik live konzert konzerte musik musig','jazz|konzert|live-mus|livemus|musik'],
['museum museen','museum|museen'],['galerie kunst ausstellung','galerie|kunst|ausstellung|gallery'],['kino film filme','kino|film|cinema'],['theater bühne','theater|bühne'],
['coiffeur frisör friseur haare haarschnitt barbier','coiffeur|friseur|frisör|haarsalon|barber|haar'],['nägel nagelstudio maniküre nails','nagel|nails|nägel|manicure|maniküre'],['massage wellness spa sauna','massage|spa|sauna|wellness|hammam'],['fitness gym yoga sport','fitness|gym|yoga|pilates|sport'],
['kinder familie chind kids','kinder|famili|kids'],['geschenk gschänk geschenke','geschenk|souvenir|concept store|papeterie'],['buch bücher büecher bücherladen','buch|bücher|books'],['velo fahrrad bike','velo|bike|fahrrad'],['blumen bluemen florist','blume|florist'],['romantisch date','romantisch|candle|gourmet|weinbar'],['see seeblick','am see|seeblick|zürichsee|seeufer'],['rooftop dachterrasse aussicht','rooftop|dachterrasse|aussicht|roof']];
var QU={altstadt:1,niederdorf:1,dörfli:1,bahnhofstrasse:1,enge:2,wollishofen:2,leimbach:2,wiedikon:3,wiedike:3,friesenberg:3,aussersihl:4,langstrasse:4,langstrass:4,hard:4,industriequartier:5,'zürich-west':5,escherwyss:5,unterstrass:6,oberstrass:6,fluntern:7,hottingen:7,hirslanden:7,witikon:7,seefeld:8,riesbach:8,mühlebach:8,altstetten:9,albisrieden:9,höngg:10,wipkingen:10,oerlikon:11,affoltern:11,seebach:11,schwamendingen:12};
var STOP=/^(ich|i|suche|suech|suechsch|möchte|will|wett|gern|gerne|ein|eine|einen|en|es|e|der|die|das|dä|di|de|d|in|im|i|am|an|bei|bi|und|oder|mit|für|zum|zur|zu|nach|kreis|chreis|zürich|züri|zueri|zurich|gute|guten|guter|gutes|guet|gueti|beste|bester|wo|gibt|gits|es|hat|hät|etwas|öppis|laden|lade|geschäft|usw|jetzt|jetz)$/;
var ART={alle:'',sport:'',kultur:'',gastro:'',shopping:'',nachtleben:'',wellness:'',walking:'Spaziergang',cycling:'Velotour',golf:'Golf',sailing:'Segeln',cafe:'Café',markt:'Markt',uhren:'Uhren & Schmuck',laden:'Laden'};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';';});};
var fold=function(s){return String(s||'').toLowerCase().replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’'`´]/g,'');};
SYN=SYN.map(function(x){return [fold(x[0]).split(' '),x[1].split('|').map(fold)];});var Q2={};Object.keys(QU).forEach(function(k){Q2[fold(k)]=QU[k];});
function lev1(a,b){if(a===b)return true;var n=a.length,m=b.length;if(Math.abs(n-m)>1)return false;var i=0;while(i<n&&i<m&&a[i]===b[i])i++;if(n===m)return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));return n>m?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1);}

/* Kundenlogo: locations.sponsor.logo (https-Adresse, Format 3:2). Zeigt nur, solange bezahlt ist.
   rg 2 = Partner vom Kreis (klebt immer im Kreis), rg 1 = Pro (klebt am eigenen Ort) */
function rang(l){var n=Date.now(),g=function(x){return x&&new Date(x).getTime()>n;};return l.boost_tier==='premium'&&g(l.boost_until)?2:g(l.pro_bis)||(l.boost_tier&&g(l.boost_until))?1:0;}
/* Stufe: 0 Gratis, 1 Pro, 2 Featured, 3 Boost, 4 Sponsor. Zählt nur, solange bezahlt ist. */
function stufe(l){var g=function(x){return x&&new Date(x).getTime()>Date.now();};return l.boost_tier&&g(l.boost_until)?({premium:4,boost:3}[l.boost_tier]||2):g(l.pro_bis)?1:0;}
function fuer(l){var a=l.pro_spezialitaeten;if(typeof a==='string'){try{a=JSON.parse(a);}catch(e){a=[];}}return stufe(l)&&Array.isArray(a)?a.filter(function(x){return typeof x==='string'&&x.trim();}).slice(0,6):[];}
function logo(l){var d=l.sponsor;if(typeof d==='string'){try{d=JSON.parse(d);}catch(e){d=null;}}var u=d&&d.logo;return rang(l)&&typeof u==='string'&&/^https:\/\/[^\s"'()<>]+$/.test(u)?u:rang(l)===2?namensschild(l.name):'';}
/* Sponsor ohne Logo: sein Name als Schild, bis das echte Logo da ist */
function namensschild(n){var W=String(n||'').split(/\s+/).filter(Boolean),Z=[];W.forEach(function(w){var i=Z.length-1;if(i>=0&&(Z[i]+' '+w).length<=11)Z[i]+=' '+w;else Z.push(w);});Z=Z.slice(0,3);
  var g=Math.min(76,490/Math.max.apply(null,Z.map(function(z){return z.length;})),210/Z.length),y=100-(Z.length-1)*g*.55;
  return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200" width="300" height="200"><rect width="300" height="200" fill="#ffffff"/>'+Z.map(function(z,i){return '<text x="150" y="'+(y+i*g*1.1)+'" font-family="Georgia,Times New Roman,serif" font-size="'+g.toFixed(0)+'" text-anchor="middle" dominant-baseline="central" fill="#0b0a10">'+esc(z)+'</text>';}).join('')+'</svg>');}
/* ── Offen? ── Zeiten stehen so in der Datenbank: ["Mo,Tu,We 11:30:00-14:00:00", …] ── */
var DK=['Su','Mo','Tu','We','Th','Fr','Sa'],DT=['So','Mo','Di','Mi','Do','Fr','Sa'];
function zuri(){return new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Zurich'}));}
function feier(){return window.spFT?window.spFT():'';}
function zeiten(l){var a=l.oeffnungszeiten,R=[],t=fold(l.name+' '+(l.subkategorie||'')),n=zuri(),tag=(n.getMonth()+1)*100+n.getDate();
  /* Saison: Weihnachtsmärkte und Kunsteisbahnen haben das ganze Jahr Zeiten eingetragen */
  if(/weihnacht|wienacht|christkind/.test(t)&&(tag<1115||tag>1223)||/eisbahn/.test(t)&&tag>331&&tag<1001)return R;
  if(typeof a==='string'){try{a=JSON.parse(a);}catch(e){a=[a];}}if(!Array.isArray(a))return R;
  a.forEach(function(x){var m=/^([A-Za-z,]+)\s+(\d{1,2}):(\d{2})(?::\d{2})?-(\d{1,2}):(\d{2})/.exec(String(x));if(!m)return;var v=m[2]*60+ +m[3],b=m[4]*60+ +m[5];if(b<=v)b+=1440;
    m[1].split(',').forEach(function(d){var i=DK.indexOf(d);if(i>=0)R.push([i*1440+v,i*1440+b]);});});
  return R;}
/* Nur auf Termin: locations.sponsor.termin = true und keine Zeiten eingetragen */
function termin(l){var d=l.sponsor;if(typeof d==='string'){try{d=JSON.parse(d);}catch(e){d=null;}}return !!(d&&d.termin===true)&&!zeiten(l).length;}
function zahl(L,an){var t=an===1?L.filter(function(o){return o.tm;}).length:0,n=L.length-t;return [n,(n===1?' hat':' haben')+(an===2?' jetzt zu':' jetzt offen')+(t?', '+t+' auf Termin':'')];}
function uhr(m){m=Math.round(m)%1440;return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2);}
/* null = keine Zeiten. o: offen, r: Minuten bis zum Schliessen oder Öffnen, t: Text */
function stand(o){
  if(!o.oz||!o.oz.length)return null;var n=zuri(),W=10080,j=n.getDay()*1440+n.getHours()*60+n.getMinutes(),bis=-1,auf=W,g=true;
  o.oz.forEach(function(z){[0,W].forEach(function(p){if(j+p>=z[0]&&j+p<z[1])bis=Math.max(bis,z[1]-p);});});
  if(bis>=0){while(g&&bis-j<1440){g=false;o.oz.forEach(function(z){[-W,0,W].forEach(function(p){if(z[0]+p<=bis&&z[1]+p>bis){bis=z[1]+p;g=true;}});});}
    var rest=bis-j;return {o:true,r:rest,t:rest>=1440?'Offen, rund um die Uhr':rest<=30?'Schliesst um '+uhr(bis):'Offen bis '+uhr(bis+(bis%1440===1439?1:0))};}
  o.oz.forEach(function(z){var d=(z[0]-j+W)%W;if(d<auf)auf=d;});
  var tg=Math.floor((j+auf)/1440)-n.getDay();
  var fd=new Date(n);fd.setDate(fd.getDate()+tg);var ft=window.spFTof?window.spFTof(fd):'';if(ft)return {o:false,r:auf,t:(tg===1?'Morgen ist '+ft:ft)+': Zeiten prüfen'};
  return {o:false,r:auf,t:'Öffnet '+(tg===0?'um':tg===1?'morgen um':DT[Math.floor((j+auf)/1440)%7]+' um')+' '+uhr(j+auf)};}
var OFFEN=0,SEITE=['Offen<br>&amp; zu','Jetzt<br>offen','Jetzt<br>zu'];/* 0 = alles, 1 = nur offen, 2 = nur zu. Das Schild sagt immer, was man gerade sieht. */
function dreh(z){if(+E.o.getAttribute('data-z')===z)return;E.o.setAttribute('data-z',z);var neu=function(){E.o.className='fi-tu z'+z;E.o.innerHTML='<span>'+SEITE[z]+'</span>';E.o.setAttribute('aria-label','Zeigt: '+['Offen und zu','Jetzt offen','Jetzt zu'][z]+'. Tippen zum Umdrehen.');};if(STILL||!E.o.animate||E.o.hidden)return neu();
  E.o.animate([{transform:'rotate(-3deg) rotateY(0)'},{transform:'rotate(3deg) rotateY(90deg)'}],{duration:170,easing:'ease-in'}).onfinish=function(){neu();E.o.animate([{transform:'rotate(3deg) rotateY(-90deg)'},{transform:'rotate(-7deg) rotateY(0)',offset:.55},{transform:'rotate(-3deg) rotateY(0)'}],{duration:380,easing:'ease-out'});};}
/* Suche mit Türschild: nur was jetzt offen hat. Hat nichts offen, kommt, was als Nächstes öffnet. */
function treffer(v){
  var r=v.length>1?suche(v):{w:[],kr:0,L:[]};r.an=feier()?0:r.off?1:OFFEN;
  if(r.an){if(!r.w.length&&!r.kr)r.L=DATEN;
    var A=r.L.filter(function(o){var z=stand(o);return z&&z.o;}),TM=r.an===1?r.L.filter(function(o){return o.tm;}):[];
    if(r.an===2){A=r.L.map(function(o){return [o,stand(o)];}).filter(function(x){return x[1]&&!x[1].o;}).sort(function(a,b){return a[1].r-b[1].r;}).map(function(x){return x[0];});if(A.length)r.L=A;else r.wach=true;}
    else if(A.length){r.L=A;if(!r.w.length){var zs=ZEIT[jetztzeit()][4].split(' '),tag=heute(),wert=function(o){if(o.wt!==tag){var h=7,x=tag+o.T;for(var i=0;i<x.length;i++)h=(h*31+x.charCodeAt(i))%999983;o.wt=tag;o.wz=h/999983;}return (zs.indexOf(was(o))>=0?4:0)+(o.lg?2:0)+(o.img?1:0)+o.wz;};/* jeden Tag eine andere Reihenfolge, niemand steht immer zuoberst */r.L=A.slice().sort(function(a,b){return wert(b)-wert(a);});}r.L=r.L.concat(TM);}
    else {r.bald=r.L.length>0;r.L=TM.concat(r.L.map(function(o){return [o,stand(o)];}).filter(function(x){return x[1];}).sort(function(a,b){return a[1].r-b[1].r;}).map(function(x){return x[0];}));r.ter=TM.length;}}
  return r;}
/* ── Daten ── */
var KR={1:["M480 539L479 545L482 552L487 555L507 564L528 596L533 600L540 601L556 595L569 576L571 564L566 554L573 540L574 535L567 509L562 503L555 500L548 491L544 488L538 488L535 483L530 480L523 479L515 483L510 495L488 520Z",531,532,39,[477, 486, 619, 669],"#ff4a22",531,532,24,34,1.5],2:["M319 921L324 927L333 929L351 923L371 920L380 915L389 916L402 913L412 906L421 906L430 902L435 897L438 890L452 888L463 881L472 873L477 864L497 860L501 857L531 822L580 785L584 780L586 774L584 768L530 688L530 607L509 571L503 566L488 562L471 568L465 566L460 567L454 571L436 592L433 614L443 680L432 692L408 702L401 709L400 722L409 751L399 759L389 760L380 757L365 755L360 757L343 769L330 787L326 800L327 810L323 822L325 834L320 842L318 847L318 863L324 880L319 895L317 915Z",485,759,77,[313, 627, 581, 994],"#b79bff",486,759,-4,65,1],3:["M234 665L237 671L247 681L250 690L258 698L266 702L276 719L286 726L302 744L304 755L302 762L302 767L307 782L312 787L318 789L326 787L348 762L361 752L383 754L389 756L396 754L401 750L403 743L395 712L402 701L429 689L435 685L438 680L438 675L430 601L435 586L448 572L450 567L448 560L412 518L398 513L338 477L333 475L326 477L313 490L311 498L313 504L327 525L328 527L311 551L291 567L283 589L283 599L250 616L233 639L230 647Z",354,638,80,[196, 514, 415, 828],"#ff8fd0",353,637,-34,39,1],4:["M339 433L337 438L338 443L344 452L337 463L337 468L340 474L398 509L414 515L446 552L451 556L462 557L470 552L480 529L505 494L505 485L499 478L472 467L462 467L457 460L445 453L381 429L374 424L369 417L365 414L352 410L344 413L340 416L338 421Z",452,503,37,[276, 391, 494, 582],"#00e0ff",452,503,-27,9,1.3],5:["M329 379L328 388L332 396L344 405L360 410L369 409L377 421L383 426L445 451L461 458L466 462L497 474L506 474L512 467L513 459L510 452L454 402L438 391L373 366L346 364L342 367L338 372L333 374Z",421,413,27,[292, 324, 543, 473],"#ffe600",406,407,-8,-25,1.35],6:["M485 263L478 262L469 264L464 269L463 276L464 281L470 287L474 295L475 304L481 319L480 329L484 343L483 354L483 359L502 389L502 415L495 424L495 433L498 438L519 455L526 470L530 474L537 476L543 480L548 481L553 490L558 494L567 495L573 494L580 488L583 481L582 474L574 464L574 462L591 448L606 424L616 421L629 408L639 411L647 408L661 393L663 388L663 381L660 377L623 337L619 334L611 333L594 336L587 325L581 322L573 323L562 331L553 325L542 325L540 313L521 295L520 286L511 276L507 273L500 272Z",560,389,58,[520, 251, 736, 503],"#b79bff",560,388,64,-1,1.08],7:["M578 565L578 582L581 587L608 597L627 615L631 625L638 631L643 633L655 632L664 638L675 639L683 644L692 644L702 653L705 662L709 666L720 669L729 677L738 677L748 684L760 686L771 683L780 684L787 682L804 693L824 694L837 698L845 694L859 679L886 680L898 673L906 674L915 672L940 678L946 675L950 668L950 659L943 650L946 639L943 630L933 623L908 620L911 603L910 590L908 584L901 579L874 573L864 564L849 546L842 540L836 530L823 520L821 514L817 509L818 502L813 485L789 460L785 453L777 449L777 447L782 442L784 437L783 432L781 427L759 414L753 414L740 417L737 406L731 398L725 395L719 394L704 399L678 390L671 391L655 403L642 421L634 417L627 417L623 419L618 424L611 426L607 429L595 450L588 455L585 460L584 468L590 480L579 494L573 499L570 505L571 511L579 537L573 547L572 552L574 559Z",694,524,112,[650, 427, 1030, 734],"#ff8fd0",694,524,80,36,1],8:["M562 594L540 604L535 612L533 685L535 690L586 764L590 768L597 770L603 768L655 730L660 728L667 728L675 725L681 727L688 727L712 716L723 715L738 702L740 694L737 686L726 681L718 673L709 671L691 650L685 648L676 649L671 644L661 642L652 636L639 636L629 627L626 618L622 614L602 599L594 597L584 590L571 588L566 590Z",608,688,61,[581, 663, 805, 859],"#ffe600",608,689,54,83,1.08],9:["M90 464L83 477L83 483L84 488L88 491L92 493L105 495L142 523L147 524L157 522L159 523L160 534L155 544L133 560L130 564L129 569L133 579L155 596L160 614L162 618L171 623L189 626L194 626L202 623L222 633L227 634L231 633L236 630L248 613L276 599L283 581L282 571L284 567L309 549L321 531L322 526L321 521L304 497L332 463L334 458L334 453L332 448L327 443L328 434L325 427L300 414L299 412L306 395L305 384L314 382L320 378L326 366L327 361L326 356L312 341L299 334L283 331L258 335L244 332L221 304L206 296L200 295L149 301L144 307L142 314L143 320L148 326L147 333L148 338L154 344L175 352L176 354L174 360L167 371L156 369L148 373L144 379L142 395L134 395L128 397L112 414L106 432L96 445L95 452L98 460Z",216,451,92,[8, 293, 259, 631],"#ffffff",215,451,-75,-3,1],10:["M160 226L168 230L177 228L195 231L191 243L193 248L196 253L196 276L200 283L201 289L206 295L221 301L244 328L255 332L282 328L301 331L313 337L337 359L385 365L446 392L480 421L485 422L490 421L496 416L498 410L498 390L479 358L480 347L476 329L477 318L468 292L454 276L444 272L438 262L428 253L406 241L390 242L375 235L349 234L332 225L321 226L311 202L293 190L276 172L267 169L261 163L248 158L238 158L227 155L222 156L216 160L201 164L197 167L194 173L161 192L159 196L158 204L154 210L153 215L155 221Z",261,249,65,[26, 43, 371, 310],"#ff4a22",260,249,-127,-113,1],11:["M264 149L264 156L267 162L272 167L283 170L286 178L295 188L315 201L321 213L330 217L347 229L351 231L376 233L391 239L404 238L440 257L449 255L458 247L464 249L501 269L511 271L527 289L528 296L531 300L549 317L558 321L563 322L568 321L585 307L592 307L597 305L600 301L602 294L609 283L616 276L617 213L631 204L634 199L635 193L632 186L628 182L593 164L608 139L609 127L601 96L598 92L593 88L565 83L551 78L545 79L539 83L529 82L521 85L505 83L486 74L477 74L470 78L455 73L446 76L440 84L411 79L400 83L392 82L379 87L328 61L320 60L290 72L243 85L236 90L234 99L236 107L238 111L242 115L263 124L263 133L267 140Z",505,171,88,[218, -31, 618, 232],"#00e0ff",505,171,-16,-91,1],12:["M607 310L605 317L608 325L613 329L623 333L673 385L702 396L707 396L715 393L722 386L733 393L739 393L746 390L751 383L766 377L771 372L773 365L771 356L772 354L788 345L798 344L804 339L808 317L805 311L800 306L808 286L808 281L806 275L800 270L692 237L689 231L696 219L695 189L693 184L689 181L681 179L671 184L662 199L628 211L622 216L621 222L619 281L613 289L613 301Z",706,316,72,[661, 139, 863, 356],"#ffe600",705,316,56,-40,1]};
var DATEN=null,LADE=null;
function hole(p){return fetch(SU+p,{headers:{apikey:SK,Authorization:'Bearer '+SK}}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();});}
function alleLokale(ab,liste){return hole('locations?select=id,name,kategorie,subkategorie,zt_subkategorie_id,kreis,lat,lng,adresse,bild_url,beschreibung_kurz,oeffnungszeiten,pro_spezialitaeten,pro_bis,boost_tier,boost_until,sponsor&aktiv=eq.true&kategorie=in.('+Object.keys(PROFIL).join(',')+')&order=id&limit=1000&offset='+ab).then(function(d){liste=liste.concat(d);return d.length===1000?alleLokale(ab+1000,liste):liste;});}
function heute(){return new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Zurich'});}
function lade(){
  if(LADE)return LADE;
  var j=function(u){return fetch(u).then(function(r){return r.ok?r.json():{};}).catch(function(){return {};});};
  LADE=(window.SP_FINDEN_DATEN?Promise.resolve(window.SP_FINDEN_DATEN):Promise.all([alleLokale(0,[]),j('/events-data.json'),window.SP_LOCATION_LINKS||j('/location-links.json')]).then(function(r){return {lokale:r[0],events:r[1].events||[],links:r[2]};}))
  .then(function(d){
    var h=heute();
    DATEN=d.lokale.filter(function(l){return l.kreis||l.u||(d.links||{})[l.id];}).map(function(l){var art=l.art||SUB[l.zt_subkategorie_id]||l.subkategorie||'',sp0=art.toLowerCase(),sp=l.pro_spezialitaeten?JSON.stringify(l.pro_spezialitaeten):'';
      if(sp0 in ART)art=ART[sp0];art=art.charAt(0).toUpperCase()+art.slice(1);
      return fertig({t:l.name,k:l.kategorie,art:art,kr:l.kreis,ort:l.adresse,oz:zeiten(l),tm:termin(l),la:+l.lat,ln:+l.lng,img:l.bild_url,lg:logo(l),rg:rang(l),st:stufe(l),bf:fuer(l),u:l.u||(d.links||{})[l.id]||(PROFIL[l.kategorie]||PROFIL.gastro)+encodeURIComponent(l.id),b:(l.beschreibung_kurz||'')+' '+(l.subkategorie||'')+' '+sp});})
     .concat(d.events.filter(function(e){return e.datum_start>=h;}).map(function(e){return fertig({t:e.titel,k:'event',art:EVK[e.sp_kat]||'Event',kr:e.kreis,ort:e.venue_name,img:e.bild_url,u:e.u||'/event-profil.html?id='+encodeURIComponent(e.id),d:e.datum_start,z:e.uhrzeit_start,b:e.venue_name||''});}));
    /* Punkte: Lokale haben eine genaue Lage, Events bekommen die Lage ihres Lokals */
    var V={};DATEN.forEach(function(o){if(o.k!=='event'&&o.la>47&&o.ln>8&&KR[o.kr]){var q=KR[o.kr];o.lx=q[6]+((o.ln-8.44)*5208.33-q[6])*.92;o.ly=q[7]+((47.442-o.la)*7692-q[7])*.92;V[o.T]=o;}});
    var N=Object.keys(V).filter(function(k){return k.trim().length>5;});
    DATEN.forEach(function(o){if(o.k!=='event'||!o.ort)return;var v=' '+fold(o.ort).replace(/[^a-z0-9]+/g,' ').trim()+' ',a=V[v];if(!a){var n=N.filter(function(k){return (v.indexOf(k)>=0||(v.trim().length>5&&k.indexOf(v)>=0))&&(!o.kr||+V[k].kr===+o.kr);})[0];a=n&&V[n];}if(a&&(!o.kr||+o.kr===+a.kr)){o.lx=a.lx;o.ly=a.ly;o.kr=o.kr||a.kr;}});
    DATEN.forEach(function(o){if(!o.lx)return;var q=KR[o.kr];o.x=q[6]+q[8]+(o.lx-q[6])*q[10];o.y=q[7]+q[9]+(o.ly-q[7])*q[10];});
    return DATEN;
  }).catch(function(e){LADE=null;throw e;});
  return LADE;
}
function fertig(o){o.T=' '+fold(o.t).replace(/[^a-z0-9]+/g,' ')+' ';o.A=' '+fold(o.art)+' ';o.B=' '+fold(o.b)+' '+fold(o.ort)+' '+(KAT[o.k]?fold(KAT[o.k][0]):'')+' ';o.W=o.T.trim().split(' ');return o;}

/* ── Suchen ── */
function suche(txt,ohneKreis){
  var s=fold(txt).replace(/[^a-z0-9&\- ]+/g,' ').replace(/\s+/g,' ').trim(),off=/(^| )(offen|offe|geoffnet)( |$)/.test(s),kr=0;if(off)s=s.split(' ').filter(function(w){return !/^(offen|offe|geoffnet|jetzt|jetz|grad|gerade|noch|no|momentan|hat|haben)$/.test(w);}).join(' ');
  var m=/(?:^| )(?:kreis|chreis|k) ?(1[0-2]|[1-9])(?= |$)/.exec(s);
  if(m){kr=+m[1];s=s.replace(m[0],' ').trim();}
  var W=s.split(' ').filter(function(w){if(!w)return false;if(!kr&&Q2[w]){kr=Q2[w];return false;}return !STOP.test(w);});
  if(!W.length&&!kr)return {w:[],kr:0,L:[],off:off};
  var wunsch=kr;if(ohneKreis)kr=0;
  var ganz=' '+s+' ',ws=W.map(function(w){var syn=[];SYN.forEach(function(x){if(x[0].some(function(y){return y===w||(w.length>3&&y.length>4&&lev1(y,w));}))syn=syn.concat(x[1]);});return {w:w,syn:syn};});
  var R=[],art=ws.length&&ws.every(function(x){return x.syn.length||DATEN.some(function(o){return x.w.length>2&&o.A.indexOf(' '+x.w)>=0;});});
  DATEN.forEach(function(o){
    if(kr&&+o.kr!==kr)return;
    var p=0,n=0,H=[],BF=0;
    ws.forEach(function(x,i){var w=x.w,q=0;
      if(o.T.indexOf(' '+w+' ')>=0)q=12;else if(o.T.indexOf(' '+w)>=0)q=9;else if(w.length>3&&o.T.indexOf(w)>=0)q=6;
      else if(w.length>4&&o.W.some(function(y){return y.length>3&&lev1(w,y);}))q=5;
      if(w.length>2){if(o.A.indexOf(' '+w)>=0)q=Math.max(q,7);if(o.B.indexOf(' '+w)>=0)q=Math.max(q,4);}
      x.syn.forEach(function(y){if(o.A.indexOf(y)>=0)q=Math.max(q,7);else if(o.T.indexOf(' '+y)>=0)q=Math.max(q,6);else if(o.B.indexOf(' '+y)>=0)q=Math.max(q,3);});
      /* «Bekannt für» gilt wie die Art des Lokals: «Schmuck» findet auch «Silberschmuck» */
      if(q<7&&o.bf&&o.bf.some(function(b){var f=' '+fold(b);return f.indexOf(' '+w)>=0||w.length>4&&f.indexOf(w)>=0;})){q=7;BF=1;}
      if(q)n++;H[i]=q;p+=q;});
    if(ws.length&&!n)return;
    if(ws.length&&ganz.trim().length>2&&o.T.indexOf(ganz)>=0)p+=15;
    if(ws.length>1&&n===ws.length)p+=8;
    if(o.img)p+=.5;if(o.k==='event')p-=1;
    var bf=o.bf&&ws.length&&o.bf.some(function(b){var f=' '+fold(b);return ws.every(function(x){return f.indexOf(' '+x.w)>=0||x.w.length>4&&f.indexOf(x.w)>=0;});});
    /* Zuerst kommt, was passt. Bei gleich gutem Treffer kommen die Zahlenden zuerst. Wer einen Namen sucht, findet zuerst diesen Namen. */
    var name=ws.length&&(o.T.trim()===s||!art&&o.T.indexOf(' '+s)>=0),gut=!ws.length||bf||BF&&n===ws.length||H.every(function(h,i){return h>=7&&(o.A.indexOf(' '+ws[i].w)>=0||ws[i].syn.some(function(y){return o.A.indexOf(y)>=0;}));});
    R.push({o:o,p:p,n:n,H:H,a:name?9:gut?o.st||0:0});
  });
  var voll=R.filter(function(r){return r.n===ws.length;}),L=voll.length?voll:R;
  L.sort(function(a,b){return b.n-a.n||b.a-a.a||b.p-a.p||(a.o.d||'').localeCompare(b.o.d||'')||a.o.t.localeCompare(b.o.t,'de');});
  var da={};L=L.filter(function(r){var k=r.o.T+r.o.k;if(da[k])return false;return da[k]=1;});
  if(!L.length&&kr&&ws.length){var a=suche(txt,true);if(a.L.length){a.weg=wunsch;a.off=off;return a;}}
  /* «Café Bar Pizza»: nichts hat alles zusammen, also abwechselnd von jedem Wort das Beste */
  if(!voll.length&&ws.length>1&&L.length){var Z=ws.map(function(x,i){return L.filter(function(r){return r.H[i];}).sort(function(a,b){return b.H[i]-a.H[i]||b.p-a.p;});}).filter(function(z){return z.length;}).sort(function(a,b){return a.length-b.length;}),M=[],D={},g=true;
    for(var i=0;g;i++){g=false;Z.forEach(function(z){while(z.length&&D[z[0].o.u])z.shift();if(z.length){g=true;D[z[0].o.u]=1;M.push(z.shift());}});}L=M;}
  return {w:W,kr:kr,L:L.map(function(r){return r.o;}),teil:!voll.length&&L.length>0,off:off};
}
window.spFinden={suche:suche,lade:lade,stand:stand,zeiten:zeiten};

/* ── Zeichnungen, gleicher Strich wie bei Tuuschi. .f = Farbe, .b = schwarz ── */
var B={
pizza:'<path class="f" d="M32 60L7 17c14-11 36-11 50 0z"/><path d="M10 23c13-9 31-9 44 0"/><circle class="b" cx="25" cy="30" r="3.500"/><circle class="b" cx="39" cy="31" r="3.500"/><circle class="b" cx="32" cy="43" r="3.500"/>',
kafi:'<path class="f" d="M8 25h38v17c0 9-6 14-13 14H21c-7 0-13-5-13-14z"/><path d="M46 29h5c9 0 9 15 0 15h-6M19 5c-5 5 5 7 0 13M33 5c-5 5 5 7 0 13"/>',
drink:'<path class="f" d="M12 18h40L32 40z"/><path d="M6 12h52L32 40zM32 40v18M20 58h24M40 26L54 4"/><circle class="b" cx="31" cy="24" r="4"/>',
bier:'<path class="f" d="M10 22h32v35H10z"/><path d="M42 29h8c6 0 6 18 0 18h-8M20 32v16M31 32v16"/><path d="M8 22c-6-9 4-15 9-11 4-8 15-7 17 0 8-3 15 5 9 11z" fill="#fff"/>',
wein:'<path d="M18 5h28c4 20-3 32-14 32S14 25 18 5zM32 37v20M20 58h24"/><path class="f" d="M17 17h30c0 13-6 20-15 20S17 30 17 17z"/>',
burger:'<path class="f" d="M7 26C7 4 57 4 57 26z"/><path d="M6 34c6-5 9 5 15 0s9 5 15 0 9 5 15 0 5 1 7 0"/><path class="b" d="M8 40h48v5H8z"/><path class="f" d="M7 49h50c0 7-4 9-9 9H16c-5 0-9-2-9-9z"/><path d="M23 16h.1M34 14h.1M44 18h.1"/>',
sushi:'<path d="M10 20v24c0 8 44 8 44 0V20" fill="#0b0a10"/><ellipse cx="32" cy="20" rx="22" ry="11" fill="#fff"/><ellipse class="f" cx="32" cy="20" rx="10" ry="5"/>',
glace:'<path class="f" d="M16 28c-8-26 40-26 32 0z"/><path d="M14 28h36L32 60zM21 40l13-12M27 50l17-20M43 40L30 28"/><circle class="b" cx="35" cy="6" r="3"/>',
nudel:'<path class="f" d="M5 31h54c0 14-9 25-19 27H24C14 56 5 45 5 31z"/><path d="M15 31c0-9 8-9 8 0 0-9 9-9 9 0 0-9 9-9 9 0M34 22L56 5M40 24L60 11"/>',fondue:'<path class="f" d="M8 27h36v12c0 8-6 13-13 13H21c-7 0-13-5-13-13z"/><path d="M44 32h15M6 27h40M18 52l-4 8M34 52l4 8M22 27L33 5M31 27L45 9"/><path class="b" d="M30 3h7v7h-7z"/>',fisch:'<path class="f" d="M4 33c10-20 32-20 42-2l13-12v28L46 35C36 53 14 51 4 33z"/><path d="M28 23c5 6 5 14 0 20"/><circle class="b" cx="16" cy="30" r="2.500"/>',ruebli:'<path class="f" d="M7 58C10 38 22 20 32 20c8 0 13 6 12 13C42 44 24 55 7 58z"/><path d="M42 23C40 12 46 6 52 5M43 24c8-8 14-8 18-5M27 30l7 6M20 41l6 5"/>',steak:'<path class="f" d="M9 24C16 6 42 4 54 16c10 11 3 24-9 25-9 1-9 15-22 16C9 57 3 40 9 24z"/><path d="M19 28c5-9 19-10 25-4"/><circle cx="22" cy="41" r="6" fill="#fff"/>',
teller:'<circle class="f" cx="32" cy="32" r="18"/><circle cx="32" cy="32" r="10"/><path d="M5 10v12c0 5 6 5 6 0V10M8 10v45M57 55V10c-6 4-6 16-3 24h3"/>',
note:'<path d="M23 48V12l28-6v36"/><path d="M23 22l28-6"/><ellipse class="f" cx="15" cy="49" rx="9" ry="7"/><ellipse class="f" cx="43" cy="43" rx="9" ry="7"/>',
disco:'<path d="M32 3v9"/><circle class="f" cx="32" cy="35" r="23"/><path d="M11 27h42M9 38h46M15 49h34M32 12c-14 12-14 34 0 46M32 12c14 12 14 34 0 46"/>',
shirt:'<path class="f" d="M22 9L5 20l7 12 7-4v28h26V28l7 4 7-12L42 9c-3 7-17 7-20 0z"/>',
tasche:'<path class="f" d="M9 22h46l4 35H5z"/><path d="M21 28V16c0-14 22-14 22 0v12"/>',
schuh:'<path class="f" d="M5 17h19l5 13 22 8c6 2 8 6 8 10H5z"/><path d="M5 48h54v7H5zM30 30l7-4M37 34l6-4"/>',
ring:'<circle cx="32" cy="41" r="17"/><path class="f" d="M22 6h20l6 8-16 15-16-15z"/><path d="M16 14h32M26 14l6 14 6-14"/>',
bild:'<path class="f" d="M6 14h52v42H6z"/><path d="M13 21h38v28H13zM22 14l10-9 10 9M14 47l11-14 8 9 6-6 11 11"/><circle class="b" cx="42" cy="28" r="3"/>',
sauna:'<path class="f" d="M7 34h50l-5 24H12z"/><path d="M9 45h46M19 5c-6 7 6 11 0 21M32 5c-6 7 6 11 0 21M45 5c-6 7 6 11 0 21"/>',
kino:'<path class="f" d="M7 27h50v31H7z"/><path class="b" d="M6 16l48-10 2 10L8 27z"/><path d="M18 14l6 9M31 11l6 9M43 9l6 8" stroke="#fff"/><path d="M27 35v15l13-7z" fill="#fff"/>',
buch:'<path class="f" d="M32 16C24 10 14 9 5 11v40c9-2 19-1 27 5z"/><path d="M32 16c8-6 18-7 27-5v40c-9-2-19-1-27 5zM39 24c5-2 9-2 13-2M39 33c5-2 9-2 13-2"/>',
blume:'<path d="M32 36v24M32 52c-9 0-13-4-14-10 9 0 13 4 14 10z"/><path class="f" d="M32 20c-6-22 22-18 9-3 20-6 18 20-2 12 6 18-20 18-14 0-20 8-22-18-2-12-13-15 15-19 9 3z"/><circle class="b" cx="32" cy="23" r="5"/>',
maske:'<path class="f" d="M9 9c14 7 32 7 46 0 3 26-6 47-23 49C15 56 6 35 9 9z"/><path d="M18 27c3-4 8-4 11 0M35 27c3-4 8-4 11 0"/><path class="b" d="M20 38c7 5 17 5 24 0-2 14-22 14-24 0z"/>',
velo:'<circle cx="16" cy="43" r="12"/><circle cx="48" cy="43" r="12"/><path d="M16 43l9-20h16l7 20M25 23l7 20h-16M41 23l-9 20M21 18h8M38 16h7v5"/><circle class="f" cx="32" cy="43" r="4"/>',
ball:'<circle class="f" cx="32" cy="32" r="25"/><path class="b" d="M32 21l10 8-4 12H26l-4-12z"/><path d="M32 21V8M42 29l13-5M38 41l8 12M26 41l-8 12M22 29L9 24"/>',
gschenk:'<path class="f" d="M7 26h50v32H7z"/><path d="M4 16h56v11H4zM32 16v42M32 16C10 14 20-6 32 16zM32 16c22-2 12-22 0 0z"/>',
markt:'<path class="f" d="M5 26L11 9h42l6 17z"/><path d="M5 26c0 8 13 8 13 0 0 8 14 8 14 0 0 8 14 8 14 0 0 8 13 8 13 0M10 32v26h44V32M25 58V42h14v16"/>',
wuerfel:'<path class="f" d="M32 4l25 14v28L32 60 7 46V18z"/><path d="M7 18l25 14 25-14M32 32v28"/><circle class="b" cx="32" cy="18" r="3.500"/><circle class="b" cx="16" cy="32" r="3"/><circle class="b" cx="23" cy="47" r="3"/><circle class="b" cx="44" cy="39" r="3.500"/>',
stern:'<path class="f" d="M32 5l8 18 20 2-15 13 5 20-18-11-18 11 5-20L4 25l20-2z"/>'};
/* Was für ein Ding ist das? Zuerst zählt Name und Art, dann der Text. */
var WAS=[[/pizz/,'pizza'],[/burger|american/,'burger'],[/fondue|raclette|schweizerisch|\bchas/,'fondue'],[/steak|grill|\bbbq/,'steak'],[/fisch\b|fish|seafood|spanisch/,'fisch'],[/vegan|vegi|vegetar|hiltl/,'ruebli'],[/asiat|thai|china|vietnam|korea|noodle|\basian/,'nudel'],[/italienisch|trattoria/,'pizza'],[/sushi|japan|ramen/,'sushi'],[/glace|gelat|ice cream|\beis\b/,'glace'],[/sauna|hammam|\bspa\b|\bbad\b|wellness|massage/,'sauna'],[/kino|cinema|film/,'kino'],[/buch|bucher|books|literatur/,'buch'],[/blume|florist/,'blume'],[/schmuck|uhren|juwel|bijou|watches|jewel/,'ring'],[/schuh|shoe|sneaker/,'schuh'],[/velo|bike|fahrrad/,'velo'],[/\bmode|fashion|kleid|boutique|streetwear|schneider/,'shirt'],[/comedy|theater|buhne|show|oper\b/,'maske'],[/museum|galerie|gallery|kunst|ausstellung/,'bild'],[/party|club|disco|techno|dance/,'disco'],[/jazz|konzert|musik|klassik|music|orchester|chor\b/,'note'],[/\bpub\b|bier|brau/,'bier'],[/wein|vino|wine/,'wein'],[/cafe|kaffee|coffee|konditor|confiser|backer|bakery|brunch/,'kafi'],[/\bbar\b|cocktail|drinks|lounge/,'drink'],[/souvenir|geschenk/,'gschenk'],[/markt|food & deli|delikat/,'markt'],[/sport|schwimm|eisbahn|golf|fitness/,'ball']];
var KB={gastro:'teller',nachtleben:'drink',shopping:'tasche',kultur:'bild',wellness:'sauna',sport:'ball',gewerbe:'markt',event:'stern'};
function was(o){if(!o.w){var a=o.T+o.A;for(var i=0;i<WAS.length&&!o.w;i++)if(WAS[i][0].test(a))o.w=WAS[i][1];if(!o.w)o.w=KB[o.k]||'stern';}return o.w;}
/* gesucht wird Pizza → überall fällt Pizza, auch beim Italiener */
function motiv(txt){var t=fold(txt),W=t.split(/[^a-z0-9]+/).filter(function(w){return w&&!STOP.test(w)&&!Q2[w]&&!/^\d+$/.test(w);});if(W.length!==1)return '';var a=' '+W[0]+' ';SYN.forEach(function(x){if(x[0].indexOf(W[0])>=0)a+=x[1].join(' ')+' ';});for(var i=0;i<WAS.length;i++)if(WAS[i][0].test(a))return WAS[i][1];return '';}
function bild(n){return '<svg class="fi-q" viewBox="0 0 64 64" aria-hidden="true">'+B[n]+'</svg>';}
var WUNSCH=[['Pizza','pizza','#ff8fd0','#ff4a22'],['Kafi','kafi','#ffffff','#ffe600'],['Drinks','drink','#00e0ff','#ff8fd0'],['Konzert','note','#b79bff','#ffe600'],['Mode','shirt','#ffe600','#ff4a22'],['Kunst','bild','#ff4a22','#ffffff'],['Sauna','sauna','#ffffff','#00e0ff'],['Glace','glace','#ff8fd0','#ffe600'],['Büecher','buch','#00e0ff','#ffffff'],['Party','disco','#ffe600','#b79bff'],['Blueme','blume','#b79bff','#ff8fd0']];
var QN={1:'Altstadt, Bahnhofstrasse, Hochschulen',2:'Enge, Wollishofen, Leimbach',3:'Wiedikon, Sihlfeld, Friesenberg',4:'Langstrasse, Werd, Hard',5:'Industriequartier, Escher Wyss',6:'Unterstrass, Oberstrass',7:'Fluntern, Hottingen, Hirslanden, Witikon',8:'Seefeld, Mühlebach, Weinegg',9:'Altstetten, Albisrieden',10:'Höngg, Wipkingen',11:'Oerlikon, Affoltern, Seebach',12:'Schwamendingen, Saatlen, Hirzenbach'};
var STILL=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);

/* ── Fenster ── */
var css=document.createElement('style');css.textContent=
'.fi{position:fixed;inset:0;z-index:100000;background:#c8ff00;will-change:clip-path;color:#0b0a10;overflow-y:auto;-webkit-overflow-scrolling:touch;font:400 16px/1.5 "DM Mono",monospace;cursor:auto}.fi *{box-sizing:border-box;cursor:inherit}.fi [hidden],.fi[hidden]{display:none!important}'
+'.fi-o{position:sticky;top:0;z-index:2;background:#c8ff00;color:#0b0a10;border-bottom:4px solid #0b0a10}.fi-i{max-width:1080px;margin:0 auto;padding:18px 20px}.fi-k{display:flex;align-items:center;justify-content:space-between;gap:12px}.fi-k b{font:italic 900 26px/1 "Barlow Condensed",sans-serif;text-transform:uppercase}'
+'.fi button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}.fi-x{width:48px;height:48px;margin-right:-10px;font-size:26px!important;line-height:1!important}'
+'.fi-f{display:flex;align-items:center;gap:14px}.fi-f svg{flex:none;width:38px;height:38px}.fi input{flex:1;min-width:0;height:78px;border:0;border-radius:0;background:none;color:#0b0a10;font:italic 900 clamp(34px,6vw,64px)/1 "Barlow Condensed",sans-serif;outline:none;-webkit-appearance:none;appearance:none}.fi input::placeholder{color:#0b0a10;opacity:.42}.fi input::-webkit-search-cancel-button{display:none}'
+'.fi-tu{position:relative;flex:none;width:92px;height:62px;margin:18px 4px 0 0;padding:0!important;border:3px solid #0b0a10!important;background:#fff!important;transform:rotate(-3deg);transform-origin:50% -18px;font:400 20px/1 "Permanent Marker","Marker Felt",cursive!important;transition:background .2s,color .2s}.fi-tu::before{content:"";position:absolute;left:50%;top:-21px;width:46px;height:20px;margin-left:-23px;background:linear-gradient(to top right,transparent calc(50% - 1.5px),#0b0a10 calc(50% - 1.5px) calc(50% + 1.5px),transparent calc(50% + 1.5px)) left/50% 100% no-repeat,linear-gradient(to top left,transparent calc(50% - 1.5px),#0b0a10 calc(50% - 1.5px) calc(50% + 1.5px),transparent calc(50% + 1.5px)) right/50% 100% no-repeat}.fi-tu.z1{background:#0b0a10!important;color:#c8ff00!important}.fi-tu.z2{background:#ff4a22!important}.fi-t .st{margin-top:5px;color:#a8a396}.fi-t .st.o{color:#c8ff00}.fi-t .st.g{color:#ffe600}.fi-t .st.t{color:#fff}@media(max-width:760px){.fi-tu{width:74px;height:52px;font-size:17px!important}.fi-f{gap:10px}}'
+'.fi-v{display:flex;gap:8px;overflow-x:auto;flex-wrap:wrap;padding:0 0 4px;scrollbar-width:none}.fi-v::-webkit-scrollbar{display:none}.fi-v button{flex:none;min-height:44px;padding:0 16px;background:#0b0a10;color:#c8ff00;font-size:15px}'
+'.fi-q{fill:none;stroke:#0b0a10;stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round;display:block}.fi-q .f{fill:var(--a,#ffe600)}.fi-q .b{fill:#0b0a10}'
+'.fi-h{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:26px 22px;padding:30px 0 70px}.fi-h button{position:relative;padding:22px 8px 16px;background:var(--p);color:#0b0a10;transform:rotate(var(--r));box-shadow:0 7px 0 -1px #0b0a1026;animation:fiz .5s both cubic-bezier(.2,1.5,.4,1);animation-delay:var(--d);transition:transform .2s cubic-bezier(.2,1.5,.4,1)}.fi-h button::before{content:"";position:absolute;top:-10px;left:50%;width:56px;height:20px;margin-left:-28px;background:#ffffffa8;transform:rotate(-3deg)}.fi-h button:hover{transform:rotate(0) scale(1.05)}.fi-h button:active{transform:scale(.94)}.fi-h .fi-q{width:100%;height:clamp(66px,9vw,104px)}.fi-h span{display:block;margin-top:12px;font:400 clamp(19px,2vw,25px)/1.1 "Permanent Marker","Marker Felt",cursive}.fi-h .zf{background:#0b0a10;color:#c8ff00}.fi-h .zf .fi-q{stroke:#c8ff00}.fi-h .zf .fi-q .f{fill:#0b0a10}.fi-h .zf .fi-q .b{fill:#c8ff00}@keyframes fiz{from{opacity:0;transform:rotate(16deg) scale(1.9)}}'
+'.fi-b .fi-q{width:66%;height:66%;--a:#fff}.fi-n b{display:block;font:italic 900 clamp(38px,5vw,60px)/.9 "Barlow Condensed",sans-serif;text-transform:uppercase}.fi-n em{display:block;margin:6px 0 8px;font:400 19px/1.25 "Permanent Marker","Marker Felt",cursive}'
+'.fi-zu{position:absolute;right:22px;bottom:20px;z-index:3;display:flex;align-items:center;gap:12px;min-height:64px;padding:8px 22px 8px 14px!important;background:#0b0a10!important;color:#c8ff00!important;transform:rotate(-2deg);font:400 22px/1 "Permanent Marker","Marker Felt",cursive!important;transition:transform .2s cubic-bezier(.2,1.5,.4,1)}.fi-zu:hover{transform:rotate(0) scale(1.05)}.fi-zu .fi-q{width:44px;height:44px;stroke:#c8ff00}.fi-zu .fi-q .f{fill:#0b0a10}.fi-zu .fi-q .b{fill:#c8ff00}.fi-zu:disabled .fi-q{animation:fid .5s linear infinite}@keyframes fid{to{transform:rotate(360deg)}}'
+'.fi-y .lo{fill:#fff;stroke:#0b0a10;stroke-width:3}.fi-y .an .lo{stroke:#fff;stroke-width:5}.fi-y .nr circle{fill:#0b0a10}.fi-y .nr text{font:italic 900 17px/1 "Barlow Condensed",sans-serif;fill:#c8ff00;stroke:none;dominant-baseline:central}.fi-b.lo{background:#0b0a10}.fi-t .pa{display:inline-block;margin:0 0 7px;padding:4px 7px;background:#c8ff00;color:#0b0a10;font-size:12px;line-height:1}'
+'.fi-ma{pointer-events:none}.fi-ma .pop{transform-box:fill-box;transform-origin:50% 50%;animation:fip .42s both cubic-bezier(.2,1.7,.4,1)}@keyframes fip{from{transform:scale(0) rotate(-50deg)}}.fi-hp.puls{transform-origin:50% 50%;animation:fil 2s infinite}@keyframes fil{0%,42%,100%{transform:none}9%{transform:scale(1.045)}18%{transform:scale(.995)}27%{transform:scale(1.03)}}.fi-y .pl rect{fill:#0b0a10}.fi-y .pl text{font:500 11.5px/1 "DM Mono",monospace;fill:#c8ff00;stroke:none;dominant-baseline:central}'
+'.fi-zt{display:flex;flex-wrap:wrap;gap:8px}.fi-zt button{min-height:44px;padding:0 15px;border:3px solid #0b0a10;font-size:15px;pointer-events:auto}.fi-zt button[aria-pressed=true]{background:#0b0a10;color:#c8ff00}'
+'.rolle .fi-kr{transition:none!important}.fi-y{pointer-events:none}.fi-y .s{fill:#fff;stroke:#0b0a10;stroke-width:3}.fi-y .an .s{fill:#0b0a10;stroke:#fff}.fi-y .an .fi-q{stroke:#fff}.fi-y .an .fi-q .b{fill:#fff}.fi-y text{font:400 15px/1 "Permanent Marker","Marker Felt",cursive;text-anchor:middle;fill:#0b0a10;paint-order:stroke;stroke-width:5;stroke-linejoin:round}.fi-y .fall{animation:fif .62s both cubic-bezier(.3,.05,.6,1)}@keyframes fif{0%{transform:translateY(-900px) rotate(-60deg)}62%{transform:translateY(0) rotate(0)}78%{transform:translateY(-22px)}100%{transform:none}}.fi-hp{transform-box:fill-box;transform-origin:50% 100%}.fi-hp.hopp{animation:fih .6s both}@keyframes fih{0%{transform:none}25%{transform:scale(1.07,.9)}55%{transform:scale(.96,1.08) translateY(-3%)}100%{transform:none}}'
+'.fi-n{margin:22px 0 14px;font-size:16px;color:#0b0a10}.fi-l{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;padding-bottom:60px}'
+'.fi-l a{display:grid;grid-template-columns:112px minmax(0,1fr);min-height:112px;background:#0b0a10;color:#e8e4d9;text-decoration:none;outline:0 solid #fff;transition:transform .15s}.fi-l a:hover{transform:translateX(4px)}.fi-l a.an,.fi-l a:focus-visible{outline-width:3px}'
+'.fi-b{position:relative;background:var(--c);display:grid;place-items:center;overflow:hidden;font:italic 900 46px/1 "Barlow Condensed",sans-serif;color:#0b0a10}.fi-b img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}'
+'.fi-t{padding:12px 14px;align-self:center;min-width:0}.fi-t b{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;font:italic 900 25px/1 "Barlow Condensed",sans-serif;text-transform:uppercase;color:#fff;overflow-wrap:break-word}.fi-t span{display:block;margin-top:6px;font-size:14px;line-height:1.4;color:#bdb8ac}.fi-t i{font-style:normal;color:var(--c)}'
+'.fi-m{display:block;margin:0 auto 60px;min-height:54px;padding:0 28px!important;border:3px solid #0b0a10!important}.fi-w{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0 60px}.fi-w a{display:inline-flex;align-items:center;min-height:48px;padding:0 18px;border:3px solid #0b0a10;color:#0b0a10;text-decoration:none}.fi-l .fi-w a{display:inline-flex;min-height:50px;background:none;color:#0b0a10}.fi-l .fi-w a:hover{background:#0b0a10;color:#c8ff00}'
+'.fi-s{display:flex;margin-left:auto;border:3px solid #0b0a10}.fi-s button{min-height:44px;padding:0 18px;font-size:15px}.fi-s button[aria-pressed=true]{background:#0b0a10;color:#c8ff00}.fi :focus-visible{outline:3px solid #0b0a10;outline-offset:3px}.fi input:focus-visible{outline:none}'
+'.fi-kr{stroke:#0b0a10;stroke-width:4;stroke-linejoin:round;vector-effect:non-scaling-stroke;cursor:pointer;transition:fill .3s;outline:none}.fi-kr:focus-visible{stroke:#fff}.fi-z{font:italic 900 80px/1 "Barlow Condensed",sans-serif;text-anchor:middle;dominant-baseline:central;fill:#0b0a10;pointer-events:none;transition:opacity .3s;paint-order:stroke;stroke-width:9;stroke-linejoin:round}.fi-d{fill:none;stroke-linecap:round;vector-effect:non-scaling-stroke;pointer-events:none}'
+'.fi-st{pointer-events:none}.fi-st path{fill:none;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke}.fi-st .w{fill:#3d8bff}.fi-st .f{stroke:#3d8bff;stroke-width:4}.fi-st .s{stroke:#0b0a10;stroke-opacity:.2;stroke-width:1.6;transition:stroke-width .4s,stroke-opacity .4s}.nah .fi-st .s{stroke-width:5;stroke-opacity:.17}.nah .fi-st .f{stroke-width:9}.leer .fi-st{display:none}.fi-y .o1{font:500 13px/1 "DM Mono",monospace;stroke-width:0;fill-opacity:.85;dominant-baseline:central}.fi-y .o2{font:italic 900 16px/1 "Barlow Condensed",sans-serif;text-anchor:start;dominant-baseline:central;stroke-width:4;letter-spacing:.2px}.fi-y .o3{font:italic 900 19px/1 "Barlow Condensed",sans-serif;fill:#fff;stroke:#3d8bff;stroke-width:6;dominant-baseline:central}.fi-y .op{fill:#0b0a10;stroke:none}.fi-y .os{font:900 11px/1 "Barlow Condensed",sans-serif;fill:#fff;stroke:none;dominant-baseline:central}.fi-osm{position:absolute;left:8px;bottom:4px;z-index:2;font:400 11px/1 "DM Mono",monospace;color:#0b0a10;text-decoration:none;opacity:.6;padding:6px}@media(max-width:760px){.fi-y .o1{font-size:10.5px}.fi-y .o2{font-size:14px}.nah .fi-st .s{stroke-width:4}.nah .fi-st .f{stroke-width:7}}'
+'.fi-t2{transition:transform .9s cubic-bezier(.2,1.5,.4,1),opacity .3s}.nah .fi-t2.leer,.nah .fi-see{opacity:0;pointer-events:none}.fi-see{transition:opacity .3s}.leer .fi-kr{fill:#0b0a10!important}.leer .fi-z{fill:#c8ff00;stroke:none!important}.fi-see path{fill:none;stroke:#0b0a10;stroke-width:5;stroke-linecap:round}'
+'.fi-g{position:absolute;left:20px;top:18px;z-index:3;min-height:56px;padding:0 24px 2px 20px!important;background:#0b0a10!important;color:#c8ff00!important;font:italic 900 25px/1 "Barlow Condensed",sans-serif!important;text-transform:uppercase}.fi-g:hover{transform:translateX(-4px)}.fi-g{transition:transform .2s cubic-bezier(.2,1.5,.4,1)}'
+'.fi-kz{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px;margin:0 0 16px}.fi-kz[hidden]{display:none}.fi-kz button{min-height:44px;padding:0!important;border:3px solid #0b0a10!important;background:none;font:italic 900 23px/1 "Barlow Condensed",sans-serif!important;text-align:center}.fi-kz button.an{background:#0b0a10!important;color:#c8ff00!important}.fi-kz button.leer{opacity:.38}.fi:not(.k) .fi-kz{display:none}@media(max-width:760px){.fi-kz{display:flex;overflow-x:auto;scrollbar-width:none;padding:0 16px;margin:0 0 10px;position:relative}.fi-kz button{flex:0 0 46px}.fi-g{min-height:48px;font-size:21px!important;padding:0 18px 2px 14px!important}}'
+'.fi.k{overflow:hidden;display:flex;flex-direction:column}.fi.k .fi-o{flex:none}.fi.k .fi-o .fi-i{display:flex;flex-direction:row-reverse;align-items:center;gap:20px;width:100%;max-width:none;padding:6px 20px}.fi.k .fi-f{flex:1;min-width:0}.fi.k .fi-k{flex:none}.fi.k .fi-k b,.fi.k .fi-v{display:none}'
+'.fi.k .fi-c{flex:1;min-height:0;width:100%;max-width:none;padding:0;position:relative}.fi-p{position:absolute;inset:0}.fi-p>svg{display:block;width:100%;height:100%;touch-action:manipulation}.fi.k .fi-r{position:absolute;z-index:2;right:0;top:0;bottom:0;width:min(420px,40%);padding:18px 20px 30px;overflow-y:auto;-webkit-overflow-scrolling:touch}.fi.k .fi-n{margin:0 0 14px}.fi.k .fi-l{grid-template-columns:minmax(0,1fr);padding-bottom:20px}.fi.k:not(.voll) .fi-n b{font-size:clamp(34px,4vw,54px);margin-bottom:8px}.fi.k.voll .fi-p{right:min(420px,40%)}.fi.k:not(.voll) .fi-r{top:auto;left:0;right:auto;width:min(300px,27vw);bottom:0;padding:0 0 22px 22px;pointer-events:none}'
+'@media(max-width:760px){.fi.k .fi-o .fi-i{flex-direction:column;align-items:stretch;gap:0;padding:8px 16px}.fi.k .fi-k b{display:block}.fi-s button{padding:0 13px}.fi-k b{font-size:23px}.fi.k .fi-c{display:flex;flex-direction:column}.fi.k .fi-p,.fi.k.voll .fi-p{position:relative;inset:auto;flex:1;min-height:0}.fi-p>svg{position:absolute;inset:0}.fi.k .fi-r,.fi.k:not(.voll) .fi-r{position:static;flex:none;width:auto;padding:0 0 16px;overflow:visible}.fi.k .fi-n{padding:0 16px;margin:0 0 10px}.fi.k .fi-l:not(.fi-lw){display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;padding:4px 16px;scrollbar-width:none}.fi.k .fi-l>a{flex:0 0 min(300px,82vw);scroll-snap-align:center}.fi.k .fi-lw{padding:0 16px}.fi.k .fi-l .fi-w{margin:0}.fi.k .fi-m{display:none}.fi-g{left:16px;top:12px}.fi-l{grid-template-columns:minmax(0,1fr)}.fi-i{padding:10px 16px 14px}.fi input{height:64px}.fi-f svg{width:30px;height:30px}.fi-l a{grid-template-columns:96px minmax(0,1fr);min-height:96px}.fi-t b{font-size:23px}}@media(max-width:1000px){.fi-h{grid-template-columns:repeat(4,minmax(0,1fr))}}@media(max-width:620px){.fi-h{grid-template-columns:repeat(3,minmax(0,1fr));gap:22px 12px;padding-top:24px}.fi-zu{right:14px;bottom:10px;min-height:54px;font-size:18px!important}.fi-zu .fi-q{width:34px;height:34px}.fi.k .fi-n b{display:inline;font-size:26px}.fi.k .fi-n em{display:inline;margin-left:10px;font-size:15px}.fi.k .fi-n u{display:block}.fi-zt{padding:0 16px;gap:6px}.fi-zt button{flex:1 1 auto;padding:0 8px;font-size:14px}.fi.k:not(.voll) .fi-n b{display:block;font-size:34px;margin-bottom:6px}}@media(prefers-reduced-motion:reduce){.fi *{transition:none!important;animation:none!important}}.fi-n u{text-decoration:none}';
document.head.appendChild(css);
var LUPE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.8"/><path d="M15.8 15.8 21.5 21.500"/></svg>';
var BSP=['Avantgarde Mode','Pizza im Kreis 4','Boutique','Café am See','Jazz','Vintage','Sauna'],F=null,E={},zeigt=24,an=-1,zurueck=null,T=0;
function bau(){
  F=document.createElement('div');F.className='fi';F.hidden=true;F.setAttribute('role','dialog');F.setAttribute('aria-modal','true');F.setAttribute('aria-label','Was suechsch?');
  F.innerHTML='<div class="fi-o"><div class="fi-i"><div class="fi-k"><b>Was suechsch?</b><div class="fi-s" role="group" aria-label="Ansicht"><button type="button" aria-pressed="true">Liste</button><button type="button" aria-pressed="false">Karte</button></div><button type="button" class="fi-x" aria-label="Schliessen">✕</button></div><div class="fi-f">'+LUPE+'<input type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" aria-label="Lokal, Laden oder Event suchen"><button type="button" class="fi-tu z0" data-z="0" aria-label="Zeigt: Offen und zu. Tippen zum Umdrehen." hidden><span>Offen<br>&amp; zu</span></button></div></div></div><div class="fi-i fi-c"><div class="fi-p" hidden></div><div class="fi-h">'+WUNSCH.map(function(w,i){return '<button type="button" style="--p:'+w[2]+';--a:'+w[3]+';--r:'+[-3,2,-1.5,3,-2,1.5,2.5,-2.5,1,-3,2][i]+'deg;--d:'+(300+i*35)+'ms">'+bild(w[1])+'<span>'+w[0]+'</span></button>';}).join('')+'<button type="button" class="zf" style="--r:-2deg;--d:690ms">'+bild('wuerfel')+'<span>Überrasch mi</span></button></div><div class="fi-r"><p class="fi-n" role="status"></p><div class="fi-zt" role="group" aria-label="Tageszeit" hidden>'+ZEIT.map(function(z){return '<button type="button">'+z[0]+'</button>';}).join('')+'</div><div class="fi-l"></div><button type="button" class="fi-m" hidden>Mehr zeigen</button></div></div>';
  document.body.appendChild(F);
  E.i=F.querySelector('input');E.o=F.querySelector('.fi-tu');E.o.onclick=function(){var r=E.i.value.trim().length>1?suche(E.i.value):{};if(r.off){OFFEN=2;E.i.value=E.i.value.replace(/(^|\s)(jetzt|jetz|grad|gerade|noch|no)?\s*(offen|offe|geöffnet)(?=\s|$)/gi,' ').trim();}else OFFEN=(OFFEN+1)%3;E.i.blur();neu();};E.n=F.querySelector('.fi-n');E.l=F.querySelector('.fi-l');E.m=F.querySelector('.fi-m');E.h=F.querySelector('.fi-h');E.q=F.querySelector('.fi-zt');[].forEach.call(E.q.children,function(b,i){b.onclick=function(){UHR=i;POP=1;zeig();};});E.p=F.querySelector('.fi-p');
  E.s=[].slice.call(F.querySelectorAll('.fi-s button'));E.s.forEach(function(b,i){b.onclick=function(){ansicht(i===1);};});
  F.querySelector('.fi-x').onclick=zu;E.m.onclick=function(){zeigt+=24;zeig();};
  E.h.onclick=function(e){var b=e.target.closest('button');if(!b)return;if(b.className==='zf'){ansicht(true);return setTimeout(zufall,STILL?0:900);}tippe(b.textContent);};
  E.i.oninput=function(){clearTimeout(T);T=setTimeout(neu,IST?300:90);};
  F.onkeydown=function(e){var A=[].slice.call(E.l.querySelectorAll('a'));
    if(e.key==='Escape')return zu();
    if(e.key==='Enter'&&e.target===E.i){e.preventDefault();clearTimeout(T);zeig();var a=E.l.querySelectorAll('a')[Math.max(an,0)];if(an>=0&&a)a.click();else E.i.blur();return;}
    if((e.key==='ArrowDown'||e.key==='ArrowUp')&&A.length){e.preventDefault();an=Math.max(0,Math.min(A.length-1,an+(e.key==='ArrowDown'?1:-1)));A.forEach(function(x,i){x.classList.toggle('an',i===an);});A[an].scrollIntoView({block:'nearest'});}
  };
}

/* ── Karte ── */
var PL={1:[[[39,[[539,575]]]],[[31,[[538,583]]]]],2:[[[106,[[381,826]]],[82,[[367,825],[481,615]]],[76,[[490,678],[364,876],[412,798]]],[64,[[351,856],[489,604],[453,838],[477,682]]],[64,[[351,856],[489,604],[453,838],[477,682],[393,796]]],[58,[[354,846],[486,600],[468,834],[474,684],[408,792],[414,870]]]],[[100,[[377,855]]],[82,[[367,825],[481,615]]],[70,[[360,848],[486,608],[438,848]]],[70,[[492,662],[360,884],[438,848],[366,800]]],[58,[[498,672],[354,888],[450,846],[366,792],[474,600]]],[52,[[345,854],[489,596],[459,842],[471,674],[375,788],[405,878]]]]],3:[[[82,[[367,550]]],[76,[[279,648],[387,552]]],[76,[[279,648],[387,552],[333,720]]],[58,[[268,644],[412,566],[364,716],[346,554]]],[52,[[264,644],[414,566],[366,722],[336,566],[300,698]]],[46,[[261,647],[417,563],[369,725],[327,569],[303,701],[363,521]]]],[[70,[[364,541]]],[64,[[334,728],[370,536]]],[52,[[404,554],[332,740],[344,554]]],[46,[[313,719],[349,515],[409,557],[373,725]]]]],4:[[[63,[[397,470]]],[40,[[361,440],[412,491]]],[35,[[361,442],[412,492],[398,455]]]],[[45,[[370,452]]]]],5:[[[39,[[361,389]]],[39,[[361,389],[459,434]]],[34,[[353,387],[473,444],[389,404]]]],[]],6:[[[59,[[618,377]]],[54,[[514,327],[619,377]]],[48,[[511,321],[550,454],[617,371]]],[43,[[496,294],[552,455],[613,360],[507,355]]]],[[43,[[496,294]]]]],7:[[[106,[[750,616]]],[94,[[738,613],[858,625]]],[88,[[778,538],[862,628],[760,634]]],[76,[[619,511],[871,637],[775,505],[739,631]]],[76,[[619,511],[871,637],[775,505],[739,631],[697,439]]],[76,[[679,439],[871,637],[709,607],[775,511],[619,535],[793,595]]]],[[106,[[790,625]]],[88,[[741,623],[861,617]]],[76,[[725,618],[869,636],[809,564]]],[70,[[715,615],[877,639],[805,555],[793,645]]],[64,[[679,432],[883,642],[703,612],[805,552],[787,648]]],[58,[[817,662],[679,428],[679,608],[799,542],[877,608],[757,608]]]]],8:[[[70,[[673,685]]],[54,[[568,624],[685,696]]],[43,[[561,622],[705,695],[661,667]]]],[[43,[[699,695]]]]],9:[[[106,[[211,559]]],[76,[[142,449],[232,575]]],[76,[[142,449],[232,575],[220,365]]],[76,[[268,527],[214,365],[142,473],[190,575]]],[70,[[289,453],[193,585],[145,435],[217,357],[259,531]]],[64,[[291,456],[189,588],[141,438],[207,342],[261,540],[273,372]]]],[[106,[[211,557]]],[70,[[186,567],[216,357]]],[64,[[182,570],[212,348],[260,540]]],[58,[[201,332],[219,596],[273,536],[195,536]]],[52,[[171,568],[201,328],[285,532],[285,364],[237,586]]],[52,[[285,532],[189,328],[171,574],[285,364],[237,586],[213,532]]]]],10:[[[106,[[367,297]]],[76,[[348,304],[432,340]]],[64,[[340,309],[442,351],[406,279]]],[52,[[329,313],[449,361],[413,277],[389,337]]],[46,[[318,312],[456,366],[408,270],[384,336],[348,258]]],[46,[[318,312],[456,366],[408,270],[384,336],[348,258],[444,312]]]],[[106,[[394,303]]],[76,[[438,344],[378,284]]],[58,[[353,325],[449,349],[413,283]]],[52,[[450,364],[366,268],[384,334],[438,304]]],[46,[[341,324],[455,366],[419,282],[359,264],[401,342]]]]],11:[[[106,[[324,125]]],[94,[[317,118],[401,184]]],[88,[[314,115],[566,259],[404,187]]],[70,[[302,111],[572,273],[410,201],[392,123]]],[64,[[297,107],[573,275],[417,203],[393,119],[339,173]]],[52,[[286,106],[586,268],[418,214],[394,112],[334,178],[592,196]]]],[[106,[[324,125]]],[88,[[314,115],[380,187]]],[82,[[310,111],[568,267],[382,189]]],[64,[[297,107],[573,275],[393,203],[393,119]]],[58,[[292,104],[580,272],[394,206],[394,116],[328,170]]],[46,[[278,103],[584,277],[398,211],[392,109],[320,175],[530,253]]]]],12:[[[58,[[656,238]]]],[[46,[[650,229]]]]]};
/* Züri verändert sich mit der Uhr: am Morgen Kafi, in der Nacht Drinks. */
var ZEIT=[['Morge','am Morge',5,11,'kafi velo buch blume ball sauna'],['Namittag','am Namittag',11,17,'shirt bild glace tasche buch ring kafi schuh gschenk markt velo'],['Abig','am Abig',17,22,'teller note maske kino wein pizza sushi burger nudel fondue fisch ruebli steak'],['Nacht','i de Nacht',22,29,'drink disco bier note burger']];
var UHR=-1;
function stunde(){var t=new Date().toLocaleTimeString('de-CH',{timeZone:'Europe/Zurich',hour:'2-digit',minute:'2-digit'}).split(':');return +t[0]+t[1]/60;}
function jetztzeit(){var h=stunde();if(h<5)h+=24;for(var i=0;i<4;i++)if(h<ZEIT[i][3])return i;return 0;}
/* Was läuft in diesem Zeitfenster? Ist es heute vorbei, zählt morgen. */
function laeuft(){var z=ZEIT[UHR],h=stunde();if(h<5)h+=24;var morn=h>=z[3],n0=new Date(heute()+'T12:00:00');if(stunde()<5)n0.setDate(n0.getDate()-1);var iso=function(x){var d=new Date(n0);d.setDate(d.getDate()+x);return d.toLocaleDateString('sv-SE');},T=iso(morn?1:0),T2=iso(morn?2:1),K={},n=0;
  DATEN.forEach(function(o){if(o.k!=='event'||!KR[o.kr]||!o.z||/^00:00/.test(o.z))return;var a=+o.z.slice(0,2)+o.z.slice(3,5)/60;if(o.d===T2&&a<5)a+=24;else if(o.d!==T)return;if(a>=z[2]&&a<z[3]&&(morn||a>=h-1.5)){K[o.kr]=(K[o.kr]||0)+1;n++;}});return {K:K,n:n,morn:morn};}
var EIG=null;
/* Was gehört zu welchem Kreis? Es zählt, was es dort gibt und was dort mehr vorkommt als anderswo. */
function eigen(){if(EIG)return EIG;var A={},G={},N={};DATEN.forEach(function(o){if(!KR[o.kr]||o.k==='event')return;var w=was(o),a=A[o.kr]=A[o.kr]||{};a[w]=(a[w]||0)+1;G[w]=(G[w]||0)+1;N[o.kr]=(N[o.kr]||0)+1;});EIG={};
  for(var k in KR){var a=A[k]||{};EIG[k]=Object.keys(a).map(function(w){return [w,Math.sqrt(a[w])*(a[w]/N[k])/(G[w]/DATEN.length)];}).sort(function(x,y){return y[1]-x[1];});}return EIG;}
function malZeit(an,pop){
  var set=ZEIT[UHR][4].split(' '),e=eigen(),L=laeuft(),j=0;
  [].forEach.call(E.g.querySelectorAll('[data-t]'),function(t){var k=t.getAttribute('data-t'),m=t.querySelector('.fi-ma'),hp=t.firstChild,tab=PL[k][PART[k]?1:0];
    hp.classList.toggle('puls',!!(an&&L.K[k]));if(an)hp.classList.remove('hopp');hp.style.animationDuration=an&&L.K[k]?Math.max(.75,2.1-L.K[k]*.16).toFixed(2)+'s':'';if(an)hp.style.animationDelay='';
    if(!an){m.innerHTML='';return;}
    var W,p;W=e[k].filter(function(w){return set.indexOf(w[0])>=0;}).map(function(w){return w[0];}).slice(0,tab.length),p=tab[W.length-1];if(p&&p[0]*KR[k][10]*(E.g.getBoundingClientRect().height/1080)<17){W=W.slice(0,Math.max(1,W.length-2));p=tab[W.length-1];}
    m.innerHTML=W.map(function(w,i){var s=p[0],c=p[1][i],f=KR[k][5];return '<g class="'+(pop?'pop':'')+'" style="animation-delay:'+(pop+(j++%14)*32)+'ms"><svg class="fi-q" x="'+(c[0]-s/2)+'" y="'+(c[1]-s/2)+'" width="'+s+'" height="'+s+'" viewBox="0 0 64 64" style="stroke-width:3.8;--a:'+(['#ffffff','#ffe600','#ff4a22','#00e0ff'].filter(function(x){return x!==f&&!(x==='#ffe600'&&f==='#ffffff'&&i%2);})[(i+ +k)%3])+'">'+B[w]+'</svg></g>';}).join('');});
  return L;
}

var ZR=0,ZT=0,IST=false,SEL=0,PICK=null,TREFF=[],BOX=[0,0,1000,1000],RAF=0,GANZ=[-22,-55,1082,1080];
function ansicht(k){
  IST=k;F.classList.toggle('k',k);E.p.hidden=!k;E.s[0].setAttribute('aria-pressed',!k);E.s[1].setAttribute('aria-pressed',k);
  if(k&&!E.g){
    var h='<svg viewBox="'+GANZ.join(' ')+'" role="group" aria-label="Karte der 12 Kreise"><g class="fi-see"><path d="M640 895q14-14 28 0t28 0t28 0M660 922q14-14 28 0t28 0t28 0"/><text x="690" y="962" class="fi-z" style="font-size:44px;stroke:none">See</text></g>';
    for(var i in KR){var q=KR[i];h+='<g class="fi-t2" data-t="'+i+'"><g class="fi-hp"><path class="fi-kr" data-k="'+i+'" d="'+q[0]+'" fill="'+q[5]+'" role="button" tabindex="0"/><g class="fi-st"></g><g class="fi-ma"></g><text class="fi-z" x="'+q[1]+'" y="'+q[2]+'" style="font-size:'+Math.min(96,q[3]*1.35)+'px;stroke:'+q[5]+'">'+i+'</text></g></g>';}
    E.p.innerHTML=h+'<g class="fi-y"></g></svg><button type="button" class="fi-g" hidden>← Alle Kreise</button><button type="button" class="fi-zu">'+bild('wuerfel')+'<span>Überrasch mi</span></button><a class="fi-osm" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>';E.y=E.p.querySelector('.fi-y');E.w=E.p.querySelector('.fi-zu');E.w.onclick=zufall;
    E.g=E.p.querySelector('svg');E.z=E.p.querySelector('.fi-g');BOX=GANZ;grund();
    E.z.onclick=function(){E.i.blur();var h=history.state;if(h&&h.fi&&h.fi.t){if(ZR)return;ZR=1;ZT=Date.now();setTimeout(function(){ZR=0;},600);history.back();return;}SEL=0;PICK=null;zeigt=24;zeig();};
    E.kz=document.createElement('div');E.kz.className='fi-kz';E.kz.hidden=true;E.kz.setAttribute('role','group');E.kz.setAttribute('aria-label','In einen anderen Kreis wechseln');for(var kn=1;kn<13;kn++)E.kz.innerHTML+='<button type="button" data-z="'+kn+'" aria-label="Kreis '+kn+'">'+kn+'</button>';E.n.parentNode.insertBefore(E.kz,E.n.nextSibling);
    E.kz.onclick=function(e){var z=+e.target.getAttribute('data-z');if(z&&z!==SEL)rein(z);};
    E.g.onclick=function(e){var p=e.target.getAttribute('data-k');E.i.blur();
      if(SEL){var R=E.g.getBoundingClientRect(),q=Math.min(R.width/BOX[2],R.height/BOX[3]),X=BOX[0]+BOX[2]/2+(e.clientX-R.left-R.width/2)/q,Y=BOX[1]+BOX[3]/2+(e.clientY-R.top-R.height/2)/q;
        var N=TREFF.filter(function(o){return o.x&&o.s&&+o.kr===SEL;}).map(function(o){return [Math.hypot((o.sx||o.x)-X,(o.sy||o.y)-Y)*q,o];}).filter(function(n){return n[0]<(n[1].lg?46:32);}).sort(function(a,b){return a[0]-b[0];});
        if(N.length){var o=N[0][1];PICK=[o].concat(o.g||[]);zeigt=24;return zeig();}}
      if(!p){if(SEL)E.z.onclick();return;}{if(+p===SEL&&!PICK||Date.now()-ZT<450)return;rein(+p);}};
    E.g.onkeydown=function(e){var p=e.target.getAttribute('data-k');if(p&&(e.key==='Enter'||e.key===' ')){e.preventDefault();rein(+p);}};
  }
  PICK=null;if(!k)SEL=0;E.i.blur();if(k)FALL=STILL?1:750;zeig();F.scrollTop=0;
  if(k){teile(false);E.g.getBoundingClientRect();setTimeout(function(){teile(true);},120);}
}
function flieg(z){
  cancelAnimationFrame(RAF);var a=BOX.slice(),t0=0,still=STILL;
  if(a.join()===z.join())return mass();
  RAF=requestAnimationFrame(function f(t){t0=t0||t;var p=still?1:Math.min(1,(t-t0)/520),e=1-Math.pow(1-p,3);BOX=a.map(function(v,i){return v+(z[i]-v)*e;});E.g.setAttribute('viewBox',BOX.map(function(v){return v.toFixed(1);}).join(' '));mass();if(p<1)RAF=requestAnimationFrame(f);});
}
/* Kleber mit Zeichnungen: so viele wie Platz haben, der Rest bleibt ein Punkt */
var FALL=false,KLEB=[],SEHE=null;
function mass(){if(!SEHE)return;var q=Math.min(SEHE.width/BOX[2],SEHE.height/BOX[3]),k=(1/q).toFixed(4);KLEB.forEach(function(g){g.firstChild.setAttribute('transform','scale('+k+')');});}
function schild(o,w,h,nr){return '<rect class="lo" x="'+-w/2+'" y="'+-h/2+'" width="'+w+'" height="'+h+'"/><image href="'+esc(o.lg)+'" x="'+(1.5-w/2)+'" y="'+(1.5-h/2)+'" width="'+(w-3)+'" height="'+(h-3)+'" preserveAspectRatio="xMidYMid slice"/>'+(nr?'<g class="nr" transform="translate('+(-w/2)+' '+(-h/2)+')"><circle r="'+(innerWidth<700?10:13)+'"/><text style="font-size:'+(innerWidth<700?14:18)+'px">'+nr+'</text></g>':'');}
var PART={};
/* ── Orientierung (SP_ORT v1): was unter den Klebern liegt ── */
var ORT=null;
function linien(s){return s.split('|').map(function(x){return 'M'+x.split(' ').join('L');}).join('');}
function grund(){if(ORT)return;fetch('/sp-karte.json').then(function(r){if(!r.ok)throw r.status;return r.json();}).then(function(d){ORT=d;
  [].forEach.call(E.g.querySelectorAll('[data-t]'),function(t){var o=d[t.getAttribute('data-t')];if(!o)return;t.querySelector('.fi-st').innerHTML=(o.w?'<path class="w" d="'+linien(o.w)+'z"/>':'')+o.s.map(function(s){return '<path class="s" d="'+linien(s[1])+'"/>';}).join('')+o.f.map(function(s){return '<path class="f" d="'+linien(s[1])+'"/>';}).join('');});
  if(SEL&&IST&&!F.hidden)zeig();}).catch(function(){});}
/* Kreis-Punkt zu Bildschirm-Punkt */
function dort(k,x,y,q){var p=KR[k];return [(p[6]+p[8]+(x-p[6])*p[10])*q,(p[7]+p[9]+(y-p[7])*p[10])*q];}
/* Wahrzeichen: eigene Zeichnungen mit Namen, nahe bei ihrem echten Ort */
function wahr(k,q,eng,box,V,H2){if(!ORT||!ORT[k])return;var g=eng?42:62,n=0,b=KR[k][4],e=KR[k],max=eng?2:4;
  ORT[k].d.forEach(function(o){if(n>=max)return;var p=dort(k,o[2],o[3],q),w=Math.max(g,o[0].length*(eng?6:7)),best=null;
    [[0,0],[0,-.55],[.6,0],[-.6,0],[0,.55],[.6,-.5],[-.6,-.5],[.6,.5],[-.6,.5],[1.1,0],[-1.1,0],[0,-1.1],[0,1.1]].some(function(v){var x=p[0]+v[0]*g,y=p[1]+v[1]*g,r=[x-w/2-2,y-g/2-2,x+w/2+2,y+g/2+17];
      if(box.some(function(c){return r[0]<c[0]+c[2]+2&&r[2]>c[0]-c[2]-2&&r[1]<c[1]+c[2]+2&&r[3]>c[1]-c[2]-2;})||V.some(function(z){return r[0]<z[2]&&r[2]>z[0]&&r[1]<z[3]&&r[3]>z[1];}))return false;best=[x,y,r];return true;});
    if(!best)return;n++;V.push(best[2]);
    H2.push('<g transform="translate('+(best[0]/q).toFixed(1)+' '+(best[1]/q).toFixed(1)+')"><g><svg class="fi-q" x="'+-g/2+'" y="'+-g/2+'" width="'+g+'" height="'+g+'" viewBox="0 0 64 64" style="stroke-width:3;--a:'+o[4]+'">'+ORT.z[o[1]]+'</svg><text class="o2" y="'+(g/2+9)+'" style="text-anchor:middle;stroke:'+e[5]+'">'+esc(o[0])+'</text></g></g>');});}
/* Bahnhöfe und Plätze: die wichtigsten zuerst, nur wo Platz ist. Gibt belegte Rechtecke zurück. */
function halte(k,q,eng,box,H2,V){var R=V.slice(),max=R.length+(eng?2:6),b=KR[k][4];if(!ORT||!ORT[k])return R;
  ORT[k].o.forEach(function(o){if(R.length>=max)return;var p=dort(k,o[2],o[3],q),w=o[1].length*(eng?6.3:7.2)+8,x=p[0],y=p[1];
    var seite=[[x-10,y-10,x+13+w,y+10,13,'start'],[x-13-w,y-10,x+10,y+10,-13,'end']].filter(function(r){return r[0]>(b[0]-(eng?0:8))*q&&r[2]<(b[2]+(eng?0:14))*q&&!R.concat(box.map(function(c){return [c[0]-c[2]-3,c[1]-c[2]-3,c[0]+c[2]+3,c[1]+c[2]+3];})).some(function(z){return r[0]<z[2]&&r[2]>z[0]&&r[1]<z[3]&&r[3]>z[1];});})[0];
    if(!seite)return;R.push(seite);
    H2.push('<g transform="translate('+(x/q).toFixed(1)+' '+(y/q).toFixed(1)+')"><g>'+(o[0]==='S'?'<rect class="op" x="-8" y="-8" width="16" height="16"/><text class="os" y=".5">S</text>':'<circle class="op" r="5"/>')+'<text class="o2" x="'+seite[4]+'" y=".5" style="text-anchor:'+seite[5]+';stroke:'+KR[k][5]+'">'+esc(o[1])+'</text></g></g>');});return R;}
/* Namen von Strassen und Wasser: liegen auf der Linie, wo sie gerade ist und nichts im Weg steht */
function namen(k,q,eng,box,R,H2,erst){if(!ORT||!ORT[k])return;var B=R,n=0,da=namen.da=erst?{}:namen.da||{};
  function frei(x,y,w,a){for(var i=-1;i<=1;i+=.25){var px=x+Math.cos(a)*w/2*i,py=y+Math.sin(a)*w/2*i;if(box.some(function(c){return Math.hypot(c[0]-px,c[1]-py)<c[2]+9;})||B.some(function(r){return px>r[0]-7&&px<r[2]+7&&py>r[1]-7&&py<r[3]+7;}))return false;}return true;}
  function auf(name,s,kl,w){var P=[],best=null;s.split('|').forEach(function(l){var L=l.split(' ').map(function(c){c=c.split(',');return dort(k,+c[0],+c[1],q);}),Z=[];
      for(var i=1,r=0;i<L.length;i++){var d=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);for(;r<d;r+=8)Z.push([L[i-1][0]+(L[i][0]-L[i-1][0])*r/d,L[i-1][1]+(L[i][1]-L[i-1][1])*r/d]);r-=d;}
      var sp=Math.ceil(w/8);for(var a=0;a+sp<Z.length;a+=2)P.push(Z.slice(a,a+sp+1));});
    P.forEach(function(z){var A=z[0],C=z[z.length-1],l=Math.hypot(C[0]-A[0],C[1]-A[1]),bg=0;if(l<w*.82)return;z.forEach(function(p){bg=Math.max(bg,Math.abs((C[0]-A[0])*(A[1]-p[1])-(A[0]-p[0])*(C[1]-A[1]))/l);});if(bg>13)return;
      var x=(A[0]+C[0])/2,y=(A[1]+C[1])/2,a=Math.atan2(C[1]-A[1],C[0]-A[0]);if(a>Math.PI/2)a-=Math.PI;if(a<=-Math.PI/2)a+=Math.PI;if(!best||bg<best[3]-.5)if(frei(x,y,w,a))best=[x,y,a,bg];});
    if(!best)return;n++;da[name]=1;for(var i=-1;i<=1;i+=.25){var px=best[0]+Math.cos(best[2])*w/2*i,py=best[1]+Math.sin(best[2])*w/2*i;B.push([px-6,py-6,px+6,py+6]);}
    H2.push('<g transform="translate('+(best[0]/q).toFixed(1)+' '+(best[1]/q).toFixed(1)+')"><g><g transform="rotate('+(best[2]*57.2958).toFixed(1)+')"><text class="'+kl+'">'+esc(name)+'</text></g></g></g>');}
  if(erst){ORT[k].s.forEach(function(s){if(n<(eng?1:3))auf(s[0],s[1],'o1',s[0].length*(eng?6.4:7.9)+6);});return;}
  if(ORT[k].w){var W=ORT[k].w.split('|')[0].split(' ').map(function(c){c=c.split(',');return dort(k,+c[0],+c[1],q);}),X=W.map(function(p){return p[0];}),Y=W.map(function(p){return p[1];}),best=null,bd=1e9,x0=Math.min.apply(0,X),x1=Math.max.apply(0,X),y0=Math.min.apply(0,Y),y1=Math.max.apply(0,Y);
    var drin=function(px,py){var c=false;for(var i=0,j=W.length-1;i<W.length;j=i++)if((W[i][1]>py)!==(W[j][1]>py)&&px<(W[j][0]-W[i][0])*(py-W[i][1])/(W[j][1]-W[i][1])+W[i][0])c=!c;return c;};
    for(var gx=x0;gx<x1;gx+=8)for(var gy=y0;gy<y1;gy+=8){var gd=Math.hypot(gx-(x0+x1)/2,gy-(y0+y1)/2);if(gd<bd&&drin(gx-34,gy-7)&&drin(gx+34,gy-7)&&drin(gx-34,gy+7)&&drin(gx+34,gy+7)&&frei(gx,gy,68,0)){bd=gd;best=[gx,gy];}}
    if(best){var mx=best[0],my=best[1];B.push([mx-40,my-12,mx+40,my+12]);H2.push('<g transform="translate('+(mx/q).toFixed(1)+' '+(my/q).toFixed(1)+')"><g><text class="o3">Zürisee</text></g></g>');}}
  ORT[k].f.forEach(function(s){auf(s[0],s[1],'o3',s[0].length*9+10);});
  ORT[k].s.forEach(function(s){if(!da[s[0]]&&n<(eng?6:12))auf(s[0],s[1],'o1',s[0].length*(eng?6.4:7.9)+6);});}
function kleben(alles){
  var b=SEL&&KR[SEL][4],w=b&&b[2]-b[0],h=b&&b[3]-b[1],m=b&&Math.max(w,h)*.09,z=b?[b[0]-m,b[1]-m,w+2*m,h*1.13+2*m]:GANZ,eng=innerWidth<700,H=[],box=[],UEB=[],mo=motiv(E.i.value);
  SEHE=E.g.getBoundingClientRect();var q=Math.min(SEHE.width/z[2],SEHE.height/z[3]),r=SEL?(eng?20:25):eng?14:21,n=0;
  DATEN.forEach(function(o){o.s=0;});
  if(!alles||SEL){var D=TREFF.filter(function(o){return o.x&&(!SEL||+o.kr===SEL);});if(PICK)D=PICK.concat(D.filter(function(o){return PICK.indexOf(o)<0;}));
    D=D.filter(function(o){return PICK&&PICK[0]===o;}).concat(D.filter(function(o){return o.lg&&!(PICK&&PICK[0]===o);}).sort(function(a,b){return b.rg-a.rg;}),D.filter(function(o){return !o.lg&&!(PICK&&PICK[0]===o);}).sort(function(a,b){if(!alles)return 0;var z=ZEIT[UHR][4].split(' ');return (z.indexOf(was(b))>=0)-(z.indexOf(was(a))>=0);}));
    var HR=null,H2=[];D.forEach(function(o){if(SEL&&!HR&&!o.lg&&!(PICK&&PICK[0]===o)){HR=[];wahr(SEL,q,eng,box,HR,H2);namen(SEL,q,eng,box,HR,H2,true);HR=halte(SEL,q,eng,box,H2,HR);}if(n>=(SEL?eng?15:26:60)){if(o.x)UEB.push([o,o.x*q,o.y*q]);return;}var x=o.x*q,y=o.y*q,p=KR[o.kr];if(!SEL&&p[3]>55){var nx=(p[6]+p[8]+(p[1]-p[6])*p[10])*q,ny=(p[7]+p[9]+(p[2]-p[7])*p[10])*q,ab=Math.hypot(x-nx,y-ny)||1,min=p[3]*.5*q+r;if(ab<min){x=nx+(x-nx||1)/ab*min;y=ny+(y-ny)/ab*min;}}
      var R=(PICK&&PICK[0]===o?r*1.3:r)*(o.lg?(o.rg===2?1.85:1.45):1);
      if(o.lg)for(var v=0;v<40;v++){var c=box.filter(function(k){return Math.abs(k[0]-x)<(k[2]+R)*.92&&Math.abs(k[1]-y)<(k[2]+R)*.62;})[0];if(!c)break;var wx=x-c[0],wy=(y-c[1])*1.5||1,wl=Math.hypot(wx,wy)||1;x+=wx/wl*6;y+=wy/wl*6;}
      else if(box.some(function(k){return Math.hypot(k[0]-x,k[1]-y)<(k[2]+R)*(SEL?1.22:1.02);})||SEL&&HR&&!(PICK&&PICK[0]===o)&&HR.some(function(r){return Math.hypot(x-Math.max(r[0],Math.min(x,r[2])),y-Math.max(r[1],Math.min(y,r[3])))<R+2;})){UEB.push([o,x,y]);return;}o.s=1;n++;o.g=[];o.sx=x/q;o.sy=y/q;box.push([x,y,R,o]);});
    UEB.forEach(function(u){var best=null,bd=1e9;box.forEach(function(k){if(k[3].kr!=u[0].kr)return;var d=Math.hypot(k[0]-u[1],k[1]-u[2]);if(d<bd){bd=d;best=k;}});if(best)best[3].g.push(u[0]);});
    var T=[];
    box.forEach(function(k,i){var o=k[3],an=PICK&&PICK[0]===o,t='',l=o.t.length>20?o.t.slice(0,18).trim()+'…':o.t,B0=l.length*4.6,Y=k[1]+(o.lg?k[2]*.6:k[2])+13;
      if(SEL&&(an||!(HR||[]).some(function(r){return k[0]-B0<r[2]&&k[0]+B0>r[0]&&Y-8<r[3]&&Y+8>r[1];})&&!box.some(function(j){return j!==k&&Math.abs(j[0]-k[0])<B0+j[2]&&Math.abs(j[1]-Y)<9+j[2];}))&&!T.some(function(j){return Math.abs(j[0]-k[0])<B0+j[2]&&Math.abs(j[1]-Y)<17;})){T.push([k[0],Y,B0]);t='<text y="'+((o.lg?k[2]*.6:k[2])+17)+'" style="stroke:'+KR[o.kr][5]+'">'+esc(l)+'</text>';}
      H.push('<g transform="translate('+(k[0]/q).toFixed(1)+' '+(k[1]/q).toFixed(1)+')"'+(an?' class="an"':'')+'><g><g'+(FALL?' class="fall" style="animation-delay:'+(FALL+i*38)+'ms"':'')+'>'+(o.lg?schild(o,k[2]*1.8,k[2]*1.2):'<circle class="s" r="'+k[2]+'"/><svg class="fi-q" x="'+-k[2]*.66+'" y="'+-k[2]*.66+'" width="'+k[2]*1.32+'" height="'+k[2]*1.32+'" viewBox="0 0 64 64" style="--a:'+(an?'#ff2d00':(KAT[o.k]||KAT.gewerbe)[1])+'">'+B[mo||was(o)]+'</svg>')+(o.g.length&&!an?'<g class="pl" transform="translate('+(o.lg?k[2]*.9:k[2]*.72)+' '+(o.lg?-k[2]*.6:-k[2]*.72)+')"><rect x="'+-(o.g.length>9?13:9)+'" y="-9" width="'+(o.g.length>9?26:18)+'" height="18" rx="9"/><text y=".5">+'+o.g.length+'</text></g>':'')+t+'</g></g></g>');});if(SEL){if(!HR){HR=[];wahr(SEL,q,eng,box,HR,H2);namen(SEL,q,eng,box,HR,H2,true);HR=halte(SEL,q,eng,box,H2,HR);}T.forEach(function(j){HR.push([j[0]-j[2],j[1]-8,j[0]+j[2],j[1]+8]);});namen(SEL,q,eng,box,HR,H2);H=H.concat(H2);}}
  PART={};
  if(alles&&!SEL){TREFF.forEach(function(o){if(o.lg&&o.rg===2&&KR[o.kr]){var a=PART[o.kr]=PART[o.kr]||[];if(a.length<2)a.push(o);}});
    var i=0,W=eng?47:90;Object.keys(PART).forEach(function(k){var p=KR[k],x=p[6]+p[8]+(p[1]-p[6])*p[10],y=p[7]+p[9]+(p[2]-p[7])*p[10];
      PART[k].forEach(function(o,n,a){H.push('<g transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+')"><g><g'+(FALL?' class="fall" style="animation-delay:'+(FALL+i++*70)+'ms"':'')+'><g transform="translate('+(a.length>1?(n?W*.1:-W*.1):0)+' '+(a.length>1?(n?.36:-.36)*W:0)+') rotate('+([-3,2,-2,3][k%4]*(n?-1:1))+')">'+schild(o,W,W/1.5,n?0:k)+'</g></g></g></g>');});});}
  E.y.innerHTML=H.reverse().join('');KLEB=[].slice.call(E.y.children);
  if(FALL&&!STILL){var hp={};box.forEach(function(k,i){if(!(k[3].kr in hp))hp[k[3].kr]=FALL+i*38+380;});Object.keys(hp).forEach(function(k){var g=E.g.querySelector('[data-t="'+k+'"] .fi-hp');g.classList.remove('hopp');g.getBoundingClientRect();g.style.animationDelay=hp[k]+'ms';g.classList.add('hopp');});}
  FALL=false;return z;
}
/* Buchstabe um Buchstabe schreiben, dann auf die Karte */
function tippe(w){var i=0;E.h.style.pointerEvents='none';(function f(){E.i.value=w.slice(0,++i);if(i<w.length)return setTimeout(f,STILL?0:45);setTimeout(function(){E.h.style.pointerEvents='';if(IST)neu();else ansicht(true);},STILL?0:160);})();}
/* Der Zufall ist nie gekauft: jedes Lokal hat gleich viel Chance in seinem Kreis.
   Überrasch mi: ein Licht läuft durch die Kreise, wird langsamer und bleibt bei einem Lokal stehen */
function zufall(){
  if(!DATEN||!E.g||E.w.disabled)return;if(OFFEN===2)OFFEN=0;
  var v=E.i.value.trim(),h=heute(),jetzt=new Date().toLocaleTimeString('de-CH',{timeZone:'Europe/Zurich',hour:'2-digit',minute:'2-digit'}),L=(OFFEN===1?treffer(v).L.filter(function(o){return !o.tm;}):v.length>1?suche(v).L:DATEN).filter(function(o){return o.x&&(o.k!=='event'||o.d===h&&String(o.z||'')>jetzt||v.length>1);});if(v.length<2){var zs=ZEIT[UHR<0?jetztzeit():UHR][4].split(' '),L2=L.filter(function(o){return zs.indexOf(was(o))>=0;});if(L2.length)L=L2;}if(!feier()&&(UHR<0||UHR===jetztzeit())){var L3=L.filter(function(o){var z=stand(o);return !z||z.o;});if(L3.length)L=L3;}if(!L.length)L=DATEN.filter(function(o){return o.x&&o.k!=='event';});if(!L.length)return;
  var K={};L.forEach(function(o){(K[o.kr]=K[o.kr]||[]).push(o);});var ks=Object.keys(K),k=ks[Math.floor(Math.random()*ks.length)],o=K[k][Math.floor(Math.random()*K[k].length)],n=0,ende=STILL?0:17,war=0;
  E.w.disabled=true;E.g.classList.add('rolle');SEL=0;PICK=null;E.i.blur();TREFF=[];kleben(true);E.y.innerHTML='';KLEB=[];E.z.hidden=true;flieg(GANZ);F.classList.remove('voll');E.g.classList.remove('nah');E.n.textContent='Züri überleit …';E.q.hidden=true;[].forEach.call(E.g.querySelectorAll('.fi-ma'),function(m){m.innerHTML='';});[].forEach.call(E.g.querySelectorAll('.fi-hp'),function(m){m.classList.remove('puls');m.style.animationDuration='';});E.l.innerHTML='';E.m.hidden=true;
  var A=[].slice.call(E.g.querySelectorAll('[data-t]'));
  (function f(){if(F.hidden||!IST){E.w.disabled=false;E.g.classList.remove('rolle');return;}
    var c=n>=ende?+k:+Object.keys(KR)[Math.floor(Math.random()*12)];if(n<ende&&c===war)c=c%12+1;war=c;
    A.forEach(function(t){t.firstChild.lastChild.style.opacity=1;var an=+t.getAttribute('data-t')===c;t.classList.toggle('leer',!an);var hp=t.firstChild;hp.classList.remove('hopp');if(an){hp.style.animationDelay='0ms';hp.getBoundingClientRect();hp.classList.add('hopp');}});
    if(n++<ende)return setTimeout(f,55+Math.pow(n/ende,3)*330);
    setTimeout(function(){E.w.disabled=false;E.g.classList.remove('rolle');stufeRein(+k);SEL=+k;PICK=[o];GLUECK=true;FALL=420;zeigt=24;zeig();},STILL?0:650);})();
}
var GLUECK=false;
/* zuerst liegen die Kreise wie die echte Stadt beisammen, dann rücken sie auseinander */
function teile(auseinander){[].forEach.call(E.g.querySelectorAll('[data-t]'),function(g){var q=KR[g.getAttribute('data-t')],a=auseinander?1:0;g.style.transform='translate('+(q[6]+a*q[8])+'px,'+(q[7]+a*q[9])+'px) scale('+(a?q[10]:1)+') translate('+-q[6]+'px,'+-q[7]+'px)';if(!a){g.style.transition='none';}else g.style.transition='';});}
function male(alles){
  var Z={},ruhe=alles&&!SEL,pop=ruhe&&!STILL&&(FALL||POP);POP=0;
  if(UHR<0)UHR=jetztzeit();
  TREFF.forEach(function(o){if(KR[o.kr])Z[o.kr]=(Z[o.kr]||0)+1;});
  var ziel=kleben(alles);
  [].forEach.call(E.g.querySelectorAll('[data-t]'),function(t){var k=+t.getAttribute('data-t');
    t.classList.toggle('leer',!Z[k]||!!(SEL&&SEL!==k));t.firstChild.firstChild.setAttribute('aria-label','Kreis '+k+', '+(Z[k]||0)+' Treffer');
    t.firstChild.lastChild.style.opacity=SEL===k?.14:PART[k]&&ruhe?0:1;t.firstChild.lastChild.style.strokeWidth=0;});
  var L=malZeit(ruhe,pop);
  E.q.hidden=!ruhe;
  if(ruhe){[].forEach.call(E.q.children,function(b,i){b.setAttribute('aria-pressed',i===UHR);});
    E.n.innerHTML='<b>Züri '+ZEIT[UHR][1]+'</b><u>'+(L.n?(L.morn?'Morn':'Hüt')+(L.n===1?' lauft 1 Event.':' laufed '+L.n+' Events.')+' Je schnäller en Kreis chlopft, desto meh lauft.':'Tippe auf einen Kreis oder schreib, was du suchst.')+'</u>';}
  E.g.classList.toggle('nah',!!SEL&&!!Z[SEL]);E.z.hidden=!SEL;E.kz.hidden=!SEL;
  if(SEL)[].forEach.call(E.kz.children,function(b){var k=+b.getAttribute('data-z');b.classList.toggle('an',k===SEL);b.classList.toggle('leer',!Z[k]);if(k===SEL){b.setAttribute('aria-current','true');E.kz.scrollLeft=b.offsetLeft-(E.kz.clientWidth-b.offsetWidth)/2;}else b.removeAttribute('aria-current');});flieg(ziel);
}
var POP=0;
function neu(){zeigt=24;an=-1;PICK=null;SEL=0;FALL=60;
  if(IST&&DATEN&&E.i.value.trim().length>1){var r=treffer(E.i.value.trim()),K={};r.L.forEach(function(o){if(KR[o.kr])K[o.kr]=1;});K=Object.keys(K);if(KR[r.kr]&&!r.weg)SEL=r.kr;else if(K.length===1)SEL=+K[0];if(SEL){var se=SEL;SEL=0;stufeRein(se);SEL=se;}}
  zeig();F.scrollTop=0;}
function wann(o){var d=new Date(o.d+'T12:00:00');return (o.d===heute()?'Heute':['So','Mo','Di','Mi','Do','Fr','Sa'][d.getDay()]+' '+d.getDate()+'.'+(d.getMonth()+1)+'.')+(o.z&&!/^00:00/.test(o.z)?', '+String(o.z).slice(0,5):'');}
function karte(o){var z=stand(o),f=feier(),st=o.tm?'<span class="st t">Nur auf Termin</span>':!z?'':f?'<span class="st">'+esc(f)+': Zeiten prüfen</span>':'<span class="st'+(z.o?z.r<=30?' g':' o':'')+'">'+esc(z.t)+'</span>';var K=KAT[o.k]||KAT.gewerbe;return '<a href="'+esc(o.u)+'" style="--c:'+K[1]+'"><div class="fi-b'+(o.lg?' lo':'')+'">'+(o.lg?'':bild(was(o)))+(o.lg||o.img?'<img src="'+esc(o.lg||o.img)+'"'+(o.lg?' style="object-fit:contain"':'')+' alt="" loading="lazy" onerror="this.remove()">':'')+'</div><div class="fi-t">'+(o.lg?'<span class="pa">'+(o.rg===2?'Sponsor vom Kreis '+esc(o.kr):'Partner')+'</span>':'')+'<b>'+esc(o.t)+'</b><span><i>'+esc(o.art||K[0])+'</i>'+(o.kr?', Kreis '+esc(o.kr):'')+'<br>'+esc(o.k==='event'?wann(o)+(o.ort?', '+o.ort:''):o.ort||'')+'</span>'+st+'</div></a>';}
function wege(){return '<div class="fi-w" style="grid-column:1/-1"><a href="/gastro.html">Gastro</a><a href="/shopping.html">Shopping</a><a href="/events.html">Events</a><a href="/kultur.html">Kultur</a><a href="/tuuschi.html">Auf Tuuschi schauen</a></div>';}
function zeig(){liste();if(IST&&DATEN)male(E.leer);GLUECK=false;merke();}
function liste(){
  if(!DATEN)return;
  var v=E.i.value.trim(),r=treffer(v),ft=feier(),leer=!r.an&&(v.length<2||(!r.w.length&&!r.kr)),L=leer?(IST?DATEN:[]):r.L;
  E.o.hidden=!!ft;dreh(r.an);E.leer=leer;E.h.hidden=!leer||IST;if(!IST)E.q.hidden=true;TREFF=L;F.classList.toggle('voll',IST&&(!leer||!!SEL));E.l.classList.toggle('fi-lw',!L.length);E.l.scrollLeft=0;
  if(leer&&!SEL){E.n.textContent=ft&&r.off?'Heute ist '+ft+'. Da gelten oft andere Zeiten, frag lieber kurz nach.':IST?'Tippe auf einen Kreis oder schreib, was du suchst.':'Tippe auf einen Zettel oder schreib, worauf du Lust hast. '+DATEN.length+' Lokale, Läden und Events warten.';E.l.innerHTML='';E.m.hidden=true;return;}
  if(!L.length){E.n.textContent='Dazu haben wir noch nichts'+(r.kr?' im Kreis '+r.kr:'')+(r.bald?' mit Öffnungszeiten':'')+'. Versuch ein anderes Wort oder schau hier:';E.l.innerHTML=wege();E.m.hidden=true;return;}
  var G=L.length;if(IST&&SEL)L=L.filter(function(o){return +o.kr===SEL;});if(IST&&SEL&&leer)L=L.slice().sort(function(a,b){var z=function(o){return (o.st||0)*4+(ZEIT[UHR][4].split(' ').indexOf(was(o))>=0?2:0)+(o.img?1:0);};return z(b)-z(a);});if(IST&&PICK)L=PICK;
  var kopf=IST&&SEL?'<b>Kreis '+SEL+'</b> <em>'+QN[SEL]+'</em>':'';
  E.n.innerHTML=kopf+'<u>'+esc(IST&&GLUECK?'Züri hät entschide. Da gaasch hi:':IST&&PICK?(L.length>1?'Das da und '+(L.length-1)+(L.length===2?' Nachbar:':' Nachbarn:'):'Genau hier:'):IST&&SEL?(L.length?(r.bald?'Hier hat gerade nichts offen. '+(L.some(function(o){return o.tm;})?(L.length>1?'Auf Termin, oder was als Nächstes öffnet:':'Auf Termin geht es hier:'):'Als Nächstes öffnet:'):(r.an&&!r.wach?zahl(L,r.an).join(''):L.length+(leer?' Lokale, Läden und Events':' Treffer'))):'Im Kreis '+SEL+' gibt es dazu nichts. Schau in den farbigen Kreisen.')
    :r.wach?'Davon hat gerade nichts zu:':r.bald?(r.ter?(L.length>r.ter?'Gerade hat nichts davon offen. Auf Termin, oder was als Nächstes öffnet:':'Hier geht es auf Termin:'):'Gerade hat nichts davon offen. Als Nächstes öffnet:'):r.weg?'Im Kreis '+r.weg+' haben wir dazu noch nichts, in anderen Kreisen schon:':r.teil?(r.w.length>1?'Alles zusammen hat niemand. Hier ist von jedem etwas:':'Das hier kommt am nächsten:'):(r.an?zahl(L,r.an)[0]:G+' Treffer')+(r.kr?' im Kreis '+r.kr:'')+(r.an?zahl(L,r.an)[1]:''))+'</u>';
  E.l.innerHTML=L.slice(0,zeigt).map(karte).join('');E.m.hidden=L.length<=zeigt;
}
/* Der Bildschirm wird aus dem Knopf herausgezogen und beim Schliessen wieder hineingeschoben */
var KNOPF=null,ZIEHT=null;
function rahmen(){var b=KNOPF&&KNOPF.isConnected&&KNOPF.getBoundingClientRect(),w=innerWidth,h=innerHeight;
  if(!b||!b.width||b.bottom<0||b.top>h)return 'inset('+(h/2-25)+'px '+(w/2-90)+'px '+(h/2-25)+'px '+(w/2-90)+'px round 30px)';
  return 'inset('+Math.max(0,b.top).toFixed(0)+'px '+Math.max(0,w-b.right).toFixed(0)+'px '+Math.max(0,h-b.bottom).toFixed(0)+'px '+Math.max(0,b.left).toFixed(0)+'px round 30px)';}
function ziehe(rein,dann){
  if(ZIEHT){ZIEHT.onfinish=null;ZIEHT.cancel();ZIEHT=null;}
  if(STILL||!F.animate)return dann&&dann();
  var klein=rahmen(),gross='inset(0px 0px 0px 0px round 0px)',innen=[].slice.call(F.children);
  innen.forEach(function(x){x.animate(rein?[{opacity:0,transform:'scale(.92)'},{opacity:0,transform:'scale(.92)',offset:.42},{opacity:1,transform:'none'}]:[{opacity:1},{opacity:0,offset:.4},{opacity:0}],{duration:rein?640:420,easing:'ease-out'});});
  ZIEHT=F.animate(rein?[{clipPath:klein},{clipPath:gross}]:[{clipPath:gross},{clipPath:klein}],{duration:rein?640:420,easing:rein?'cubic-bezier(.75,0,.15,1)':'cubic-bezier(.6,0,.3,1)'});
  ZIEHT.onfinish=function(){ZIEHT=null;if(dann)dann();};
}
function rest(an){[].forEach.call(document.body.children,function(x){if(x!==F&&x.tagName!=='SCRIPT'&&x.tagName!=='STYLE')x.inert=an;});}
/* Merkt sich die Suche für die Zurück-Taste. Nur im Browser, die Adresse bleibt gleich. */
function stufeRein(k){try{var h=history.state;if(!h||!h.fi||h.fi.t)return;var v=SEL;SEL=0;merke();SEL=v;history.pushState({fi:{q:E.i.value,k:IST,s:k,o:OFFEN,t:1}},'');}catch(e){}}
function rein(k){stufeRein(k);SEL=k;PICK=null;zeigt=24;E.i.blur();zeig();F.scrollTop=0;var p=E.n.parentNode;if(p.scrollTop)p.scrollTop=0;}
function merke(){if(!F||F.hidden)return;try{var h=history.state;if(h&&h.fi)history.replaceState({fi:{q:E.i.value,k:IST,s:SEL,o:OFFEN,t:h.fi.t}},'');}catch(e){}}
function auf(text,karte,kreis,still,offen){
  if(!F)bau();if(!F.hidden)return;OFFEN=+offen||0;
  zurueck=document.activeElement;F.hidden=false;document.documentElement.style.overflow='hidden';rest(true);
  E.i.value=typeof text==='string'?text:'';F.scrollTop=0;
  try{if(!(history.state&&history.state.fi))history.pushState({fi:{q:E.i.value}},'');}catch(e){}
  if(!still)ziehe(true);
  if(!(window.matchMedia&&matchMedia('(pointer:coarse)').matches))E.i.focus();else {F.tabIndex=-1;F.style.outline='none';F.focus({preventScroll:true});}
  var n=0;E.i.placeholder=BSP[0];clearInterval(E.t);E.t=setInterval(function(){E.i.placeholder=BSP[n=(n+1)%BSP.length];},2200);
  if(!DATEN)E.n.textContent='Lädt …';
  lade().then(function(){if(F.hidden)return;if(karte){if(!IST)ansicht(true);if(kreis){SEL=kreis;zeig();}}else{if(IST)ansicht(false);neu();}}).catch(function(){E.n.textContent='Die Suche ist gerade nicht erreichbar. Schau hier:';E.l.innerHTML=wege();});
}
function weg(){if(!F||F.hidden)return;clearInterval(E.t);rest(false);ziehe(false,function(){F.hidden=true;document.documentElement.style.overflow='';});if(zurueck&&zurueck.focus)zurueck.focus({preventScroll:true});}
function zu(){var h=history.state;if(h&&h.fi)history.go(h.fi.t?-2:-1);else weg();}
addEventListener('popstate',function(e){var f=e.state&&e.state.fi;ZR=0;if(!f)return weg();if(!F||F.hidden)return auf(f.q,f.k,f.s,false,f.o);
  /* die Suche ist offen: einen Schritt zurück, von einem Kreis zu allen Kreisen */
  if(SEL===(+f.s||0)&&IST===!!f.k)return zu();if(IST!==!!f.k)ansicht(!!f.k);SEL=+f.s||0;PICK=null;zeigt=24;zeig();});
spFinden.auf=auf;
var RZ=0;addEventListener('resize',function(){clearTimeout(RZ);RZ=setTimeout(function(){if(F&&!F.hidden&&IST&&!E.w.disabled)zeig();},180);});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-sp-finden]');if(b){e.preventDefault();KNOPF=b;auf(b.getAttribute('data-sp-finden')||'');}});
/* Sobald der Finger auf den Knopf zugeht, laden die Daten schon */
document.addEventListener('pointerdown',function(e){if(e.target.closest&&e.target.closest('[data-sp-finden]'))lade().catch(function(){});},{passive:true});
(function(){var h=history.state,q=new URLSearchParams(location.search).get('q');KNOPF=document.querySelector('[data-sp-finden]');
  if(h&&h.fi)auf(h.fi.q,h.fi.k,h.fi.s,true,h.fi.o);else if(q)auf(q.slice(0,80));})();
})();
