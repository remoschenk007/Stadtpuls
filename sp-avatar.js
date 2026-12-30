/* ============================================================
   sp-avatar.js — SP_AVATAR v1 (17.12.2026)
   Eigete Comic-Chopf für jede User, us em Konto berechnet (immer gliich),
   Farb nach Typ (Vibe). Kei Foto-Upload, kei Prüefig nötig.
   spAvatar(seed, vibe) → SVG-Text   (seed = auth-ID + Würfel-Zahl)
   ============================================================ */
(function () {
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = seed; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var VIBE = { NACHTMENSCH: '#9333ea', STADTMENSCH: '#ff2d00', MUSIKMENSCH: '#00e0ff', FOODIE: '#c8ff00', DATESMENSCH: '#ec4899', AKTIVMENSCH: '#ffd700' };
  var SKIN = ['#f6dcc3', '#eec39a', '#d9a273', '#b97a4f', '#8a5636', '#5e3a24'];
  var HAIR = ['#04040a', '#2b1a10', '#6b3f1d', '#c9974e', '#e8e4d9', '#ff2d00', '#c8ff00', '#9333ea'];
  var K = '#04040a';

  /* SP_GIUGIU v2 (30.12.2026): ein einziges, von Hand gezeichnetes Gesicht. Bekommt, wer im Konto eine negative Würfel-Zahl hat.
     Offene Locken, Lederjacke, Ketten und die Schlafmaske mit Spitze. Würfeln ändert nur den Ausdruck: Maske auf oder hochgeschoben. */
  function giugiu(z, bg) {
    var L = '#1b1a22', G = '#45434f', H = '#0b0a12', S = '#f0c9a4', T = '#d8d4c9';
    var a = ((z % 4) + 4) % 4, o = 'stroke="' + K + '" stroke-linejoin="round" stroke-linecap="round"';
    var s = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Avatar"><rect width="100" height="100" fill="' + bg + '"/>';
    // offene, wilde Locken hinter dem Gesicht
    s += '<path d="M50 5 C43 1 34 4 31 9 C23 9 18 16 20 23 C13 27 12 35 16 40 C9 44 8 53 13 58 C6 63 6 72 12 76 C6 82 9 92 16 94 L20 104 H80 L84 94 C92 91 94 82 88 76 C95 71 94 62 87 58 C92 52 91 44 84 40 C88 34 87 27 80 23 C82 15 76 9 69 9 C65 3 56 2 50 5 Z" fill="' + H + '" ' + o + ' stroke-width="2"/>';
    s += '<path d="M31 9 C26 5 21 8 22 12 M69 9 C73 4 79 7 77 12 M13 58 C8 57 6 53 8 50 M87 58 C93 57 94 53 92 50 M12 76 C7 77 5 80 6 83 M88 76 C93 77 95 81 93 84" fill="none" stroke="' + H + '" stroke-width="1.8" stroke-linecap="round"/>';
    // Hals und Ausschnitt
    s += '<path d="M43 68 V77 L35 82 L50 101 L65 82 L57 77 V68 Z" fill="' + S + '" ' + o + ' stroke-width="2.2"/>';
    // Ketten mit Münze
    s += '<path d="M42 78 Q49 88 58 78" fill="none" stroke="' + T + '" stroke-width="1.5" stroke-dasharray="1.6 .8"/><path d="M39 80.500 Q50 101 61 80.500" fill="none" stroke="' + T + '" stroke-width="1.5" stroke-dasharray="2.2 .8"/><circle cx="50" cy="90.500" r="3.400" fill="' + T + '" stroke="' + K + '" stroke-width="1.200"/><circle cx="50" cy="90.500" r="1.500" fill="none" stroke="#77746a" stroke-width=".8"/>';
    // Lederjacke mit schrägem Reissverschluss
    s += '<path d="M17 104 C18 93 25 86 37 80 L51 100 L51 104 Z M83 104 C82 93 75 86 63 80 L51 100 L51 104 Z" fill="' + L + '" ' + o + ' stroke-width="2.200"/><path d="M38 78 L25 87 L34 92 L30 96.500 L51 100.500 Z M62 78 L75 87 L66 93 L51 100.500 Z" fill="#302f3b" ' + o + ' stroke-width="1.800"/>';
    s += '<path d="M26 87.200 L34.500 92 L31 96 L49 99.500 M74 87 L65.500 92.500 L53 99" fill="none" stroke="#e8e4d9" stroke-width="1.700" stroke-dasharray="1.300 1"/>';
    // Gesicht
    s += '<path d="M29 40 C29 27 38 21 50 21 C62 21 71 27 71 40 L70 52 C69 64 60 73 50 73 C40 73 31 64 30 52 Z" fill="' + S + '" ' + o + ' stroke-width="2.600"/>';
    // Haare über der Stirn, seitlich gescheitelt
    s += '<path d="M29 47 C25 36 28 21 42 16 C56 12 71 19 72 32 C73 38 73 43 71 47 C70 38 66 31 58 27 C53 25 47 25 43 27 C35 31 31 38 29 47 Z" fill="' + H + '" ' + o + ' stroke-width="1.500"/>';
    // Locken seitlich, fallen über die Jacke
    s += '<path d="M28 34 C19 39 24 47 22 52 C16 57 22 63 20 69 C15 75 21 80 19 88 C22 95 31 93 30 86 C34 80 28 75 32 70 C35 64 28 60 31 54 C32 47 28 42 30 36 Z M72 34 C81 39 76 47 78 52 C84 57 78 63 80 69 C85 75 79 80 81 88 C78 95 69 93 70 86 C66 80 72 75 68 70 C65 64 72 60 69 54 C68 47 72 42 70 36 Z" fill="' + H + '" ' + o + ' stroke-width="1.500"/>';
    s += '<path d="M42 21 C36 23 32 28 31 33 M50 18 C58 18 64 22 67 28 M37 11 C42 8 46 9 49 11 M58 9 C64 10 68 14 69 18 M25 40 C28 46 24 50 26 55 M24 64 C27 69 23 74 25 79 M75 40 C72 46 76 50 74 55 M76 64 C73 69 77 74 75 79 M16 46 C13 51 17 54 17 58 M84 46 C87 51 83 54 83 58 M13 66 C10 70 14 74 14 78 M87 66 C90 70 86 74 86 78" fill="none" stroke="' + G + '" stroke-width="1.500" stroke-linecap="round"/>';
    // Nase und Mund, ohne Schminke
    s += '<path d="M49 55.500 Q47.500 60 51.500 60" fill="none" stroke="#a9704a" stroke-width="1.600" stroke-linecap="round"/>';
    if (a === 1 || a === 3) s += '<path d="M43 64.500 Q50 70.500 57 64.500" fill="none" stroke="#7d4636" stroke-width="2" stroke-linecap="round"/>';
    else s += '<path d="M44 65.500 Q48 66.800 50 66.400 Q53.500 67 56.500 64.600" fill="none" stroke="#7d4636" stroke-width="2" stroke-linecap="round"/><path d="M47.500 69 Q50 69.800 52.500 69" fill="none" stroke="#c08a68" stroke-width="1.300" stroke-linecap="round"/>';
    // Augen, wenn die Maske hochgeschoben ist
    if (a > 1) {
      var auge = function (x) { return '<path d="M' + (x - 5) + ' 50 Q' + x + ' 45 ' + (x + 5) + ' 50 Q' + x + ' 54 ' + (x - 5) + ' 50 Z" fill="#fff"/><circle cx="' + x + '" cy="49.700" r="2.500" fill="#6f9bb0"/><circle cx="' + x + '" cy="49.700" r="1.200" fill="' + K + '"/><path d="M' + (x - 5) + ' 50 Q' + x + ' 45 ' + (x + 5) + ' 50" fill="none" stroke="' + K + '" stroke-width="1.900" stroke-linecap="round"/>'; };
      s += auge(40.500) + (a === 3 ? '<path d="M54.500 50 Q59.500 47 64.500 50" fill="none" stroke="' + K + '" stroke-width="2.200" stroke-linecap="round"/>' : auge(59.500));
      s += '<path d="M35 44 Q40 41 45 43 M55 43 Q60 41 65 44" fill="none" stroke="' + K + '" stroke-width="2" stroke-linecap="round"/>';
    }
    // Schlafmaske mit Spitze
    var y = a > 1 ? -17 : 0, i, sp = '';
    for (i = 0; i < 11; i++) sp += '<circle cx="' + (30.500 + i * 3.900) + '" cy="' + (36.500 - Math.sin(i / 10 * Math.PI) * 1.500) + '" r="2.300"/><circle cx="' + (30.500 + i * 3.900) + '" cy="' + (52.500 + (Math.abs(i - 5) < 1.500 ? -1.500 : .8)) + '" r="2.300"/>';
    s += '<g transform="translate(0 ' + y + ')"><g fill="#3a3845" stroke="' + K + '" stroke-width="1">' + sp + '</g><path d="M26 37 Q50 33.500 74 37 L73.500 51 Q62 55 55 52.500 Q50 49.500 45 52.500 Q38 55 26.500 51 Z" fill="#121118" ' + o + ' stroke-width="1.800"/><path d="M29 39.300 Q50 36 71 39.300" fill="none" stroke="#5b5968" stroke-width=".9" stroke-dasharray="1.500 1"/>'
      + '<text x="50" y="47" text-anchor="middle" textLength="36" lengthAdjust="spacingAndGlyphs" fill="#f3f0e6" font-size="8.500" font-weight="700" font-style="italic" font-family="\'Snell Roundhand\',\'Brush Script MT\',\'Permanent Marker\',\'Segoe Script\',cursive">Wake me up</text></g>';
    return s + '</svg>';
  }

  window.spAvatar = function (seed, vibe) {
    var sonder = /:(-\d+)$/.exec(String(seed || ''));
    if (sonder) return giugiu(+sonder[1], VIBE[vibe] || '#c8ff00');
    var r = rng(hash(String(seed || 'zueri')));
    var pick = function (a) { return a[Math.floor(r() * a.length)]; };
    var bg = VIBE[vibe] || pick(['#ff2d00', '#c8ff00', '#00e0ff', '#9333ea', '#ec4899']);
    var skin = pick(SKIN), hair = pick(HAIR);
    if (hair === bg) hair = K;
    var eyes = Math.floor(r() * 5), mouth = Math.floor(r() * 5), top = Math.floor(r() * 7);
    var blush = r() < 0.45, ear = r() < 0.3, brows = r() < 0.6;
    var s = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Avatar">';
    s += '<rect width="100" height="100" fill="' + bg + '"/>';
    // Hals + Schultere
    s += '<path d="M30 100 C30 84 40 80 50 80 C60 80 70 84 70 100 Z" fill="' + K + '"/>';
    // lange Hoor hinde
    if (top === 6) s += '<path d="M24 46 C22 28 36 18 50 18 C64 18 78 28 76 46 L78 82 L22 82 Z" fill="' + hair + '" stroke="' + K + '" stroke-width="3"/>';
    // Chopf
    s += '<rect x="25" y="26" width="50" height="56" rx="22" fill="' + skin + '" stroke="' + K + '" stroke-width="3"/>';
    if (ear) s += '<circle cx="25" cy="58" r="3" fill="#ffd700" stroke="' + K + '" stroke-width="1.5"/>';
    // Hoor / Chopfbedeckig
    if (top === 1) s += '<path d="M25 46 C24 28 36 21 50 21 C64 21 76 28 75 46 C68 38 58 36 50 36 C42 36 32 38 25 46 Z" fill="' + hair + '" stroke="' + K + '" stroke-width="3" stroke-linejoin="round"/>';
    if (top === 2) s += '<path d="M44 30 L46 8 L50 18 L54 6 L56 30 Z" fill="' + hair + '" stroke="' + K + '" stroke-width="3" stroke-linejoin="round"/>';
    if (top === 3) s += '<circle cx="50" cy="16" r="9" fill="' + hair + '" stroke="' + K + '" stroke-width="3"/><path d="M27 42 C28 29 38 24 50 24 C62 24 72 29 73 42 C65 35 35 35 27 42 Z" fill="' + hair + '" stroke="' + K + '" stroke-width="3"/>';
    if (top === 4) s += '<path d="M23 44 C22 24 36 16 50 16 C64 16 78 24 77 44 Z" fill="' + K + '"/><rect x="22" y="38" width="56" height="9" rx="4" fill="#ff2d00" stroke="' + K + '" stroke-width="3"/><circle cx="50" cy="13" r="5" fill="#e8e4d9" stroke="' + K + '" stroke-width="2"/>';
    if (top === 5) s += '<path d="M25 42 C25 26 37 20 50 20 C63 20 75 26 75 42 Z" fill="' + hair + '" stroke="' + K + '" stroke-width="3"/><path d="M50 40 L88 40 C88 46 80 47 70 46 L50 46 Z" fill="' + hair + '" stroke="' + K + '" stroke-width="3" stroke-linejoin="round"/>';
    if (top === 6) s += '<path d="M27 44 C30 30 40 26 50 26 C60 26 70 30 73 44 C64 36 36 36 27 44 Z" fill="' + hair + '" stroke="' + K + '" stroke-width="3"/>';
    // Brauä
    if (brows && eyes !== 3) s += '<path d="M35 48 L44 46 M56 46 L65 48" stroke="' + K + '" stroke-width="3" stroke-linecap="round"/>';
    // Auge
    if (eyes === 0) s += '<circle cx="40" cy="56" r="3.5" fill="' + K + '"/><circle cx="60" cy="56" r="3.5" fill="' + K + '"/>';
    if (eyes === 1) s += '<ellipse cx="40" cy="56" rx="6" ry="7" fill="#fff" stroke="' + K + '" stroke-width="2.5"/><ellipse cx="60" cy="56" rx="6" ry="7" fill="#fff" stroke="' + K + '" stroke-width="2.5"/><circle cx="41" cy="57" r="3" fill="' + K + '"/><circle cx="61" cy="57" r="3" fill="' + K + '"/>';
    if (eyes === 2) s += '<path d="M34 57 Q40 53 46 57 M54 57 Q60 53 66 57" stroke="' + K + '" stroke-width="3" fill="none" stroke-linecap="round"/>';
    if (eyes === 3) s += '<rect x="30" y="50" width="17" height="11" rx="4" fill="' + K + '"/><rect x="53" y="50" width="17" height="11" rx="4" fill="' + K + '"/><path d="M47 54 L53 54" stroke="' + K + '" stroke-width="3"/><path d="M33 53 L38 53" stroke="#e8e4d9" stroke-width="1.5" stroke-linecap="round"/>';
    if (eyes === 4) s += '<circle cx="40" cy="56" r="3.5" fill="' + K + '"/><path d="M55 57 Q60 52 65 57" stroke="' + K + '" stroke-width="3" fill="none" stroke-linecap="round"/>';
    if (blush) s += '<circle cx="34" cy="66" r="4" fill="#ff2d00" opacity=".28"/><circle cx="66" cy="66" r="4" fill="#ff2d00" opacity=".28"/>';
    // Muul
    if (mouth === 0) s += '<path d="M42 68 Q50 75 58 68" stroke="' + K + '" stroke-width="3" fill="none" stroke-linecap="round"/>';
    if (mouth === 1) s += '<path d="M40 67 L60 67 Q58 77 50 77 Q42 77 40 67 Z" fill="#fff" stroke="' + K + '" stroke-width="2.5" stroke-linejoin="round"/>';
    if (mouth === 2) s += '<ellipse cx="50" cy="70" rx="4" ry="5" fill="' + K + '"/>';
    if (mouth === 3) s += '<path d="M43 70 L57 70" stroke="' + K + '" stroke-width="3" stroke-linecap="round"/>';
    if (mouth === 4) s += '<path d="M42 68 Q50 75 58 68" stroke="' + K + '" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M51 72 Q55 79 58 71" fill="#ff2d00" stroke="' + K + '" stroke-width="2"/>';
    // Musigmensch: Chopfhörer
    if (vibe === 'MUSIKMENSCH') s += '<path d="M22 56 C20 30 34 18 50 18 C66 18 80 30 78 56" stroke="' + K + '" stroke-width="5" fill="none"/><rect x="16" y="50" width="11" height="18" rx="4" fill="#00e0ff" stroke="' + K + '" stroke-width="3"/><rect x="73" y="50" width="11" height="18" rx="4" fill="#00e0ff" stroke="' + K + '" stroke-width="3"/>';
    return s + '</svg>';
  };
})();
