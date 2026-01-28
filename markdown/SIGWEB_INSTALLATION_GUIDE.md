# 🚀 Guide d'Installation Complet - SigWeb

## 📦 Stack Technique

- **Frontend**: React + Vite + TailwindCSS + Lucide Icons
- **Backend**: Node.js + Express.js
- **Base de Données**: MySQL 8.0+
- **Authentification**: JWT
- **Upload**: Multer

---

## ✅ Prérequis

- Node.js 16+ et npm
- MySQL 8.0+ (ou MariaDB)
- Git (optionnel)
- Postman (pour tester l'API)

---

## 📋 ÉTAPE 1: Configuration MySQL

### 1.1 Créer la base de données

```bash
# Se connecter à MySQL
mysql -u root -p

# Dans MySQL, exécuter:
# (Ou importer le fichier SQL)
source sigweb_database.sql;

# Vérifier
SHOW DATABASES;
USE sigweb_db;
SHOW TABLES;
```

Ou **importer le fichier SQL** depuis phpMyAdmin :
1. Ouvrir phpMyAdmin
2. Cliquer sur "Importer"
3. Sélectionner `sigweb_database.sql`
4. Cliquer "Exécuter"

### 1.2 Vérifier les données d'exemple

```sql
SELECT * FROM users;
SELECT * FROM layers;
SELECT * FROM layer_styles;
```

---

## 🔧 ÉTAPE 2: Configuration Backend

### 2.1 Créer le dossier du projet

```bash
mkdir sigweb-backend
cd sigweb-backend
```

### 2.2 Initialiser le projet Node.js

```bash
npm init -y
```

### 2.3 Installer les dépendances

```bash
npm install express cors mysql2 jsonwebtoken bcryptjs multer dotenv

# Dépendances de développement (optionnel)
npm install --save-dev nodemon
```

### 2.4 Créer le fichier `.env`

Créer un fichier `.env` à la racine du projet backend :

```env
# Serveur
PORT=3000
NODE_ENV=development

# Base de données
DB_HOST=localhost
DB_USER=sigweb_app
DB_PASSWORD=sigweb_password_secure_123
DB_NAME=sigweb_db

# JWT
JWT_SECRET=your-super-secret-key-change-this-in-production
JWT_EXPIRY=24h

# Frontend
FRONTEND_URL=http://localhost:5173
```

⚠️ **Important**: En production, changer les valeurs sensibles !

### 2.5 Créer `package.json` avec scripts

Modifier le `package.json` :

```json
{
  "name": "sigweb-backend",
  "version": "1.0.0",
  "description": "Backend API pour SigWeb",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "dependencies": {
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "dotenv": "^16.0.3",
    "express": "^4.18.2",
    "jsonwebtoken": "^9.0.0",
    "multer": "^1.4.5-lts.1",
    "mysql2": "^3.2.0"
  },
  "devDependencies": {
    "nodemon": "^2.0.22"
  }
}
```

### 2.6 Ajouter le fichier serveur

Copier le contenu de `sigweb-backend-server.js` dans un fichier `server.js` à la racine.

### 2.7 Tester le backend

```bash
# Mode développement (avec rechargement automatique)
npm run dev

# Ou mode production
npm start
```

**Vous devriez voir:**
```
╔════════════════════════════════════════════════════════════════════════════╗
║                       SigWeb Backend Démarré                               ║
╠════════════════════════════════════════════════════════════════════════════╣
║  🚀 Serveur écoute sur: http://localhost:3000
```

---

## ⚛️ ÉTAPE 3: Configuration Frontend

### 3.1 Créer le projet React + Vite

```bash
npm create vite@latest sigweb-frontend -- --template react
cd sigweb-frontend
npm install
```

### 3.2 Installer TailwindCSS

```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

### 3.3 Configurer TailwindCSS

**Fichier: `tailwind.config.js`**
```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

**Fichier: `src/index.css`**
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### 3.4 Installer les icônes Lucide

```bash
npm install lucide-react
```

### 3.5 Créer la config API

**Fichier: `src/config.js`**
```javascript
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  TIMEOUT: 30000,
  
  endpoints: {
    AUTH: '/api/auth',
    LAYERS: '/api/layers',
    SYNC: '/api/sync'
  }
};

export const API_ENDPOINTS = {
  // Auth
  LOGIN: `${API_CONFIG.BASE_URL}/api/auth/login`,
  LOGOUT: `${API_CONFIG.BASE_URL}/api/auth/logout`,
  
  // Layers
  GET_LAYERS: `${API_CONFIG.BASE_URL}/api/layers`,
  UPLOAD_FILES: `${API_CONFIG.BASE_URL}/api/layers/upload`,
  IMPORT_FROM_DB: `${API_CONFIG.BASE_URL}/api/layers/import`,
  EXPORT_TO_DB: `${API_CONFIG.BASE_URL}/api/layers/export`,
  SAVE_LAYERS: `${API_CONFIG.BASE_URL}/api/layers/save`,
  
  // Sync
  SYNC_STATUS: `${API_CONFIG.BASE_URL}/api/sync/status`
};
```

### 3.6 Créer un utilitaire API

**Fichier: `src/api.js`**
```javascript
import { API_ENDPOINTS } from './config';

export const apiCall = async (url, options = {}) => {
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json'
    }
  };

  const mergedOptions = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers
    }
  };

  try {
    const response = await fetch(url, mergedOptions);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Erreur API');
    }

    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// Helpers spécifiques

export const loginUser = async (username, password) => {
  return apiCall(API_ENDPOINTS.LOGIN, {
    method: 'POST',
    body: JSON.stringify({ username, password })
  });
};

export const getLayers = async (token) => {
  return apiCall(API_ENDPOINTS.GET_LAYERS, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
};

export const uploadFile = async (file, name, token) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('name', name);

  return apiCall(API_ENDPOINTS.UPLOAD_FILES, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData
  });
};

export const saveLayers = async (layers, token) => {
  return apiCall(API_ENDPOINTS.SAVE_LAYERS, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ layers })
  });
};

export const exportToDb = async (layers, token) => {
  return apiCall(API_ENDPOINTS.EXPORT_TO_DB, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ layers })
  });
};

export const deleteLayer = async (layerId, token) => {
  return apiCall(`${API_ENDPOINTS.GET_LAYERS}/${layerId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
};

export const updateLayerStyle = async (layerId, style, token) => {
  return apiCall(`${API_ENDPOINTS.GET_LAYERS}/${layerId}/style`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(style)
  });
};
```

### 3.7 Créer le fichier `.env`

**Fichier: `.env`**
```
VITE_API_URL=http://localhost:3000
```

### 3.8 Remplacer `src/App.jsx`

Remplacer le contenu avec le code React fourni plus tôt.

### 3.9 Démarrer le frontend

```bash
npm run dev
```

L'application sera disponible sur: **http://localhost:5173**

---

## 🧪 ÉTAPE 4: Tests & Validation

### 4.1 Vérifier la connexion DB

Dans le terminal du backend, vous devriez voir :
```
Database pool initialized
```

### 4.2 Tester l'API avec Postman

1. **Télécharger** [Postman](https://www.postman.com/downloads/)
2. **Créer une nouvelle requête** `POST http://localhost:3000/api/auth/login`
3. **Body** (JSON):
```json
{
  "username": "operateur1",
  "password": "password"
}
```
4. **Cliquer Send**

**Réponse attendue (201):**
```json
{
  "success": true,
  "id": 2,
  "username": "operateur1",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "expires_in": 86400
}
```

### 4.3 Tester la connexion Frontend

1. Aller à **http://localhost:5173**
2. Entrer les identifiants de test:
   - **Username**: `operateur1`
   - **Password**: `password`
3. Cliquer "Se connecter"

Vous devriez voir l'interface principale !

---

## 📁 Structure Finale

```
sigweb-project/
├── sigweb_database.sql
├── sigweb-backend/
│   ├── node_modules/
│   ├── .env
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
│
└── sigweb-frontend/
    ├── node_modules/
    ├── public/
    ├── src/
    │   ├── App.jsx
    │   ├── api.js
    │   ├── config.js
    │   ├── main.jsx
    │   ├── index.css
    │   └── app.css
    ├── .env
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    ├── postcss.config.js
    └── vite.config.js
```

---

## 🔐 Sécurité (Production)

**Points importants à faire avant de déployer:**

1. **JWT Secret** - Changer dans `.env`:
```env
JWT_SECRET=generate-a-very-long-random-string-with-special-chars
```

2. **Database** - Changer le mot de passe:
```sql
ALTER USER 'sigweb_app'@'localhost' IDENTIFIED BY 'new_secure_password';
```

3. **CORS** - Limiter à votre domaine:
```javascript
app.use(cors({
  origin: 'https://votredomaine.com',
  credentials: true
}));
```

4. **HTTPS** - Utiliser en production
5. **Rate Limiting** - Ajouter une limite de requêtes
6. **Validation** - Valider tous les inputs

---

## 🚀 Déploiement

### Backend (Heroku/Railway/Render)

```bash
# Créer Procfile
echo "web: npm start" > Procfile

# Déployer
# (Suivre les instructions de votre service)
```

### Frontend (Vercel/Netlify)

```bash
npm run build

# Déployer le dossier 'dist'
```

---

## 📚 Docs Complètes

- [SIGWEB_API_BACKEND.md](./SIGWEB_API_BACKEND.md) - Documentation API détaillée
- [sigweb_database.sql](./sigweb_database.sql) - Schéma SQL avec exemples

---

## ❓ Troubleshooting

### ❌ Erreur: "Cannot find module 'express'"
```bash
npm install
```

### ❌ Erreur: "ECONNREFUSED - Connection refused 127.0.0.1:3306"
- Vérifier que MySQL est démarré
- Vérifier les identifiants dans `.env`

### ❌ Erreur: "CORS error"
- Vérifier que le backend écoute sur `http://localhost:3000`
- Vérifier le `FRONTEND_URL` dans `.env` backend

### ❌ Fichier non importé correctement
- Vérifier le format GeoJSON
- Vérifier la limite de taille (100MB max)

---

## 📞 Support

Pour toute question ou problème, consultez:
- Documentation Express.js: https://expressjs.com/
- MySQL Docs: https://dev.mysql.com/doc/
- React Docs: https://react.dev/
- TailwindCSS: https://tailwindcss.com/

---

**Version**: 1.0.0
**Dernière mise à jour**: Janvier 2026
