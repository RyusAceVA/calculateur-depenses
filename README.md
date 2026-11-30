# Mes Dépenses — Calculateur Visuel M3E

Application web de calcul de dépenses simple, visuelle et **100 % sans formule Excel**, conçue avec le design system **Material 3 Expressive** ([`RyusAceVA/expressive-web-kit`](https://github.com/RyusAceVA/expressive-web-kit)).

## Fonctionnalités
- **Calcul automatique en temps réel** : prix unitaire, quantité (stepper tactile `- / +`), gestion optionnelle des lots/packs (`quantité × unités par lot`), quantité totale par objet, prix total par objet et prix total global.
- **Photos d'illustration par objet** : ajout en un clic, glisser-déposer ou lien image, compression automatique en local (`localStorage`) et aperçu plein écran (lightbox).
- **Budget cible** : barre de progression ondulée M3E (`WavyProgress`) avec calcul du reste ou dépassement.
- **Vue Récapitulatif** : indicateurs clés, répartition par catégorie, tableau triable (`DataTable`), copie du résumé texte (prêt pour WhatsApp/SMS) et export CSV.
- **Multi-listes & Thème Material 3 Expressive** : gestion de plusieurs listes de dépenses, modes **Clair / Sombre / Crépuscule / OLED** avec transition circulaire, 6 palettes de couleurs et niveaux de contraste WCAG.

## Démarrage rapide

```bash
pnpm install
pnpm dev
```

Build de production :

```bash
pnpm typecheck
pnpm build
```
