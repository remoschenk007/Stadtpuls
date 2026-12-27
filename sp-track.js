/* ============================================================
   sp-track.js — STADTPULS Signal-Tracking (Schritt 1, KI-Herz)
   ------------------------------------------------------------
   Einbinden NACH supabase-js, auf jeder User-Seite:
     <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
     <script src="sp-track.js"></script>

   Globale Funktionen:
     spTrack(aktion, ziel_typ, ziel_id, extra)   -> Interaktion loggen (fire&forget)
     spBookmarkToggle(ziel_typ, ziel_id, extra)  -> Bookmark an/aus  -> {ok,bookmarked}
     spIsBookmarked(ziel_typ, ziel_id)           -> bool
     spBookmarks()                               -> Liste der Bookmarks des Users

   extra = { kategorie, kreis, tags:[...], meta:{...} }  (alles optional)
   Voraussetzung DB: setup_ki.sql ausgeführt (bookmarks + interactions + RLS).
   ============================================================ */
(function () {
  const SU = 'https://pnynkzrqnfoshojqfqxn.supabase.co';
  const SK = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBueW5renJxbmZvc2hvanFmcXhuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU3MTg3NDEsImV4cCI6MjA5MTI5NDc0MX0.W3cOPU7lQKimHIYPc7ISuZGmOeV20GB3DEW-QdDJXZQ';

  // Bestehenden Client wiederverwenden (teilt die Auth-Session), sonst neuen bauen.
  let _sb = (typeof window !== 'undefined' && window.sb) ? window.sb : null;
  if (!_sb) {
    if (window.supabase && window.supabase.createClient) {
      _sb = window.supabase.createClient(SU, SK);
    } else {
      console.warn('[sp-track] supabase-js nicht gefunden — Tracking inaktiv.');
    }
  }

  let _uidCache, _uidPromise;
  async function uid() {
    if (_uidCache !== undefined) return _uidCache;
    if (_uidPromise) return _uidPromise;
    _uidPromise = (async () => {
      try {
        const { data: { user } } = await _sb.auth.getUser();
        if (!user) { _uidCache = null; return null; }
        const { data } = await _sb.from('users').select('id').eq('auth_id', user.id).single();
        _uidCache = data ? data.id : null;
        return _uidCache;
      } catch (e) { _uidCache = null; return null; }
    })();
    return _uidPromise;
  }

  /* SP_ZAEHLER v1 (27.12.2026): eigene Besuche (Zentrale war auf diesem Gerät offen) und Roboter zählen nicht */
  function nichtZaehlen() {
    try { if (localStorage.getItem('sp_ich') === '1') return true; } catch (e) {}
    return /bot|crawl|spider|slurp|lighthouse|headless|preview|facebookexternalhit/i.test(navigator.userAgent || '') || navigator.webdriver === true && !window.SP_TEST;
  }

  window.spTrack = async function (aktion, ziel_typ, ziel_id, extra) {
    if (!_sb) return;
    if (/^(view_|klick_)/.test(aktion) && nichtZaehlen()) return;
    extra = extra || {};
    try {
      const u = await uid();
      await _sb.from('interactions').insert({
        user_id: u, aktion: aktion,
        ziel_typ: ziel_typ || null, ziel_id: ziel_id || null,
        kategorie: extra.kategorie || null, kreis: extra.kreis || null,
        tags: extra.tags || null, meta: extra.meta || null
      });
    } catch (e) { /* still & leise */ }
  };

  window.spIsBookmarked = async function (ziel_typ, ziel_id) {
    if (!_sb) return false;
    const u = await uid(); if (!u) return false;
    try {
      const { data } = await _sb.from('bookmarks').select('id')
        .eq('user_id', u).eq('ziel_typ', ziel_typ).eq('ziel_id', ziel_id).maybeSingle();
      return !!data;
    } catch (e) { return false; }
  };

  window.spBookmarks = async function () {
    if (!_sb) return [];
    const u = await uid(); if (!u) return [];
    try {
      const { data } = await _sb.from('bookmarks').select('*')
        .eq('user_id', u).order('created_at', { ascending: false });
      return data || [];
    } catch (e) { return []; }
  };

  window.spBookmarkToggle = async function (ziel_typ, ziel_id, extra) {
    if (!_sb) return { ok: false, reason: 'no-sb' };
    extra = extra || {};
    const u = await uid();
    if (!u) return { ok: false, reason: 'login' }; // nicht eingeloggt -> UI: "zum Merken einloggen"
    try {
      const { data: exists } = await _sb.from('bookmarks').select('id')
        .eq('user_id', u).eq('ziel_typ', ziel_typ).eq('ziel_id', ziel_id).maybeSingle();
      if (exists) {
        await _sb.from('bookmarks').delete().eq('id', exists.id);
        window.spTrack('bookmark_remove', ziel_typ, ziel_id, extra);
        return { ok: true, bookmarked: false };
      } else {
        await _sb.from('bookmarks').insert({
          user_id: u, ziel_typ: ziel_typ, ziel_id: ziel_id,
          kategorie: extra.kategorie || null, kreis: extra.kreis || null, tags: extra.tags || null
        });
        window.spTrack('bookmark_add', ziel_typ, ziel_id, extra);
        return { ok: true, bookmarked: true };
      }
    } catch (e) { return { ok: false, reason: String(e) }; }
  };

  // Live-Statistik (öffentlich, aggregiert) — braucht die SQL-Funktion stadtpuls_stats
  window.spStats = async function (ziel_typ, ziel_id) {
    if (!_sb) return null;
    try {
      const { data, error } = await _sb.rpc('stadtpuls_stats', { p_typ: ziel_typ, p_id: String(ziel_id) });
      if (error) return null;
      return data; // { merkt: n, views: n }
    } catch (e) { return null; }
  };

  /* Lokal-Profile: Besuch zählen (einmal pro Sitzung, erst wenn jemand wirklich schaut) und Klicks auf Website, Telefon, Karte */
  function profilZaehler() {
    const id = document.body && document.body.dataset.locationId;
    if (!id) return;
    const kat = (location.pathname.split('/')[1] || '').replace(/[^a-z]/g, '');
    const einmal = function (was) {
      const k = 'sp_z_' + was + '_' + id;
      try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); } catch (e) {}
      window.spTrack(was, 'location', id, { kategorie: kat });
    };
    let t = null;
    const warte = function () { if (!document.hidden && !t) t = setTimeout(function () { t = null; if (!document.hidden) einmal('view_profile'); }, 2000); };
    warte(); document.addEventListener('visibilitychange', warte);
    document.addEventListener('click', function (e) {
      const a = e.target.closest && e.target.closest('a,button'); if (!a || a.closest('footer,nav,.spm-ov')) return;
      const h = a.getAttribute('href') || '', o = a.getAttribute('onclick') || '';
      if (/^tel:/i.test(h)) einmal('klick_telefon');
      else if (/google\.[a-z.]+\/maps|maps\.(google|apple)|goo\.gl\/maps/i.test(h + o)) einmal('klick_karte');
      else if (/^https?:/i.test(h) && a.hostname !== location.hostname && !/byraimondo|depuls\.ch|transport\.opendata/i.test(a.hostname)) einmal('klick_website');
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', profilZaehler); else profilZaehler();
})();
