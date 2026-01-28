# 🚀 SigWeb - Guide de Configuration Développement Local

## Structure du Projet

```
Template SIG/
├── sigweb-backend/          # API Express.js (Node.js)
│   ├── src/
│   ├── server.js            # Point d'entrée
│   ├── package.json
│   ├── .env                 # Variables d'environnement backend
│   └── node_modules/
│
├── sigweb-frontend/         # Frontend React + TypeScript + Vite
│   ├── src/
│   │   ├── components/      # Composants React
│   │   ├── services/        # Services API
│   │   ├── types/           # Types TypeScript
│   │   ├── utils/           # Utilitaires
│   │   ├── main.tsx         # Point d'entrée
│   │   └── index.css        # Styles globaux
│   ├── vite.config.ts       # Configuration Vite + Aliases
│   ├── tsconfig.json        # Configuration TypeScript
│   ├── package.json
│   ├── .env.local           # Variables locales
│   ├── .env.production      # Variables production
│   └── node_modules/
│
├── .env                     # Variables partagées (root)
├── start-dev.ps1           # Script de démarrage complet
└── README.md               # Documentation générale

```

## 🔧 Installation

### Étape 1 : Cloner et installer les dépendances

```bash
# Backend
cd sigweb-backend
npm install

# Frontend
cd ../sigweb-frontend
npm install
```

### Étape 2 : Configuration des variables d'environnement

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
```

## 🚀 Démarrage (Windows)

### Option 1 : Script PowerShell (Automatique)
```powershell
# Depuis le dossier racine
.\start-dev.ps1
```

### Option 2 : Démarrage Manuel

**Terminal 1 - Backend:**
```powershell
cd sigweb-backend
npm run dev
```

**Terminal 2 - Frontend:**
```powershell
cd sigweb-frontend
npm run dev
```

### Accès à l'Application
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:3001
- **API Docs**: http://localhost:3001/api/sync/status

## 📝 Configuration des Alias TypeScript/Vite

Les alias suivants sont disponibles :
- `@/` → `src/`
- `@components/` → `src/components/`
- `@services/` → `src/services/`
- `@types/` → `src/types/`
- `@utils/` → `src/utils/`

**Exemple d'import :**
```typescript
import SigWebApp from '@components/SigWebApp'
import { useAuthService } from '@services'
import type { Layer } from '@types'
```

## 🔗 Communication Frontend ↔ Backend

### Configuration du Proxy
Le fichier `vite.config.ts` configure automatiquement le proxy :
```typescript
'/api': {
  target: 'http://localhost:3001',
  changeOrigin: true,
}
```

Cela signifie :
- Requête frontend : `http://localhost:5173/api/layers`
- Redirigée vers : `http://localhost:3001/api/layers`

### Variables d'Environnement
Dans le frontend, utilisez :
```typescript
const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'
const API_PREFIX = import.meta.env.VITE_API_PREFIX || '/api'
```

## 🧪 Tests des Endpoints

### Avec Postman ou curl
```bash
# Login
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "password"
  }'

# Get Status
curl http://localhost:3001/api/sync/status
```

## 🐛 Dépannage

### Erreur : "Failed to resolve import"
✅ **Solution** : Les alias TypeScript doivent être configurés à la fois dans :
- `tsconfig.json` (pour TypeScript)
- `vite.config.ts` (pour Vite)

### Erreur : "Cannot connect to backend"
✅ **Vérifiez** :
1. Backend est en cours d'exécution : `npm run dev` dans `sigweb-backend/`
2. Port 3001 est correct dans `.env`
3. Variable d'environnement `VITE_API_BASE_URL` dans `.env.local`

### Erreur : "CORS error"
✅ **Vérifiez** :
1. `FRONTEND_URL` dans backend `.env` = `http://localhost:5173`
2. Backend CORS configuré : `app.use(cors({...}))`

## 📦 Scripts Disponibles

### Backend
```bash
npm run dev      # Démarrage avec nodemon (watch mode)
npm start        # Démarrage simple
npm test         # Tests
```

### Frontend
```bash
npm run dev      # Vite dev server
npm run build    # Build production
npm run preview  # Prévisualiser le build
npm run lint     # ESLint
```

## 🎯 Points Clés à Retenir

1. **Ports** :
   - Backend : 3001 (peut être changé dans `.env`)
   - Frontend : 5173 (par défaut Vite)

2. **Authentification** :
   - JWT token stocké côté client
   - Token envoyé dans header : `Authorization: Bearer {token}`

3. **Database** :
   - Assurez-vous que MySQL est en cours d'exécution
   - Database : `sigweb_db`

4. **HMR (Hot Module Reload)** :
   - Frontend : Activé par défaut (Vite)
   - Backend : Activé avec nodemon

## 📚 Ressources

- [Vite Documentation](https://vitejs.dev/)
- [React Documentation](https://react.dev/)
- [Express.js Documentation](https://expressjs.com/)
- [MySQL2 Documentation](https://github.com/sidorares/node-mysql2)

---

**Dernière mise à jour** : 2026-01-26
