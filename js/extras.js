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
  /* ---------- 5) Escena dimensional: inclinación con el mouse + red animada ---------- */
  (function scene() {
    var el = $('#scene');
    if (!el) return;

    /* Inclinación suave que sigue al mouse (solo con mouse; en celular queda el balanceo automático) */
    if (!reduce && window.matchMedia && window.matchMedia('(hover: hover)').matches) {
      var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
      var frame = function () {
        cx += (tx - cx) * 0.08;
        cy += (ty - cy) * 0.08;
        el.style.setProperty('--mx', cx.toFixed(3));
        el.style.setProperty('--my', cy.toFixed(3));
        raf = (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) ? window.requestAnimationFrame(frame) : 0;
      };
      var kick = function () { if (!raf) raf = window.requestAnimationFrame(frame); };
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        tx = (e.clientX - r.left) / r.width - 0.5;
        ty = (e.clientY - r.top) / r.height - 0.5;
        kick();
      });
      el.addEventListener('mouseleave', function () { tx = 0; ty = 0; kick(); });
    }

    /* Motas de luz suaves (tipo bokeh) que flotan por el fondo: sin líneas ni figuras */
    var canvas = $('#sceneNet');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var w = 0, h = 0, motes = [], running = false, visible = false, rafId = 0, t0 = 0;
    var COLORS = ['120,215,255', '90,150,255', '255,255,255', '150,120,255'];

    function build() {
      var r = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      if (!w || !h) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.max(14, Math.min(34, Math.round(w * h / 26000)));
      motes = [];
      for (var i = 0; i < n; i++) {
        var big = Math.random();
        motes.push({
          x: Math.random() * w, y: Math.random() * h,
          r: (2 + big * big * 16) * (w / 1000 + 0.5),
          vy: -(0.05 + Math.random() * 0.17), vx: (Math.random() - 0.5) * 0.08,
          a: 0.1 + Math.random() * 0.2, ph: Math.random() * 6.28,
          c: COLORS[Math.floor(Math.random() * COLORS.length)]
        });
      }
    }

    function draw(move, now) {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < motes.length; i++) {
        var m = motes[i];
        if (move) {
          m.x += m.vx; m.y += m.vy;
          if (m.y < -m.r * 2) { m.y = h + m.r * 2; m.x = Math.random() * w; }
          if (m.x < -m.r) m.x = w + m.r; else if (m.x > w + m.r) m.x = -m.r;
        }
        var al = m.a * (0.7 + 0.3 * Math.sin(now / 1800 + m.ph));
        var g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r);
        g.addColorStop(0, 'rgba(' + m.c + ',' + al.toFixed(3) + ')');
        g.addColorStop(0.55, 'rgba(' + m.c + ',' + (al * 0.45).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(' + m.c + ',0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, 6.2832); ctx.fill();
      }
    }

    function loop(now) {
      if (!running) return;
      draw(true, now || 0);
      rafId = window.requestAnimationFrame(loop);
    }
    function start() { if (running || reduce) return; running = true; rafId = window.requestAnimationFrame(loop); }
    function stop() { running = false; if (rafId) window.cancelAnimationFrame(rafId); }

    build();
    draw(false, 0);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible && !document.hidden) start(); else stop();
      }, { threshold: 0.05 }).observe(el);
    } else { start(); }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else if (visible) start();
    });
    var rt;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () { build(); draw(false, 0); }, 150);
    });
  })();
  /* ---------- 6) Pie de página: abrir la pestaña correcta y copiar el correo ---------- */
  (function footerTools() {
    $$('[data-tab]').forEach(function (a) {
      a.addEventListener('click', function () {
        var t = document.getElementById('tab-' + a.getAttribute('data-tab'));
        if (t) t.click();
      });
    });

    $$('[data-copy]').forEach(function (btn) {
      var label = btn.querySelector('.copy-label');
      var original = label ? label.textContent : '';

      function done() {
        if (!label) return;
        label.textContent = '¡Copiado!';
        btn.classList.add('is-copied');
        window.setTimeout(function () { label.textContent = original; btn.classList.remove('is-copied'); }, 1800);
      }
      function fallback(text) {
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { if (document.execCommand('copy')) done(); } catch (e) {}
        document.body.removeChild(ta);
      }
      btn.addEventListener('click', function () {
        var text = btn.getAttribute('data-copy');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () { fallback(text); });
        } else { fallback(text); }
      });
    });
  })();
})();