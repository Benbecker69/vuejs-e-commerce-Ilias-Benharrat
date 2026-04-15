# GROVE — Specialty Coffee & Botanicals (Full-stack)

Application e-commerce full-stack : **front Vue 3 + TypeScript** connecté à une **API Node.js / Express / MongoDB**. Catalogue dynamique, authentification JWT, commandes avec paiement simulé côté backend.

---

## Stack

### Front
- **Vue 3** (Composition API) + **TypeScript** strict
- **Vite 5** + **Vue Router 4**
- CSS scoped (pas de framework UI)

### Backend
- **Node.js** + **Express 4**
- **MongoDB** + **Mongoose 8**
- **JWT** + **bcryptjs** (authentification)
- **express-validator** (validation)
- **Jest** + **Supertest** + **mongodb-memory-server** (tests)

---

## Pages (front)

| Route | Accès | Description |
|-------|-------|-------------|
| `/` | Public | Landing page (hero + produits featured) |
| `/products` | Public | Catalogue complet (fetch API) |
| `/cart` | Public | Panier persistant (localStorage) |
| `/checkout` | Public | Commande → `POST /api/orders` (paiement simulé) |
| `/auth` | Invités | Connexion / Inscription (onglets) |
| `/account` | Authentifié | Profil + historique de mes commandes |
| `/admin` | Admin | Dashboard KPIs (CA, panier moyen, revenus 7j, top produits) |
| `/admin/users` | Admin | Gestion utilisateurs (promote/demote, suppression) |
| `/admin/orders` | Admin | Suivi & mise à jour statuts commandes |
| `*` | Public | 404 |

### Comptes de démo (après `npm run seed`)
- **Admin** : `admin@grove.coffee` / `admin123`
- **Client** : `client@grove.coffee` / `client123`

---

## API (backend)

| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| GET | `/api/health` | — | Healthcheck |
| GET | `/api/products` | — | Liste des produits |
| GET | `/api/products/:id` | — | Détail produit |
| POST | `/api/products` | JWT | Création |
| PUT | `/api/products/:id` | JWT | Modification |
| DELETE | `/api/products/:id` | JWT | Suppression |
| POST | `/api/auth/register` | — | Inscription |
| POST | `/api/auth/login` | — | Connexion |
| GET | `/api/auth/me` | JWT | Profil courant |
| POST | `/api/orders` | Optionnelle | Création commande + paiement simulé (liée à l'user si token) |
| GET | `/api/orders` | JWT | Liste commandes (admin = toutes, user = siennes) |
| GET | `/api/orders/:id` | JWT | Détail commande |
| PATCH | `/api/orders/:id/status` | JWT admin | Mise à jour statut commande |
| GET | `/api/admin/stats` | JWT admin | KPIs dashboard (CA, commandes, users, top produits, série 7j) |
| GET | `/api/admin/users` | JWT admin | Liste utilisateurs |
| PATCH | `/api/admin/users/:id/role` | JWT admin | Changer le rôle (user/admin) |
| DELETE | `/api/admin/users/:id` | JWT admin | Supprimer un utilisateur |

---

## Structure du projet

```
site_e_commerce_Ilias_Benharrat/
├── backend/                       # API Express
│   ├── server.js                  # Entrée (connect DB + listen)
│   ├── src/
│   │   ├── app.js                 # App Express (CORS, logs, routes, errors)
│   │   ├── config/db.js           # Connexion Mongoose
│   │   ├── models/                # Product, User, Order
│   │   ├── controllers/           # product, auth, order
│   │   ├── routes/                # productRoutes, authRoutes, orderRoutes
│   │   ├── middlewares/           # auth, logger, validate, errorHandler
│   │   ├── validators/            # express-validator rules
│   │   ├── services/              # paymentService (simulation)
│   │   └── seed.js                # Insère 6 produits en base
│   ├── tests/                     # Jest + Supertest (9 tests)
│   └── .env.example
│
└── src/                           # Front Vue
    ├── components/                # TheHeader, TheFooter, ProductCard
    ├── views/                     # Home, Products, Cart, Checkout, NotFound
    ├── composables/useCart.ts     # Panier + localStorage
    ├── services/api.ts            # Client HTTP (fetchProducts, createOrder)
    ├── data/products.ts           # Types Product (fallback vide)
    └── router/
```

---

## Démarrage rapide

### Prérequis
- **Node.js** ≥ 18
- **MongoDB** accessible (local `mongodb://127.0.0.1:27017`) ou MongoDB Atlas

### 1. Backend

```bash
cd backend
cp .env.example .env          # puis ajuster MONGODB_URI et JWT_SECRET
npm install
npm run seed                  # insère 6 produits en base
npm run dev                   # API sur http://localhost:3000
```

### 2. Front (dans un autre terminal, à la racine)

```bash
npm install
npm run dev                   # front sur http://localhost:5173
```

Le fichier `.env` du front contient déjà :
```
VITE_API_URL=http://localhost:3000/api
```

### 3. Tests backend

```bash
cd backend
npm test
```

Les tests tournent sur **mongodb-memory-server** (aucun MongoDB requis).

---

## Simulation de paiement

Le checkout appelle `POST /api/orders` avec les items et les infos client. Le backend :
1. Valide la structure (express-validator)
2. Récupère les produits en base pour **recalculer le prix** côté serveur (anti-tampering)
3. Applique les frais de livraison (gratuit au-delà de 40 €)
4. Appelle `paymentService.processPayment()` → toujours succès, génère une référence `SIM-xxxxx`
5. Enregistre la commande avec `paymentStatus: "paid"` et `paymentMethod: "simulated"`
6. Retourne :
```json
{
  "success": true,
  "message": "Commande validée avec paiement simulé",
  "order": { ... },
  "payment": { "reference": "SIM-1713...", "method": "simulated" }
}
```

**Aucune intégration Stripe ou provider réel.**

---

## Base de données

La base est une **MongoDB** accédée via **Mongoose**. Elle stocke 3 collections : `products`, `users`, `orders`.

### Hébergement de la DB pour ce projet

Pour le développement, MongoDB tourne dans un **container Docker** (aucune installation locale requise).

**Lancer la DB :**
```bash
docker run -d --name grove-mongo -p 27017:27017 mongo:7
```

**Stopper / relancer :**
```bash
docker stop grove-mongo
docker start grove-mongo
docker rm grove-mongo              # suppression totale (données perdues)
```

### Où trouver les données

- **URI de connexion** : `mongodb://127.0.0.1:27017/grove` (définie dans `backend/.env`)
- **Base** : `grove`
- **Collections** : `products`, `users`, `orders`

### Inspecter la DB

**Depuis le container Docker (shell mongosh) :**
```bash
docker exec -it grove-mongo mongosh grove
# puis dans mongosh :
db.products.find().pretty()
db.orders.find().pretty()
db.users.find().pretty()
```

**Via une GUI** (recommandé pour la démo) :
- **MongoDB Compass** → connexion `mongodb://127.0.0.1:27017` → base `grove`
- **mongo-express** (GUI web légère) :
```bash
docker run -d --name grove-mongo-ui --link grove-mongo:mongo -p 8081:8081 \
  -e ME_CONFIG_MONGODB_SERVER=mongo mongo-express
# UI sur http://localhost:8081
```

### Alternatives d'hébergement

| Solution | Quand l'utiliser |
|----------|------------------|
| **Docker** (actuel) | Démo locale, pas d'install système |
| **MongoDB installé localement** | Utilisation régulière, service Windows/Linux |
| **MongoDB Atlas** (cloud) | Déploiement / démo à distance — remplacer `MONGODB_URI` dans `.env` |

### Seed

La commande `npm run seed` (dans `backend/`) **vide puis réinsère** 6 produits cohérents. Les fichiers de seed se trouvent dans `backend/src/seed.js`.

---

## Tests automatisés

**9 tests** implémentés avec **Jest** + **Supertest**, tournant sur **mongodb-memory-server** (base Mongo en mémoire, isolée par suite — aucune DB locale requise pour les tests).

**Commande :**
```bash
cd backend
npm test
```

### Suites de tests

#### `tests/products.test.js` — 3 tests
- `GET /api/products` retourne une liste vide si aucun produit
- `GET /api/products` retourne les produits insérés
- `POST /api/products` renvoie 401 sans token JWT (**route protégée**)

#### `tests/auth.test.js` — 4 tests
- `POST /api/auth/register` rejette un email invalide (validation)
- `POST /api/auth/register` crée un user et renvoie un **JWT** (password jamais retourné)
- `GET /api/auth/me` renvoie 401 sans token
- `GET /api/auth/me` renvoie les infos user avec un token valide

#### `tests/orders.test.js` — 2 tests
- `POST /api/orders` avec panier vide → 400 (validation)
- `POST /api/orders` crée une commande avec **paiement simulé** :
  - `paymentStatus: "paid"`
  - `paymentMethod: "simulated"`
  - `totalAmount` recalculé côté serveur
  - référence `SIM-<timestamp>`

### Ce que les tests couvrent

- ✅ **REST** : codes HTTP corrects (200 / 201 / 400 / 401)
- ✅ **Validation serveur** (express-validator)
- ✅ **Authentification JWT** (inscription, route protégée, rejet sans token)
- ✅ **bcrypt** (password hashé, jamais renvoyé)
- ✅ **Mongoose** (CRUD réel sur Mongo en mémoire)
- ✅ **Simulation de paiement** (flux de commande complet)

---

## Choix techniques importants

- **Guest checkout** : `POST /api/orders` est public (comme la plupart des e-commerces). La consultation des commandes est en revanche protégée par JWT.
- **Recalcul du total côté serveur** : le client envoie seulement les ids + quantités. Le serveur recalcule le total à partir des prix en base.
- **`toJSON` transform** sur les modèles : expose `id` (string) et masque `_id`, `__v` et `password`.
- **Gestion d'erreurs centralisée** : `ValidationError`, `CastError`, doublons (`11000`) sont tous mappés à des statuts HTTP propres.
- **Tests isolés** : chaque suite démarre un `MongoMemoryServer` dédié.

---

## Commandes utiles

### Backend
```bash
npm run dev      # nodemon
npm start        # prod
npm run seed     # (re)seed les produits
npm test         # Jest + Supertest
```

### Front
```bash
npm run dev      # Vite dev server
npm run build    # build production (vue-tsc + vite build)
npm run preview  # prévisualisation du build
```

---

**Auteur** : Ilias Benharrat
