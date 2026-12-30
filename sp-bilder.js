/* sp-bilder.js — SP_BILDER v1 (30.12.2026): Zeichnungen und Wörter für Zettel, gleich wie auf dem Tuuschi-Brett.
   spBild(titel, kategorie) → SVG-Text */
(function(){
const TIERHUET=/hüt|hüet|spazier|ausführ|gassi|fütter|betreu|sitt(?:ing|er|e)|aufpass/i;
const TIERDING=/(?:^|[^a-zäöü])(hunde|katzen?|chatze|büsi|vogel|hamster|kaninchen|welpen|tier)-?(?!welpe|baby|sitt)[a-zäöü]{3,}|box|käfig|korb|körb|napf|bett|leine|futter|halsband|decke|kissen|mantel|klappe|haus|häus|baum|toilette|transport|tasche|anhänger|geschirr|bürste|kurs|training|stoff|plüsch|kuschel|spiel|schaukel|bild|poster|figur|buch|foto|port|für .*(hund|katz|chatz|büsi|vogel|vögel|hamster|kaninchen)/i;
const D={
velo:'<circle cx="16" cy="43" r="12"/><circle cx="48" cy="43" r="12"/><path d="M16 43l9-20h16l7 20M25 23l7 20h-16M41 23l-9 20M21 18h8M38 16h7v5"/><circle class="f" cx="32" cy="43" r="4"/>',
pflanze:'<path class="f" d="M32 36C14 36 10 24 11 12c14 0 21 8 21 24zM32 30c0-14 7-20 21-20 1 13-7 22-21 22z"/><path d="M32 44V28"/><path class="b" d="M19 44h26l-4 15H23z"/>',
gitarre:'<path class="f" d="M27 34c-6-3-13 0-15 6-1 4-6 5-6 11 0 5 4 8 8 8 6 0 7-5 11-6 6-2 9-9 6-15z"/><circle class="b" cx="22" cy="44" r="4"/><path d="M27 38L52 12M48 8l9 9M53 5l7 7"/>',
kamera:'<path class="f" d="M6 20h12l5-8h18l5 8h12v34H6z"/><circle cx="32" cy="36" r="11" fill="#fff"/><circle class="b" cx="32" cy="36" r="4"/><path d="M50 27h2"/>',
buch:'<path class="f" d="M32 16C24 10 14 9 5 11v40c9-2 19-1 27 5z"/><path d="M32 16c8-6 18-7 27-5v40c-9-2-19-1-27 5zM39 24c5-2 9-2 13-2M39 33c5-2 9-2 13-2"/>',
platte:'<circle class="b" cx="29" cy="33" r="24"/><circle class="f" cx="29" cy="33" r="9"/><circle cx="29" cy="33" r="1"/><path d="M58 8v28L45 47"/><circle class="f" cx="58" cy="9" r="4"/>',
kaffee:'<path class="f" d="M21 24h22l5 32H16z"/><path d="M22 24l3-13h15l3 13M32 11V6M25 11l-9 4M43 17h11v15l-6 5M19 38h26"/>',
stuhl:'<path class="f" d="M17 32h30v9H17z"/><path d="M17 41v17M47 41v17M17 32V7M47 32V7M17 9h30M17 19h30"/>',
lampe:'<path class="f" d="M20 8h24l9 24H11z"/><path d="M32 32v22M19 57h26M42 32v9"/>',
ski:'<path class="f" d="M15 5c5 0 6 5 6 10v44h-9V15c0-5 0-10 3-10zM33 5c5 0 6 5 6 10v44h-9V15c0-5 0-10 3-10z"/><path d="M52 8v48M46 50h12"/><circle class="b" cx="52" cy="8" r="3"/>',
zelt:'<path class="f" d="M32 10L5 54h54z"/><path class="b" d="M32 26L21 54h22z"/><path d="M28 5l4 5 4-5"/>',
sprache:'<path class="f" d="M5 9h39v27H24L13 47V36H5z"/><path d="M50 22h9v24h-7v9l-9-9H29M14 18h21M14 27h13"/>',
werk:'<path class="f" d="M40 6a14 14 0 0 0-13 19L6 46l12 12 21-21A14 14 0 0 0 57 19l-9 8-9-3-2-9z"/><path d="M16 48h.1"/>',
haar:'<circle class="f" cx="15" cy="49" r="8"/><circle class="f" cx="49" cy="49" r="8"/><path d="M20 43L46 7M44 43L18 7"/>',
laptop:'<path class="f" d="M12 12h40v30H12z"/><path d="M4 51h56l-4-9H8zM27 21l-6 6 6 6M37 21l6 6-6 6"/>',
brot:'<path class="f" d="M8 30c0-12 12-17 24-17s24 5 24 17c0 5-4 7-4 7v15H12V37s-4-2-4-7z"/><path d="M22 22l5 9M32 20l5 9M42 21l4 8"/>',
kiste:'<path class="f" d="M6 24h52v33H6z"/><path d="M6 24l8-14h36l8 14M32 10v14M25 24v11h14V24"/>',
katze:'<path class="f" d="M12 8l10 9h20l10-9v29c0 11-9 18-20 18S12 48 12 37z"/><path class="b" d="M29 38h6l-3 4z"/><path d="M23 30v2M41 30v2M4 34l11 3M4 45l12-2M60 34l-11 3M60 45l-12-2M32 42v4"/>',
giess:'<path class="f" d="M20 27h26v28H20z"/><path d="M20 47L6 26M3 29l7-5M46 32c12-2 14 15 0 17M24 27c0-14 18-14 18 0M4 38v3M10 42v3"/>',
kochen:'<path class="f" d="M10 28h44v20c0 5-4 8-8 8H18c-4 0-8-3-8-8z"/><path d="M4 34h6M54 34h6M8 28h48M24 20c-4-5 4-7 0-13M40 20c-4-5 4-7 0-13"/>',
grill:'<path class="f" d="M8 25h48c0 13-10 20-24 20S8 38 8 25z"/><path d="M5 25h54M22 44L14 60M42 44l8 16M19 53h26M23 17c-4-5 4-6 0-11M33 17c-4-5 4-6 0-11M43 17c-4-5 4-6 0-11"/>',
uhr:'<circle class="f" cx="32" cy="34" r="23"/><path d="M32 20v14l10 7M24 5h16"/>',
shirt:'<path class="f" d="M22 9L5 20l7 12 7-4v28h26V28l7 4 7-12L42 9c-3 7-17 7-20 0z"/>',
schuh:'<path class="f" d="M5 17h19l5 13 22 8c6 2 8 6 8 10H5z"/><path d="M5 48h54v7H5zM30 30l7-4M37 34l6-4"/>',
handy:'<rect class="f" x="17" y="5" width="30" height="54" rx="5"/><path d="M28 51h8M17 44h30"/>',
sofa:'<path class="f" d="M12 27V15h40v12c9-1 9 9 5 12v13H7V39c-4-3-4-13 5-12z"/><path d="M14 30v11h36V30M14 52v6M50 52v6M32 15v26"/>',
tisch:'<path class="f" d="M5 20h54v9H5z"/><path d="M12 29v28M52 29v28M12 43h40"/>',
spiel:'<rect class="f" x="10" y="10" width="44" height="44" rx="8"/><circle class="b" cx="22" cy="22" r="3"/><circle class="b" cx="42" cy="22" r="3"/><circle class="b" cx="32" cy="32" r="3"/><circle class="b" cx="22" cy="42" r="3"/><circle class="b" cx="42" cy="42" r="3"/>',
ball:'<circle class="f" cx="32" cy="32" r="25"/><path class="b" d="M32 22l10 7-4 12H26l-4-12z"/><path d="M32 22V7M42 29l14-5M38 41l8 12M26 41l-8 12M22 29L8 24"/>',
hund:'<path class="f" d="M16 14l-9 7v17l8 3M48 14l9 7v17l-8 3"/><path class="f" d="M16 14c10-6 22-6 32 0v24c0 11-7 18-16 18s-16-7-16-18z"/><path class="b" d="M27 36h10l-5 6z"/><path d="M25 26v2M39 26v2M32 42v5"/>',
auto:'<path class="f" d="M5 36l5-3 6-15h29l8 15 6 3v13H5z"/><path d="M12 33h41M31 18v15"/><circle cx="18" cy="49" r="6" fill="#fff"/><circle cx="47" cy="49" r="6" fill="#fff"/>',
note:'<path d="M23 48V12l28-6v36"/><path d="M23 22l28-6"/><ellipse class="f" cx="15" cy="49" rx="9" ry="7"/><ellipse class="f" cx="43" cy="43" rx="9" ry="7"/>',
besen:'<path d="M50 5L32 31"/><path class="f" d="M24 27l17 12-8 21L6 42z"/><path d="M22 38l-7 9M30 42l-6 12"/>',
wagen:'<path class="f" d="M8 26h42c0 12-9 19-21 19S8 38 8 26zM29 26V8C18 8 9 15 8 26"/><path d="M50 26l7-12M20 45l-4 6M38 45l4 6"/><circle cx="16" cy="55" r="5"/><circle cx="43" cy="55" r="5"/>',
tasche:'<path class="f" d="M9 22h46l4 35H5z"/><path d="M21 28V16c0-14 22-14 22 0v12"/>',
ticket:'<path class="f" d="M5 17h54v10c-7 0-7 11 0 11v10H5V38c7 0 7-11 0-11z"/><path d="M41 17v5M41 28v6M41 40v8M14 28h17M14 37h12"/>',
hand:'<path class="f" d="M14 35V17c0-6 8-6 8 0V9c0-6 8-6 8 0V7c0-6 8-6 8 0v6c0-6 8-6 8 0v25c0 13-6 20-16 20-9 0-14-5-19-14L6 36c-2-5 4-8 8-1z"/><path d="M22 17v13M30 9v20M38 13v17"/>',
vase:'<path class="f" d="M24 30h16c0 6 9 9 9 18 0 6-4 10-9 10H24c-5 0-9-4-9-10 0-9 9-12 9-18z"/><path d="M22 30h20M32 30V14M32 24l-9-8M32 22l10-9"/><circle class="b" cx="32" cy="9" r="4"/><circle class="b" cx="20" cy="13" r="4"/><circle class="b" cx="45" cy="10" r="4"/>',
teller:'<circle class="f" cx="32" cy="32" r="18"/><circle cx="32" cy="32" r="10"/><path d="M5 10v12c0 5 6 5 6 0V10M8 10v45M57 55V10c-6 4-6 16-3 24h3"/>',
spiegel:'<ellipse class="f" cx="32" cy="25" rx="18" ry="20"/><path d="M32 45v14M20 59h24M23 26l9-11M28 33l13-16"/>',
rahmen:'<path class="f" d="M6 14h52v42H6z"/><path d="M13 21h38v28H13zM22 14l10-9 10 9M14 47l11-14 8 9 6-6 11 11"/><circle class="b" cx="42" cy="28" r="3"/>',
teppich:'<path class="f" d="M12 12h40v40H12z"/><path d="M19 19h26v26H19zM32 24l8 8-8 8-8-8zM15 12V6M24 12V6M32 12V6M40 12V6M49 12V6M15 52v6M24 52v6M32 52v6M40 52v6M49 52v6"/>',
kissen:'<path class="f" d="M10 14c12 4 32 4 44 0-4 12-4 24 0 36-12-4-32-4-44 0 4-12 4-24 0-36z"/><path d="M32 28v8M28 32h8M20 24l3 2M44 24l-3 2M20 40l3-2M44 40l-3-2"/>',
kerze:'<path class="f" d="M22 28h20v28H22z"/><path d="M32 28v-7M14 57h36M28 28v9c0 4 5 4 5 0v-9"/><path class="b" d="M32 5c6 8 6 14 0 15-6-1-6-7 0-15z"/>',
ring:'<circle cx="32" cy="41" r="17"/><path class="f" d="M22 6h20l6 8-16 15-16-15z"/><path d="M16 14h32M26 14l6 14 6-14"/>',
brille:'<circle class="f" cx="17" cy="37" r="12"/><circle class="f" cx="47" cy="37" r="12"/><path d="M29 35c2-3 4-3 6 0M5 34l5-16h6M59 34l-5-16h-6M12 38l6-7M42 38l6-7"/>',
flacon:'<path class="f" d="M14 26h36v32H14z"/><path d="M26 26v-9h12v9M22 36h20v12H22z"/><path class="b" d="M25 7h14v10H25z"/><path d="M48 9h.1M54 6h.1M54 13h.1"/>',
box:'<rect class="f" x="15" y="5" width="34" height="54" rx="4"/><circle cx="32" cy="41" r="11" fill="#fff"/><circle class="b" cx="32" cy="41" r="4"/><circle class="b" cx="32" cy="18" r="6"/>',
tv:'<rect class="f" x="5" y="15" width="54" height="36" rx="4"/><path d="M22 58h20M32 51v7M20 4l12 11L44 4M14 24l8-1M14 31l5-1"/>',
trotti:'<circle class="f" cx="12" cy="51" r="6"/><circle class="f" cx="52" cy="51" r="6"/><path d="M18 51h22c2-7 5-9 9-9L42 8h-10M42 8h7"/>',
hantel:'<path class="f" d="M10 17h9v30h-9zM45 17h9v30h-9z"/><path d="M19 32h26M4 25v14M60 25v14"/>',
teddy:'<circle class="f" cx="16" cy="15" r="8"/><circle class="f" cx="48" cy="15" r="8"/><circle class="f" cx="32" cy="33" r="23"/><ellipse cx="32" cy="42" rx="9" ry="7" fill="#fff"/><path class="b" d="M28 38h8l-4 4z"/><path d="M23 27v2M41 27v2M32 42v3"/>',
schirm:'<path class="f" d="M5 33C6 6 58 6 59 33c-5-5-13-5-18 0-5-5-13-5-18 0-5-5-13-5-18 0z"/><path d="M32 12V6M32 30v22c0 8-10 8-10 1"/>',
bett:'<path class="f" d="M6 32h52v16H6z"/><path d="M6 57V12M58 57V32M6 48h52"/><path class="b" d="M12 23h14v9H12z"/>',
leiter:'<path d="M20 6l-8 53M44 6l8 53"/><path class="f" d="M18 13h28v6H18zM16 27h32v6H16zM14 41h36v6H14z"/>',
toaster:'<path class="f" d="M8 30c0-6 4-9 9-9h30c5 0 9 3 9 9v24H8z"/><path d="M18 21V9c0-5 28-5 28 0v12M14 54v5M50 54v5M17 31h30"/><circle class="b" cx="46" cy="43" r="4"/><path d="M16 43h18"/>',
glas:'<path class="f" d="M15 20h34v32c0 4-3 6-6 6H21c-3 0-6-2-6-6z"/><path class="b" d="M13 8h38v9H13z"/><path d="M22 30h20v14H22zM27 37h10"/>',
stift:'<path class="f" d="M42 7l15 15-34 34-18 3 3-18z"/><path d="M36 13l15 15M8 41l15 15"/><path class="b" d="M5 59l2-8 6 6z"/>',
wolle:'<circle class="f" cx="29" cy="35" r="21"/><path d="M13 23c12 0 24 10 28 28M22 15c12 2 22 12 27 25M9 36c9 0 16 7 19 19M40 53c8 6 14 2 19 5M44 17L58 4M49 22L60 13"/>',
pneu:'<circle class="b" cx="32" cy="32" r="27"/><circle class="f" cx="32" cy="32" r="17"/><circle cx="32" cy="32" r="5" fill="#fff"/><path d="M32 15v12M32 37v12M15 32h12M37 32h12"/>',
stern:'<path class="f" d="M32 5l8 18 20 2-15 13 5 20-18-11-18 11 5-20L4 25l20-2z"/>'};

const W=[['flick','werk','skill','Velo flicken','(velo|fahrrad|bike).*(flick|repar|service)|flicken|flicke|reparier|werkzeug|bohrmaschine|akkuschrauber|handwerk'],['shoot','kamera','skill','Fotoshooting','shooting|fotograf|portr[aä]i?t|fotos? mach|bilder von'],['zueg','kiste','ziit','Beim Zügeln helfen','z[uü]gel|umzug|umziehen|umzieh|transport|umzugskist|kisten (?:trag|schlepp)|tragen helf'],['katz','katze','ziit','Katze hüten','katze?n?|chatz|büsi|kater'],['hund','hund','ziit','Hund ausführen','hund(?!ert)|gassi'],['kinder','wagen','ziit','Kinder hüten','babysit|kinder(?![a-zäöü])|kinder(?:wagen|h[uü]|betreu)|baby(?![a-zäöü])|chind(?![a-z])'],['giess','giess','ziit','Pflanzen giessen','gies{1,2}|garten|balkon'],['putz','besen','ziit','Putzen','putz|reinig|aufräum|fenster'],['haar','haar','skill','Haarschnitt','haar|coiff|frisur|bart'],['web','laptop','skill','Website bauen','website|webseite|homepage|laptop|computer|\\bit\\b|\\bki\\b|excel|programm|logo|design'],['ital','sprache','skill','Italienisch lernen','italien|englisch|deutsch|franz[oö]s|spanisch|sprach|nachhilfe|konversation|übersetz|lektion'],['brot','brot','skill','Brot backen','brot|back|kuchen|gipfeli|zopf'],['grill','grill','sach','Grill','grill|bbq|smoker'],['koch','kochen','skill','Znacht für zwei','koch|znacht|zmittag|essen|dinner|menü|pasta|fondue|raclette|pfanne|topf'],['velo','velo','sach','Velo','velo|fahrrad|bike|rennrad|mountainbike'],['auto','auto','ziit','Fahrdienst','auto|fahrdienst|fahren|chauff|mitfahr'],['pflanze','pflanze','sach','Monstera','pflanze|monstera|ableger|kaktus|blume|kräuter'],['gitarre','gitarre','sach','Gitarre','gitarre|ukulele|geige|bass'],['musik','note','skill','Musikunterricht','musik|klavier|piano|singen|gesang|\\bdj\\b|schlagzeug|konzert(?!ticket)'],['kamera','kamera','sach','Analogkamera','kamera|foto|objektiv|hasselblad|leica|bild'],['platte','platte','sach','Schallplatten','platte|vinyl|\\blps?\\b|schallpl'],['buch','buch','sach','Krimis','buch(?!halt)|bücher|krimi|roman|comic|magazin|lesen'],['kaffee','kaffee','sach','Espressokanne','kaffee|espresso|mokka|bialetti|nespresso'],['sofa','sofa','sach','Sofa','sofa|couch|sessel|bett|matratze'],['stuhl','stuhl','sach','Vintage-Stuhl','stuhl|stühle|hocker'],['tisch','tisch','sach','Tisch','tisch|pult|möbel|regal|kommode|schrank'],['lampe','lampe','sach','Stehlampe','lampe|licht|leuchte'],['ski','ski','sach','Langlaufski','ski|snowboard|schlitten|langlauf'],['zelt','zelt','sach','Zelt','zelt|camping|schlafsack|wander'],['handy','handy','sach','Handy','handy|iphone|telefon|tablet|ipad|natel'],['schuh','schuh','sach','Sneakers','schuh|sneaker|stiefel'],['kleid','shirt','sach','Kleider','kleid|shirt|jacke|pulli|hose|mantel|hemd|nähen|schneider|leder'],['tasche','tasche','sach','Tasche','tasche|rucksack|koffer'],['spiel','spiel','sach','Brettspiele','spiel|puzzle|lego|konsole|playstation|nintendo|jass'],['ball','ball','ziit','Tschutten','ball|tschutt|sport|tennis|training|fitness|yoga'],['ticket','ticket','sach','Konzerttickets','ticket|eintritt|gutschein|kino|theater'],['massage','hand','skill','Massage','massage|hand anlegen|helfen|hilfe|mithilfe'],['zeit','uhr','ziit','Zwei Stunden Zeit','zeit(?!schr|ung)|ziit|stunden?|nachmittag|gesellschaft|besuch']].map(a=>({c:a[0],b:a[1],art:a[2],t:a[3],re:new RegExp(a[4],'i')}));
/* Thema → Kategorie in der Datenbank */
const TK={flick:'flicke',shoot:'kreativ',zueg:'zuegle',katz:'tier',hund:'tier',kinder:'hilf',giess:'garte',putz:'hilf',haar:'kreativ',web:'digital',ital:'lerne',brot:'bache',grill:'chuchi',koch:'bache',velo:'velo',auto:'hilf',pflanze:'pflanze',gitarre:'kunst',musik:'kreativ',kamera:'tech',platte:'buech',buch:'buech',kaffee:'chuchi',sofa:'wohne',stuhl:'wohne',tisch:'wohne',lampe:'wohne',ski:'velo',zelt:'velo',handy:'tech',schuh:'chleider',kleid:'chleider',tasche:'chleider',spiel:'kids',ball:'hilf',ticket:'anders',massage:'hilf',zeit:'hilf'};
/* SP_WOERTER v1 (30.12.2026): mehr Dinge des Alltags. Nur Sachen, die Können-Wörter (Unterricht, flicken, nähen …) laufen weiter unten. */
const SP_KOENNEN=/unterricht|lektion|lerne|nachhilfe|reparier|repariere|flick|hüten|giessen|putzen|nähen|helfen|hilfe|kochen|backen|montier|aufbau|streichen|tragen|schleppen|shooting|fotograf|bilder von|portr[aä]i?t|zeichne|malen|schminken/i;
const SP_SACHEN=[
['kiwagen','wagen','Kinderwagen','kids','kinderw[aä]gen|buggy|maxi.?cosi|hochstuhl|babybett|kinderbett|wickel(?:tisch|kommode|tasche)|babytrage|babyph?on|laufgitter|kindersitz|babysachen'],
['geraet','toaster','Küchengerät','tech','(?:küchen|haushalts|elektro)geräte?(?![a-zäöü])|toaster|(?:stab)?mixer(?![a-z])|pürier|mikrowelle|backofen|(?:^|[^a-zäöü])ofen(?![a-z])|kühlschr[aä]nk|gefrier|wasserkocher|airfryer|frit(?:t)?euse|waffeleisen|küchenmaschine|thermomix|entsafter|reiskocher|geschirrspüler|abwaschmaschine|waschmaschine|tumbler|staubsauger|bügeleisen|ventilator|heizlüfter|luftbefeuchter|haartrockner|föhn(?![a-z])|nähmaschine|racletteofen|raclette-?ofen|fonduegerät'],
['vase','vase','Vase','wohne','vasen?(?![a-zäöü])|(?:^|[^a-zäöü]|wasser|ton|bier)kr(?:ug|üge)(?![a-zäöü])|karaffe'],
['geschirr','teller','Geschirr','chuchi','geschirr|teller(?![a-zäöü])|(?:^|[^a-zäöü]|kaffee|tee)tassen?(?![a-zäöü])|becher(?![a-zäöü])|gläser|(?:wein|trink|sekt|bier|wasser|champagner)glas|schüsseln?|besteck|gabeln?(?![a-zäöü])|löffel|küchenmesser|schneidebrett|teekanne|teeservice'],
['spiegel','spiegel','Spiegel','wohne','(?:^|[^a-zäöü]|wand|schmink|bade?zimmer|stand)spiegel(?![a-zäöü])'],
['bild','rahmen','Bild','kunst','(?:^|[^a-zäöü]|wand|öl|kunst|leinwand)bild(?:er)?(?![a-zäöü])|gemälde|poster(?![a-zäöü])|plakate?(?![a-zäöü])|kunstdruck|(?:bilder|foto)rahmen|skulptur|statue|zeichnung|aquarell|kunstwerk'],
['teppich','teppich','Teppich','wohne','teppich|vorhang|vorhänge|gardinen?(?![a-zäöü])'],
['kissen','kissen','Kissen','wohne','kissen|duvet|bettw[aä]sche|bettanzug|leintuch|(?:woll|bett|kuschel|tages|stepp)decken?|^decken?$|badet(?:uch|ücher)|handt(?:uch|ücher)|tischtuch|tischdecke'],
['kerze','kerze','Kerzen','wohne','kerzen?|deko(?:ration|sachen|artikel)?(?![a-zäöü])|laternen?(?![a-zäöü])|girlande|christbaum|weihnachts(?:deko|schmuck|baum|kugel)'],
['schmuck','ring','Schmuck','chleider','schmuck|halskette|ohrringe?|armb[aä]nd(?:er)?(?![a-zäöü])|armreif|brosche|(?:^|[^a-zäöü]|finger|gold|silber|ehe)ringe?(?![a-zäöü])|(?:^|[^a-zäöü]|gold|silber|perlen)ketten?(?![a-zäöü])'],
['uhren','uhr','Uhr','chleider','(?:^|[a-zäöü] )uhr(?:en)?(?![a-zäöü])|(?:armband|wand|taschen|stand|kuckucks|smart|küchen|herren|damen)uhr|wecker|smartwatch|apple watch'],
['brille','brille','Brille','chleider','(?:^|[^a-zäöü]|sonnen|lese|ski|taucher|schwimm)brillen?(?![a-zäöü])'],
['parfum','flacon','Parfum','anders','parf[uü]m|kosmetik|make.?up|schminke(?!n)|handcrème|gesichtscrème|(?:hand|gesichts)creme|nagellack|lippenstift|shampoo'],
['audio','box','Lautsprecher','tech','lautsprecher|musikbox|soundbar|kopfhörer|airpods|stereoanlage|musikanlage|hifi|verstärker|radio(?![a-zäöü])|sonos|mikrof?ph?on(?![a-zäöü])'],
['tv','tv','Fernseher','tech','fernseher|(?:^|[^a-z])tv(?![a-z])|monitor(?![a-zäöü])|bildschirm|beamer|projektor'],
['zubehoer','laptop','Computerzubehör','tech','computerzubehör|drucker(?![a-zäöü])|scanner|tastatur|computermaus|festplatte|router|ladekabel|(?:^|[^a-zäöü])kabel(?![a-zäöü])|ladegerät|powerbank|usb'],
['trotti','trotti','Trottinett','velo','trotti|scooter|skateboard|longboard|rollschuh|rollbrett|inline.?skates?|inliner|rollerblades?|kickboard'],
['hantel','hantel','Hanteln','velo','hanteln?|yogamatte|turnmatte|trainingsmatte|fitnessgerät|laufband|hometrainer|crosstrainer|kettlebell|boxsack'],
['sportz','ball','Sportsachen','velo','sportsachen|(?:^|[^a-zäöü]|ski|velo|motorrad|reit)helme?(?![a-zäöü])|schläger(?![a-zäöü])|badminton(?:set)|golfset|surfbrett|stand.?up.?paddle|(?:^|[^a-z])sup(?:-board)?(?![a-z])|fussbälle?(?![a-zäöü])|basketbälle?(?![a-zäöü])|schlittschuhe?'],
['teddy','teddy','Plüschtiere','kids','teddy|pl[üu]sch|stofftier|kuscheltier|puppen?(?![a-zäöü])|puppenhaus|spielzeug|spielsachen|playmobil|barbie|schaukelpferd'],
['schirm','schirm','Schirm','anders','(?:regen|sonnen)schirme?|(?:^|[^a-zäöü])schirme?(?![a-zäöü])'],
['bett','bett','Bett','wohne','(?:^|[^a-zäöü]|hoch|doppel|einzel|gäste|schlaf|boxspring|holz)bett(?:en)?(?![a-zäöü])|bettgestell|bettrahmen|matratze|lattenrost|futon'],
['gmoebel','stuhl','Gartenmöbel','wohne','garten(?:stuhl|stühle|tisch|möbel|bank)|balkon(?:stuhl|stühle|tisch|möbel)|liegestuhl|liegestühle|hängematte|sonnenliege'],
['ggeraet','giess','Gartengerät','pflanze','gartengeräte?|rasenmäher|schaufel|spaten|giesskanne|heckenschere|blumenerde|samen(?![a-zäöü])|setzlinge?'],
['leiter','leiter','Leiter','anders','(?:^|[^a-zäöü]|steh|haushalts|bock|klapp)leitern?(?![a-zäöü])'],
['wzeug','werk','Werkzeug','anders','bohrmaschine|akkuschrauber|werkzeug|(?:^|[^a-zäöü])hammer(?![a-zäöü])|(?:^|[^a-zäöü]|stich|kreis|hand)säge(?![a-zäöü])|schraubenzieher|schraubendreher|schleifmaschine'],
['instr','note','Instrument','kunst','(?:^|musik)instrumente?(?![a-zäöü])|trompete|saxoph?f?on|klarinette|(?:quer|block)?flöten?(?![a-zäöü])|handorgel|akkordeon|trommel|violine|cello|keyboard|e-?piano|mundharmonika'],
['esswar','glas','Konfi','chuchi','marmelade|konfi(?:türe)?(?![a-zäöü])|honig|sirup|gemüse|früchte|(?:^|[^a-zäöü])(?:obst|äpfel|apfel|birnen|tomaten|eier|käse|tee|kräutertee)(?![a-zäöü])|olivenöl|gewürz|schoggi|schokolade|guetzli'],
['stift','stift','Bastelsachen','kunst','(?:farb|filz|blei|mal)?stifte?(?![a-zäöü])|papeterie|notizb(?:uch|ücher)|malfarben|acrylfarben|pinsel|staffelei|bastel(?:sachen|material|set)'],
['wolle','wolle','Wolle','kunst','(?:^|[^a-zäöü]|strick|schaf)wolle(?![a-zäöü])|(?:^|[^a-zäöü]|näh)garn(?![a-zäöü])|stoff(?:e|resten?)?(?![a-zäöü])|stricknadel|strickzeug'],
['schachtel','kiste','Kisten','wohne','(?:umzugs|zügel)(?:karton|kisten?)s?|(?:^|[^a-zäöü])kisten?(?![a-zäöü])|schachteln?(?![a-zäöü])|harasse?|holzkisten?|aufbewahrungsbox'],
['haushalt','besen','Haushaltssachen','wohne','haushaltssachen|bügelbrett|wäscheständer|wäschekorb|abfalleimer|kübel(?![a-zäöü])|(?:^|[^a-zäöü])(?:schere|eimer|besen|garderobe)(?![a-zäöü])'],
['sammel','ticket','Sammelsachen','anders','sammel(?:sachen|karten|bilder|stücke?)|pok[eé]mon|panini|briefmarken|münzen?(?![a-zäöü])'],
['pneu','pneu','Pneus','anders','pneus?(?![a-zäöü])|(?:auto|winter|sommer)(?:pneu|reifen|räder)|felgen|dachbox|dachträger']
].map(a=>({c:a[0],b:a[1],art:'sach',t:a[2],k:a[3],neu:1,re:new RegExp(a[4],'i')}));

/* Wörter, die zu einem bestehenden Thema gehören, dort aber falsch oder gar nicht erkannt wurden. kann = gilt auch für Können. */
const SP_AUCH=[
['lampe','(?:tisch|pult|garten|velo)lampe|glühbirne'],
['pflanze','blument[oö]pfe?|übertopf|pflanzent[oö]pfe?|sukkulente|orchidee|bonsai'],
['buch','(?:koch|kinder|bilder|sach|schul)b(?:uch|ücher)|zeitung|zeitschrift|heftli|mangas?(?![a-zäöü])|atlas|landkarte'],
['spiel','töggelikasten|computerspiel|videospiel|billard|gameboy|dartscheibe'],
['tisch','sideboard|vitrine|truhe|nachttisch(?!l)|(?:schuh|bücher)gestell'],
['kleid','mützen?(?![a-zäöü])|(?:^|[^a-zäöü])(?:schal|schals|hut|hüte|cap|rock|bluse|anzug|jeans|bikini|pyjama)(?![a-zäöü])|socken|krawatte|gürtel|handschuh|pullover|kostüm'],
['schuh','(?:wander|fussball|ski|tanz)schuhe?|sandalen|finken(?![a-zäöü])'],
['musik','(?:flöten|geigen|gitarren|klavier|gesangs?|trompeten|schlagzeug)(?:unterricht|lektion|stunden?)',1],
['ball','(?:tennis|badminton|fussball|volleyball|squash|tischtennis|pingpong) spielen|jogg|jogging|klettern|schwimmen|mountainbiken',1]
].map(a=>{const w=W.find(x=>x.c===a[0]);return{...w,neu:a[2]?0:1,re:new RegExp(a[1],'i')};});
const SP_WF=[...SP_AUCH,...SP_SACHEN,...W];SP_SACHEN.forEach(w=>{W.push(w);TK[w.c]=w.k;});
/* Welches Thema passt? Zuerst die Alltagssachen, ausser es geht um Können. */
const thema=(txt,kat)=>{const kann=SP_KOENNEN.test(txt);return SP_WF.find(w=>!(w.neu&&kann)&&w.re.test(txt)&&(!kat||TK[w.c]===kat));};
/* Kategorie → Zeichnung, wenn das Wort unbekannt ist */
const KB={buech:'buch',chleider:'shirt',wohne:'sofa',chuchi:'kochen',tech:'handy',velo:'velo',kids:'spiel',pflanze:'pflanze',kunst:'stern',anders:'stern',flicke:'werk',lerne:'sprache',kreativ:'kamera',digital:'laptop',bache:'brot',zuegle:'kiste',tier:'katze',garte:'giess',hilf:'hand'};
const THEMA=Object.fromEntries(W.map(w=>[w.c,w]));
/* Ding = {t:Titel, c:Thema, b:Bild, k:Kategorie, f:Foto, u:nur Kategorie gemeint} */
const th=c=>({t:THEMA[c].t,c,b:THEMA[c].b,k:TK[c],f:null});
function ding(txt,kat){txt=String(txt||'').trim();
  /* Sachen für Tiere (Hundebox, Katzenbaum) sind keine Tierbetreuung */
  if((!kat||kat==='anders')&&/hund(?!ert)|katz|chatz|büsi/i.test(txt)&&TIERDING.test(txt)&&!TIERHUET.test(txt)&&!/foto|shooting|port/i.test(txt))return{t:txt,c:'x:'+txt.toLowerCase(),b:/hund/i.test(txt)?'hund':'katze',k:kat||'anders',f:null};
  const w=thema(txt,kat);
  return w?{t:txt,c:w.c,b:w.b,k:TK[w.c],f:null}:{t:txt,c:'x:'+txt.toLowerCase(),b:KB[kat]||'stern',k:kat||null,f:null};}

window.spBild=function(t,k){var d=ding(t,k||'');return '<svg class="d" viewBox="0 0 64 64" aria-hidden="true">'+(D[d.b]||D.stern)+'</svg>';};
})();
