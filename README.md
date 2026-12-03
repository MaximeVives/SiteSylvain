# SRF — Private Property Care · site vitrine

Site statique en une page (HTML, CSS, JavaScript sans dépendance), prêt à être publié sur [Render](https://render.com) comme **Static Site** gratuit, avec CDN et HTTPS.

```
srf-site/
├── render.yaml              Blueprint Render (publication, en-têtes de sécurité et de cache)
├── README.md
└── public/                  ← dossier publié
    ├── index.html           Page d’accueil (one-page)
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

## 1. À compléter avant la mise en ligne

| Où | Quoi |
| --- | --- |
| `public/index.html`, section Contact | `[VOTRE TÉLÉPHONE]` et le lien `tel:+33000000000`, `[VOTRE E-MAIL]` et le lien `mailto:`, `[ZONE D’INTERVENTION]` |
| `public/index.html`, balise `<form>` | `data-mailto="contact@sylvainservice.fr"` : adresse **à confirmer**. Optionnel : `action` (voir §3) |
| `public/mentions-legales.html` | Tous les éléments entre crochets (raison sociale, SIRET, adresse, directeur de publication, durée de conservation…) |
| `render.yaml` | Décommenter `domains:` une fois le domaine prêt (voir §2.3) |

Astuce : rechercher `[` dans les deux fichiers HTML pour ne rien oublier.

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

- **Par défaut (aucune configuration)** : sans attribut `action`, le bouton ouvre la messagerie du visiteur avec la demande pré-remplie, adressée à `data-mailto`.
- **Envoi direct (recommandé)** : créer un formulaire gratuit sur [Formspree](https://formspree.io), puis ajouter son adresse dans un attribut `action` :
  ```html
  <form class="contact-form" action="https://formspree.io/f/XXXXXXX" method="post" …>
  ```
  Le message de confirmation s’affiche sur la page, sans rechargement. Un champ piège anti-robots est déjà en place.

Autre service que Formspree ? Remplacer `https://formspree.io` dans la ligne `Content-Security-Policy` de `render.yaml` (`connect-src` et `form-action`) par l’adresse du service.

## 4. Mettre à jour le site
- Modifier les fichiers dans `public/`, puis `git commit` et `git push`.
- Après une modification de `styles.css` ou `main.js`, incrémenter le numéro de version dans `index.html` (`?v=1` → `?v=2`) pour que les visiteurs reçoivent la nouvelle version.
- Photos : les visuels proviennent de la charte. Pour de meilleures photos (photos HD prises sur place), les exporter en WebP sous le même nom et aux mêmes tailles (ex. `hero-1600.webp` et `hero-960.webp`).

## 5. Tester en local
```bash
python3 -m http.server 8080 --directory public
# puis ouvrir http://localhost:8080
```

## 6. Ce qui est inclus
- **Animations** : apparition des titres au chargement, apparitions au défilement (fondu, montée, dévoilement des photos), compteurs 30 / 01 / 03, glissement des grands mots de la section Vision, bandeau défilant sur mobile. Toutes sont coupées si le visiteur a demandé de réduire les animations dans son système.
- **Carrousel « Des maisons habitées, prêtes à accueillir »** : 8 photos, défilement automatique toutes les 5 s (pause au survol, au toucher et via le bouton pause), flèches, clavier (← →), glisser à la souris ou au doigt.
- **Services** : onglets accessibles au clavier, flèches et barre de progression.
- **Responsive** : desktop, tablette et mobile avec menu plein écran.
- **Respect de la vie privée** : polices hébergées sur le site, aucun cookie, aucun traceur.
- **SEO** : titre, description, Open Graph (image de partage), données structurées, sitemap, robots.txt.
- **Sécurité** : Content-Security-Policy stricte, HSTS, anti-clickjacking.
