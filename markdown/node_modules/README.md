# 🗺️ SigWeb - Système de Gestion des Couches Géographiques

Plateforme web complète pour la gestion, visualisation et manipulation de couches géographiques (GIS/SIG).

## 📋 Table des Matières

- [Structure du Projet](#structure-du-projet)
- [Configuration Locale](#configuration-locale)
- [Installation](#installation)
- [Démarrage](#démarrage)
- [Architecture](#architecture)
- [Dépannage](#dépannage)

## 🏗️ Structure du Projet

```
Template SIG/
│
├── 📁 sigweb-backend/                    # Backend API (Node.js + Express)
│   ├── server.js                         # Point d'entrée Express
│   ├── package.json                      # Dépendances backend
│   ├── .env                              # Variables d'environnement
│   └── node_modules/
│
├── 📁 sigweb-frontend/                   # Frontend (React + TypeScript + Vite)
│   ├── src/
│   │   ├── components/                   # Composants React
│   │   │   └── SigWebApp.tsx            # Composant principal
│   │   ├── services/                     # Services API
│   │   │   ├── apiClient.ts             # Configuration Axios
│   │   │   ├── authService.ts           # Authentification
│   │   │   ├── layerService.ts          # Gestion des couches
│   │   │   └── index.ts                 # Exports centralisés
│   │   ├── types/                        # Types TypeScript
│   │   │   ├── auth.ts                  # Types auth
│   │   │   ├── layer.ts                 # Types couches
│   │   │   ├── api.ts                   # Types API
│   │   │   └── index.ts                 # Exports centralisés
│   │   ├── utils/                        # Utilitaires
│   │   ├── main.tsx                      # Point d'entrée React
│   │   └── index.css                     # Styles globaux
│   ├── vite.config.ts                    # Configuration Vite + Aliases
│   ├── tsconfig.json                     # Configuration TypeScript
│   ├── package.json                      # Dépendances frontend
│   ├── .env.local                        # Variables dev
│   ├── .env.production                   # Variables prod
│   ├── index.html                        # HTML principal
│   └── node_modules/
│
├── 📄 DEVELOPMENT_SETUP.md               # Guide détaillé dev
├── 📄 README.md                          # Ce fichier
├── 📄 start-dev.ps1                      # Script de démarrage
├── .env                                  # Variables root (optionnel)
└── 📁 archives/                          # Fichiers anciens

```

## 🔧 Configuration Locale

### Variables d'Environnement

#### Backend (`sigweb-backend/.env`)
```env
PORT=3001
NODE_ENV=development

DB_HOST=localhost
DB_USER=sigweb_app
DB_PASSWORD=sigweb_password_secure_123
DB_NAME=sigweb_db

JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
FRONTEND_URL=http://localhost:5173
```

#### Frontend (`sigweb-frontend/.env.local`)
```env
VITE_API_BASE_URL=http://localhost:3001
VITE_API_PREFIX=/api
VITE_APP_NAME=SigWeb
VITE_APP_VERSION=1.0.0
```

## 📦 Installation

### Prérequis
- **Node.js** : v16+ (LTS recommandé)
- **npm** : v8+
- **MySQL** : v5.7+
- **Git** (optionnel)

### Étapes

```bash
# 1. Cloner/télécharger le projet
cd "Template SIG"

# 2. Installer les dépendances backend
cd sigweb-backend
npm install

# 3. Installer les dépendances frontend
cd ../sigweb-frontend
npm install

# 4. Retour à la racine
cd ..
```

## 🚀 Démarrage

### Option 1 : Script Automatique (Windows)

```powershell
# PowerShell depuis la racine du projet
.\start-dev.ps1
```

Le script va :
- ✅ Vérifier la structure des dossiers
- ✅ Installer les dépendances manquantes
- ✅ Démarrer le backend et le frontend dans 2 terminals

### Option 2 : Démarrage Manuel

**Terminal 1 - Backend:**
```bash
cd sigweb-backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd sigweb-frontend
npm run dev
```

### Accès à l'Application

| Service | URL | Description |
|---------|-----|-------------|
| Frontend | http://localhost:5173 | Interface utilisateur |
| Backend | http://localhost:3001 | API REST |
| Status | http://localhost:3001/api/sync/status | Vérifier la connexion |

## 🏛️ Architecture

### Communication Frontend ↔ Backend

```
┌─────────────────┐                    ┌──────────────────┐
│   Frontend      │                    │   Backend        │
│  http://localhost:5173│                    │ http://localhost:3001│
├─────────────────┤                    ├──────────────────┤
│ React + Vite    │  ─────────►        │ Express.js       │
│ TypeScript      │   HTTP/CORS        │ MySQL            │
└─────────────────┘                    └──────────────────┘
        ▲                                        │
        │                                        │
        └────────────────────────────────────────┘
                    (Proxy Vite)
```

### Flux d'Authentification

```
1. Login (credentials)
   ↓
2. Backend vérifie + génère JWT
   ↓
3. Frontend stocke token en localStorage
   ↓
4. Chaque requête inclut: Authorization: Bearer {token}
   ↓
5. Backend valide le token JWT
```

### Aliases TypeScript/Vite

Tous les chemins importants sont aliasés pour la clarté :

```typescript
// ❌ Avant (chemins relatifs)
import SigWebApp from '../../../components/SigWebApp'
import { useAuthService } from '../services/authService'

// ✅ Après (aliases)
import SigWebApp from '@components/SigWebApp'
import { authService } from '@services'
import type { Layer } from '@types'
```

**Aliases disponibles:**
- `@/` → `src/`
- `@components/` → `src/components/`
- `@services/` → `src/services/`
- `@types/` → `src/types/`
- `@utils/` → `src/utils/`

## 📡 API Endpoints

### Authentification
```
POST   /api/auth/login        Connexion utilisateur
POST   /api/auth/logout       Déconnexion
```

### Couches Géographiques
```
GET    /api/layers            Récupérer toutes les couches
POST   /api/layers/upload     Importer un fichier
GET    /api/layers/import     Importer depuis BD
POST   /api/layers/export     Exporter vers BD
POST   /api/layers/save       Sauvegarder les modifications
PUT    /api/layers/:id/style  Mettre à jour le style
PATCH  /api/layers/:id/visibility  Changer la visibilité
DELETE /api/layers/:id        Supprimer une couche
```

### Système
```
GET    /api/sync/status       Statut du serveur
```

## 🧪 Tests avec Postman/curl

```bash
# Login
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "password"}'

# Statut
curl http://localhost:3001/api/sync/status

# Get Layers (avec token)
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3001/api/layers
```

## 🐛 Dépannage

### ❌ "Failed to resolve import '@components/SigWebApp'"

**Cause** : Alias TypeScript non configuré dans Vite

**Solution** : Vérifiez `vite.config.ts` contient :
```typescript
resolve: {
  alias: {
    '@': path.resolve(__dirname, './src'),
    '@components': path.resolve(__dirname, './src/components'),
    // ... autres aliases
  },
}
```

### ❌ "Cannot GET /api/layers"

**Cause** : Backend non en cours d'exécution

**Solution** :
1. Vérifiez que le backend tourne : `npm run dev` dans `sigweb-backend/`
2. Vérifiez le port 3001 dans `.env`
3. Vérifiez `VITE_API_BASE_URL` dans `.env.local`

### ❌ "CORS error"

**Cause** : Configuration CORS incorrecte

**Solution** : Vérifiez dans `sigweb-backend/.env` :
```env
FRONTEND_URL=http://localhost:5173
```

### ❌ "Token invalide ou expiré"

**Cause** : JWT mal configuré

**Solution** : Vérifiez `JWT_SECRET` dans `sigweb-backend/.env`

### ❌ "Cannot connect to MySQL"

**Cause** : MySQL non lancé ou config incorrecte

**Solution** :
1. Lancez MySQL
2. Vérifiez credentials dans `.env` backend
3. Assurez-vous que la database `sigweb_db` existe

## 📚 Scripts Disponibles

### Backend
```bash
npm run dev      # Démarrage avec nodemon (rechargement auto)
npm start        # Démarrage simple
npm test         # Tests unitaires
```

### Frontend
```bash
npm run dev      # Vite dev server (HMR activé)
npm run build    # Build production optimisé
npm run preview  # Prévisualiser le build
npm run lint     # Vérifier le code ESLint
```

## 🎯 Points Clés à Retenir

1. **Ports fixes**:
   - Backend: 3001 (configurable via `.env`)
   - Frontend: 5173 (par défaut Vite)

2. **Token JWT**:
   - Stocké en localStorage côté client
   - Envoyé dans chaque requête (header `Authorization`)
   - Expire après 24h

3. **CORS**:
   - Configuré côté backend
   - Autorise uniquement `http://localhost:5173`

4. **Hot Module Reload**:
   - Frontend : ✅ Activé (Vite)
   - Backend : ✅ Activé (nodemon)

## 📖 Documentation Supplémentaire

- [DEVELOPMENT_SETUP.md](./DEVELOPMENT_SETUP.md) - Guide détaillé
- [Vite Docs](https://vitejs.dev/)
- [React Docs](https://react.dev/)
- [Express Docs](https://expressjs.com/)
- [TypeScript Docs](https://www.typescriptlang.org/)

## 📝 Changelog

### v1.0.0 (2026-01-26)
- ✅ Setup complet frontend + backend
- ✅ Authentification JWT
- ✅ Gestion des couches géographiques
- ✅ Configuration Vite + TypeScript
- ✅ Script de démarrage automatique

## 📄 License

MIT

---

**Besoin d'aide ?** Vérifiez [DEVELOPMENT_SETUP.md](./DEVELOPMENT_SETUP.md) ou créez une issue.

