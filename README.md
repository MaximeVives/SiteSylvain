# SRF — Conciergerie privée · site vitrine

Site statique en une page, en français (`/`) et en anglais (`/en/`) (HTML, CSS, JavaScript sans dépendance), prêt à être publié sur [Render](https://render.com) comme **Static Site** gratuit, avec CDN et HTTPS.

```
srf-site/
├── render.yaml              Blueprint Render (publication, en-têtes de sécurité et de cache)
├── README.md
└── public/                  ← dossier publié
    ├── index.html           Page d’accueil en français (one-page)
    ├── en/index.html        La même page en anglais
    ├── mentions-legales.html
    ├── 404.html             Servie automatiquement par Render pour les adresses inconnues
    ├── robots.txt · sitemap.xml · site.webmanifest
    ├── favicon.svg · favicon-32.png · apple-touch-icon.png · icon-192/512.png
    └── assets/
        ├── css/styles.css
        ├── js/init.js · js/main.js
        ├── fonts/           EB Garamond + Manrope auto-hébergées (licence OFL)
        └── img/             Logos SVG, photos WebP en plusieurs tailles, image de partage
```

## 1. Coordonnées et contenus à tenir à jour

Les deux pages (`public/index.html` et `public/en/index.html`) ont la même structure : **toute modification de contenu est à reporter dans les deux fichiers.**

| Où | Quoi |
| --- | --- |
| Hero (« Ligne directe ») et section Contact | Téléphone : le texte affiché et le lien `tel:+33672871187` |
| Section Contact | E-mail (`mailto:`), zone d’intervention, disponibilité |
| Balise `<form>` | `data-mailto="srf.villacare@gmail.com"` : adresse de réception. Optionnel : `action` (voir §3) |
| Balise `<script type="application/ld+json">` | Téléphone, e-mail et zone repris pour les moteurs de recherche |
| `public/mentions-legales.html` | Raison sociale, SIRET, adresse, coordonnées |
| `render.yaml` | Décommenter `domains:` une fois le domaine prêt (voir §2.3) |

**Langue d’échange affichée** (bloc « Dans votre langue » et ligne « Langues ») : elle s’adapte à la langue du navigateur du visiteur, parmi français, anglais, italien et russe ; toute autre langue affiche « anglais ». Le réglage est dans `public/assets/js/main.js` (`initSpokenLanguage`). Sans JavaScript, la page affiche « français, anglais et russe ».

## 2. Publier sur Render

### 2.1 Mettre le code sur Git
Render publie depuis un dépôt GitHub, GitLab ou Bitbucket.

```bash
cd srf-site
git init && git add . && git commit -m "Site SRF"
git branch -M main
git remote add origin https://github.com/<compte>/srf-site.git
git push -u origin main
```

### 2.2 Créer le site
**Option A, Blueprint (recommandée)** : Render Dashboard → **New → Blueprint** → choisir le dépôt → **Apply**. Render lit `render.yaml` et crée le site `srf-site` avec les en-têtes de sécurité et de cache.

**Option B, manuelle** : **New → Static Site** → choisir le dépôt, puis
- Build Command : `echo ok`
- Publish Directory : `public`

Le site est alors en ligne sur `https://srf-site.onrender.com` (le nom exact est affiché par Render).
Chaque `git push` sur `main` redéploie automatiquement.

### 2.3 Brancher sylvainservice.fr
1. Render → le site → **Settings → Custom Domains → Add** `sylvainservice.fr`.
2. Chez le registraire du domaine, créer les enregistrements DNS indiqués par Render.
3. Attendre la vérification : le certificat HTTPS est émis automatiquement, et `www` redirige vers le domaine principal.
4. Décommenter le bloc `domains:` dans `render.yaml` pour garder la configuration dans le Blueprint.

## 3. Formulaire de contact
Un site statique ne peut pas envoyer d’e-mail lui-même. Deux modes sont prévus :

- **Par défaut (aucune configuration)** : sans attribut `action`, le bouton « Être rappelé » ouvre la messagerie du visiteur avec la demande pré-remplie, adressée à `data-mailto`.
- **Envoi direct (recommandé)** : créer un formulaire gratuit sur [Formspree](https://formspree.io), puis ajouter son adresse dans un attribut `action` :
  ```html
  <form class="form" action="https://formspree.io/f/XXXXXXX" method="post" …>
  ```
  À faire dans les deux pages (FR et EN). Le message « Merci. » remplace alors le formulaire, sans rechargement. Un champ piège anti-robots est déjà en place.

Autre service que Formspree ? Remplacer `https://formspree.io` dans la ligne `Content-Security-Policy` de `render.yaml` (`connect-src` et `form-action`) par l’adresse du service.

## 4. Mettre à jour le site
- Modifier les fichiers dans `public/`, puis `git commit` et `git push`.
- Après une modification de `styles.css` ou `main.js`, incrémenter le numéro de version dans les pages HTML (`?v=4` → `?v=5`) pour que les visiteurs reçoivent la nouvelle version.
- Photos : les visuels proviennent de la charte. Pour de meilleures photos (photos HD prises sur place), les exporter en WebP sous le même nom et aux mêmes tailles (ex. `hero-1600.webp` et `hero-960.webp`).

## 5. Tester en local
```bash
python3 -m http.server 8080 --directory public
# puis ouvrir http://localhost:8080
```

## 6. Ce qui est inclus
- **Deux langues** : page française et page anglaise, sélecteur FR / EN dans la navigation, balises `hreflang` et sitemap bilingue.
- **Animations** : rideau d’ouverture avec le logo (une fois par session), apparition des titres, apparitions au défilement, bandeau défilant, léger effet de profondeur sur la photo de la section Approche. Toutes sont coupées si le visiteur a demandé de réduire les animations dans son système.
- **Activités** : cinq métiers en accordéon (survol, clic ou clavier), chacun avec sa photo.
- **Contact** : numéro cliquable, formulaire « Être rappelé » avec champ piège anti-robots et consentement RGPD.
- **Responsive** : desktop, tablette et mobile (sur petit écran, la navigation se réduit au logo, au sélecteur de langue et au bouton d’appel).
- **Respect de la vie privée** : polices hébergées sur le site, aucun cookie, aucun traceur.
- **SEO** : titre, description, Open Graph (image de partage), données structurées, sitemap, robots.txt.
- **Sécurité** : Content-Security-Policy stricte (aucun style ni script en ligne), HSTS, anti-clickjacking.
