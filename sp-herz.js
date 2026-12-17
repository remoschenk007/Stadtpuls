/* ============================================================
   sp-herz.js — SP_HERZ v1 (17.12.2026)
   EIN Herz für Like + Merke: Wer tippt, merkt sich s Lokal/Event im eigete Konto,
   öffentlich stoht nur d Zahl ("♥ 12").
   ------------------------------------------------------------
   Iibinde NACH supabase-js und sp-track.js:
     <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
     <script src="/sp-track.js"></script>
     <script src="/sp-herz.js"></script>
   Markup (au nachträglich per innerHTML, wird automatisch erkannt):
     <a href="#" data-sp-herz data-typ="location" data-id="<id>" data-kat="gastro" data-kreis="4"></a>
   Nöd iiglogged → Login, nachher zrugg uf d Siite, und s Herz wird gsetzt.
   Bruucht: Tabelle bookmarks + Funktion stadtpuls_stats (beidi vorhande, Diagnose 17.12.).
   ============================================================ */
(function () {
  var PENDING = 'sp_herz_pending';
  var SVG_OFF = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 6a5 5 0 0 1 9.2 5c-2.2 4.6-9.2 9-9.2 9z"/></svg>';
  var SVG_ON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="#ff2d00" stroke="#ff2d00" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 6a5 5 0 0 1 9.2 5c-2.2 4.6-9.2 9-9.2 9z"/></svg>';

  var css = document.createElement('style');
  css.id = 'sp-herz-css';
  css.textContent = '[data-sp-herz]{cursor:pointer;text-decoration:none}' +
    '[data-sp-herz].on{color:#ff2d00!important;border-color:rgba(255,45,0,.45)!important}' +
    '[data-sp-herz] .sph-n{color:#8a877f;margin-left:4px}' +
    '[data-sp-herz].busy{opacity:.55;pointer-events:none}';
  document.head.appendChild(css);

  function extraOf(el) {
    var k = el.getAttribute('data-kreis');
    return { kategorie: el.getAttribute('data-kat') || null, kreis: k ? parseInt(k, 10) || null : null };
  }

  function paint(el, on, n) {
    el.classList.toggle('on', !!on);
    el.setAttribute('aria-pressed', on ? 'true' : 'false');
    el.setAttribute('aria-label', on ? 'Gmerkt — nomal tippe zum Entferne' : 'Merke');
    var count = (typeof n === 'number' && n > 0) ? '<span class="sph-n">' + n + '</span>' : '';
    el.innerHTML = '<span class="np-mic">' + (on ? SVG_ON : SVG_OFF) + '</span>' + (on ? 'Gmerkt' : 'Merke') + count;
  }

  async function count(typ, id) {
    if (!window.spStats) return null;
    var s = await window.spStats(typ, id);
    return s && typeof s.merkt === 'number' ? s.merkt : null;
  }

  async function mount(el) {
    if (el.__spHerz) return;
    el.__spHerz = true;
    var typ = el.getAttribute('data-typ') || 'location';
    var id = el.getAttribute('data-id');
    if (!id) return;
    if (!el.getAttribute('href')) el.setAttribute('href', '#');
    el.setAttribute('role', 'button');
    paint(el, false, null);

    var on = window.spIsBookmarked ? await window.spIsBookmarked(typ, id) : false;

    // Zrugg vom Login: vorgmerkti Aktion uusfüehre
    try {
      var p = JSON.parse(sessionStorage.getItem(PENDING) || 'null');
      if (p && p.typ === typ && p.id === id) {
        sessionStorage.removeItem(PENDING);
        if (!on && window.spBookmarkToggle) {
          var r0 = await window.spBookmarkToggle(typ, id, extraOf(el));
          if (r0 && r0.ok) on = r0.bookmarked;
        }
      }
    } catch (e) {}

    paint(el, on, await count(typ, id));

    el.addEventListener('click', async function (ev) {
      ev.preventDefault();
      if (!window.spBookmarkToggle) return;
      el.classList.add('busy');
      var r = await window.spBookmarkToggle(typ, id, extraOf(el));
      el.classList.remove('busy');
      if (r && r.ok) {
        paint(el, r.bookmarked, await count(typ, id));
      } else if (r && r.reason === 'login') {
        try { sessionStorage.setItem(PENDING, JSON.stringify({ typ: typ, id: id })); } catch (e) {}
        location.href = '/login.html?next=' + encodeURIComponent(location.pathname + location.search);
      }
    });
  }

  function scan(root) {
    (root || document).querySelectorAll('[data-sp-herz]').forEach(mount);
  }

  // Profil-Siite rendered per innerHTML → neui Herz automatisch erkenne
  new MutationObserver(function () { scan(document); })
    .observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { scan(document); });
  else scan(document);
  window.spHerzScan = scan;
})();
