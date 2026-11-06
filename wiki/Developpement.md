# Développement

Site statique sans build ni framework : `public/index.html` charge des scripts JS
classiques (pas de modules) dans un ordre fixe, qui partagent leur état via `window`.
Les détails d'architecture sont dans [`CLAUDE.md`](../blob/main/CLAUDE.md).

## Commandes

| Commande | Rôle |
|---|---|
| `npm install` | dépendances de dev (Playwright, http-server, archiver) |
| `npm run serve` | sert `public/` sur http://localhost:4173 |
| `npm test` | tests Playwright de bout en bout |
| `npm run test:ui` | tests en mode interactif |
| `npm run zip` | archive de déploiement `courses-v<version>.zip` |

## Déploiement

- Push sur `main` → GitHub Pages (workflow `deploy-pages.yml`).
- Les pages de ce wiki sont versionnées dans le dossier `wiki/` du dépôt et publiées ici
  automatiquement à chaque push sur `main` (workflow `wiki-sync.yml`). Modifier ces pages
  dans le dépôt plutôt que dans l'interface du wiki, sinon elles seront écrasées à la
  prochaine synchronisation. La page d'accueil (`Home`) n'est pas gérée par le dépôt.

## Données

Tout est stocké dans `localStorage`, sans mécanisme de migration générique : ne jamais
changer la forme des données stockées de façon incompatible (voir `CLAUDE.md`).
