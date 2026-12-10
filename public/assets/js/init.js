/* Chargé avant le rendu de la page.
   1. Signale que JavaScript fonctionne (classe « js »). Filet de sécurité :
      si main.js ne se charge pas, la classe est retirée et tout le contenu reste lisible.
   2. Rideau d’ouverture : joué à la première page vue de la session seulement
      (pas à chaque retour ni au passage FR ↔ EN). */
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  window.setTimeout(function () {
    if (!window.__srfReady) root.classList.remove('js');
  }, 4000);
  try {
    if (window.sessionStorage.getItem('srf-intro')) root.classList.add('no-intro');
    else window.sessionStorage.setItem('srf-intro', '1');
  } catch (e) { /* stockage indisponible : le rideau est simplement rejoué */ }
})();
