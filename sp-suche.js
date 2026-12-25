/* SP_SUCHE v1 — versteht Zeit, Ort und Lust in einem Satz. Rechnet nur im Browser, schickt nichts weg.
   spSuche(text, {heute:'2026-12-25', tage:188, plz:{}, quartier:{}, worte:[...], orte:[...]}) */
(function(root){
const MO=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'],TD=['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'];
const Z={ein:1,eine:1,einem:1,einer:1,einen:1,eim:1,zwei:2,zwöi:2,drei:3,drü:3,vier:4,fünf:5,foif:5,sechs:6,sächs:6,sieben:7,sibe:7,acht:8,neun:9,nüün:9,zehn:10,zäh:10,elf:11,zwölf:12};
const NUM='(\\d+|'+Object.keys(Z).join('|')+')',num=s=>Z[s]||+s;
const MR='(januar|jänner|jan|februar|feber|feb|märz|mär|april|abrille|apr|mai|juni|jun|juli|jul|august|aug|september|sept|sep|oktober|okt|november|nov|dezember|dez)\\.?',mi=s=>['jan','feb','mär','apr','mai','jun','jul','aug','sep','okt','nov','dez'].indexOf(s==='jänner'?'jan':s==='abrille'?'apr':s.slice(0,3));
const WR='(sonntag|sunntig|montag|mäntig|dienstag|ziischtig|zischtig|mittwoch|mittwuch|donnerstag|dunschtig|freitag|friitig|fritig|samstag|samschtig)',wi=s=>({son:0,sun:0,mon:1,män:1,die:2,zii:2,zis:2,mit:3,don:4,dun:4,fre:5,fri:5,sam:6})[s.slice(0,3)];
const CAT=[['partys?|parties|clubbing|feiern|fiire|tanzen|tanze|usgang|ausgang|ausgehen',['party'],'Party',['party']],['konzerte?n?|konzärt|live[- ]?musi[kg]|livemusi[kg]|musik|musig|bands?',['konzert'],'Konzert',['konzert']],['klassik|klassische musik',['klassik'],'Klassik & Oper',['klassik']],['comedy|stand[- ]?up(?: comedy)?|lachen|lache|etwas lustiges|öppis luschtigs|lustig(?:es)?',['comedy'],'Comedy',['comedy']],['theater|bühne',['buehne'],'Theater & Show',['theater']],['ausstellung(?:en)?|uustellig|kunst',['kunst'],'Kunst & Ausstellung',['ausstellung']],['führung(?:en)?|füehrig|vortrag|vorträge',['fuehrig'],'Führungen & Vorträge',['fuhrung','vortrag']],['kurse?|workshops?|(?:etwas |öppis )?(?:lernen|lerne)',['kurs'],'Kurs & Workshop',['kurs','workshop']],['essen(?: gehen)?|ässe|dinner|znacht|kulinarik|kulinarisch(?:es)?|trinken',['food'],'Essen & Trinken',['dinner']],['sport|bewegung|fitness',['sport'],'Sport & Gesundheit',['sport']],['(?:etwas |öppis )?(?:mit |für |fürs? |mit de )?(?:den |die |meinen |unseren )?(?:kids|kinder|kindern|chind|familie|familien)',['familie'],'Mit Kindern',['kinder','familie']],['date ?night|date|romantisch(?:es)?|(?:mit |für )?(?:em |meinem |meiner |mim )(?:schatz|freundin|freund)|(?:mit )?schatz',['klassik','food','buehne'],'Zu zweit',['dinner']],['kultur',['kunst','buehne','klassik','fuehrig'],'Kultur',['kultur']]];
/* genaue Wörter: zuerst im Titel suchen, sonst die passende Kategorie */
const WEICH={oper:['klassik'],opern:['klassik'],musical:['buehne'],musicals:['buehne'],show:['buehne'],shows:['buehne'],museum:['kunst'],museen:['kunst'],galerie:['kunst'],vernissage:['kunst'],club:['party'],clubs:['party'],brunch:['food'],restaurant:['food'],tanz:['party'],lesung:['fuehrig'],impro:['comedy'],dj:['party']};
const STOP=new Set('was laeuft läuft lauft isch los gibt gibts git gits es events event veranstaltung veranstaltungen in im i am um an auf uf der die das den dem de d s z ein eine einen einem einer für fürs ich will möchte wett würd würde mit und oder uhr noch so etwas öppis irgendwas irgendetwas zürich zueri zuerich züri zurich bitte zeig zeige mir mich wo wann wänn vom von zu zum zur bei gutes gute guten gerne gern wir mir gehen gah goh lust hätte hätten man alle alles sind ist hat gaht geht suche suchen finde finden nur auch etwa ca circa ungefähr aber bis ab nach vor zwischen seit stadt ort hier dort termine termin tag tage zeit abends'.split(' '));
const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function lev(a,b){const n=a.length,m=b.length;if(Math.abs(n-m)>2)return 9;const d=Array.from({length:n+1},(_,i)=>[i]);for(let j=1;j<=m;j++)d[0][j]=j;for(let i=1;i<=n;i++)for(let j=1;j<=m;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]!==b[j-1]));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}return d[n][m]}
/* Wort im Text: Wortanfang zählt immer, mitten im Wort erst ab 5 Buchstaben (Silvesterkonzert) */
function wort(txt,w){if(txt.includes(' '+w)){if(w==='punk')return/ punk(?!t)/.test(txt);return w.length>2||txt.includes(' '+w+' ')}return w.length>4&&txt.includes(w)}

function spSuche(raw,c){
  const T0=Date.parse(c.heute+'T00:00:00Z')/864e5,N=c.tage,D=i=>new Date((T0+i)*864e5),wd=i=>D(i).getUTCDay(),mo=i=>D(i).getUTCMonth(),dy=i=>D(i).getUTCDate(),Y=D(0).getUTCFullYear();
  const idx=(y,m,d)=>Date.UTC(y,m,d)/864e5-T0,mon=i=>i-(wd(i)+6)%7,iso=i=>D(i).toISOString().slice(0,10);
  const tagOk=(m,d)=>m>=0&&m<12&&d>=1&&d<=31&&new Date(Date.UTC(2028,m,d)).getUTCMonth()===m;
  let s=' '+String(raw||'').normalize('NFC').toLowerCase().replace(/[,;!?«»"“”„()]/g,' ').replace(/[–—]/g,'-').replace(/\s+/g,' ').trim()+' ';
  const o={tok:[],von:null,bis:null,weit:false,wds:[],cats:null,stamm:[],kr:[],gratis:false,naehe:false,zeit:null,w:[],fehlt:[]};let d=null,nD=0;
  const take=(re,f)=>{const m=s.match(new RegExp(' (?:'+re+')(?= )'));if(!m)return false;if(f(m,m[0].trim())===false)return false;s=s.replace(m[0],' ');return true};
  const tok=(l,src,k)=>o.tok.push({l,src:[src],k:k||''});
  const date=(a,b,src)=>{d=d?[Math.min(d[0],a),Math.max(d[1],b)]:[a,b];nD++;const x=o.tok.find(t=>t.k==='d');x?x.src.push(src):tok('',src,'d')};
  const jahr=(k,dd,y)=>{if(y)return y<100?2000+ +y:+y;return idx(Y,k,dd)<0?Y+1:Y};
  const we=k=>{const w=wd(0),st=(w===0?-2:w===6?-1:5-w)+7*k;return[Math.max(0,st),st+2]};
  const uhr=(a,b,l,src)=>{o.zeit=[a,b];tok(l,src,'z')};

  /* 1. Ganze Ortsnamen zuerst («Theater 11» ist ein Ort, keine Kategorie) */
  {const f=fold(s);for(const v of c.orte||[]){const i=f.indexOf(' '+v+' ');if(i<0)continue;const r=s.slice(i+1,i+1+v.length);s=s.slice(0,i)+' '+s.slice(i+1+v.length);o.w.push(v);tok('«'+r+'»',r,'w');break}}
  /* 2. Uhrzeit und Tageszeit */
  take('(ab|nach|um|gegen) (\\d{1,2})(?:[:.](\\d\\d))?(?: uhr)?(?! '+MR+'| tag| woch| wuch| monat)',(m,x)=>{if(+m[2]>23)return false;const t=+m[2]*60+(+m[3]||0),u=m[1]==='um'||m[1]==='gegen';uhr(u?t-30:t,u?t+91:1741,(u?'um ':'ab ')+m[2]+(m[3]?':'+m[3]:'')+' Uhr',x)});
  take('(?:vor|bis) (\\d{1,2})(?::(\\d\\d))? uhr',(m,x)=>uhr(0,+m[1]*60+(+m[2]||0),'vor '+m[1]+' Uhr',x));
  take('(\\d{1,2})(?::(\\d\\d))? uhr',(m,x)=>{const t=+m[1]*60+(+m[2]||0);uhr(t-30,t+91,'um '+m[1]+' Uhr',x)});
  s=s.replace(new RegExp(WR+'(abend|abig|nacht|nachmittag|namittag|morgen)(?= )'),(_,a,b)=>a+' '+(b==='morgen'?'früh':b));
  s=s.replace(/ (heute|hüt) (morgen|morge)(?= )/,' $1 früh');
  take('(?:am )?(?:nachmittags?|namittag)',(m,x)=>uhr(720,1020,'Nachmittag',x));
  take('(?:am |über )?mittags?',(m,x)=>uhr(660,840,'Mittag',x));
  take('am (?:morgen|morge)|(?:am )?vormittags?|morgens|früh',(m,x)=>uhr(0,720,'Vormittag',x));
  take('(?:am |z)?(?:abends?|abig|obig|obe)',(m,x)=>uhr(1020,1741,'Am Abend',x));
  take('(?:in der |spät in der |i de )?nachts?|spät|spaat|spat|late',(m,x)=>uhr(1320,1741,'Spät, ab 22 Uhr',x));

  /* 3. Feste */
  const ost=y=>{const a=y%19,b=y/100|0,e=y%100,h=(19*a+b-(b>>2)-((b-((b+8)/25|0)+1)/3|0)+15)%30,l=(32+2*(b%4)+2*(e>>2)-h-e%4)%7,m=(a+11*h+22*l)/451|0,q=h+l-7*m+114;return idx(y,(q/31|0)-1,q%31+1)};
  const nte=(y,m,w,n)=>{const a=idx(y,m,1);return a+(w-wd(a)+7)%7+7*(n-1)},fest=f=>{let a=f(Y);if(a[1]<0)a=f(Y+1);return a};
  [['silvester|silveschter',y=>[idx(y,11,31),idx(y,11,31)]],['neujahr|neujohr',y=>[idx(y,0,1),idx(y,0,1)]],['heiligabend',y=>[idx(y,11,24),idx(y,11,24)]],['weihnachten|wiehnachte',y=>[idx(y,11,24),idx(y,11,26)]],['valentinstag|valentin',y=>[idx(y,1,14),idx(y,1,14)]],['ostern|oschtere',y=>[ost(y)-2,ost(y)+1]],['pfingsten|pfingschte',y=>[ost(y)+48,ost(y)+50]],['sechseläuten|sächsilüüte',y=>[nte(y,3,1,3),nte(y,3,1,3)]],['muttertag|muettertag',y=>[nte(y,4,0,2),nte(y,4,0,2)]],['halloween',y=>[idx(y,9,31),idx(y,9,31)]],['street ?parade',y=>[nte(y,7,6,2),nte(y,7,6,2)]]].forEach(f=>take('(?:an |am |über |a |zu )?(?:'+f[0]+')',(m,x)=>{const a=fest(f[1]);date(a[0],a[1],x)}));

  /* 4. Zeiträume */
  const EIN='(tage?n?|täg|wochen?|wuche|monate?n?|mönet|monet)',plus=(n,e)=>e[0]==='t'?n:e[0]==='w'?n*7:(()=>{const t=new Date(Date.UTC(Y,mo(0)+n+1,0)).getUTCDate();return idx(Y,mo(0)+n,Math.min(dy(0),t))})();
  take('(?:in den |i de |die |innerhalb |während |für die )?(?:nächsten?|nächschte|kommenden) '+NUM+' '+EIN,(m,x)=>date(0,plus(num(m[1]),m[2]),x));
  take('(?:in|i) (?:etwa |ca\\.? |circa |ungefähr |rund )?'+NUM+' (?:bis|-|oder) '+NUM+' '+EIN,(m,x)=>date(plus(num(m[1]),m[3]),plus(num(m[2]),m[3]),x));
  take('(?:in|i) (?:etwa |ca\\.? |circa |ungefähr |rund )?'+NUM+' '+EIN,(m,x)=>{const n=num(m[1]),p=plus(n,m[2]);m[2][0]==='t'?date(p,p,x):m[2][0]==='w'?date(Math.max(0,mon(p)),mon(p)+6,x):date(Math.max(0,p-7),p+7,x)});
  /* 5. Genaue Daten: 3. bis 10. Januar · 14.2. · 14. Februar */
  const JR='(?: ?(20\\d\\d))?';
  take('(?:vom |zwischen |zwischen dem )?(?:dem )?(\\d{1,2})\\.? ?(?:bis|-|und) ?(?:zum |dem )?(\\d{1,2})\\.? '+MR+JR,(m,x)=>{const k=mi(m[3]);if(!tagOk(k,+m[1])||!tagOk(k,+m[2])||+m[1]>+m[2])return false;const y=jahr(k,+m[2],m[4]);date(idx(y,k,+m[1]),idx(y,k,+m[2]),x)});
  while(take('(?:am |vom |zum |dem )*(\\d{1,2})\\.(\\d{1,2})\\.?(20\\d\\d|\\d\\d)?',(m,x)=>{const k=m[2]-1;if(!tagOk(k,+m[1]))return false;const i=idx(jahr(k,+m[1],m[3]),k,+m[1]);date(i,i,x)}));
  while(take('(?:am |vom |zum |dem )*(\\d{1,2})\\.? '+MR+JR,(m,x)=>{const k=mi(m[2]);if(!tagOk(k,+m[1]))return false;const i=idx(jahr(k,+m[1],m[3]),k,+m[1]);date(i,i,x)}));
  while(take('(?:im |ganzen |im ganzen )?(anfangs?|afang|aafangs|mitte|ende|end)? ?(?:im )?(?:monat )?'+MR+JR,(m,x)=>{const k=mi(m[2]),p=m[1]||'',L=y=>new Date(Date.UTC(y,k+1,0)).getUTCDate(),R=y=>p.includes('fang')?[1,10]:p==='mitte'?[10,20]:p?[21,L(y)]:[1,L(y)];let y=m[3]?+m[3]:Y;if(!m[3]&&idx(y,k,R(y)[1])<0)y++;const r=R(y);date(Math.max(m[3]?-999:0,idx(y,k,r[0])),idx(y,k,r[1]),x)}));
  /* 6. Woche, Wochenende, Monat, Tage */
  take('(?:am |übers |ums |über das |ds )?(übernächste[sn]? |nächste[sn]? |nächschts? |kommende[sn]? |dieses |diese |das |das )?(?:wochenende|wuchenänd|wucheend|wucheänd|weekend)',(m,x)=>{const p=(m[1]||'').trim();const r=we(p.startsWith('übern')?2:p.startsWith('näch')?1:0);date(r[0],r[1],x)});
  take('(?:in der |i de )?(übernächsten?|nächsten?|nächschti|kommenden?|dieser?|die) (?:woche|wuche)',(m,x)=>{const k=m[1].startsWith('übern')?2:m[1].startsWith('die')?0:1;date(Math.max(0,mon(0)+7*k),mon(0)+7*k+6,x)});
  take('(?:im )?(?:nächste[nr]?|nächschte|kommenden) monat',(m,x)=>date(idx(Y,mo(0)+1,1),idx(Y,mo(0)+2,0),x));
  take('(?:in )?(?:diese[nmr]?|dä) monat',(m,x)=>date(0,idx(Y,mo(0)+1,0),x));
  take('(?:im )?(?:nächstes|nächsten|neuen|neue) jahr',(m,x)=>date(idx(Y+1,0,1),N-1,x));
  take('(?:in )?diese[sm] jahr',(m,x)=>date(0,idx(Y,11,31),x));
  take('übermorgen|übermorn',(m,x)=>date(2,2,x));take('heute|hüt|jetzt|jetz|grad jetzt',(m,x)=>date(0,0,x));take('morgen|morn',(m,x)=>date(1,1,x));
  const war=d&&d[0]!==d[1];
  while(take('((?:am |an |jeden |jede |immer |nächsten |nächste |nächscht |nächschte |kommenden )*)'+WR+'(s)?',(m,x)=>{const w=wi(m[2]);
    if(war){o.wds.push(w);tok('nur '+TD[w],x,'t')}else if(m[3]||/jede|immer/.test(m[1])){o.wds.push(w);tok('jeden '+TD[w],x,'t')}
    else{const ab=d?d[0]:0;let i=ab+(w-wd(ab)+7)%7;if(/näch/.test(m[1])&&i===0)i=7;date(i,i,x)}}));
  /* «ab», «bis», «nach», «vor» gelten für das Datum, das dabei steht */
  if(d){if(nD===1){const v=/ (ab|bis|nach|vor|seit) /.exec(s);if(v&&!war||v&&/ab|bis/.test(v[1])){const t=o.tok.find(t=>t.k==='d');if(v[1]==='ab')d=[d[0],N-1];else if(v[1]==='bis')d=[0,d[1]];else if(v[1]==='nach')d=[d[1]+1,Math.min(N-1,d[1]+14)];else if(v[1]==='vor')d=[0,Math.max(0,d[0]-1)];t.src.push(v[1])}}
    if(d[1]<0||d[0]>=N)o.weit=d[1]<0?'vorbei':'zu weit';const a=Math.max(0,Math.min(N-1,d[0])),b=Math.max(0,Math.min(N-1,d[1]));o.von=iso(a);o.bis=iso(b)}

  /* 7. Ort und Preis */
  take('(?:in )?(?:der |de )?(?:nähe|nöchi)|in meiner nähe|nearby',(m,x)=>{o.naehe=true;tok('In der Nähe',x,'n')});
  take('gratis(?: eintritt)?|kostenlos(?:e|es)?|umsonst|gratis iitritt',(m,x)=>{o.gratis=true;tok('Gratis',x,'g')});
  while(take('(?:im |in |i de |in den )?(?:kreise?n?|kr\\.?|k)\\.? ?'+NUM+'((?: (?:und|oder|&|\\+) (?:kreis )?'+NUM+')*)',(m,x)=>{const k=[num(m[1]),...((m[2]||'').match(new RegExp(NUM,'g'))||[]).map(num)].filter(n=>n>=1&&n<=12);if(!k.length)return false;k.forEach(n=>o.kr.push({k:n}));tok('Kreis '+k.join(' + '),x,'k')}));
  while(take('(80\\d\\d)',(m,x)=>{const k=(c.plz||{})[m[1]];if(!k)return false;o.kr.push({k,plz:m[1]});tok(m[1]+', Kreis '+k,x,'k')}));
  Object.keys(c.quartier||{}).forEach(k=>c.quartier[k].split(' ').forEach(q=>{take('(?:in |im |an der |a de |z |uf )?(?:der )?'+q,(m,x)=>{o.kr.push({k:+k,w:fold(q)});tok(q[0].toUpperCase()+q.slice(1)+', Kreis '+k,x,'k')})}));
  /* 8. Lust */
  CAT.forEach(k=>take(k[0],(m,x)=>{o.cats=(o.cats||[]).concat(k[1]);o.stamm.push(...k[3]);tok(k[2],x,'c')}));
  /* 9. Alles andere ist ein Suchwort, kleine Tippfehler werden verziehen */
  const V=c.worte||[],da=w=>V.some(v=>v.startsWith(w)||w.length>4&&v.includes(w));
  s.trim().split(/[ \-\/]+/).map(w=>w.replace(/^[.'’:]+|[.'’:]+$/g,'')).filter(w=>w&&!STOP.has(w)&&(w.length>1||/\d/.test(w))&&!(d&&/^\d{1,2}$/.test(w))).forEach(w=>{const f=fold(w);let u=f;
    if(V.length&&!da(f)){
      if(WEICH[w]){o.cats=(o.cats||[]).concat(WEICH[w]);tok(w[0].toUpperCase()+w.slice(1),w,'c');return}
      const st=f.length>5?f.replace(/(en|er|es|e|n|s)$/,''):f;
      if(st!==f&&da(st))u=st;else if(f.length>3){let b=9;for(const v of V){if(v[0]!==f[0]&&f.length<6)continue;const x=lev(f,v);if(x<b){b=x;u=v}}if(b>(f.length>6?2:1))u=f}}
    if(V.length&&!da(u))o.fehlt.push(w);o.w.push(u);tok(u===f||f.startsWith(u)?'«'+w+'»':'«'+u+'» statt «'+w+'»',w,'w')});
  o.filter=!!(o.cats||o.w.length||o.gratis||o.kr.length||o.wds.length||o.zeit);
  return o}

/* Passt ein Event? e: {k:Kategorie, kr:Kreis, m:Minuten|null, gratis, wt:Wochentag, tit:' titel ', txt:' titel ort '} */
spSuche.passt=function(e,o,ohne){
  if(o.cats&&!o.cats.includes(e.k)&&!o.stamm.some(w=>wort(e.tit,w)))return false;
  if(o.gratis&&!e.gratis)return false;
  if(o.kr.length&&!o.kr.some(q=>q.k===e.kr||q.w&&!e.kr&&e.txt.includes(q.w)))return false;
  if(o.wds.length&&!o.wds.includes(e.wt))return false;
  if(o.zeit&&(e.m==null||e.m<o.zeit[0]||e.m>=o.zeit[1]))return false;
  return o.w.every(w=>w===ohne||wort(e.txt,w))};
spSuche.norm=s=>' '+fold(String(s||'').normalize('NFC').toLowerCase()).replace(/[^a-z0-9\u00df\u0400-\u04ff]+/g,' ').trim()+' ';
/* Teil wieder aus dem Suchtext nehmen */
spSuche.weg=(text,src)=>{let v=text.normalize('NFC');src.forEach(x=>{if(x==='früh'&&!/früh/i.test(v)){v=v.replace(/(heute |hüt |tag|tig)(morgen|morge)/i,'$1');return}v=v.replace(new RegExp(x.split(/\s+/).map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('[\\s,;!?«»"]*'),'i'),' ')});return v.replace(/\s+/g,' ').replace(/^[\s,]+|[\s,]+$/g,'')};
if(typeof module!=='undefined')module.exports=spSuche;else root.spSuche=spSuche;
})(typeof self!=='undefined'?self:this);
