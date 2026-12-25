/* ============================================================
   sp-herz.js — SP_HERZ v2 (17.12.2026)
   EIS Herz für Like + Merke: Wer tippt, merkt sich s Lokal/Event im eigete Konto,
   öffentlich stoht nur d Zahl ("♥ 12").
   ------------------------------------------------------------
   Iibinde NACH supabase-js und sp-track.js:
     <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
     <script src="/sp-track.js"></script>
     <script src="/sp-herz.js"></script>
   Markup (au nachträglich per innerHTML, wird automatisch erkannt):
     Profil:  <a href="#" data-sp-herz data-typ="location" data-id="<id>" data-kat="gastro" data-kreis="4"></a>
     Liste:   <span data-sp-herz data-mini data-typ="location" data-id="<id>" ...></span>   (nur Herz, kei Zahl)
   Nöd iiglogged → Login, nachher zrugg uf d Siite, und s Herz wird gsetzt.
   Ziel-IDs: location = locations.id · event = eventfrog_events.id (uuid)
   v2: Bookmarks wärded EIMOL pro Siite glade (statt pro Herz) → schnell au i Liste mit 24+ Charte.
   ============================================================ */
(function () {
  var PENDING = 'sp_herz_pending';
  var PATH = 'M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 6a5 5 0 0 1 9.2 5c-2.2 4.6-9.2 9-9.2 9z';
  function svg(on, s) {
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="' + (on ? '#ff2d00' : 'none') +
      '" stroke="' + (on ? '#ff2d00' : 'currentColor') + '" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="' + PATH + '"/></svg>';
  }

  var css = document.createElement('style');
  css.id = 'sp-herz-css';
  css.textContent = '[data-sp-herz]{cursor:pointer;text-decoration:none}' +
    '[data-sp-herz].on{color:#ff2d00!important;border-color:rgba(255,45,0,.45)!important}' +
    '[data-sp-herz] .sph-n{color:#8a877f;margin-left:4px}' +
    '[data-sp-herz].busy{opacity:.55;pointer-events:none}' +
    '[data-sp-herz][data-mini]{position:absolute;top:8px;right:8px;z-index:3;width:40px;height:40px;border-radius:50%;' +
    'display:flex;align-items:center;justify-content:center;background:rgba(4,4,10,.72);border:1px solid rgba(232,228,217,.22);color:#e8e4d9}' +
    '[data-sp-herz][data-mini]:hover{border-color:#ff2d00;color:#ff2d00}' +
    '[data-sp-herz][data-mini].on{background:rgba(4,4,10,.85)}';
  document.head.appendChild(css);

  // --- Eimol pro Siite: weli Sache het de User scho gmerkt? ---
  var SET = null, SETP = null, LOGGED = null;
  function key(t, i) { return t + ':' + i; }
  function loadSet() {
    if (SETP) return SETP;
    SETP = (async function () {
      SET = new Set();
      if (!window.spBookmarks) { LOGGED = false; return SET; }
      try {
        var rows = await window.spBookmarks();
        (rows || []).forEach(function (r) { SET.add(key(r.ziel_typ, r.ziel_id)); });
      } catch (e) {}
      return SET;
    })();
    return SETP;
  }

  function extraOf(el) {
    var k = el.getAttribute('data-kreis');
    return { kategorie: el.getAttribute('data-kat') || null, kreis: k ? parseInt(k, 10) || null : null };
  }
  function isMini(el) { return el.hasAttribute('data-mini'); }

  function paint(el, on, n) {
    el.classList.toggle('on', !!on);
    el.setAttribute('aria-pressed', on ? 'true' : 'false');
    el.setAttribute('aria-label', on ? 'Gemerkt, nochmals tippen zum Entfernen' : 'Merken');
    if (isMini(el)) { el.innerHTML = svg(on, 18); return; }
    var count = (typeof n === 'number' && n > 0) ? '<span class="sph-n">' + n + '</span>' : '';
    el.innerHTML = '<span class="np-mic">' + svg(on, 18) + '</span>' + (on ? 'Gemerkt' : 'Merken') + count;
  }

  async function count(typ, id) {
    if (!window.spStats) return null;
    var s = await window.spStats(typ, id);
    return s && typeof s.merkt === 'number' ? s.merkt : null;
  }

  // Alli Herz uf de Siite für s gliiche Ziel nachfüehre (Liste + Würfel + Profil)
  function repaintAll(typ, id, on, n) {
    document.querySelectorAll('[data-sp-herz][data-typ="' + typ + '"][data-id="' + id + '"]').forEach(function (x) {
      paint(x, on, isMini(x) ? null : n);
    });
  }

  async function toggle(el, replay) { /* SP_HERZ_FIX v1: replay = Zrugg vom Login, nie nomal umleite */
    var typ = el.getAttribute('data-typ') || 'location', id = el.getAttribute('data-id');
    if (!window.spBookmarkToggle) return;
    el.classList.add('busy');
    var r = await window.spBookmarkToggle(typ, id, extraOf(el));
    el.classList.remove('busy');
    if (r && r.ok) {
      await loadSet();
      if (r.bookmarked) SET.add(key(typ, id)); else SET.delete(key(typ, id));
      repaintAll(typ, id, r.bookmarked, isMini(el) ? null : await count(typ, id));
      document.dispatchEvent(new CustomEvent('sp-herz', { detail: { typ: typ, id: id, on: r.bookmarked } }));
    } else if (r && r.reason === 'login') {
      if (replay) return;
      try { sessionStorage.setItem(PENDING, JSON.stringify({ typ: typ, id: id })); } catch (e) {}
      location.href = '/login.html?next=' + encodeURIComponent(location.pathname + location.search);
    }
  }

  async function mount(el) {
    if (el.__spHerz) return;
    el.__spHerz = true;
    var typ = el.getAttribute('data-typ') || 'location';
    var id = el.getAttribute('data-id');
    if (!id) return;
    if (el.tagName === 'A' && !el.getAttribute('href')) el.setAttribute('href', '#');
    if (el.tagName !== 'BUTTON') { el.setAttribute('role', 'button'); el.setAttribute('tabindex', '0'); }
    paint(el, false, null);
    el.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); toggle(el); });
    el.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ev.stopPropagation(); toggle(el); } });

    await loadSet();
    var on = SET.has(key(typ, id));

    // Zrugg vom Login: vorgmerkti Aktion uusfüehre
    try {
      var p = JSON.parse(sessionStorage.getItem(PENDING) || 'null');
      if (p && p.typ === typ && p.id === id) {
        sessionStorage.removeItem(PENDING);
        if (!on && loggedIn()) { await toggle(el, true); return; }
      }
    } catch (e) {}

    paint(el, on, isMini(el) ? null : await count(typ, id));
  }

  function scan(root) { (root || document).querySelectorAll('[data-sp-herz]').forEach(mount); }

  new MutationObserver(function () { scan(document); })
    .observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { scan(document); });
  else scan(document);

  // Isch öpper iiglogged? (Supabase-Session im Browser)
  function loggedIn() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf('-auth-token') > -1) {
          var v = JSON.parse(localStorage.getItem(k)) || {};
          var sx = v.currentSession || v;
          if (sx && sx.access_token) return true;
        }
      }
    } catch (e) {}
    return false;
  }

  window.spHerz = {
    loggedIn: loggedIn,
    scan: scan,
    ready: loadSet,                                   // → Promise<Set "typ:id">
    has: function (typ, id) { return !!(SET && SET.has(key(typ, id))); }
  };
  window.spHerzScan = scan;
})();
