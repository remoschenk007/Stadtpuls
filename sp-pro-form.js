/* SP_PRO_FORM v2 (24.12.2026) — «Bekannt für» pro Unterkategorie
   SP_PRO_FORM v1 (18.12.2026) — Gratis / Pro wähle i /mitmache/ und /mein-lokal/
   Iibinde: script-Tag mit src=/sp-pro-form.js, denn im Modul-Script: spPro.init({mode:"full"|"wish", sb, loc})
   'full' (Mis Lokal): Spezialitäte, Galerie (6 Bilder), Charte (Bild/PDF)
   'wish' (Mitmache):  nur d Wahl — Inhalt chunnt nach de Freigab über «Mis Lokal» */
(function(){
var MAXG=6, MAXSP=5;
var CHIPS={
  'Gastro':['Pizza','Pasta','Burger','Cordon bleu','Schnitzel','Fondue','Raclette','Rösti','Zürcher Geschnetzeltes','Wurst-Käsesalat','Älplermagronen','Steak','Fisch','Sushi','Ramen','Thai','Dim Sum','Curry','Kebab','Tacos','Tapas','Poke Bowl','Vegi','Vegan','Brunch','Kaffee','Kuchen','Mittagessen','Terrasse','Hunde willkommen'],
  'Nachtleben':['Cocktails','Wein','Bier','Apéro','Afterwork','Live-Musig','DJ','Party','Terrasse','Spät offen','Gruppen'],
  'Shopping':['Mode','Vintage','Design','Schmuck','Deli','Wein','Bücher','Geschenke','Bio','Lokal gemacht'],
  'Kultur':['Ausstellung','Zeitgenössische Kunst','Fotografie','Konzert','Theater','Kino','Lesung','Kurs'],
  'Wellness':['Haarschnitt','Make-up','Nägel','Massage','Sauna','Hammam','Day Spa','Yoga','Für Paare','Gutscheine'],
  'Sport':['Probetraining','Kurse','Personal Training','Für Anfänger','Für Kinder','Gruppen'],
  'Gwärb & Service':['Beratung','Offerte gratis','Notfalldienst','Reparatur','Massarbeit']
};
var SUBCHIPS={ /* SP_BK_SUB v1: Chips pro Unterkategorie (Labels wie sp_subkat) */
  'Restaurant':['Mittagessen','Abendessen','Mittagsmenü','Saisonal','Terrasse','Gruppen'],
  'Café':['Kaffee','Brunch','Frühstück','Kuchen','Gipfeli','Hafermilch','Laptop-freundlich'],
  'Bar':['Cocktails','Wein','Bier','Apéro','Afterwork','Terrasse'],
  'Bistro':['Mittagessen','Apéro','Wein','Tagesmenü','Terrasse'],
  'Schwiizerisch':['Fondue','Raclette','Rösti','Zürcher Geschnetzeltes','Cordon bleu','Älplermagronen','Wurst-Käsesalat','Schnitzel'],
  'Italienisch':['Pizza','Pasta','Risotto','Antipasti','Tiramisu','Wein'],
  'Asiatisch':['Sushi','Ramen','Thai','Dim Sum','Curry','Poke Bowl','Bao'],
  'Orientalisch':['Kebab','Mezze','Falafel','Hummus','Shawarma'],
  'Mexikanisch':['Tacos','Burritos','Nachos','Margarita','Guacamole'],
  'Mediterran':['Tapas','Fisch','Mezze','Olivenöl','Wein'],
  'Französisch':['Entrecôte','Croissant','Crêpes','Fromage','Wein'],
  'Spanisch':['Tapas','Paella','Jamón','Sangria','Wein'],
  'Burger & American':['Burger','Fries','Wings','Ribs','Milkshake'],
  'Gourmet':['Degustationsmenü','Weinbegleitung','Saisonal','Regional'],
  'Grill':['Steak','Spare Ribs','Grilliertes Gemüse','Dry Aged'],
  'Fisch':['Fisch','Meeresfrüchte','Sushi','Austern'],
  'Vegetarisch':['Vegi','Vegan','Bowls','Saisonal'],
  'Vegan':['Vegan','Glutenfrei','Bowls','Kuchen'],
  'International':['Brunch','Bowls','Burger','Curry','Mittagessen'],
  'Club':['Techno','House','DJ','Party','Spät offen'],
  'Cocktailbar':['Signature-Cocktails','Gin','Rum','Whisky','Mocktails'],
  'Techno':['Techno','House','DJ','Spät offen'],
  'Jazz':['Live-Jazz','Wein','Cocktails','Jam Session'],
  'Hip-Hop':['Hip-Hop','R&B','DJ','Party'],
  'Rock':['Live-Musig','Rock','Bier','Konzert'],
  'Afterhour':['Afterhour','Techno','House','DJ'],
  'Live-Musig':['Konzert','Live-Musig','Jam Session','Open Mic'],
  'Latin':['Salsa','Reggaeton','Tanzkurs','Party'],
  'Party':['Party','DJ','Gruppen','Geburtstag'],
  'Mode':['Damenmode','Herrenmode','Streetwear','Schuhe','Accessoires','Nachhaltig','Lokal gemacht'],
  'Vintage & Secondhand':['Vintage','Secondhand','Designer-Vintage','Möbel','Schallplatten'],
  'Concept Store':['Design','Geschenke','Wohnaccessoires','Lokal gemacht','Mode'],
  'Swiss Made & Design':['Swiss Made','Möbel','Wohndesign','Handgemacht','Geschenke'],
  'Uhre & Schmuck':['Uhren','Schmuck','Handgemacht','Silber','Gold','Reparatur'],
  'Optik & Brille':['Designbrille','Sonnenbrille','Handgemacht','Gleitsicht','Kontaktlinsen','Sehtest'],
  'Food & Deli':['Käse','Schokolade','Wein','Kaffee','Delikatesse','Bio','Geschenke'],
  'Souvenirs':['Souvenirs','Swiss Made','Schokolade','Geschenke'],
  'Buech & Papeterie':['Bücher','Comics','Papeterie','Schallplatten','Geschenke'],
  'Velo':['Velo','E-Bike','Reparatur','Zubehör','Miete'],
  'Galerie':['Zeitgenössische Kunst','Fotografie','Malerei','Skulptur','Vernissage'],
  'Museum':['Ausstellung','Führung','Familie','Café im Museum'],
  'Theater':['Theater','Komödie','Premiere','Kindertheater'],
  'Oper & Tanz':['Oper','Ballett','Tanz','Konzert'],
  'Kino':['Arthouse','Originalversion','Premiere','Open Air'],
  'Konzertlokal':['Konzert','Klassik','Jazz','Pop'],
  'Atelier':['Kurs','Workshop','Handgemacht','Ausstellung'],
  'Spa & Bad':['Day Spa','Thermalbad','Dampfbad','Massage','Für Paare','Gutscheine'],
  'Sauna & Hammam':['Sauna','Hammam','Dampfbad','Peeling','Frauentag','Private Sauna'],
  'Massage & Erholung':['Klassische Massage','Sportmassage','Thai-Massage','Fussreflexzonen','Floating','Gutscheine'],
  'Yoga & Pilates':['Yoga','Pilates','Reformer','Meditation','Probelektion','Für Anfänger'],
  'Fitness':['Krafttraining','Personal Training','Gruppenkurse','Probetraining','Früh offen'],
  'Klettern & Bouldern':['Bouldern','Klettern','Einsteigerkurs','Für Kinder','Material-Miete'],
  'Tanz':['Salsa','Hip-Hop','Paartanz','Ballett','Probelektion','Für Kinder'],
  'Schwimmbad':['Schwimmkurse','50-Meter-Becken','Aqua-Fit','Familie','Sauna'],
  'Wassersport':['Stand-up-Paddle','Segeln','Surfen','Kajak','Boot mieten','Kurse'],
  'Eisbahn & Sportanlage':['Eislaufen','Schlittschuh-Miete','Platz mieten','Familie','Gruppen'],
  'Velo & Bike':['Velo-Miete','E-Bike','Touren','Reparatur'],
  'Sportschule & Kurse':['Kampfsport','Boxen','Selbstverteidigung','Tennis','Für Kinder','Probelektion'],
  'Coiffeur':['Herrenschnitt','Damenschnitt','Kinderschnitt','Farbe','Balayage','Barber','Bart','Hochsteckfrisur'],
  'Kosmetik & Make-up':['Gesichtsbehandlung','Make-up','Braut-Make-up','Wimpern','Augenbrauen','Permanent Make-up','Naturkosmetik'],
  'Nagelstudio':['Manicure','Pedicure','Gelnägel','Shellac','Nail Art'],
  'Schneiderei':['Änderungen','Massanzug','Massarbeit','Leder','Brautkleider','Reparatur'],
  'Musik & Instrumente':['Gitarren','Klaviere','Blasinstrumente','Schallplatten','Noten','Miete','Reparatur'],
  'Schreiner & Holzbau':['Möbel nach Mass','Küchen','Türen','Fenster','Innenausbau','Reparatur'],
  'Sanitär & Spengler':['Notfalldienst','Badumbau','Boiler','Heizung','Dach','Reparatur'],
  'Elektriker':['Notfalldienst','Installationen','Beleuchtung','Smart Home','Ladestation','Reparatur'],
  'Maler & Gipser':['Innenanstrich','Fassade','Tapeten','Gipserarbeiten','Offerte gratis'],
  'Druckerei & Grafik':['Visitenkarten','Flyer','Plakate','Textildruck','Beschriftungen','Grafik'],
  'Reparatur & Schneiderei':['Änderungen','Massarbeit','Schuhe','Handy','Haushaltgeräte','Restaurierung'],
  'Reinigung & Umzug':['Umzugsreinigung','Büroreinigung','Umzüge','Räumungen','Textilreinigung'],
  'Andere Dienstleistung':['Beratung','Termin online','Offerte gratis']
};
var PH={'Gastro':'z.B. Wurst-Käsesalat','Nachtleben':'z.B. Espresso Martini','Shopping':'z.B. Handgemachte Lederjacke','Kultur':'z.B. Fotografie','Wellness':'z.B. Hammam für zwei','Sport':'z.B. Boxen für Anfänger','Gwärb & Service':'z.B. Möbel nach Mass'};
var PHSUB={'Optik & Brille':'z.B. Handgemachte Titanbrille','Uhre & Schmuck':'z.B. Silberring nach Mass','Mode':'z.B. Lederjacke nach Mass','Food & Deli':'z.B. Alpkäse','Café':'z.B. Flat White','Italienisch':'z.B. Pizza Napoletana','Coiffeur':'z.B. Fade-Cut','Kosmetik & Make-up':'z.B. Braut-Make-up','Nagelstudio':'z.B. Gelnägel','Schneiderei':'z.B. Lederjacke nach Mass','Musik & Instrumente':'z.B. Gitarrenbau','Elektriker':'z.B. Notfalldienst rund um die Uhr','Druckerei & Grafik':'z.B. Siebdruck auf T-Shirts','Galerie':'z.B. Schwarz-Weiss-Fotografie','Velo':'z.B. Gravel-Bikes'};
function subs(){var e=$('f-sub');return String((e&&e.value)||'').split(/[,·\/]+/).map(function(x){return x.trim();}).filter(Boolean);}
function chipList(){var sp=sparte(),out=[];subs().forEach(function(u){(SUBCHIPS[u]||[]).forEach(function(c){if(out.indexOf(c)<0)out.push(c);});});
  if(!out.length)out=(CHIPS[sp]||[]).slice();
  S.sel.forEach(function(c){if(out.indexOf(c)<0)out.unshift(c);}); /* scho gwählti bliibe sichtbar */
  return out.slice(0,18);}
function placeholder(){var u=subs();for(var i=0;i<u.length;i++)if(PHSUB[u[i]])return PHSUB[u[i]];return PH[sparte()]||'z.B. eure Spezialität';}
var KARTE={'Gastro':'Speisekarte','Nachtleben':'Karte','Shopping':'Preisliste','Kultur':'Programm','Wellness':'Angebot','Sport':'Kursplan','Gwärb & Service':'Preisliste'};
var S={mode:'full',sb:null,pro:false,aktivBis:null,sel:[],huus:'',gal:[],karte:null};
// gal: [{url}|{file,prev}] · karte: {url,pdf}|{file,pdf,prev}

function $(id){return document.getElementById(id);}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function sparte(){var e=$('f-sparte');return (e&&e.value)||'Gastro';}
var OK='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#f2c14e" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>';

var CSS='.spp{margin-top:26px}.spp-l{font-size:9px;letter-spacing:2px;text-transform:uppercase;color:#6c6a63;margin:0 0 8px}'
+'.spp-ch{display:grid;grid-template-columns:1fr 1fr;gap:10px}@media(max-width:520px){.spp-ch{grid-template-columns:1fr}}'
+'.spp-o{position:relative;text-align:left;border:1px solid #ffffff1f;background:#0a0a12;border-radius:14px;padding:16px;cursor:pointer;color:#e8e4d9;font:inherit;width:100%}'
+'.spp-o.on{border-color:#e8e4d9}.spp-o.pro.on{border-color:#f2c14e;background:linear-gradient(180deg,#f2c14e14,#0a0a12 70%)}'
+'.spp-n{font-family:"Barlow Condensed",sans-serif;font-style:italic;font-weight:900;text-transform:uppercase;font-size:26px;line-height:1}.spp-o.pro .spp-n{color:#f2c14e}'
+'.spp-p{font-size:12px;color:#8a877f;margin-top:6px}.spp-p b{color:#ffffff;font-weight:500}'
+'.spp-o ul{list-style:none;margin-top:10px;display:flex;flex-direction:column;gap:5px}.spp-o li{font-size:11px;color:#cdcabf;display:flex;gap:7px;align-items:flex-start}.spp-o li svg{flex:none;margin-top:2px}'
+'.spp-r{position:absolute;top:14px;right:14px;width:18px;height:18px;border-radius:50%;border:1.5px solid #ffffff40}.spp-o.on .spp-r{border-color:#e8e4d9;background:radial-gradient(circle,#e8e4d9 45%,transparent 50%)}.spp-o.pro.on .spp-r{border-color:#f2c14e;background:radial-gradient(circle,#f2c14e 45%,transparent 50%)}'
+'.spp-n{padding-right:24px}.spp-o.vis .spp-n{font-size:23px}.spp-lnk{display:inline-block;margin-top:10px;font-size:11px;color:#f2c14e;text-decoration:none}'
+'.spp-box{display:none;margin-top:14px;border:1px solid #f2c14e55;border-radius:14px;padding:16px;background:#f2c14e08}.spp-box.on{display:block}'
+'.spp-akt{font-size:11px;color:#c8ff00;border:1px solid #c8ff0055;border-radius:10px;padding:10px 12px;margin-bottom:12px}'
+'.spp-chips{display:flex;flex-wrap:wrap;gap:7px}.spp-c{font:inherit;font-size:11px;padding:8px 12px;border-radius:30px;border:1px solid #ffffff26;background:none;color:#cdcabf;cursor:pointer}.spp-c.on{border-color:#f2c14e;background:#f2c14e;color:#04040a}'
+'.spp-h{font-size:10px;color:#8a877f;line-height:1.6;margin-top:6px}'
+'.spp-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}'
+'.spp-s{position:relative;aspect-ratio:4/3;border:1px dashed #ffffff33;border-radius:10px;background:#0a0a12 center/cover no-repeat;display:flex;align-items:center;justify-content:center;color:#6c6a63;font-size:22px;cursor:pointer;overflow:hidden}'
+'.spp-s.has{border-style:solid;border-color:#ffffff22}.spp-x{position:absolute;top:5px;right:5px;width:26px;height:26px;border-radius:50%;border:0;background:#04040acc;color:#e8e4d9;font-size:15px;line-height:1;cursor:pointer}'
+'.spp-k{display:flex;align-items:center;gap:12px;border:1px dashed #ffffff33;border-radius:12px;padding:10px;cursor:pointer}.spp-k.has{border-style:solid}'
+'.spp-kt{width:54px;height:70px;border-radius:6px;background:#14141d center top/cover;flex:none;display:flex;align-items:center;justify-content:center;font-size:10px;letter-spacing:1px;color:#f2c14e}'
+'.spp-ks{font-size:12px;color:#cdcabf}.spp-ks small{display:block;font-size:10px;color:#8a877f;margin-top:3px}'
+'.spp-o,.spp-vo{display:flex;flex-direction:column;justify-content:flex-start;align-items:stretch}.spp-ch.d{grid-template-columns:repeat(3,minmax(0,1fr))}@media(max-width:820px){.spp-ch.d{grid-template-columns:1fr}}.spp-o.vis.on{border-color:#00e0ff;background:#00e0ff0f}.spp-o.vis .spp-n{color:#00e0ff}.spp-o.vis.on .spp-r{border-color:#00e0ff;background:radial-gradient(circle,#00e0ff 45%,transparent 50%)}.spp-v{display:none;margin-top:14px;border:1px solid #00e0ff55;border-radius:14px;padding:16px}.spp-v.on{display:block}.spp-vg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}@media(max-width:560px){.spp-vg{grid-template-columns:1fr}}.spp-vo{font:inherit;font-size:13px;line-height:1.5;text-align:left;border:1px solid #ffffff33;border-radius:11px;background:none;color:#cdcabf;padding:13px;cursor:pointer}.spp-vo b{display:block;font-size:16px;font-weight:500;color:var(--vc)}.spp-vo.on{border-color:var(--vc);background:#ffffff0a}.spp-vp{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.spp-fest{border:1px solid var(--vc);border-radius:14px;padding:16px;font-size:13px;line-height:1.6;color:#cdcabf}.spp-fest b{display:block;font-size:17px;font-weight:500;color:var(--vc)}'
+'.spp-sum{margin-top:14px;font-size:11px;color:#cdcabf;border-top:1px solid #f2c14e33;padding-top:12px}.spp-sum b{color:#f2c14e;font-weight:500}';

function card(pro){
  if(!pro)return '<button type="button" class="spp-o'+(S.pro||S.paket?'':' on')+'" onclick="spPro.pick(false)"><span class="spp-r"></span><div class="spp-n">Gratis</div><div class="spp-p"><b>CHF 0</b> · für immer</div><ul><li>'+OK.replace('#f2c14e','#8a877f')+'Profil mit 1 Titelbild</li><li>'+OK.replace('#f2c14e','#8a877f')+'Events gratis eintragen</li></ul></button>';
  return '<button type="button" class="spp-o pro'+(S.pro&&!S.paket?' on':'')+'" onclick="spPro.pick(true)"><span class="spp-r"></span><div class="spp-n">Pro</div><div class="spp-p"><b>CHF <span class="spp-pr">249</span></b> pro Jahr · ca. CHF <span class="spp-pm">21</span> im Monat</div>'
   +'<ul><li>'+OK+'Goldenes Pro-Design</li><li>'+OK+'Galerie mit 6 Bildern</li><li>'+OK+'<span class="spp-kl">Speisekarte</span> zum Ansehen</li><li>'+OK+'«Bekannt für»: in der Suche zuoberst</li><li>'+OK+'1 Event-Tag «Hervorgehoben» pro Monat</li></ul></button>';
}
/* SP_PAKET v1 (24.12.2026): 3. Charte «Meh Sichtbarkeit» — Pro isch drin inklusiv, Bstellig gaht grad mit */
var VIS={featured:{n:'Featured',c:'#c8ff00',mt:35,jahr:29,s:'Oben in deiner Kategorie'},boost:{n:'Boost',c:'#00e0ff',mt:90,jahr:75,s:'Auch auf deiner Kreis-Seite'},premium:{n:'Sponsor',c:'#ff2d00',mt:240,jahr:199,s:'Auf der Startseite, 1 pro Kreis'}};
var VERGEH=[];
function visPreis(k,d){var v=VIS[k];return d==='jahr'?v.jahr*12:v.mt*3;} /* SP_BINDIG v1: Start 3 Mönet im Voruus */
function visText(){var v=VIS[S.paket];return 'CHF '+visPreis(S.paket,S.dauer).toLocaleString('de-CH')+(S.dauer==='jahr'?' für 1 Jahr (CHF '+v.jahr+' im Monat)':' für 3 Monate (CHF '+v.mt+' im Monat)');}
function kreisJetzt(){var m={'8001':1,'8002':2,'8038':2,'8041':2,'8003':3,'8036':3,'8045':3,'8055':3,'8004':4,'8005':5,'8006':6,'8057':6,'8032':7,'8044':7,'8053':7,'8008':8,'8034':8,'8047':9,'8048':9,'8064':9,'8037':10,'8049':10,'8046':11,'8050':11,'8052':11,'8051':12},p=$('f-plz');return m[p?p.value.trim():'']||S.kreis||'';}
function visCard(){return '<button type="button" class="spp-o vis'+(S.paket?' on':'')+'" onclick="spPro.vis(\'\')"><span class="spp-r"></span><div class="spp-n">Mehr Sichtbarkeit</div><div class="spp-p"><b>ab CHF '+VIS.featured.mt+'</b> im Monat</div><ul><li>'+OK+'Pro ist inklusive</li><li>'+OK+'Oben in deiner Kategorie</li><li>'+OK+'Auf Wunsch Kreis- und Startseite</li></ul></button>';}
function visBox(){if(!S.paket)return '';
  return '<div class="spp-v on"><div class="spp-l">Wo willst du gesehen werden?</div><div class="spp-vg">'+Object.keys(VIS).map(function(k){var v=VIS[k];return '<button type="button" class="spp-vo'+(S.paket===k?' on':'')+'" aria-pressed="'+(S.paket===k)+'" style="--vc:'+v.c+'" onclick="spPro.vis(\''+k+'\')"><b>'+v.n+'</b>'+(k==='premium'&&sponsorZu()?(sponsorZu()==='auktion'?'Kreis 1: wird versteigert':'Kreis '+esc(kreisJetzt())+': vergeben'):'CHF '+(S.dauer==='jahr'?v.jahr:v.mt)+' im Monat')+'<br>'+v.s+'</button>';}).join('')+'</div>'
   +(S.paket==='premium'&&sponsorZu()?'<div class="spp-sum">'+sponsorHinweis()+' Oder wähle Boost oder Featured, das geht sofort.</div></div>':'<div class="spp-vp">'+[['mt','3 Monate Start'],['jahr','1 Jahr, 2 Monate günstiger']].map(function(d){return '<button type="button" class="spp-c'+(S.dauer===d[0]?' on':'')+'" aria-pressed="'+(S.dauer===d[0])+'" onclick="spPro.dauer(\''+d[0]+'\')">'+d[1]+'</button>';}).join('')+'</div>'
   +'<div class="spp-sum">'+VIS[S.paket].n+': <b>'+visText()+'</b>, Pro inklusive. Die Rechnung kommt nach der Freigabe, per TWINT oder Überweisung. Online geht es nach der Zahlung. '+(S.dauer==='jahr'?'Verlängert sich um 1 Jahr, wir erinnern dich 30 Tage vorher.':'Nach den 3 Monaten läuft es monatlich weiter und ist jeden Monat kündbar.')+'</div></div>');}
function render(){
  var w=$('spp');if(!w)return;
  var sp=sparte(),kl=KARTE[sp]||'Karte';
  var h='<div class="spp-l">Dein Profil</div>'+(S.inkl?'<div class="spp-fest" style="--vc:'+VIS[S.inkl.tier].c+'"><b>Dein '+VIS[S.inkl.tier].n+'-Paket ist aktiv</b>Bis '+esc(S.inkl.bis)+'. Pro ist inklusive, du zahlst nichts extra. Unten kannst du deine Inhalte anpassen.</div>'
    :'<div class="spp-ch d">'+card(false)+card(true)+visCard()+'</div>'
   +'<a class="spp-lnk" href="/partners.html#lokal" target="_blank" rel="noopener">Alle Preise ansehen ↗</a>'+visBox())
   +'<div class="spp-box'+(S.pro?' on':'')+'" id="spp-box">';
  if(S.aktivBis)h+='<div class="spp-akt">Dein Pro-Profil ist aktiv bis '+esc(S.aktivBis)+'. Du kannst die Inhalte hier anpassen, ohne Zusatzkosten.</div>';
  if(S.mode==='wish'&&S.paket){
    h+='<div class="spp-ks">Pro ist bei dir schon drin. Galerie, '+esc(kl)+' und Spezialitäten kannst du nach der Freigabe über «Mein Lokal» ergänzen.</div>';
  }else if(S.mode==='wish'){
    h+='<div class="spp-ks">Super! Nach der Freigabe deines Profils schicken wir dir die Rechnung. Galerie, '+esc(kl)+' und Spezialitäten kannst du dann über «Mein Lokal» auf deinem Profil ergänzen.</div>';
  }else{
    var chips=chipList();
    h+='<div class="spp-l">Bekannt für <span style="color:#f2c14e">· bis '+MAXSP+'</span></div>'
     +'<label class="f" for="spp-huus" style="margin-top:0">Hausspezialität (optional)</label><input class="inp" id="spp-huus" maxlength="40" placeholder="'+esc(placeholder())+'" value="'+esc(S.huus)+'" oninput="spPro.huus(this.value)">'
     +'<div class="spp-h">Ein Begriff, kein Satz. «Die beste …» bitte nicht, das können wir nicht belegen.</div>'
     +(chips.length?'<div class="spp-chips" style="margin-top:12px">'+chips.map(function(c){return '<button type="button" class="spp-c'+(S.sel.indexOf(c)>-1?' on':'')+'" onclick="spPro.chip(this)" data-c="'+esc(c)+'">'+esc(c)+'</button>';}).join('')+'</div>':'')
     +'<div class="spp-l" style="margin-top:20px">Galerie <span style="color:#f2c14e">· bis '+MAXG+' Bilder</span></div><div class="spp-g">';
    for(var i=0;i<MAXG;i++){var g=S.gal[i];var u=g?(g.prev||g.url):'';
      h+='<div class="spp-s'+(g?' has':'')+'" style="'+(u?'background-image:url(\''+esc(u)+'\')':'')+'" onclick="spPro.addImg()">'+(g?'<button type="button" class="spp-x" aria-label="Bild entfernen" onclick="event.stopPropagation();spPro.delImg('+i+')">×</button>':'+')+'</div>';}
    h+='</div><div class="spp-h">Querformat ist am schönsten. JPG, PNG oder WebP, max. 5 MB pro Bild.</div>'
     +'<div class="spp-l" style="margin-top:20px">'+esc(kl)+'</div>'
     +'<div class="spp-k'+(S.karte?' has':'')+'" onclick="spPro.addKarte()"><div class="spp-kt" style="'+(S.karte&&!S.karte.pdf?'background-image:url(\''+esc(S.karte.prev||S.karte.url)+'\')':'')+'">'+(S.karte?(S.karte.pdf?'PDF':''):'+')+'</div>'
     +'<div class="spp-ks">'+(S.karte?esc(kl)+' ist drin':esc(kl)+' hochladen')+'<small>'+(S.karte?'Tippen zum Ersetzen.':'Foto oder PDF, max. 5 MB. Abfotografieren geht auch.')+'</small></div>'
     +(S.karte?'<button type="button" class="spp-x" style="position:static;margin-left:auto" aria-label="Entfernen" onclick="event.stopPropagation();spPro.delKarte()">×</button>':'')+'</div>';
  }
  h+=(S.inkl||S.paket)?'</div>':'<div class="spp-sum">'+(S.aktivBis?'Pro läuft weiter.':'Pro: <b>CHF <span class="spp-pr">249</span> pro Jahr</b>. Die Rechnung kommt nach der Freigabe, per TWINT oder Überweisung. Pro geht erst nach der Zahlung online.')+'</div></div>';
  w.innerHTML=h;
  w.querySelectorAll('.spp-kl').forEach(function(e){e.textContent=kl;});
  price();
}
var PRO_PREIS=249;
function preise(){if(!S.sb)return;S.sb.from('sp_preise').select('produkt,liste,vorteil').in('produkt',['lokal_featured','lokal_boost','lokal_sponsor']).then(function(r){((r&&r.data)||[]).forEach(function(x){var v=VIS[{lokal_featured:'featured',lokal_boost:'boost',lokal_sponsor:'premium'}[x.produkt]];if(v){if(x.liste)v.mt=+x.liste;if(x.vorteil)v.jahr=+x.vorteil;}});render();});
  S.sb.from('locations').select('id,kreis').eq('aktiv',true).eq('boost_tier','premium').gt('boost_until',new Date().toISOString()).then(function(r){VERGEH=(r&&r.data)||[];if(S.paket)render();});}
/* SP_SPONSOR v1: Kreis 1 nur per Versteigerung, sonst 1 pro Kreis. '' = frei */
function sponsorZu(){var k=String(kreisJetzt());if(!k)return '';if(k==='1')return 'auktion';return VERGEH.some(function(x){return String(x.kreis)===k&&String(x.id)!==String(S.locId);})?'vergeben':'';}
function sponsorHinweis(){var z=sponsorZu(),k=kreisJetzt(),l=S.locId?' <a href="/platzierung.html?id='+encodeURIComponent(S.locId)+'&typ=location&kreis='+encodeURIComponent(k)+'&paket=premium" style="color:#c8ff00">'+(z==='auktion'?'Für die nächste Runde anmelden →':'Sag mir Bescheid →')+'</a>':' Schick zuerst dein Profil ab, danach kannst du dich dafür anmelden.';
  return (z==='auktion'?'Der Sponsor-Platz im Kreis 1 wird versteigert und hat keinen festen Preis.':'Der Sponsor-Platz im Kreis '+esc(k)+' ist im Moment vergeben.')+l;}
function price(){document.querySelectorAll('.spp-pr').forEach(function(e){e.textContent=PRO_PREIS;});document.querySelectorAll('.spp-pm').forEach(function(e){e.textContent=Math.round(PRO_PREIS/12);});}
function pickFile(accept,cb){var i=document.createElement('input');i.type='file';i.accept=accept;i.onchange=function(){if(i.files&&i.files[0])cb(i.files[0]);};i.click();}
function tooBig(f){if(f.size>5*1024*1024){alert('Die Datei ist zu gross (max. 5 MB).');return true;}return false;}

window.spPro={
  init:function(o){S.mode=o.mode||'full';S.sb=o.sb||null;
    var l=o.loc;
    if(l){
      if(l.pro_bis&&new Date(l.pro_bis)>new Date()){S.pro=true;S.aktivBis=new Date(l.pro_bis).toLocaleDateString('de-CH');}
      var sp=Array.isArray(l.pro_spezialitaeten)?l.pro_spezialitaeten.slice():[];
      if(sp.length){S.pro=true;var all=[].concat.apply([],Object.keys(CHIPS).map(function(k){return CHIPS[k];}).concat(Object.keys(SUBCHIPS).map(function(k){return SUBCHIPS[k];})));
        if(all.indexOf(sp[0])<0){S.huus=sp.shift();}S.sel=sp;}
      if(Array.isArray(l.pro_galerie)&&l.pro_galerie.length){S.pro=true;S.gal=l.pro_galerie.slice(0,MAXG).map(function(u){return {url:u};});}
      if(l.pro_karte_url){S.pro=true;S.karte={url:l.pro_karte_url,pdf:/\.pdf(\?|#|$)/i.test(l.pro_karte_url)};}
    }
    if(/[?&]pro=1/.test(location.search))S.pro=true;
    S.locId=l?l.id:'';S.kreis=l&&l.kreis||'';S.paket='';S.dauer=/[?&]dauer=jahr/.test(location.search)?'jahr':'mt';S.inkl=null;
    if(l&&VIS[l.boost_tier]&&l.boost_until&&new Date(l.boost_until)>new Date()){S.pro=true;S.aktivBis='';S.inkl={tier:l.boost_tier,bis:new Date(l.boost_until).toLocaleDateString('de-CH')};}
    else{var pm=location.search.match(/[?&]paket=(featured|boost|premium)(&|$)/);if(pm){S.paket=pm[1];S.pro=true;}}
    var anchor=document.querySelector('#form .owner');if(!anchor||$('spp'))return;
    var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
    var d=document.createElement('div');d.className='spp';d.id='spp';anchor.parentNode.insertBefore(d,anchor);
    var pz=$('f-plz');if(pz)pz.addEventListener('change',function(){if(S.paket)render();});
    var sw=$('sp-sparten');if(sw)sw.addEventListener('click',function(){setTimeout(render,0);});
    var sb2=$('sp-subs');if(sb2){sb2.addEventListener('click',function(){setTimeout(render,0);});sb2.addEventListener('change',function(){setTimeout(render,0);});}
    render();preise();
    if(S.sb){S.sb.from('sp_preise').select('liste').eq('produkt','pro_profil').maybeSingle().then(function(r){if(r&&r.data&&r.data.liste){PRO_PREIS=+r.data.liste;price();}});}
  },
  pick:function(p){S.pro=!!p;S.paket='';render();},
  vis:function(k){S.paket=k||S.paket||'featured';S.pro=true;render();},
  dauer:function(d){S.dauer=d==='jahr'?'jahr':'mt';render();},
  huus:function(v){S.huus=v;},
  chip:function(b){var c=b.getAttribute('data-c'),i=S.sel.indexOf(c);
    if(i>-1)S.sel.splice(i,1);else{if(S.sel.length+(S.huus.trim()?1:0)>=MAXSP){alert('Maximal '+MAXSP+' Begriffe.');return;}S.sel.push(c);}
    b.classList.toggle('on',S.sel.indexOf(c)>-1);},
  addImg:function(){if(S.gal.length>=MAXG)return;pickFile('image/jpeg,image/png,image/webp',function(f){if(tooBig(f))return;S.gal.push({file:f,prev:URL.createObjectURL(f)});render();});},
  delImg:function(i){S.gal.splice(i,1);render();},
  addKarte:function(){pickFile('image/jpeg,image/png,image/webp,application/pdf',function(f){if(tooBig(f))return;var pdf=f.type==='application/pdf';S.karte={file:f,pdf:pdf,prev:pdf?'':URL.createObjectURL(f)};render();});},
  delKarte:function(){S.karte=null;render();},
  /* Für s Iireiche */
  check:function(){
    if(S.paket==='premium'){var k=kreisJetzt();if(!k)return 'Für Sponsor brauchen wir eine Zürcher PLZ, weil es nur 1 Platz pro Kreis gibt.';
      var z=sponsorZu();if(z)return z==='auktion'?'Der Sponsor-Platz im Kreis 1 wird versteigert. Wähle bitte Boost oder Featured, oder «Gratis».':'Der Sponsor-Platz im Kreis '+k+' ist schon vergeben. Wähle bitte Boost oder Featured.';}
    return '';},
  /* Sichtbarkeits-Bstellig (boost_requests) grad mit em Profil abschicke. o={id,name,kreis,rolle,person,email,tel} → '' (nüt bstellt) | {ok,text} */
  order:async function(o){
    if(!S.paket||S.inkl)return '';
    var t=VIS[S.paket].n+', '+visText();
    try{var r=await S.sb.from('boost_requests').insert({listing_id:o.id||null,listing_typ:'location',listing_name:o.name,kreis:o.kreis?parseInt(o.kreis,10):null,
      rolle:/besitz/i.test(o.rolle)?'inhaber':/führ/i.test(o.rolle)?'gf':/agentur/i.test(o.rolle)?'auftrag':'mitarbeiter',name:o.person,email:o.email,telefon:o.tel,
      tier:S.paket,tage:S.dauer==='jahr'?365:90,preis_chf:visPreis(S.paket,S.dauer),nachricht:(o.id?'Zersch d Profil-Änderig freigäh.':'NEUS LOKAL: zersch s Profil freigäh.')+' Pro isch inklusiv, kei separati Pro-Rechnig.',status:'neu',bezahlt:false,zahlart:'manual'});
      if(r.error)throw r.error;return {ok:true,text:t};}
    catch(e){return {ok:false,text:t};}},
  collect:async function(){
    if(!S.pro||(S.mode==='wish'&&S.paket))return {pro_gewuenscht:false};
    if(S.mode==='wish')return {pro_gewuenscht:true};
    async function up(f){
      var ext=((f.name.split('.').pop())||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'')||'jpg';
      var path='pro/'+(crypto.randomUUID?crypto.randomUUID():(Date.now()+'-'+Math.random().toString(36).slice(2)))+'.'+ext;
      var r=await S.sb.storage.from('self-serve').upload(path,f,{cacheControl:'3600',upsert:false,contentType:f.type||'image/jpeg'});
      if(r.error)throw r.error;
      return S.sb.storage.from('self-serve').getPublicUrl(path).data.publicUrl;
    }
    var gal=[];for(var i=0;i<S.gal.length;i++){var g=S.gal[i];gal.push(g.file?await up(g.file):g.url);}
    var karte=S.karte?(S.karte.file?await up(S.karte.file):S.karte.url):null;
    var sp=[];var hu=S.huus.trim().slice(0,40);if(hu)sp.push(hu);S.sel.forEach(function(c){if(sp.indexOf(c)<0)sp.push(c);});
    return {pro_gewuenscht:true,pro_spezialitaeten:sp.length?sp.slice(0,MAXSP):null,pro_galerie:gal.length?gal:null,pro_karte_url:karte};
  },
  isPro:function(){return S.pro;}
};
})();

/* SP_DOPPELT v1 (30.12.2026) — /mitmache/: erkennt Lokale, die es auf Stadtpuls schon gibt.
   Schaut beim Tippen auf Name und Adresse und führt zum bestehenden Profil, statt ein zweites anzulegen. */
(function(){
if(!document.getElementById('f-street')||!document.getElementById('f-name'))return;
var SU='https://pnynkzrqnfoshojqfqxn.supabase.co/rest/v1/',SK='sb_publishable_T8XzRIhQymVgGn2sqZPdpA_LK0a_iyH';
var ALLE=null,LADT=null,NEIN={},ZEIGT=[],T=0;
var KAT={gastro:'Essen & Trinken',nachtleben:'Nachtleben',shopping:'Shopping',kultur:'Kultur',wellness:'Beauty & Wellness',sport:'Sport',gewerbe:'Gewerbe & Service'};
var ALLG=/^(restaurant|ristorante|cafe|kafi|bar|bistro|galerie|gallery|shop|store|laden|boutique|hotel|club|pizzeria|gmbh|ag|zurich|zuri|the|der|die|das|zum|zur|la|le|il|am|im|und|by)$/;
function el(i){return document.getElementById(i);}
function v(i){var e=el(i);return e?e.value.trim():'';}
function E(x){return String(x==null?'':x).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';';});}
function platt(s){return String(s||'').toLowerCase().replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ae/g,'a').replace(/oe/g,'o').replace(/ue/g,'u').replace(/&|\+/g,' und ').replace(/['’`´]/g,'').replace(/[^a-z0-9]+/g,' ').trim();}
/* der eigentliche Name, ohne «Restaurant», «Café», «GmbH» … */
function kern(s){var w=platt(s).split(' ').filter(function(x){return x&&!ALLG.test(x);});return w.join('');}
function adr(s){return platt(String(s||'').replace(/str\.(?=\s|\d|$)/gi,'strasse')).replace(/strasse/g,'str').replace(/ /g,'');}
function abst(a,b){if(Math.abs(a.length-b.length)>2)return 9;var p=[],i,j;for(j=0;j<=b.length;j++)p[j]=j;for(i=1;i<=a.length;i++){var d=p[0];p[0]=i;for(j=1;j<=b.length;j++){var t=p[j];p[j]=Math.min(p[j]+1,p[j-1]+1,d+(a[i-1]===b[j-1]?0:1));d=t;}}return p[b.length];}
function lade(ab,L){
  return fetch(SU+'locations?select=id,name,kategorie,adresse,plz,kreis,bild_url&aktiv=eq.true&order=id&limit=1000&offset='+ab,{headers:{apikey:SK,Authorization:'Bearer '+SK}})
    .then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){L=L.concat(d);return d.length===1000?lade(ab+1000,L):L;});}
function start(){if(LADT)return;LADT=lade(0,[]).then(function(L){ALLE=L.map(function(l){l.k=kern(l.name);l.p=platt(l.name).replace(/ /g,'');l.a=adr(l.adresse);return l;});zeig();}).catch(function(){LADT=null;});}
function treffer(){
  if(!ALLE)return [];var n=v('f-name'),k=kern(n),p=platt(n).replace(/ /g,''),a=v('f-street')&&v('f-nr')?adr(v('f-street')+' '+v('f-nr')):v('f-street')&&/\d/.test(v('f-street'))?adr(v('f-street')):'',plz=v('f-plz');
  return ALLE.map(function(l){var s=0,ga=!!(a&&l.a&&a===l.a&&(plz.length!==4||!l.plz||String(l.plz)===plz));
    if(p.length>2&&(p===l.p||(k&&k===l.k)))s=100;
    else if(k.length>2&&l.k){var m=Math.min(k.length,l.k.length),d=m>4?abst(k,l.k):9;
      if(d<=(m>8?2:1))s=80;else if(l.k.indexOf(k)===0||(m>3&&k.indexOf(l.k)===0))s=70;else if(m>4&&(l.k.indexOf(k)>0||k.indexOf(l.k)>0))s=50;}
    return {l:l,s:s,ga:ga,w:s+(ga?60:0)};})
    .filter(function(x){return x.w>=50;}).sort(function(x,y){return y.w-x.w||x.l.name.localeCompare(y.l.name,'de');}).slice(0,4);}
var css=document.createElement('style');css.textContent='.dp{margin-top:12px;border:2px solid #c8ff00;border-radius:12px;padding:16px;background:#0b0f04}.dp[hidden]{display:none}.dp-h{font-family:"Barlow Condensed",sans-serif;font-style:italic;font-weight:900;text-transform:uppercase;font-size:25px;line-height:1.05;color:#c8ff00}.dp-s{margin:6px 0 13px;font-size:14px;line-height:1.55;color:#e8e4d9}'
+'.dp-l{display:grid;grid-template-columns:64px minmax(0,1fr) auto;gap:14px;align-items:center;padding:11px 0;border-top:1px solid #ffffff24}.dp-b{width:64px;height:64px;border-radius:9px;background:#1b1b24 center/cover}.dp-n{font-family:"Barlow Condensed",sans-serif;font-style:italic;font-weight:900;text-transform:uppercase;font-size:21px;line-height:1.05;color:#ffffff;overflow-wrap:anywhere}.dp-a{font-size:13px;line-height:1.5;color:#bdb9ae;margin-top:3px}'
+'.dp a,.dp button{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:0 16px;border-radius:9px;font:500 14px/1.2 "DM Mono",monospace;text-decoration:none;cursor:pointer;text-align:center}.dp a{background:#c8ff00;color:#04040a}.dp button{width:100%;margin-top:12px;background:none;border:1px solid #ffffff4d;color:#e8e4d9}.dp button:hover{border-color:#ffffff}.dp a:focus-visible,.dp button:focus-visible{outline:2px solid #00e0ff;outline-offset:3px}'
+'@media(max-width:560px){.dp-l{grid-template-columns:52px minmax(0,1fr)}.dp-b{width:52px;height:52px}.dp-l a{grid-column:1/-1}}';document.head.appendChild(css);
var B=document.createElement('div');B.className='dp';B.hidden=true;B.setAttribute('role','status');el('f-name').parentNode.insertBefore(B,el('f-name').nextSibling);
function zeig(){
  var L=treffer().filter(function(x){return !NEIN[x.l.id]||(x.s>=80&&x.ga);});ZEIGT=L;
  if(!L.length){B.hidden=true;B.innerHTML='';return;}
  var sicher=L[0].s>=80&&L[0].ga,nurA=L.every(function(x){return x.ga&&x.s<50;});
  B.innerHTML='<div class="dp-h">'+(sicher?'Dein Lokal gibt es schon bei uns':nurA?'An dieser Adresse kennen wir schon jemanden':'Gibt es dein Lokal schon?')+'</div><p class="dp-s">'+(sicher?'Super, dann sparst du dir die Arbeit. Übernimm das Profil und passe es an.':'Ist deines dabei? Dann übernimm das Profil und passe es an, statt ein zweites anzulegen.')+'</p>'
    +L.map(function(x){var l=x.l,u=/^https:\/\/[^\s"'()<>]+$/.test(l.bild_url||'')?l.bild_url:'';return '<div class="dp-l"><div class="dp-b"'+(u?' style="background-image:url(\''+E(u)+'\')"':'')+'></div><div><div class="dp-n">'+E(l.name)+'</div><div class="dp-a">'+E([KAT[l.kategorie]||'',l.kreis?'Kreis '+l.kreis:''].filter(Boolean).join(', '))+'<br>'+E([l.adresse,l.plz].filter(Boolean).join(', '))+'</div></div><a href="/mein-lokal/?id='+encodeURIComponent(l.id)+'">Das ist meins</a></div>';}).join('')
    +(sicher?'':'<button type="button">Nein, mein Lokal ist ein anderes</button>');
  B.hidden=false;var b=B.querySelector('button');if(b)b.onclick=function(){ZEIGT.forEach(function(x){NEIN[x.l.id]=1;});zeig();el('f-street').focus({preventScroll:true});};}
['f-name','f-street','f-nr','f-plz'].forEach(function(i){var e=el(i);if(!e)return;e.addEventListener('focus',start);e.addEventListener('input',function(){start();clearTimeout(T);T=setTimeout(zeig,250);});});
if('requestIdleCallback' in window)requestIdleCallback(start,{timeout:3000});else setTimeout(start,1200);
/* Vor dem Absenden nochmals prüfen */
var alt=window.spPro&&spPro.check;
if(window.spPro)spPro.check=function(){clearTimeout(T);zeig();var x=ZEIGT[0];
  if(x&&(x.s>=80||x.ga)){setTimeout(function(){B.scrollIntoView({behavior:'smooth',block:'center'});},60);
    return x.s>=80&&x.ga?'«'+x.l.name+'» gibt es an dieser Adresse schon auf Stadtpuls. Tippe oben auf «Das ist meins», dann kannst du das Profil übernehmen.':'Schau bitte kurz beim Namen: Vielleicht gibt es dein Lokal schon. Tippe auf «Das ist meins» oder auf «Nein, mein Lokal ist ein anderes».';}
  return alt?alt.apply(spPro,arguments):'';};
})();
