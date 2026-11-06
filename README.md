# Mes Courses & Menus Collaboratifs

Petite application web (en français) pour gérer ses recettes, planifier ses repas de la
semaine dans un calendrier et générer automatiquement la liste de courses correspondante.

- **Aucune installation, aucun serveur** : un site statique (HTML/CSS/JS sans framework),
  les données restent dans le navigateur (`localStorage`).
- **Installable sur l'écran d'accueil** (iPhone/iPad via Safari → « Sur l'écran
  d'accueil », Android via Chrome) pour s'ouvrir en plein écran comme une app.
- **Sauvegarde/restauration** complète des données en fichier `.json` depuis l'accueil.

📖 Le mode d'emploi détaillé est dans le [wiki](../../wiki).

## Fonctionnalités

- **Éditeur de plats** : chaque plat a une liste d'ingrédients (avec quantité optionnelle)
  et peut être rangé dans des onglets (catégories).
- **Calendrier des repas** : une vue par semaine, un créneau midi et soir par jour, plusieurs
  calendriers possibles. Sur tablette/ordinateur, le calendrier est à gauche et les plats à
  droite : on touche un plat puis un repas (ou on le glisse) pour le placer.
- **Petits-déjeuners de la semaine** et **ingrédients isolés** (lessive, pain…) ajoutés
  librement à un calendrier.
- **Liste de courses** générée depuis le calendrier : les ingrédients identiques sont
  regroupés et leurs quantités additionnées, chaque ligne indique de quels plats elle vient,
  et on coche au fur et à mesure.

## Lancer en local

```bash
npm install
npm run serve        # http://localhost:4173/
```

Ouvrir directement `public/index.html` dans un navigateur fonctionne aussi.

## Tests

Tests de bout en bout avec [Playwright](https://playwright.dev/) :

```bash
npx playwright install chromium   # la première fois
npm test                          # toute la suite
npx playwright test tests/calendar.spec.js   # un seul fichier
```

## Déploiement

- **GitHub Pages** : automatique à chaque push sur `main`
  (`.github/workflows/deploy-pages.yml`).
- **Manuel** : `npm run zip` produit `courses-v<version>.zip` (contenu de `public/`) à
  déposer sur n'importe quel hébergement statique.

## Structure

```
public/          le site (index.html, css/, js/, icônes, manifest)
tests/           tests Playwright
scripts/         zip de déploiement, génération des icônes
wiki/            pages du wiki GitHub (synchronisées automatiquement)
```
