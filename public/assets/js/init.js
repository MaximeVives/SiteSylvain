/* Active les animations seulement si JavaScript fonctionne.
   Filet de sécurité : si main.js ne se charge pas, le contenu reste visible. */
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  window.setTimeout(function () {
    if (!window.__srfReady) root.classList.remove('js');
  }, 4000);
})();
