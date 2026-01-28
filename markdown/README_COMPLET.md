# 🗺️ SigWeb - Système d'Information Géographique

Système complet de gestion de couches géographiques pour cabinets d'experts géomètres.

## 📋 Table des matières

- [Architecture](#-architecture)
- [Démarrage rapide](#-démarrage-rapide)
- [Configuration](#-configuration)
- [Structure du projet](#-structure-du-projet)
- [Développement](#-développement)
- [Endpoints API](#-endpoints-api)
- [Troubleshooting](#-troubleshooting)

## 🏗️ Architecture

### Stack technologique

**Backend:**
- Node.js + Express.js
- MySQL 8.0+
- JWT pour l'authentification
- Multer pour l'upload de fichiers

**Frontend:**
- React 18 + TypeScript
- Vite (bundler)
- Tailwind CSS
- Axios pour les requêtes API
- Lucide React pour les icônes

**Base de données:**
- MySQL / MariaDB
- Schéma optimisé pour les données géographiques
- Stockage JSON pour les géométries

### Ports

- **Backend API:** Port 3001 (`http://localhost:3001`)
- **Frontend Web:** Port 5173 (`http://localhost:5173`)
- **MySQL:** Port 3306

## 🚀 Démarrage rapide

### Prérequis

- Node.js 16+ et npm
- MySQL 8.0+ ou MariaDB
- Git

### 1. Cloner et configurer le backend

```bash
cd sigweb-backend
npm install
cp .env.example .env  # ou créer .env avec les variables
npm run dev
```

Port: `http://localhost:3001`

### 2. Cloner et configurer le frontend

```bash
cd sigweb-frontend
npm install
# Vérifier que .env.local pointe vers http://localhost:3001
npm run dev
```

Port: `http://localhost:5173`

### 3. Configurer la base de données

```bash
# Importer le schéma
mysql -u root -p < sigweb_database.sql

# Ou via MySQL Workbench:
# 1. Ouvrir database.mwb
# 2. Database > Synchronize Model
```

### 4. Accéder à l'application

Ouvrir le navigateur et aller à: `http://localhost:5173`

**Identifiants par défaut (si disponibles):**
- Utilisateur: `admin`
- Mot de passe: `admin123`

## ⚙️ Configuration

### Variables Backend (.env)

```env
# Port du serveur
PORT=3001

# Base de données
DB_HOST=localhost
DB_USER=sigweb_app
DB_PASSWORD=sigweb_password_secure_123
DB_NAME=sigweb_db

# Authentification JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRY=24h

# Frontend CORS
FRONTEND_URL=http://localhost:5173
```

### Variables Frontend (.env.local)

```env
# API Backend
VITE_API_URL=http://localhost:3001
VITE_API_TIMEOUT=30000

# Infos app
VITE_APP_NAME=SigWeb
VITE_APP_VERSION=1.0.0
```

## 📁 Structure du projet

```
Template SIG/
│
├── 📂 sigweb-backend/              # Backend API (Express.js)
│   ├── server.js                   # Point d'entrée
│   ├── .env                        # Variables d'environnement
│   ├── package.json                # Dépendances
│   └── package-lock.json
│
├── 📂 sigweb-frontend/             # Frontend (React + Vite)
│   ├── src/
│   │   ├── components/
│   │   │   └── SigWebApp.tsx       # Composant principal
│   │   ├── services/
│   │   │   ├── apiClient.ts        # Client HTTP avec JWT
│   │   │   ├── authService.ts      # Service authentification
│   │   │   └── layerService.ts     # Service gestion couches
│   │   ├── types/
│   │   │   ├── auth.ts             # Types authentification
│   │   │   ├── layer.ts            # Types couches géographiques
│   │   │   └── api.ts              # Types API
│   │   ├── main.tsx                # Point d'entrée React
│   │   └── index.css               # Styles Tailwind
│   ├── index.html                  # HTML principal
│   ├── vite.config.ts              # Configuration Vite
│   ├── tsconfig.json               # Configuration TypeScript
│   ├── tailwind.config.js          # Configuration Tailwind CSS
│   ├── .env.local                  # Env développement
│   ├── .env.production             # Env production
│   ├── package.json
│   └── README.md
│
├── 📂 gestion_fonciere_plugin/     # Plugin QGIS (Python)
│   ├── gestion_fonciere.py         # Plugin principal
│   ├── resources.qrc
│   └── requirements.txt
│
├── 📄 sigweb_database.sql          # Schéma base de données
├── 📄 database.mwb                 # Diagramme MySQL Workbench
├── 📄 WORKSPACE_SETUP.md           # Guide configuration locale
├── 📄 QUICK_START.md               # Guide démarrage rapide
└── 📄 README.md                    # Ce fichier
```

## 💻 Développement

### Installation initiale

```bash
# Backend
cd sigweb-backend
npm install
npm run dev

# Frontend (nouveau terminal)
cd sigweb-frontend
npm install
npm run dev
```

### Scripts disponibles

**Backend:**
```bash
npm run dev     # Démarrer en développement (avec nodemon)
npm run start   # Démarrer en production
npm test        # Lancer les tests (optionnel)
```

**Frontend:**
```bash
npm run dev     # Démarrer le serveur de développement Vite
npm run build   # Builder pour la production
npm run preview # Prévisualiser la build
npm run lint    # Vérifier le code (optionnel)
```

### Workflow de développement

1. **Faire une modification dans le frontend**
   - Le serveur Vite recharge automatiquement (Hot Module Replacement)

2. **Faire une modification dans le backend**
   - Nodemon redémarre automatiquement le serveur

3. **Ajouter une nouvelle route API**
   - Ajouter la route dans `server.js`
   - Créer un service correspondant dans `src/services/`
   - Tester avec des outils comme Postman ou `curl`

4. **Ajouter un nouveau composant**
   - Créer le fichier dans `src/components/`
   - Importer et utiliser dans `SigWebApp.tsx`
   - Les styles Tailwind sont appliqués automatiquement

## 📡 Endpoints API

### Authentification

```
POST /api/auth/login
Content-Type: application/json

{
  "username": "user",
  "password": "pass"
}

Response: { success: true, id, username, email, role, token, expires_in }
```

```
POST /api/auth/logout
Headers: Authorization: Bearer <token>

Response: { success: true, message: "Déconnexion réussie" }
```

### Couches géographiques

```
GET /api/layers
Headers: Authorization: Bearer <token>

Response: { success: true, data: [Layer], count }
```

```
POST /api/layers/upload
Headers: Authorization: Bearer <token>
Content-Type: multipart/form-data

Form data:
- file: <fichier GeoJSON/SHP/DXF>
- name: (optionnel)
- description: (optionnel)

Response: { success: true, layer: Layer }
```

```
GET /api/layers/import
Headers: Authorization: Bearer <token>

Response: { success: true, data: [Layer] }
```

```
POST /api/layers/export
Headers: Authorization: Bearer <token>
Content-Type: application/json

{ "layers": [Layer] }

Response: { success: true, message, exportedCount }
```

```
POST /api/layers/save
Headers: Authorization: Bearer <token>
Content-Type: application/json

{ "layers": [Layer] }

Response: { success: true, message, savedCount }
```

```
PUT /api/layers/:id/style
Headers: Authorization: Bearer <token>
Content-Type: application/json

{
  "stroke_color": "#FF0000",
  "stroke_weight": 2,
  "stroke_opacity": 0.8,
  "fill_color": "#FF0000",
  "fill_opacity": 0.3
}

Response: { success: true, message, layer_id }
```

```
PATCH /api/layers/:id/visibility
Headers: Authorization: Bearer <token>
Content-Type: application/json

{ "visible": true }

Response: { success: true, layer_id, visible }
```

```
DELETE /api/layers/:id
Headers: Authorization: Bearer <token>

Response: { success: true, message, deletedId }
```

### Synchronisation

```
GET /api/sync/status

Response: {
  success: true,
  database: "connected",
  version: "1.0.0",
  server_time: "ISO-8601",
  user_layers_count: 0,
  storage_used_mb: 0
}
```

## 🛠️ Troubleshooting

### Backend ne démarre pas

**Erreur: ECONNREFUSED 127.0.0.1:3306**
- MySQL n'est pas en cours d'exécution
- Vérifier la connexion à la base de données
- Vérifier les credentials dans `.env`

**Erreur: Port 3001 déjà utilisé**
```bash
# Linux/Mac
lsof -i :3001 | kill -9

# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F
```

**Erreur: Module not found**
```bash
npm install
npm ci
```

### Frontend ne charge pas

**Erreur CORS**
- Vérifier que `FRONTEND_URL` dans `.env` du backend = `http://localhost:5173`
- Vérifier que le backend est en cours d'exécution

**Erreur 404 API**
- Vérifier que le backend est sur `http://localhost:3001`
- Vérifier que `VITE_API_URL` dans `.env.local` = `http://localhost:3001`

**Erreur TypeScript**
- Vérifier que `tsconfig.json` est correct
- Vérifier les imports (utiliser `@types/` au lieu de chemins relatifs)

### Authentification échoue

**Identifiants incorrects**
- Vérifier que l'utilisateur existe en base de données
- Vérifier que le mot de passe est correct
- Créer un utilisateur de test

**Token expiré**
- Vous être redirigé automatiquement vers la connexion
- Vous reconnecter

### Fichiers n'importent pas

**Erreur: Type de fichier non supporté**
- Formats acceptés: GeoJSON, JSON, SHP, DXF, KML
- Vérifier l'extension du fichier

**Erreur: Fichier trop volumineux**
- Limite: 100 MB
- Diviser en fichiers plus petits

## 📚 Documentation supplémentaire

- [WORKSPACE_SETUP.md](WORKSPACE_SETUP.md) - Guide de configuration complète
- [QUICK_START.md](QUICK_START.md) - Guide de démarrage rapide
- [sigweb-backend/README.md](sigweb-backend/README.md) - Doc backend
- [sigweb-frontend/README.md](sigweb-frontend/README.md) - Doc frontend
- [SIGWEB_API_BACKEND.md](SIGWEB_API_BACKEND.md) - Documentation API détaillée

## 🤝 Support

Pour toute question ou problème, consultez la documentation ou créez une issue.

## 📄 Licence

© 2026 SigWeb - Tous droits réservés

---

**Version:** 1.0.0  
**Dernière mise à jour:** 26/01/2026  
**Statut:** 🟢 Production-ready
