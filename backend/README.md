# Express.js + MongoDB + Mongoose + Sessions API

API REST sécurisée pour la gestion d'administrateurs et d'étudiants avec authentification par sessions MongoDB (express-session + connect-mongo).

---

## Fonctionnalités

- **Authentification par sessions** : Sessions stockées dans MongoDB via connect-mongo
- **Gestion des administrateurs** : CRUD complet avec protection bcrypt
- **Gestion des étudiants** : CRUD complet pour les étudiants
- **Protection des routes** : Middleware d'authentification par session
- **Sécurité** : Cookies HttpOnly, SameSite, gestion CORS
- **Mot de passe hashé** : bcrypt avec salt rounds 10

---

## Prérequis

- **Node.js** (v18+) : [https://nodejs.org](https://nodejs.org)
- **MongoDB** : [https://www.mongodb.com](https://www.mongodb.com)
  - Option 1 : MongoDB local
  - Option 2 : MongoDB Atlas (cloud)
- **Git** : [https://git-scm.com](https://git-scm.com)
- **npm** ou **yarn**

---

## Installation

### 1. Cloner et naviguer

```bash
cd express-mongoose-sessions-api/backend
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configuration de la base de données MongoDB

#### Option A : MongoDB Local

1. Installez MongoDB Community Server : [https://www.mongodb.com/try/download/community](https://www.mongodb.com/try/download/community)
2. Démarrez le service MongoDB
3. Créez une base de données :
```bash
mongosh
use gestion_school
```

#### Option B : MongoDB Atlas (Cloud)

1. Créez un compte sur [https://cloud.mongodb.com](https://cloud.mongodb.com)
2. Créez un cluster gratuit
3. Obtenez votre URI de connexion :
```
mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/gestion_school?retryWrites=true&w=majority
```

### 4. Variables d'environnement

Créez un fichier `.env` à la racine du projet `backend/` :

```env
# Serveur
PORT=3000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/gestion_school
# OU pour Atlas :
# MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/gestion_school

# Session
SESSION_SECRET=votre_cle_secrete_tres_longue_et_aleatoire

# CORS
FRONTEND_URL=http://localhost:5173
```

**⚠️ IMPORTANT** : Ne jamais commiter le fichier `.env` !

---

## Démarrage

### Mode développement

```bash
npm run dev
```

Le serveur démarre sur `http://localhost:3000`

### Mode production

```bash
node app.js
```

---

## Architecture

### Flux de requête

```
Client (Postman/Frontend)
    ↓
Express.js (Routes)
    ↓
Middleware Session (connect-mongo)
    ↓
Middleware Authentification
    ↓
Controllers
    ↓
Models (Mongoose)
    ↓
MongoDB
```

### Structure des sessions

Les sessions sont stockées dans MongoDB dans la collection `sessions` avec :
- `adminId` : ID de l'admin connecté
- `cookie` : Informations du cookie
- TTL automatique de 1 heure

---

## Structure du projet

```
backend/
├── app.js                    # Point d'entrée Express
├── package.json              # Dépendances
├── .env                      # Variables d'environnement (non versionné)
├── .gitignore               # Exclusions Git
├── config/
│   └── db.js                # Connexion MongoDB
├── controllers/
│   ├── adminController.js   # Logique métier admin
│   └── studentController.js # Logique métier étudiant
├── models/
│   ├── adminModel.js        # Modèle Mongoose Admin + auth
│   └── studentModel.js      # Modèle Mongoose Student
├── routes/
│   ├── adminRoutes.js       # Routes admin
│   └── studentRoutes.js     # Routes étudiant
└── schemas/
    ├── adminSchema.js       # Schéma Mongoose Admin
    └── studentSchema.js     # Schéma Mongoose Student
```

---

## Collections MongoDB

### Collection : `admins`

| Champ | Type | Contraintes |
|-------|------|-------------|
| `_id` | ObjectId | Auto-généré |
| `nom` | String | required, trim |
| `email` | String | required, unique, lowercase |
| `pass` | String | required (hash bcrypt) |
| `role` | String | enum: ['admin'], default: 'admin' |

**Index** : `email` (unique)

### Collection : `students`

| Champ | Type | Contraintes |
|-------|------|-------------|
| `_id` | ObjectId | Auto-généré |
| `nom` | String | required, trim |
| `prenom` | String | required, trim |
| `email` | String | required, unique, lowercase |
| `annee` | Number | optional |

**Index** : `email` (unique)

### Collection : `sessions` (connect-mongo)

Gérée automatiquement par connect-mongo pour stocker les sessions Express.

---

## API Endpoints

### Base URL

```
http://localhost:3000
```

### Health Check

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/` | Message de bienvenue |

### Authentification Admin

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| POST | `/api/admins/signin` | Connexion (crée session) | Non |
| POST | `/api/admins/signup` | Créer un admin | Conditionnel* |
| POST | `/api/admins/logout` | Déconnexion (détruit session) | Oui |

\* Le premier admin peut être créé sans authentification. Les suivants nécessitent une session active.

### Gestion des Admins

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| GET | `/api/admins/` | Liste tous les admins | Oui |
| GET | `/api/admins/:id` | Détails d'un admin | Oui |
| PUT | `/api/admins/:id` | Modifier un admin | Oui |
| DELETE | `/api/admins/:id` | Supprimer un admin | Oui |

### Gestion des Étudiants

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| GET | `/api/students/` | Liste tous les étudiants | Oui |
| GET | `/api/students/:id` | Détails d'un étudiant | Oui |
| POST | `/api/students/` | Créer un étudiant | Oui |
| PUT | `/api/students/:id` | Modifier un étudiant | Oui |
| DELETE | `/api/students/:id` | Supprimer un étudiant | Oui |

---

## Exemples de requêtes

### 1. Connexion Admin

```bash
curl -X POST http://localhost:3000/api/admins/signin \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{
    "email": "admin@example.com",
    "pass": "motdepasse123"
  }'
```

**Réponse** :
```json
{
  "message": "Connexion réussie",
  "admin": {
    "id": "507f1f77bcf86cd799439011",
    "nom": "Admin",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

### 2. Créer le premier Admin (sans auth)

```bash
curl -X POST http://localhost:3000/api/admins/signup \
  -H "Content-Type: application/json" \
  -d '{
    "nom": "Super Admin",
    "email": "admin@example.com",
    "pass": "motdepasse123"
  }'
```

### 3. Créer un étudiant (avec session)

```bash
curl -X POST http://localhost:3000/api/students/ \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "nom": "Dupont",
    "prenom": "Jean",
    "email": "jean.dupont@example.com",
    "annee": 2024
  }'
```

### 4. Liste des étudiants

```bash
curl -X GET http://localhost:3000/api/students/ \
  -H "Content-Type: application/json" \
  -b cookies.txt
```

### 5. Déconnexion

```bash
curl -X POST http://localhost:3000/api/admins/logout \
  -b cookies.txt \
  -c cookies.txt
```

---

## Instructions de test détaillées

### Test 1 : Lancer le serveur

```bash
npm run dev
```

**Résultat attendu** :
```
Connected to MongoDB
Serveur API démarré sur le port http://localhost:3000
```

### Test 2 : Premier Admin

1. **Vérifier la base est vide** :
```bash
mongosh --eval "db.admins.countDocuments()" gestion_school
# Doit retourner 0
```

2. **Créer le premier admin** :
```bash
curl -X POST http://localhost:3000/api/admins/signup \
  -H "Content-Type: application/json" \
  -d '{"nom":"Admin","email":"admin@test.com","pass":"123456"}'
```

**Résultat attendu** : `201 Created` avec ID de l'admin

### Test 3 : Protection du signup

1. **Tenter de créer un deuxième admin sans session** :
```bash
curl -X POST http://localhost:3000/api/admins/signup \
  -H "Content-Type: application/json" \
  -d '{"nom":"Admin2","email":"admin2@test.com","pass":"123456"}'
```

**Résultat attendu** : `401 Unauthorized`

### Test 4 : Connexion et session

1. **Se connecter** :
```bash
curl -X POST http://localhost:3000/api/admins/signin \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{"email":"admin@test.com","pass":"123456"}'
```

2. **Vérifier la session dans MongoDB** :
```bash
mongosh --eval "db.sessions.find().pretty()" gestion_school
```

**Résultat attendu** : Document session avec `adminId`

### Test 5 : CRUD Étudiants

1. **Créer un étudiant** (avec cookies) :
```bash
curl -X POST http://localhost:3000/api/students/ \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"nom":"Dupont","prenom":"Marie","email":"marie@example.com","annee":2024}'
```

2. **Lister les étudiants** :
```bash
curl http://localhost:3000/api/students/ -b cookies.txt
```

3. **Modifier l'étudiant** :
```bash
curl -X PUT http://localhost:3000/api/students/<id> \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"annee":2025}'
```

4. **Supprimer l'étudiant** :
```bash
curl -X DELETE http://localhost:3000/api/students/<id> \
  -b cookies.txt
```

### Test 6 : Déconnexion

```bash
curl -X POST http://localhost:3000/api/admins/logout -b cookies.txt -c cookies.txt
```

**Résultat attendu** : `200 OK` + session supprimée de MongoDB

### Test 7 : Session expirée

1. Attendre 1 heure (ou modifier `maxAge` dans `app.js` temporairement)
2. Tenter d'accéder à `/api/students/`

**Résultat attendu** : `401 Unauthorized`

---

## Technologies utilisées

| Technologie | Version | Usage |
|-------------|---------|-------|
| Express.js | ^5.1.0 | Framework web |
| Mongoose | ^8.16.2 | ODM MongoDB |
| bcrypt | ^6.0.0 | Hashage mots de passe |
| express-session | ^1.18.1 | Gestion des sessions |
| connect-mongo | ^5.1.0 | Stockage sessions MongoDB |
| CORS | ^2.8.5 | Cross-origin requests |
| dotenv | ^17.1.0 | Variables d'environnement |
| moment | ^2.30.1 | Manipulation dates |

---

## Sécurité

### Sessions
- Stockage côté serveur dans MongoDB (pas de JWT côté client)
- Cookie HttpOnly (non accessible par JavaScript)
- SameSite: Lax (protection CSRF)
- Secure en production (HTTPS uniquement)
- TTL automatique des sessions (1 heure)

### Authentification
- bcrypt avec salt rounds 10
- Comparaison de mots de passe asynchrone
- Protection contre les injections NoSQL via Mongoose

### CORS
- Origine contrôlée via `FRONTEND_URL`
- Credentials activés pour les cookies cross-origin

---

## Dépannage

### Problème : "Cannot connect to MongoDB"

**Solutions** :
1. Vérifiez que MongoDB est démarré : `sudo systemctl status mongod`
2. Vérifiez l'URI dans `.env`
3. Pour Atlas : vérifiez l'IP whitelist et les credentials

### Problème : "Session not found"

**Solutions** :
1. Vérifiez que le client envoie les cookies (`credentials: 'include'` en fetch)
2. Vérifiez que CORS autorise les credentials
3. Vérifiez que `connect-mongo` est bien configuré

### Problème : "CORS error"

**Solution** : Vérifiez que `FRONTEND_URL` correspond exactement à l'origine de votre frontend (port inclus)

### Problème : "bcrypt error"

**Solution** : Réinstallez bcrypt :
```bash
npm uninstall bcrypt
npm install bcrypt
```

---

## Scripts disponibles

| Commande | Description |
|----------|-------------|
| `npm run dev` | Démarrage avec nodemon (reload auto) |
| `npm test` | Lancer les tests (à configurer) |

---

## Ressources

- [Express.js Documentation](https://expressjs.com)
- [Mongoose Documentation](https://mongoosejs.com)
- [MongoDB Documentation](https://docs.mongodb.com)
- [express-session](https://www.npmjs.com/package/express-session)
- [connect-mongo](https://www.npmjs.com/package/connect-mongo)

---

## Licence

MIT

---

## Auteur

API développée avec Express.js, Mongoose et sessions MongoDB.
