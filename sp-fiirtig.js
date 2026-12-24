/* SP_FIIRTIG v1 (24.12.2026) — Fiirtig im Kanton Züri: kei falsches «Jetzt offe».
   A dene Täg gälted d normale Öffnigsziite oft nöd. spFT() git de Name vom Tag zrugg, susch ''. */
(function(){
  function key(d){return (d.getMonth()+1)+'-'+d.getDate();}
  function ostere(y){var a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;return new Date(y,Math.floor(n/31)-1,n%31+1,12);}
  function zh(){return new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Zurich'}));}
  var FIX={'1-1':'Neujahr','1-2':'Berchtoldstag','5-1':'1. Mai','8-1':'1. Auguscht','12-24':'Heiligabig','12-25':'Wiehnacht','12-26':'Stephanstag','12-31':'Silvester'};
  var BEW={'-2':'Karfritig','0':'Oschtere','1':'Oschtermäntig','39':'Uffahrt','49':'Pfingschte','50':'Pfingschtmäntig'};
  window.spFTof=function(d){
    var f=FIX[key(d)];if(f)return f;var o=ostere(d.getFullYear());
    for(var k in BEW){var x=new Date(o);x.setDate(x.getDate()+(+k));if(key(x)===key(d))return BEW[k];}
    return '';};
  window.spFT=function(){return window.spFTof(zh());};
  /* Filter, wo hüt nöd stimme würded, usblände */
  function ui(){if(!window.spFT())return;var s=document.createElement('style');
    s.textContent='[data-q="offe"],[data-q="lang"]{display:none!important}'+(/shopping/.test(location.pathname)?'[data-q="x"]{display:none!important}':'');document.head.appendChild(s);}
  ui();
})();
