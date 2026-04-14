# GROVE — Specialty Coffee & Botanicals

**GROVE** est une démo de site e-commerce front-end pour une boutique de café de spécialité, matcha et accessoires de préparation. Le projet propose un catalogue, un panier persistant et un tunnel de commande complet (démo).

---

## Stack technique

| Catégorie | Technologie |
|-----------|-------------|
| Framework | **Vue 3** (Composition API) |
| Langage | **TypeScript** (mode strict) |
| Build tool | **Vite 5** |
| Routing | **Vue Router 4** (lazy-loading) |
| State | Composable maison + `localStorage` |
| Styling | **CSS scoped** (Inter + Playfair Display) |
| Type checking | **vue-tsc** |

---

## Pages

| Route | Vue | Description |
|-------|-----|-------------|
| `/` | `HomeView` | Landing page : hero, produits mis en avant, valeurs de la marque, newsletter |
| `/products` | `ProductsView` | Catalogue complet (grid responsive) |
| `/cart` | `CartView` | Panier avec ajustement des quantités + résumé sticky |
| `/checkout` | `CheckoutView` | Formulaire de commande (contact, adresse, paiement) — démo |
| `*` | `NotFoundView` | Page 404 |

---

## Structure du projet

```
site_e_commerce_Ilias_Benharrat/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/           # Composants réutilisables
│   │   ├── TheHeader.vue     # Header fixe + navigation + badge panier
│   │   ├── TheFooter.vue     # Footer
│   │   └── ProductCard.vue   # Carte produit
│   ├── views/                # Pages (mappées au router)
│   │   ├── HomeView.vue
│   │   ├── ProductsView.vue
│   │   ├── CartView.vue
│   │   ├── CheckoutView.vue
│   │   └── NotFoundView.vue
│   ├── router/
│   │   └── index.ts          # Configuration Vue Router
│   ├── composables/
│   │   └── useCart.ts        # État panier + persistance localStorage
│   ├── data/
│   │   └── products.ts       # Catalogue produits (mock)
│   ├── App.vue               # Layout racine
│   ├── main.ts               # Point d'entrée
│   ├── style.css             # Styles globaux
│   └── vite-env.d.ts         # Déclarations TypeScript
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
└── vite.config.ts
```

Alias d'import configuré : `@/` → `src/`

---

## Fonctionnalités

- **Catalogue** de 6 produits (cafés, matcha, accessoires)
- **Panier réactif** avec persistance `localStorage` (clé `grove_cart`)
- **Barre de progression** « livraison gratuite dès 40 € »
- **Checkout** avec validation client (email, numéro de carte, date d'expiration)
- **Design responsive** (breakpoints 640 / 768 / 900 / 960 px)
- **Lazy-loading** des routes pour des performances optimales
- **Confirmation de commande** après validation

---

## Démarrage rapide

### Prérequis

- **Node.js** ≥ 18
- **npm** (ou yarn / pnpm)

### Installation & lancement

```bash
# 1. Installer les dépendances
npm install

# 2. Lancer le serveur de développement
npm run dev
```

Le site sera accessible sur **http://localhost:5173**.

### Autres commandes utiles

```bash
npm run build      # Build de production (vue-tsc + vite build)
npm run preview    # Prévisualiser le build localement
```

---

## Notes

Projet **front-only** : aucun backend, aucune API externe, aucun paiement réel. Les produits sont statiques et les commandes ne sont pas persistées côté serveur. Le formulaire de paiement est purement démonstratif.

---

**Auteur** : Ilias Benharrat
