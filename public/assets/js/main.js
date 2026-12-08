/* SRF — Private Property Care · interactions du site
   Sans dépendance. Respecte « prefers-reduced-motion ». */
(function () {
  'use strict';
  window.__srfReady = true;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- Année du pied de page ---------- */
  $$('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  /* ---------- En-tête : fond plein au défilement ---------- */
  var header = $('[data-header]');
  function onScrollHeader() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  /* ---------- Menu mobile ---------- */
  (function initMenu() {
    var menu = $('[data-menu]');
    var openBtn = $('[data-menu-open]');
    var closeBtn = $('[data-menu-close]');
    if (!menu || !openBtn) return;
    var links = $$('a', menu);
    var closeTimer;

    function open() {
      window.clearTimeout(closeTimer);
      menu.hidden = false;
      $$('.menu__nav a', menu).forEach(function (a, i) { a.style.transitionDelay = (0.08 + i * 0.06) + 's'; });
      window.requestAnimationFrame(function () { menu.classList.add('is-open'); });
      document.body.classList.add('is-locked');
      openBtn.setAttribute('aria-expanded', 'true');
      if (closeBtn) closeBtn.focus();
    }
    function close(returnFocus) {
      menu.classList.remove('is-open');
      document.body.classList.remove('is-locked');
      openBtn.setAttribute('aria-expanded', 'false');
      closeTimer = window.setTimeout(function () { menu.hidden = true; }, reduceMotion ? 0 : 400);
      if (returnFocus) openBtn.focus();
    }
    openBtn.addEventListener('click', open);
    if (closeBtn) closeBtn.addEventListener('click', function () { close(true); });
    links.forEach(function (a) { a.addEventListener('click', function () { close(false); }); });
    menu.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { close(true); return; }
      if (e.key !== 'Tab') return;
      var focusables = [closeBtn].concat(links).filter(Boolean);
      var first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    window.addEventListener('resize', function () {
      if (!menu.hidden && window.innerWidth > 960) close(false);
    });
  })();

  /* ---------- Liens internes (#vision, #contact…) ----------
     Sur mobile, le défilement doux natif peut s’arrêter en route (barre d’adresse qui
     réapparaît, ressaut du défilement…). On le lance nous-mêmes, on vérifie qu’il arrive
     à destination et on termine le trajet si besoin. */
  (function initAnchors() {
    var docEl = document.documentElement;
    var run = 0;

    function goal(el) {
      var margin = parseFloat(window.getComputedStyle(el).scrollMarginTop) || 0;
      var max = docEl.scrollHeight - window.innerHeight;
      return Math.max(0, Math.min(max, Math.round(el.getBoundingClientRect().top + window.scrollY - margin)));
    }
    function jump(top) {
      docEl.style.scrollBehavior = 'auto';
      window.scrollTo(0, top);
      docEl.style.scrollBehavior = '';
    }
    function scrollToEl(el) {
      var id = ++run;
      if (reduceMotion) { jump(goal(el)); return; }
      var tries = 0, lastY = window.scrollY, lastMove = Date.now(), deadline = Date.now() + 4000;
      window.scrollTo({ top: goal(el), behavior: 'smooth' });
      (function watch() {
        if (id !== run) return;                       // le visiteur a repris la main
        var y = window.scrollY, g = goal(el), now = Date.now();
        if (Math.abs(y - g) <= 2) return;             // arrivé
        if (y !== lastY) { lastY = y; lastMove = now; }
        if (now > deadline) { jump(g); return; }
        if (now - lastMove > 250) {                   // arrêté en route
          if (++tries > 2) { jump(g); return; }
          lastMove = now;
          window.scrollTo({ top: g, behavior: 'smooth' });
        }
        window.requestAnimationFrame(watch);
      })();
    }
    function cancel() { run++; }
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (type) {
      window.addEventListener(type, cancel, { passive: true });
    });

    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
      var hash = a ? a.getAttribute('href') : '';
      var el = hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
      if (!el) return;
      e.preventDefault();
      if (window.location.hash !== hash) window.history.pushState(null, '', hash);
      scrollToEl(el);
      // Comme un lien natif : la navigation au clavier et les lecteurs d’écran reprennent à la section.
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
      el.focus({ preventScroll: true });
    });
  })();

  /* ---------- Apparitions au défilement ---------- */
  (function initReveal() {
    $$('[data-reveal-stagger]').forEach(function (group) {
      $$('[data-reveal]', group).forEach(function (el, i) {
        el.style.transitionDelay = (i * 0.12) + 's';
      });
    });
    var items = $$('[data-reveal]');
    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    // Un groupe « stagger » apparaît d’un bloc (utile pour les listes qui défilent à l’horizontale).
    var groups = $$('[data-reveal-stagger]');
    var targets = items.filter(function (el) { return !el.closest('[data-reveal-stagger]'); }).concat(groups);
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var t = entry.target;
        if (t.hasAttribute('data-reveal-stagger')) {
          $$('[data-reveal]', t).forEach(function (el) { el.classList.add('is-in'); });
        } else {
          t.classList.add('is-in');
        }
        io.unobserve(t);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    targets.forEach(function (el) { io.observe(el); });
  })();

  /* ---------- Compteurs (30 · 01 · 03) ---------- */
  (function initCounters() {
    var nums = $$('[data-count]');
    if (!nums.length || reduceMotion || !('IntersectionObserver' in window)) return;
    function format(el, v) {
      var pad = parseInt(el.getAttribute('data-pad') || '0', 10);
      var s = String(v);
      while (s.length < pad) s = '0' + s;
      return s;
    }
    function run(el) {
      var target = parseInt(el.getAttribute('data-count'), 10);
      var start = null, duration = 1600;
      function step(t) {
        if (start === null) start = t;
        var p = Math.min(1, (t - start) / duration);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = format(el, Math.round(target * eased));
        if (p < 1) window.requestAnimationFrame(step);
      }
      el.textContent = format(el, 0);
      window.requestAnimationFrame(step);
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        run(entry.target);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    nums.forEach(function (el) { io.observe(el); });
  })();

  /* ---------- Léger glissement des grands mots (Vision) ---------- */
  (function initDrift() {
    var scene = $('[data-parallax]');
    if (!scene || reduceMotion) return;
    var words = $$('[data-drift]', scene);
    if (window.matchMedia('(max-width: 720px)').matches) return;
    var ticking = false;
    function update() {
      ticking = false;
      var r = scene.getBoundingClientRect();
      var vh = window.innerHeight;
      if (r.bottom < 0 || r.top > vh) return;
      var p = Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height))); // 0 → 1 pendant la traversée
      var shift = p * 120; // les mots s’écartent de la photo
      words.forEach(function (w) {
        var dir = parseFloat(w.getAttribute('data-drift')) || 1;
        w.style.transform = 'translate3d(' + (dir * shift).toFixed(1) + 'px,0,0)';
      });
    }
    function request() { if (!ticking) { ticking = true; window.requestAnimationFrame(update); } }
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    update();
  })();

  /* ---------- Services : onglets + flèches ---------- */
  (function initTabs() {
    var root = $('[data-tabs]');
    if (!root) return;
    var list = $('[role="tablist"]', root);
    var tabs = $$('[role="tab"]', root);
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    var count = $('[data-tabs-count]', root);
    var bar = $('[data-tabs-progress]', root);
    var n = tabs.length, current = 0;
    function pad(v) { return (v < 10 ? '0' : '') + v; }

    function select(k, focusTab) {
      k = (k + n) % n;
      tabs.forEach(function (t, j) {
        var on = j === k;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        panels[j].hidden = !on;
        panels[j].classList.remove('is-entering');
      });
      if (k !== current && !reduceMotion) {
        void panels[k].offsetWidth; // relance l’animation
        panels[k].classList.add('is-entering');
      }
      current = k;
      if (count) count.textContent = pad(k + 1) + ' / ' + pad(n);
      if (bar) bar.style.transform = 'scaleX(' + ((k + 1) / n) + ')';
      if (list && list.scrollWidth > list.clientWidth) {
        var t = tabs[k];
        list.scrollTo({ left: t.offsetLeft - (list.clientWidth - t.offsetWidth) / 2, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
      if (focusTab) tabs[k].focus();
    }
    tabs.forEach(function (t, j) { t.addEventListener('click', function () { select(j, false); }); });
    list.addEventListener('keydown', function (e) {
      var map = { ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: n - 1 };
      if (!(e.key in map)) return;
      e.preventDefault();
      select(map[e.key], true);
    });
    var prev = $('[data-tabs-prev]', root), next = $('[data-tabs-next]', root);
    if (prev) prev.addEventListener('click', function () { select(current - 1, false); });
    if (next) next.addEventListener('click', function () { select(current + 1, false); });
    select(0, false);

    /* Images : fondu à l’affichage une fois chargées, et préchargement des onglets masqués
       (une image « lazy » dans un onglet caché n’est téléchargée qu’au clic). */
    var imgs = panels.map(function (p) { return $('.panel__img', p); }).filter(Boolean);
    imgs.forEach(function (img) {
      function ready() { img.classList.add('is-loaded'); }
      if (img.complete) ready();
      else { img.addEventListener('load', ready, { once: true }); img.addEventListener('error', ready, { once: true }); }
    });
    function preload() { imgs.forEach(function (img) { img.loading = 'eager'; }); }
    if (!('IntersectionObserver' in window)) { preload(); return; }
    var near = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      near.disconnect();
      preload();
    }, { rootMargin: '100% 0px' });
    near.observe(root);
  })();

  /* ---------- Galerie : carrousel ---------- */
  (function initCarousel() {
    var root = $('[data-carousel]');
    if (!root) return;
    var vp = $('[data-carousel-viewport]', root);
    var track = $('[data-carousel-track]', root);
    var slides = $$('.carousel__slide', track);
    var count = $('[data-carousel-count]', root);
    var bar = $('[data-carousel-progress]', root);
    var prev = $('[data-carousel-prev]', root);
    var next = $('[data-carousel-next]', root);
    var toggle = $('[data-carousel-toggle]', root);
    var n = slides.length, index = 0;
    var DELAY = 5000;
    var paused = reduceMotion;          // pause choisie par le visiteur
    var hovering = false, focused = false, inView = false, holdUntil = 0;
    var timer = null, ticking = false, suppressClick = false;
    var lockUntil = 0; // pendant un défilement programmé, l’index ne suit pas la position

    function pad(v) { return (v < 10 ? '0' : '') + v; }
    function centerOf(s) { return s.offsetLeft + s.offsetWidth / 2; }

    function setPadding() {
      var w = vp.clientWidth;
      track.style.paddingLeft = Math.max(0, (w - slides[0].offsetWidth) / 2) + 'px';
      track.style.paddingRight = Math.max(0, (w - slides[n - 1].offsetWidth) / 2) + 'px';
    }
    function nearest() {
      var c = vp.scrollLeft + vp.clientWidth / 2, best = 0, bd = Infinity;
      slides.forEach(function (s, i) {
        var d = Math.abs(centerOf(s) - c);
        if (d < bd) { bd = d; best = i; }
      });
      return best;
    }
    function setActive(i) {
      index = i;
      slides.forEach(function (s, j) { s.classList.toggle('is-active', j === i); });
      if (count) count.textContent = pad(i + 1) + ' / ' + pad(n);
      if (bar) bar.style.transform = 'scaleX(' + ((i + 1) / n) + ')';
    }
    function goTo(i, smooth) {
      i = (i + n) % n;
      var s = slides[i];
      var animate = smooth && !reduceMotion;
      lockUntil = animate ? Date.now() + 900 : 0;
      vp.scrollTo({ left: centerOf(s) - vp.clientWidth / 2, behavior: animate ? 'smooth' : 'auto' });
      setActive(i);
    }

    /* Défilement automatique (s’arrête au survol de la souris, au focus clavier, au toucher, hors écran) */
    function tick() {
      if (paused || hovering || focused || !inView || document.hidden || Date.now() < holdUntil) return;
      goTo(index + 1, true);
    }
    function startTimer() { stopTimer(); timer = window.setInterval(tick, DELAY); }
    function stopTimer() { if (timer) window.clearInterval(timer); timer = null; }
    function hold() { holdUntil = Date.now() + 8000; }

    if (toggle) {
      toggle.setAttribute('aria-pressed', paused ? 'true' : 'false');
      toggle.addEventListener('click', function () {
        paused = !paused;
        toggle.setAttribute('aria-pressed', paused ? 'true' : 'false');
        if (paused) return;
        // Lecture demandée explicitement : on repart tout de suite, même si le pointeur ou le focus est sur le carrousel.
        hovering = false; focused = false; holdUntil = 0;
        goTo(index + 1, true);
        startTimer();
      });
    }
    if (prev) prev.addEventListener('click', function () { hold(); goTo(index - 1, true); });
    if (next) next.addEventListener('click', function () { hold(); goTo(index + 1, true); });

    slides.forEach(function (s, i) {
      s.addEventListener('click', function () {
        if (suppressClick) return;
        hold();
        if (i !== index) goTo(i, true);
      });
      var img = $('img', s);
      if (img) {
        img.draggable = false;
        if (!img.complete) img.addEventListener('load', function () { setPadding(); goTo(index, false); }, { once: true });
      }
    });

    vp.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        ticking = false;
        if (Date.now() < lockUntil) return;
        var k = nearest();
        if (k !== index) setActive(k);
      });
    }, { passive: true });
    vp.addEventListener('scrollend', function () { lockUntil = 0; var k = nearest(); if (k !== index) setActive(k); });

    vp.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); hold(); goTo(index + 1, true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); hold(); goTo(index - 1, true); }
    });

    // Survol : souris uniquement (sur mobile, un toucher simule un survol qui ne se termine jamais).
    root.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hovering = true; });
    root.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hovering = false; });
    // Focus : clavier uniquement (un toucher ou un clic sur un bouton lui donne aussi le focus).
    function keyboardFocus(el) {
      try { return el.matches(':focus-visible'); } catch (err) { return true; }
    }
    root.addEventListener('focusin', function (e) { focused = keyboardFocus(e.target); });
    root.addEventListener('focusout', function (e) { if (!root.contains(e.relatedTarget)) focused = false; });
    vp.addEventListener('touchstart', hold, { passive: true });

    /* Glisser à la souris */
    var drag = null;
    vp.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      drag = { x: e.clientX, left: vp.scrollLeft, moved: false };
      vp.classList.add('is-dragging');
    });
    window.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x;
      if (Math.abs(dx) > 5) drag.moved = true;
      vp.scrollLeft = drag.left - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!drag) return;
      var moved = drag.moved;
      drag = null;
      vp.classList.remove('is-dragging');
      if (moved) {
        hold();
        suppressClick = true;
        window.setTimeout(function () { suppressClick = false; }, 0);
        goTo(nearest(), true);
      }
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
      }, { threshold: 0.35 }).observe(root);
    } else {
      inView = true;
    }

    // Sur mobile, la barre d’adresse change la hauteur à chaque défilement : seule la largeur compte ici.
    var resizeTimer, lastWidth = window.innerWidth;
    window.addEventListener('resize', function () {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () { setPadding(); goTo(index, false); }, 120);
    });

    setPadding();
    goTo(0, false);
    startTimer();
  })();

  /* ---------- Contact : pendule piloté par le défilement ----------
     Deux allers-retours amortis : droite (question 1), gauche (logo),
     droite (question 2), gauche (logo), puis retour au repos avant le formulaire. */
  (function initPendulum() {
    var root = $('[data-pendulum]');
    if (!root || reduceMotion) return;
    var stage = $('.pendulum__stage', root);
    var arm = $('[data-pendulum-arm]', root);
    var q1 = $('[data-pendulum-item="q1"]', root);
    var q2 = $('[data-pendulum-item="q2"]', root);
    var logo = $('[data-pendulum-item="logo"]', root);
    var AMPLITUDE = 30;   // degrés, au premier balancement
    var DAMPING = 0.5;    // part de l’amplitude perdue à la fin
    var SHIFT = 28;       // px : glissement des textes depuis le centre
    var ticking = false;

    function smoothstep(a, b, x) {
      var t = Math.max(0, Math.min(1, (x - a) / (b - a)));
      return t * t * (3 - 2 * t);
    }
    function show(el, v, dir) {
      if (!el) return;
      el.style.opacity = v.toFixed(3);
      el.style.transform = 'translate3d(' + ((1 - v) * SHIFT * dir).toFixed(1) + 'px,0,0)';
    }
    function update() {
      ticking = false;
      var r = root.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      var drive = root.offsetHeight - stage.offsetHeight;
      var p = drive > 0 ? Math.max(0, Math.min(1, -r.top / drive)) : 1;
      var s = Math.sin(4 * Math.PI * p);                 // > 0 : à droite, < 0 : à gauche
      var angle = AMPLITUDE * (1 - DAMPING * p) * s;
      arm.style.transform = 'rotate(' + (-angle).toFixed(2) + 'deg)'; // rotate() positif = sens horaire = vers la gauche
      var v = smoothstep(0.3, 0.85, Math.abs(s));
      show(q1, s > 0 && p < 0.5 ? v : 0, 1);
      show(q2, s > 0 && p >= 0.5 ? v : 0, 1);
      show(logo, s < 0 ? v : 0, -1);
    }
    function request() { if (!ticking) { ticking = true; window.requestAnimationFrame(update); } }
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    update();
  })();

  /* ---------- Formulaire de contact ---------- */
  (function initForm() {
    var form = $('[data-form]');
    if (!form) return;
    var status = $('[data-form-status]', form);
    var button = $('button[type="submit"]', form);
    var required = $$('[required]', form);

    function say(msg, kind) {
      status.textContent = msg;
      status.classList.toggle('is-error', kind === 'error');
      status.classList.toggle('is-success', kind === 'success');
    }
    required.forEach(function (f) {
      f.addEventListener('input', function () { if (f.checkValidity()) f.removeAttribute('aria-invalid'); });
      f.addEventListener('change', function () { if (f.checkValidity()) f.removeAttribute('aria-invalid'); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      say('', null);

      var hp = form.elements._gotcha;
      if (hp && hp.value) { form.reset(); say('Merci, votre demande a bien été envoyée.', 'success'); return; }

      var invalid = required.filter(function (f) { return !f.checkValidity(); });
      required.forEach(function (f) { f.toggleAttribute('aria-invalid', invalid.indexOf(f) !== -1); });
      if (invalid.length) {
        var mail = form.elements.email;
        var msg = (invalid.length === 1 && invalid[0] === mail && mail.value)
          ? 'L’adresse e-mail ne semble pas valide.'
          : 'Merci de compléter les champs obligatoires et d’accepter les conditions.';
        say(msg, 'error');
        invalid[0].focus();
        return;
      }

      var endpoint = (form.getAttribute('action') || '').trim();
      var mailto = form.getAttribute('data-mailto') || '';

      if (!endpoint) {
        // Pas de service d’envoi configuré : ouverture de la messagerie du visiteur.
        var d = form.elements;
        var body = 'Nom : ' + d.nom.value + '\n' +
                   'Localisation du bien : ' + d.localisation.value + '\n' +
                   'E-mail : ' + d.email.value + '\n' +
                   'Téléphone : ' + d.telephone.value + '\n\n' + d.message.value;
        window.location.href = 'mailto:' + mailto +
          '?subject=' + encodeURIComponent('Demande depuis le site SRF') +
          '&body=' + encodeURIComponent(body);
        say('Votre messagerie va s’ouvrir avec votre demande pré-remplie.', 'success');
        return;
      }

      button.disabled = true;
      say('Envoi en cours…', null);
      fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          form.reset();
          say('Merci, votre demande a bien été envoyée.', 'success');
        })
        .catch(function () {
          say('L’envoi n’a pas abouti. Vous pouvez écrire directement à ' + mailto + '.', 'error');
        })
        .then(function () { button.disabled = false; });
    });
  })();
})();
