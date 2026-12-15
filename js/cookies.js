/* CAAP NEXUS — aviso y preferencias de cookies.
   - Guarda la decisión 12 meses (localStorage + cookie propia "cn_cookie_consent").
   - Las cookies de analítica NO se cargan hasta que la persona las acepta.
   - Es independiente de app.js. */
(function () {
  'use strict';

  var KEY = 'caapnexus_cookie_consent';
  var COOKIE = 'cn_cookie_consent';
  var VERSION = 2;               // versión 2: actualiza el consentimiento con la analítica aún no configurada
  var DAYS = 365;

  // Para activar Google Analytics solo con consentimiento, escribe aquí tu ID (ej. 'G-XXXXXXXXXX').
  // Mientras esté vacío, aceptar la analítica no carga ningún script externo.
  var GA_ID = '';

  var $ = function (id) { return document.getElementById(id); };
  var banner = $('cookieBanner');
  var modal = $('cookieModal');
  if (!banner || !modal) return;

  var chkAnalytics = $('cookieAnalytics');
  var policy = $('cookiePolicy');
  var lastFocus = null;
  var analyticsLoaded = false;
  var listeners = [];

  /* ---------- almacenamiento ---------- */
  function isCurrent(data) {
    if (!data || data.v !== VERSION || !data.ts) return false;
    var savedAt = Date.parse(data.ts);
    var now = Date.now();
    return !isNaN(savedAt) && savedAt <= now && (now - savedAt) < DAYS * 86400000;
  }

  function read() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw) { var d = JSON.parse(raw); if (isCurrent(d)) return d; }
    } catch (e) {}
    var m = document.cookie.match(new RegExp('(?:^|; )' + COOKIE + '=([^;]*)'));
    if (m) {
      try { var c = JSON.parse(decodeURIComponent(m[1])); if (isCurrent(c)) return c; } catch (e2) {}
    }
    return null;
  }

  function write(analytics) {
    var data = { v: VERSION, necessary: true, analytics: !!analytics, ts: new Date().toISOString() };
    try { window.localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
    try {
      document.cookie = COOKIE + '=' + encodeURIComponent(JSON.stringify(data)) +
        '; max-age=' + (DAYS * 86400) + '; path=/; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
    } catch (e2) {}
    return data;
  }

  /* ---------- analítica (solo con permiso) ---------- */
  function loadAnalytics() {
    if (analyticsLoaded || !GA_ID) return;
    analyticsLoaded = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID, { anonymize_ip: true });
  }

  function removeAnalyticsCookies() {
    var names = document.cookie.split(';').map(function (c) { return c.split('=')[0].trim(); })
      .filter(function (n) { return /^(_ga|_gid|_gat)/.test(n); });
    var host = location.hostname.split('.');
    var domains = ['', location.hostname];
    if (host.length > 1) domains.push('.' + host.slice(-2).join('.'));
    names.forEach(function (n) {
      domains.forEach(function (d) {
        document.cookie = n + '=; max-age=0; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }

  function apply(data) {
    if (data.analytics) loadAnalytics(); else removeAnalyticsCookies();
    listeners.forEach(function (fn) { try { fn(data); } catch (e) {} });
  }

  /* ---------- aviso ---------- */
  function showBanner() {
    banner.hidden = false;
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () { banner.classList.add('is-visible'); });
    });
  }
  function hideBanner() {
    banner.classList.remove('is-visible');
    window.setTimeout(function () { banner.hidden = true; }, 400);
  }

  function decide(analytics) {
    var data = write(analytics && !!GA_ID);
    apply(data);
    hideBanner();
    closeModal();
  }

  /* ---------- ventana de preferencias ---------- */
  function openModal(openPolicy) {
    var cur = read();
    if (chkAnalytics) chkAnalytics.checked = !!(cur && cur.analytics);
    if (policy) policy.open = !!openPolicy;
    lastFocus = document.activeElement;
    modal.hidden = false;
    var first = $('cookieModalClose');
    if (first) first.focus();
  }
  function closeModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus();
  }

  $('cookieAccept').addEventListener('click', function () { decide(true); });
  $('cookieReject').addEventListener('click', function () { decide(false); });
  $('cookiePrefs').addEventListener('click', function () { openModal(false); });
  $('cookieMore').addEventListener('click', function (e) { e.preventDefault(); openModal(true); });
  $('cookieAcceptAll').addEventListener('click', function () { decide(true); });
  $('cookieSave').addEventListener('click', function () { decide(!!(chkAnalytics && chkAnalytics.checked)); });
  $('cookieModalClose').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });

  var reopen = $('cookieSettings');
  if (reopen) reopen.addEventListener('click', function (e) { e.preventDefault(); openModal(false); });

  document.addEventListener('keydown', function (e) {
    if (modal.hidden) return;
    if (e.key === 'Escape') { closeModal(); return; }
    if (e.key !== 'Tab') return;
    var f = Array.prototype.slice.call(modal.querySelectorAll('button, a[href], input, summary'))
      .filter(function (el) { return el.offsetParent !== null; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ---------- API pública (por si otro script necesita saber la decisión) ---------- */
  window.CaapCookies = {
    get: read,
    open: function () { openModal(false); },
    onChange: function (fn) { if (typeof fn === 'function') listeners.push(fn); }
  };

  /* ---------- arranque ---------- */
  var saved = read();
  if (saved) apply(saved);
  else window.setTimeout(showBanner, 700);
})();
