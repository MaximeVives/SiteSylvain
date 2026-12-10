/* SRF — Conciergerie privée · interactions du site
   Sans dépendance. Respecte « prefers-reduced-motion ».
   Sert la page française (/) et la page anglaise (/en/) : les textes
   affichés par le script sont choisis d’après l’attribut lang de <html>. */
(function () {
  'use strict';
  window.__srfReady = true;

  var docEl = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  var PAGE_LANG = (docEl.lang || 'fr').toLowerCase().indexOf('en') === 0 ? 'en' : 'fr';
  var TEXT = {
    fr: {
      sent: 'Merci, votre demande a bien été envoyée.',
      invalidMail: 'L’adresse e-mail ne semble pas valide.',
      missing: 'Merci d’indiquer votre nom, votre téléphone et d’accepter les conditions.',
      mailClient: 'Votre messagerie va s’ouvrir avec votre demande pré-remplie.',
      sending: 'Envoi en cours…',
      failed: 'L’envoi n’a pas abouti. Vous pouvez écrire directement à ',
      subject: 'Demande de rappel depuis le site SRF',
      name: 'Nom', phone: 'Téléphone', mail: 'E-mail'
    },
    en: {
      sent: 'Thank you, your request has been sent.',
      invalidMail: 'The e-mail address does not look valid.',
      missing: 'Please enter your name and phone number, and accept the conditions.',
      mailClient: 'Your e-mail application will open with your request pre-filled.',
      sending: 'Sending…',
      failed: 'The request could not be sent. You can write directly to ',
      subject: 'Call-back request from the SRF website',
      name: 'Name', phone: 'Phone', mail: 'E-mail'
    }
  }[PAGE_LANG];

  /* ---------- Année du pied de page ---------- */
  $$('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  /* ---------- Langue d’échange selon l’origine du visiteur ----------
     D’après la langue principale du navigateur : français, anglais, italien
     ou russe. Toute autre langue → anglais. Sans JavaScript, la page affiche
     la liste « français, anglais et russe ». */
  (function initSpokenLanguage() {
    var NAMES = {
      fr: { fr: 'français', en: 'anglais', it: 'italien', ru: 'russe' },
      en: { fr: 'French', en: 'English', it: 'Italian', ru: 'Russian' }
    }[PAGE_LANG];
    var pref = String((navigator.languages && navigator.languages[0]) || navigator.language || '').toLowerCase().slice(0, 2);
    var name = NAMES[pref] || NAMES.en;
    $$('[data-spoken]').forEach(function (el) {
      el.textContent = el.getAttribute('data-spoken') === 'cap' ? name.charAt(0).toUpperCase() + name.slice(1) : name;
    });
  })();

  /* ---------- Navigation : fond plein dès que le haut du hero est passé ---------- */
  (function initNav() {
    var nav = $('[data-nav]');
    var sentinel = $('[data-nav-sentinel]');
    if (!nav) return;
    if (sentinel && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        nav.classList.toggle('is-solid', !entries[0].isIntersecting);
      }).observe(sentinel);
      return;
    }
    function onScroll() { nav.classList.toggle('is-solid', window.scrollY > 80); }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  })();

  /* ---------- Liens internes (#approche, #contact…) ----------
     Sur mobile, le défilement doux natif peut s’arrêter en route (barre d’adresse qui
     réapparaît, ressaut du défilement…). On le lance nous-mêmes, on vérifie qu’il arrive
     à destination et on termine le trajet si besoin. */
  (function initAnchors() {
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

  /* ---------- Apparitions au défilement ----------
     Seuls les blocs situés sous la ligne de flottaison sont masqués puis révélés :
     rien ne peut rester caché si la page ne défile pas. */
  (function initReveal() {
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove('pre');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    function arm() {
      var vh = window.innerHeight;
      if (docEl.scrollHeight < vh * 1.5) return;
      $$('.rv:not([data-rv])').forEach(function (el) {
        el.setAttribute('data-rv', '');
        if (el.getBoundingClientRect().top > vh * 0.95) { el.classList.add('pre'); io.observe(el); }
      });
    }
    arm();
    window.addEventListener('load', arm);
  })();

  /* ---------- Activités : accordéon + photo associée ---------- */
  (function initServices() {
    var items = $$('[data-svc]');
    var imgs = $$('[data-svc-img]');
    if (!items.length) return;
    var current = 0;
    function pick(i) {
      if (i === current) return;
      current = i;
      items.forEach(function (btn, j) {
        var on = j === i;
        btn.classList.toggle('is-on', on);
        btn.setAttribute('aria-expanded', on ? 'true' : 'false');
        if (imgs[j]) imgs[j].classList.toggle('is-on', on);
      });
    }
    items.forEach(function (btn, i) {
      btn.addEventListener('click', function () { pick(i); });
      btn.addEventListener('focus', function () { pick(i); });
      // Survol : souris uniquement (un toucher déclenche déjà le clic).
      btn.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') pick(i); });
    });
  })();

  /* ---------- Formulaire « Être rappelé » ---------- */
  (function initForm() {
    var form = $('[data-form]');
    if (!form) return;
    var status = $('[data-form-status]', form);
    var button = $('button[type="submit"]', form);
    var thanks = $('[data-form-thanks]');
    var again = $('[data-form-reset]');
    var required = $$('[required]', form);
    var mail = form.elements.email;
    var checked = required.concat(mail ? [mail] : []);

    function say(msg, kind) {
      status.textContent = msg;
      status.classList.toggle('is-error', kind === 'error');
      status.classList.toggle('is-success', kind === 'success');
    }
    function done() {
      form.reset();
      say('', null);
      if (!thanks) { say(TEXT.sent, 'success'); return; }
      form.hidden = true;
      thanks.hidden = false;
    }
    checked.forEach(function (f) {
      f.addEventListener('input', function () { if (f.checkValidity()) f.removeAttribute('aria-invalid'); });
      f.addEventListener('change', function () { if (f.checkValidity()) f.removeAttribute('aria-invalid'); });
    });
    if (again) again.addEventListener('click', function () {
      thanks.hidden = true;
      form.hidden = false;
      form.elements.nom.focus();
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      say('', null);

      var hp = form.elements._gotcha;
      if (hp && hp.value) { done(); return; }   // robot : on fait comme si c’était envoyé

      var invalid = checked.filter(function (f) { return !f.checkValidity(); });
      checked.forEach(function (f) { f.toggleAttribute('aria-invalid', invalid.indexOf(f) !== -1); });
      if (invalid.length) {
        say(invalid.length === 1 && invalid[0] === mail ? TEXT.invalidMail : TEXT.missing, 'error');
        invalid[0].focus();
        return;
      }

      var endpoint = (form.getAttribute('action') || '').trim();
      var mailto = form.getAttribute('data-mailto') || '';

      if (!endpoint) {
        // Pas de service d’envoi configuré : ouverture de la messagerie du visiteur.
        var d = form.elements;
        var body = TEXT.name + ' : ' + d.nom.value + '\n' +
                   TEXT.phone + ' : ' + d.telephone.value + '\n' +
                   TEXT.mail + ' : ' + d.email.value + '\n\n' + d.message.value;
        window.location.href = 'mailto:' + mailto +
          '?subject=' + encodeURIComponent(TEXT.subject) +
          '&body=' + encodeURIComponent(body);
        say(TEXT.mailClient, 'success');
        return;
      }

      button.disabled = true;
      say(TEXT.sending, null);
      fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          done();
        })
        .catch(function () { say(TEXT.failed + mailto + '.', 'error'); })
        .then(function () { button.disabled = false; });
    });
  })();
})();
