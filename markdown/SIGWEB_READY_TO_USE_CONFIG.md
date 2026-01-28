# 🔧 Fichiers de Configuration Prêts à Copier

## 📝 .env Backend

**Fichier: `sigweb-backend/.env`**

```env
# ============================================================================
# SigWeb Backend - Configuration Environnement
# ============================================================================

# Serveur
PORT=3000
NODE_ENV=development

# Base de Données MySQL
DB_HOST=localhost
DB_PORT=3306
DB_USER=sigweb_app
DB_PASSWORD=sigweb_password_secure_123
DB_NAME=sigweb_db

# Authentification JWT
JWT_SECRET=your-super-secret-key-change-this-in-production-12345678
JWT_EXPIRY=24h

# CORS - Frontend URL
FRONTEND_URL=http://localhost:5173

# Logging
LOG_LEVEL=debug

# Upload Files
MAX_FILE_SIZE=104857600  # 100MB en bytes
ALLOWED_FILE_TYPES=.geojson,.json,.zip,.shp,.dxf

# Cache
CACHE_ENABLED=false

# Rate Limiting (optionnel)
RATE_LIMIT_WINDOW_MS=900000     # 15 minutes
RATE_LIMIT_MAX_REQUESTS=100     # 100 requêtes par fenêtre

# ============================================================================
# EN PRODUCTION - À MODIFIER
# ============================================================================
# 1. Changer JWT_SECRET par une clé longue et aléatoire
# 2. Changer DB_PASSWORD
# 3. Mettre FRONTEND_URL à votre domaine réel
# 4. Mettre NODE_ENV=production
# 5. Mettre LOG_LEVEL=error
# 6. Activer HTTPS
# ============================================================================
```

---

## 📝 .env Frontend

**Fichier: `sigweb-frontend/.env`**

```env
# ============================================================================
# SigWeb Frontend - Configuration Environnement
# ============================================================================

# URL du Backend
VITE_API_URL=http://localhost:3000

# Mode debug
VITE_DEBUG=true

# ============================================================================
# EN PRODUCTION
# ============================================================================
# VITE_API_URL=https://api.votredomaine.com
# VITE_DEBUG=false
# ============================================================================
```

---

## 📝 .env.example (à la racine du projet)

**Fichier: `.env.example`**

```env
# Copy this file to .env and fill in your values

# Backend Configuration
BACKEND_PORT=3000
BACKEND_NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=sigweb_app
DB_PASSWORD=your_secure_password
DB_NAME=sigweb_db

# JWT Configuration
JWT_SECRET=your_jwt_secret_here_change_in_production
JWT_EXPIRY=24h

# Frontend Configuration
FRONTEND_PORT=5173
FRONTEND_URL=http://localhost:5173

# API Base URL
VITE_API_URL=http://localhost:3000

# General
NODE_ENV=development
DEBUG=true
```

---

## 📝 package.json Backend

**Fichier: `sigweb-backend/package.json`**

```json
{
  "name": "sigweb-backend",
  "version": "1.0.0",
  "description": "Backend API REST pour SigWeb - Système d'Information Géographique",
  "main": "server.js",
  "type": "commonjs",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "test": "echo \"Error: no test specified\" && exit 1",
    "lint": "eslint .",
    "format": "prettier --write ."
  },
  "keywords": [
    "geospatial",
    "gis",
    "mapping",
    "api",
    "rest",
    "sigweb"
  ],
  "author": "Your Team",
  "license": "MIT",
  "dependencies": {
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "dotenv": "^16.0.3",
    "express": "^4.18.2",
    "express-rate-limit": "^6.7.0",
    "jsonwebtoken": "^9.0.0",
    "multer": "^1.4.5-lts.1",
    "mysql2": "^3.2.0"
  },
  "devDependencies": {
    "nodemon": "^2.0.22"
  },
  "engines": {
    "node": ">=16.0.0",
    "npm": ">=8.0.0"
  }
}
```

---

## 📝 vite.config.js Frontend

**Fichier: `sigweb-frontend/vite.config.js`**

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: false,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '/api')
      }
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    minify: 'terser'
  },
  preview: {
    port: 4173
  }
})
```

---

## 📝 tailwind.config.js Frontend

**Fichier: `sigweb-frontend/tailwind.config.js`**

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c3d66',
        }
      },
      spacing: {
        '128': '32rem',
        '144': '36rem',
      },
      borderRadius: {
        '4xl': '2rem',
      }
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
}
```

---

## 📝 postcss.config.js Frontend

**Fichier: `sigweb-frontend/postcss.config.js`**

```javascript
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

---

## 📝 src/config.js Frontend

**Fichier: `sigweb-frontend/src/config.js`**

```javascript
// ============================================================================
// Configuration API - Frontend
// ============================================================================

export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  TIMEOUT: 30000,
  VERSION: '1.0.0',
  DEBUG: import.meta.env.VITE_DEBUG === 'true'
};

export const API_ENDPOINTS = {
  // Authentication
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

// Constantes
export const LAYER_TYPES = {
  GEOJSON: 'geojson',
  SHP: 'shp',
  DXF: 'dxf',
  WKT: 'wkt',
  KML: 'kml'
};

export const ROLES = {
  ADMIN: 'Admin',
  OPERATOR: 'Opérateur',
  VIEWER: 'Visualiseur'
};

// Messages
export const MESSAGES = {
  LOGIN_SUCCESS: 'Connexion réussie',
  LOGIN_FAILED: 'Identifiants incorrects',
  FILE_UPLOADED: 'Fichier importé avec succès',
  FILE_TOO_LARGE: 'Fichier trop volumineux (max 100MB)',
  CHANGES_SAVED: 'Modifications sauvegardées',
  LAYER_DELETED: 'Couche supprimée',
  ERROR_GENERIC: 'Une erreur est survenue'
};
```

---

## 📝 src/api.js Frontend

**Fichier: `sigweb-frontend/src/api.js`**

```javascript
// ============================================================================
// API Utilities - Frontend
// ============================================================================

import { API_ENDPOINTS, API_CONFIG } from './config';

/**
 * Effectuer un appel API avec gestion d'erreurs
 */
export const apiCall = async (url, options = {}) => {
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json'
    },
    timeout: API_CONFIG.TIMEOUT
  };

  const mergedOptions = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers
    }
  };

  if (API_CONFIG.DEBUG) {
    console.log(`[API] ${mergedOptions.method || 'GET'} ${url}`);
  }

  try {
    const response = await fetch(url, mergedOptions);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    const data = await response.json();
    
    if (API_CONFIG.DEBUG) {
      console.log(`[API] Response:`, data);
    }

    return data;
  } catch (error) {
    console.error(`[API Error] ${url}:`, error);
    throw error;
  }
};

// ============================================================================
// Authentication
// ============================================================================

export const loginUser = async (username, password) => {
  return apiCall(API_ENDPOINTS.LOGIN, {
    method: 'POST',
    body: JSON.stringify({ username, password })
  });
};

export const logoutUser = async (token) => {
  return apiCall(API_ENDPOINTS.LOGOUT, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
};

// ============================================================================
// Layers
// ============================================================================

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
      // Important: Ne pas mettre Content-Type pour FormData
    },
    body: formData
  });
};

export const importFromDb = async (token) => {
  return apiCall(API_ENDPOINTS.IMPORT_FROM_DB, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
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

export const saveLayers = async (layers, token) => {
  return apiCall(API_ENDPOINTS.SAVE_LAYERS, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ layers })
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

export const updateLayerVisibility = async (layerId, visible, token) => {
  return apiCall(`${API_ENDPOINTS.GET_LAYERS}/${layerId}/visibility`, {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ visible })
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

// ============================================================================
// Sync
// ============================================================================

export const getSyncStatus = async () => {
  return apiCall(API_ENDPOINTS.SYNC_STATUS);
};
```

---

## 📝 .gitignore (racine du projet)

**Fichier: `.gitignore`**

```
# Dependencies
node_modules/
npm-debug.log
yarn-error.log
pnpm-debug.log

# Build outputs
dist/
build/
.env.local
.env.production.local

# IDE
.vscode/
.idea/
*.swp
*.swo
*~
.DS_Store

# Environment variables
.env
.env.*.local

# Logs
logs/
*.log

# Misc
.cache/
.parcel-cache
.next
.nuxt
coverage
.nyc_output
```

---

## 📝 .env.example (racine du repo)

**Pour partager avec l'équipe**

```env
# ============================================================================
# SigWeb - Configuration d'Exemple
# Copier vers .env et remplir vos valeurs
# ============================================================================

# BACKEND
BACKEND_PORT=3000
NODE_ENV=development

# DATABASE
DB_HOST=localhost
DB_PORT=3306
DB_USER=sigweb_app
DB_PASSWORD=sigweb_password_secure_123
DB_NAME=sigweb_db

# JWT
JWT_SECRET=change_this_to_a_secure_random_string_in_production
JWT_EXPIRY=24h

# FRONTEND
FRONTEND_URL=http://localhost:5173
VITE_API_URL=http://localhost:3000
VITE_DEBUG=true
```

---

## 📋 Checklist de Configuration

### Backend
- [ ] Node.js 16+ installé
- [ ] npm installé
- [ ] `.env` créé avec DB credentials
- [ ] Dépendances installées (`npm install`)
- [ ] `server.js` en place
- [ ] MySQL accessible

### Frontend
- [ ] Node.js 16+ installé
- [ ] npm installé
- [ ] Projet Vite créé
- [ ] TailwindCSS configuré
- [ ] Lucide Icons installé
- [ ] `.env` configuré
- [ ] `src/config.js` en place
- [ ] `src/api.js` en place
- [ ] `App.jsx` mis à jour

### Base de Données
- [ ] MySQL 8.0+ installé
- [ ] `sigweb_database.sql` importé
- [ ] Tables créées
- [ ] Utilisateur `sigweb_app` créé
- [ ] Données d'exemple insérées

---

**Toutes ces configurations sont prêtes à copier-coller !** ✅

