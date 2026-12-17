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

  window.spAvatar = function (seed, vibe) {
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
