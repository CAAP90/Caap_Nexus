/* CAAP NEXUS — interacciones nuevas (pestañas, carrusel de casos, menú activo).
   Es independiente de app.js: si algo no existe en la página, simplemente no hace nada. */
(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1) Pestañas de Servicios ---------- */
  (function tabs() {
    var tabs = $$('.svc-tab');
    if (!tabs.length) return;

    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    }

    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') next = tabs[0];
        else if (e.key === 'End') next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); select(next, true); }
      });
    });
  })();

  /* ---------- 2) Carrusel de casos de éxito ---------- */
  (function carousel() {
    var track = $('#caseTrack');
    if (!track) return;
    var cards = $$('.case-card', track);
    if (!cards.length) return;

    var prev = $('#casePrev'), next = $('#caseNext'), dotsBox = $('#caseDots');
    var dots = [];

    function gap() {
      var cs = window.getComputedStyle(track);
      return parseFloat(cs.columnGap || cs.gap) || 18;
    }
    function step() { return cards[0].getBoundingClientRect().width + gap(); }
    function visible() { return Math.max(1, Math.floor((track.clientWidth + gap()) / step() + 0.01)); }
    function pages() { return Math.max(1, cards.length - visible() + 1); }
    function index() { return Math.round(track.scrollLeft / step()); }

    function go(i) {
      i = Math.max(0, Math.min(pages() - 1, i));
      track.scrollTo({ left: i * step(), behavior: reduce ? 'auto' : 'smooth' });
    }

    function buildDots() {
      if (!dotsBox) return;
      dotsBox.innerHTML = '';
      dots = [];
      var n = pages();
      dotsBox.style.display = n > 1 ? '' : 'none';
      for (var k = 0; k < n; k++) {
        (function (k) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'case-dot';
          b.setAttribute('aria-label', 'Ir al caso ' + (k + 1));
          b.addEventListener('click', function () { go(k); });
          dotsBox.appendChild(b);
          dots.push(b);
        })(k);
      }
    }

    function update() {
      var i = Math.max(0, Math.min(pages() - 1, index()));
      dots.forEach(function (d, k) { d.classList.toggle('is-active', k === i); });
      var max = track.scrollWidth - track.clientWidth - 2;
      if (prev) prev.disabled = track.scrollLeft <= 2;
      if (next) next.disabled = track.scrollLeft >= max;
    }

    if (prev) prev.addEventListener('click', function () { go(index() - 1); });
    if (next) next.addEventListener('click', function () { go(index() + 1); });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(index() + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(index() - 1); }
    });

    var ticking = false;
    track.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () { update(); ticking = false; });
    }, { passive: true });

    var rt;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () { buildDots(); update(); }, 120);
    });

    buildDots();
    update();
  })();

  /* ---------- 3) Menú: marcar la sección que se está viendo ---------- */
  (function scrollspy() {
    if (!('IntersectionObserver' in window)) return;
    var links = $$('.main-nav .nav-link[href^="#"]');
    var map = {};
    links.forEach(function (a) {
      var id = a.getAttribute('href').slice(1);
      var sec = id && document.getElementById(id);
      if (sec) map[id] = { a: a, s: sec };
    });
    var ids = Object.keys(map);
    if (!ids.length) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (l) { l.classList.remove('is-current'); });
        map[e.target.id].a.classList.add('is-current');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    ids.forEach(function (id) { io.observe(map[id].s); });
  })();
  /* ---------- 4) Menú: resaltador que se desliza entre los enlaces ---------- */
  (function navIndicator() {
    var nav = $('.main-nav');
    if (!nav) return;
    var links = $$('.nav-link:not(.nav-cta)', nav);
    if (!links.length) return;

    var ind = document.createElement('span');
    ind.className = 'nav-indicator';
    ind.setAttribute('aria-hidden', 'true');
    nav.insertBefore(ind, nav.firstChild);

    var hovered = null;
    function current() { return $('.nav-link.is-current:not(.nav-cta)', nav); }

    function place(el) {
      if (!el || window.innerWidth <= 760) { ind.style.opacity = 0; return; }
      ind.style.opacity = 1;
      ind.style.width = el.offsetWidth + 'px';
      ind.style.height = el.offsetHeight + 'px';
      ind.style.transform = 'translate(' + el.offsetLeft + 'px,' + el.offsetTop + 'px)';
    }
    function refresh() { place(hovered || current()); }

    links.forEach(function (l) {
      l.addEventListener('mouseenter', function () { hovered = l; refresh(); });
      l.addEventListener('focus', function () { hovered = l; refresh(); });
      l.addEventListener('blur', function () { hovered = null; refresh(); });
    });
    nav.addEventListener('mouseleave', function () { hovered = null; refresh(); });

    if ('MutationObserver' in window) {
      new MutationObserver(refresh).observe(nav, { attributes: true, subtree: true, attributeFilter: ['class'] });
    }
    window.addEventListener('resize', refresh);
    window.addEventListener('load', refresh);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);

    ind.style.transition = 'none';
    refresh();
    void ind.offsetWidth;
    ind.style.transition = '';
  })();
  /* ---------- 5) Capturas del ERP: leve profundidad al mover el mouse ---------- */
  (function shotsParallax() {
    if (reduce || !window.matchMedia || !window.matchMedia('(hover: hover)').matches) return;
    $$('.erp-shots').forEach(function (box) {
      var floats = $$('.erp-shot-float', box);
      if (!floats.length) return;
      box.addEventListener('mousemove', function (e) {
        var r = box.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        floats.forEach(function (f, i) {
          var d = 10 + i * 8;
          f.style.translate = (-x * d).toFixed(1) + 'px ' + (-y * d).toFixed(1) + 'px';
        });
      });
      box.addEventListener('mouseleave', function () {
        floats.forEach(function (f) { f.style.translate = ''; });
      });
    });
  })();
})();

(() => {
  const STORAGE_KEY = "caap_nexus_cookie_consent";
  const banner = document.getElementById("cookieBanner");
  const acceptBtn = document.getElementById("cookieAccept");
  const rejectBtn = document.getElementById("cookieReject");
  const privacyOpen = document.getElementById("cookiePrivacyOpen");
  const privacyModal = document.getElementById("privacyModal");

  if (!banner || !acceptBtn || !rejectBtn) return;

  const enableOptionalScripts = () => {
    // Coloca aquí scripts opcionales (ej. analítica) solo cuando el usuario acepte
  };

  const savedConsent = localStorage.getItem(STORAGE_KEY);
  if (!savedConsent) {
    banner.hidden = false;
  } else if (savedConsent === "accepted") {
    enableOptionalScripts();
  }

  acceptBtn.addEventListener("click", () => {
    localStorage.setItem(STORAGE_KEY, "accepted");
    banner.hidden = true;
    enableOptionalScripts();
  });

  rejectBtn.addEventListener("click", () => {
    localStorage.setItem(STORAGE_KEY, "rejected");
    banner.hidden = true;
  });

  if (privacyOpen && privacyModal) {
    privacyOpen.addEventListener("click", (e) => {
      e.preventDefault();
      privacyModal.classList.add("open");
    });
  }
})();