document.addEventListener('DOMContentLoaded', () => {

  /* ============ AÑO FOOTER ============ */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ============ HEADER SCROLL STATE ============ */
  const header = document.getElementById('siteHeader');
  const onScroll = () => {
    if (window.scrollY > 30) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ============ MOBILE NAV ============ */
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');
  navToggle.addEventListener('click', () => {
    mainNav.classList.toggle('open');
    navToggle.classList.toggle('active');
    const expanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!expanded));
  });
  mainNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mainNav.classList.remove('open');
      navToggle.classList.remove('active');
    });
  });

  /* ============ SCROLL REVEAL ============ */
  // Cada sección entra con un ritmo propio para que el scroll tenga más vida.
  const revealPatterns = [
    ['.services .section-head', 'reveal-from-left'],
    ['.services .service-card', 'reveal-from-bottom'],
    ['.services .services-extra', 'reveal-from-right'],
    ['.erp-teaser .erp-text', 'reveal-from-left'],
    ['.promo .section-head', 'reveal-from-top'],
    ['.promo .promo-player', 'reveal-zoom'],
    ['.inventory .section-head', 'reveal-from-right'],
    ['.inventory .inv-stage', 'reveal-from-bottom'],
    ['.inventory .inv-feature', 'reveal-from-bottom'],
    ['.projects .section-head', 'reveal-from-left'],
    ['.projects .logo-strip', 'reveal-from-right'],
    ['.projects .case-card', 'reveal-from-bottom'],
    ['.blog-preview .section-head', 'reveal-from-right'],
    ['.blog-preview .blog-card', 'reveal-from-bottom'],
    ['.about .about-text', 'reveal-from-left'],
    ['.about .mv-card', 'reveal-from-right'],
    ['.faq .section-head', 'reveal-from-left'],
    ['.faq .faq-item', 'reveal-from-right'],
    ['.contact .contact-text', 'reveal-from-left'],
    ['.contact .contact-form', 'reveal-from-right']
  ];
  revealPatterns.forEach(([selector, effect]) => {
    document.querySelectorAll(selector).forEach((el, index) => {
      el.dataset.reveal = '';
      el.classList.add(effect);
      if (index > 0) el.classList.add(`delay-${Math.min(index, 3)}`);
    });
  });

  const revealEls = document.querySelectorAll('[data-reveal]');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.01, rootMargin: '0px 0px 100px 0px' });
  revealEls.forEach(el => revealObserver.observe(el));
  document.documentElement.classList.add('reveal-ready');

  // Salvaguarda: si una transición no recibe el aviso del navegador, muestra
  // cualquier contenido que ya esté dentro del área visible.
  window.setTimeout(() => {
    revealEls.forEach(el => {
      const rect = el.getBoundingClientRect();
      const inViewport = rect.bottom > 0 && rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth;
      if (inViewport && !el.classList.contains('is-visible')) el.classList.add('is-visible');
    });
  }, 1200);

  /* ============ ACORDEÓN DE PROYECTOS ============ */
  const accItems = document.querySelectorAll('.acc-item');
  const isTouch = window.matchMedia('(hover: none)').matches;

  accItems.forEach(item => {
    const url = item.dataset.url;

    item.addEventListener('click', () => {
      if (isTouch && !item.classList.contains('acc-active')) {
        // primer toque en móvil: solo expandir, no navegar aún
        accItems.forEach(i => i.classList.remove('acc-active'));
        item.classList.add('acc-active');
        return;
      }
      if (url) window.open(url, '_blank');
    });
  });

     /* ============ ERP LIGHTBOX ============ */
  const erpShots = document.querySelectorAll('.erp-shot img, img[data-zoom]');
  const erpLightbox = document.getElementById('erpLightbox');
  const erpLightboxImg = document.getElementById('erpLightboxImg');
  if (erpLightbox && erpLightboxImg) {
    erpShots.forEach(img => {
      img.addEventListener('click', () => {
        erpLightboxImg.src = img.src;
        erpLightboxImg.alt = img.alt;
        erpLightbox.classList.add('open');
        history.pushState({ erpLightbox: true }, '');
      });
    });
    erpLightbox.addEventListener('click', () => {
      if (erpLightbox.classList.contains('open')) history.back();
    });
    window.addEventListener('popstate', () => {
      erpLightbox.classList.remove('open');
    });
  }

    /* ============ BOTON VOLVER ARRIBA ============ */
  const scrollTopBtn = document.getElementById('scrollTopBtn');
  if (scrollTopBtn) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 600) scrollTopBtn.classList.add('visible');
      else scrollTopBtn.classList.remove('visible');
    }, { passive: true });
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ============ MODAL POLITICA DE DATOS ============ */
  const privacyLink = document.getElementById('privacyLink');
  const privacyModal = document.getElementById('privacyModal');
  const privacyModalClose = document.getElementById('privacyModalClose');
  if (privacyLink && privacyModal) {
    privacyLink.addEventListener('click', (e) => {
      e.preventDefault();
      privacyModal.classList.add('open');
      history.pushState({ privacyModal: true }, '');
    });
    const closePrivacy = () => { if (privacyModal.classList.contains('open')) history.back(); };
    privacyModalClose.addEventListener('click', closePrivacy);
    privacyModal.addEventListener('click', (e) => { if (e.target === privacyModal) closePrivacy(); });
    window.addEventListener('popstate', () => {
      privacyModal.classList.remove('open');
    });
  }

  /* ============ FORMULARIO -> WHATSAPP ============ */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('cf-name').value.trim();
      const service = document.getElementById('cf-service').value;
      const message = document.getElementById('cf-message').value.trim();

      const text = `Hola CAAP NEXUS, soy ${name}.%0AMe interesa: ${service}.%0A%0A${message}`;
      const phone = '573224178831';
      window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
    });
  }
  /* ============ FUNCION REUTILIZABLE: RED DE NODOS ============ */
  function initNetworkCanvas(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width, height, nodes;
    const container = canvas.parentElement;

    const COLORS = { blue: '30,95,255', cyan: '62,209,255' };

    function resize() {
      width = canvas.width = container.offsetWidth * devicePixelRatio;
      height = canvas.height = container.offsetHeight * devicePixelRatio;
      canvas.style.width = container.offsetWidth + 'px';
      canvas.style.height = container.offsetHeight + 'px';
      const divisor = container.offsetWidth < 760 ? 32000 : 18000;
      const count = Math.min(70, Math.floor((container.offsetWidth * container.offsetHeight) / divisor));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35 * devicePixelRatio,
        vy: (Math.random() - 0.5) * 0.35 * devicePixelRatio,
        r: (Math.random() * 1.6 + 0.8) * devicePixelRatio
      }));
    }

    const mouse = { x: null, y: null };
    container.addEventListener('mousemove', (e) => {
      const rect = container.getBoundingClientRect();
      mouse.x = (e.clientX - rect.left) * devicePixelRatio;
      mouse.y = (e.clientY - rect.top) * devicePixelRatio;
    });
    container.addEventListener('mouseleave', () => { mouse.x = null; mouse.y = null; });

    const maxDist = 150 * devicePixelRatio;
    const maxDistSq = maxDist * maxDist;
    let packets = [];

    function currentEdges() {
      const edges = [];
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < maxDistSq) edges.push([i, j]);
        }
      }
      return edges;
    }

    function maybeSpawnPacket(edges) {
      if (!edges.length) return;
      if (packets.length >= 14) return;
      if (Math.random() > 0.09) return;
      const [i, j] = edges[Math.floor(Math.random() * edges.length)];
      const reversed = Math.random() > 0.5;
      packets.push({ a: reversed ? j : i, b: reversed ? i : j, t: 0, speed: 0.007 + Math.random() * 0.01 });
    }

    function drawPackets() {
      for (const p of packets) {
        const a = nodes[p.a], b = nodes[p.b];
        if (!a || !b) continue;
        const x = a.x + (b.x - a.x) * p.t;
        const y = a.y + (b.y - a.y) * p.t;
        const fade = Math.sin(p.t * Math.PI);
        ctx.save();
        ctx.shadowBlur = 16 * devicePixelRatio;
        ctx.shadowColor = `rgba(${COLORS.cyan}, ${fade})`;
        ctx.beginPath();
        ctx.arc(x, y, 2.8 * devicePixelRatio, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${fade})`;
        ctx.fill();
        ctx.restore();
      }
      packets = packets.filter(p => p.t < 1);
      for (const p of packets) p.t += p.speed;
    }

    function tick() {
      ctx.clearRect(0, 0, width, height);
      for (const n of nodes) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
      }
      const edges = currentEdges();
      for (const [i, j] of edges) {
        const a = nodes[i], b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const distSq = dx * dx + dy * dy;
        const opacity = 1 - distSq / maxDistSq;
        ctx.strokeStyle = `rgba(${COLORS.cyan}, ${opacity * 0.35})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      if (mouse.x !== null) {
        for (const n of nodes) {
          const dx = n.x - mouse.x, dy = n.y - mouse.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < maxDistSq * 2.2) {
            const opacity = 1 - distSq / (maxDistSq * 2.2);
            ctx.strokeStyle = `rgba(${COLORS.blue}, ${opacity * 0.6})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }
      for (const n of nodes) {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${COLORS.cyan}, 0.85)`;
        ctx.fill();
      }
      
      maybeSpawnPacket(edges);
      drawPackets();
    }

    resize();
    window.addEventListener('resize', resize);

    let rafId = null, running = false, lastFrame = 0;
    const frameInterval = 1000 / 30;
    function loop(ts){
      if (ts - lastFrame >= frameInterval) { tick(); lastFrame = ts; }
      rafId = requestAnimationFrame(loop);
    }
    function start(){ if (!running) { running = true; loop(0); } }
    function stop(){ running = false; if (rafId) cancelAnimationFrame(rafId); }

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => { entry.isIntersecting ? start() : stop(); });
    }, { threshold: 0 });
    io.observe(container);
  }      

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!reduceMotion) {
    initNetworkCanvas(document.getElementById('footerCanvas'));
  }

  /* ============ NIVEL 2: BARRA DE PROGRESO ============ */
  const progress = document.getElementById('scrollProgress');
  if (progress && !reduceMotion) {
    let ticking = false;
    const updateProgress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(updateProgress); }
    }, { passive: true });
    updateProgress();
  }

  /* ============ NIVEL 2: CONTADORES ANIMADOS ============ */
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length && !reduceMotion) {
    const runCounter = (el) => {
      const target = parseInt(el.dataset.count, 10);
      const suffix = el.dataset.suffix || '';
      const duration = 1600;
      const start = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          runCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(el => {
      el.textContent = '0' + (el.dataset.suffix || '');
      counterObserver.observe(el);
    });
  }

  /* ============ NIVEL 2: BRILLO QUE SIGUE EL MOUSE ============ */
  if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.service-card, .case-card, .inv-feature, .mv-card, .blog-card').forEach(card => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });
  }

  /* ============ NIVEL 2: CORTINA DEL INVENTARIO ============ */
  const invStage = document.querySelector('.inv-stage');
  if (invStage) {
    invStage.classList.add('curtain-open');
    invStage.classList.add('is-visible');
  }

  /* ============ NIVEL 2: PESTAÑAS DE CAPTURAS DEL INVENTARIO ============ */
  const invShot = document.getElementById('invShot');
  const invTabs = document.querySelectorAll('.inv-tab');
  if (invShot && invTabs.length) {
    invTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        if (tab.classList.contains('is-active')) return;
        invTabs.forEach(t => { t.classList.remove('is-active'); t.setAttribute('aria-selected', 'false'); });
        tab.classList.add('is-active');
        tab.setAttribute('aria-selected', 'true');
        invShot.classList.add('is-swapping');
        setTimeout(() => {
          invShot.srcset = tab.dataset.srcset;
          invShot.src = tab.dataset.src;
          invShot.alt = tab.dataset.alt;
          invShot.onload = () => invShot.classList.remove('is-swapping');
          if (invShot.complete) invShot.classList.remove('is-swapping');
        }, reduceMotion ? 0 : 250);
      });
    });
  }

  /* ============ NIVEL 2: VIDEO PROMOCIONAL ============ */
  const promoVideo = document.getElementById('promoVideo');
  const promoPlay = document.getElementById('promoPlay');
  const promoPlayer = document.getElementById('promoPlayer');
  if (promoVideo && promoPlay && promoPlayer) {
    if (reduceMotion) promoPlayer.classList.add('tv-on');
    else {
      const tvObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) { promoPlayer.classList.add('tv-on'); tvObserver.disconnect(); }
        });
      }, { threshold: 0.45 });
      const tvObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) { promoPlayer.classList.add('tv-on'); tvObserver.disconnect(); }
        });
      }, { threshold: 0.45 });
      const videoTarget = document.getElementById('video') || promoPlayer;
      tvObserver.observe(videoTarget);
    }
    promoPlay.addEventListener('click', () => {
      promoVideo.controls = true;
      promoVideo.play().catch(() => {});
    });
    promoVideo.addEventListener('play', () => promoPlayer.classList.add('is-playing'));
    promoVideo.addEventListener('ended', () => {
      promoPlayer.classList.remove('is-playing');
      promoVideo.controls = false;
      promoVideo.load();
    });
    const promoObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => { if (!entry.isIntersecting && !promoVideo.paused) promoVideo.pause(); });
    }, { threshold: 0.2 });
    promoObserver.observe(promoPlayer);
  }

  /* ============ NIVEL 2: VIDEO DEL ESCÁNER EN EL TELÉFONO ============ */
  // Pon el video real en assets/video/escaner.mp4 y se mostrará solo.
  const scanVideo = document.getElementById('scanVideo');
  if (scanVideo) {
    const phone = scanVideo.closest('.inv-phone');
    const source = scanVideo.querySelector('source[data-src]');
    const loadVideo = () => {
      if (!source || source.src) return;
      source.src = source.dataset.src;
      scanVideo.load();
    };
    scanVideo.addEventListener('loadeddata', () => {
      phone.classList.add('has-video');
      if (!reduceMotion) scanVideo.play().catch(() => {});
    });
    const videoObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          loadVideo();
          if (phone.classList.contains('has-video') && !reduceMotion) scanVideo.play().catch(() => {});
        } else if (!scanVideo.paused) {
          scanVideo.pause();
        }
      });
    }, { threshold: 0.25 });
    videoObserver.observe(scanVideo);
  }

  /* ============ AVISO DE COOKIES (SIEMPRE AL INGRESAR) ============ */
  const cookieBanner = document.getElementById('cookieBanner');
  const cookieAccept = document.getElementById('cookieAccept');
  const cookieReject = document.getElementById('cookieReject');
  const cookiePrivacyOpen = document.getElementById('cookiePrivacyOpen');

  if (cookieBanner && cookieAccept && cookieReject) {
    const enableOptionalScripts = () => {
      // Agrega aquí scripts opcionales (ej. analítica) si deseas activarlos al aceptar
    };

    // Mostrar siempre al abrir o recargar la página
    cookieBanner.hidden = false;

    cookieAccept.addEventListener('click', () => {
      cookieBanner.hidden = true;
      enableOptionalScripts();
    });

    cookieReject.addEventListener('click', () => {
      cookieBanner.hidden = true;
    });

    if (cookiePrivacyOpen && privacyModal) {
      cookiePrivacyOpen.addEventListener('click', (e) => {
        e.preventDefault();
        privacyModal.classList.add('open');
        history.pushState({ privacyModal: true }, '');
      });
    }
  }
    const cookieReopenBtn = document.getElementById('cookieReopenBtn');
    if (cookieReopenBtn) {
      cookieReopenBtn.addEventListener('click', () => {
        cookieBanner.hidden = false;
      });
    }

});


