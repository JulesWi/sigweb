# Configuration SigWeb - Local Development Setup

## Architecture

```
Template SIG/
├── sigweb-backend/          # Backend Express.js (Port 3001)
│   ├── server.js
│   ├── .env
│   └── package.json
├── sigweb-frontend/         # Frontend React (Port 5173)
│   ├── src/
│   ├── .env.local
│   └── package.json
├── gestion_fonciere_plugin/ # Plugin QGIS
├── sigweb_database.sql      # Schéma BD
└── README.md
```

## Configuration locale

### 1. Backend (Node.js + Express)

**Port:** `3001`

```bash
cd sigweb-backend
npm install
npm run dev
```

**Variables d'environnement (.env):**
```
PORT=3001
DB_HOST=localhost
DB_USER=sigweb_app
DB_PASSWORD=sigweb_password_secure_123
DB_NAME=sigweb_db
JWT_SECRET=your-secret-key
FRONTEND_URL=http://localhost:5173
```

### 2. Frontend (React + Vite)

**Port:** `5173`

```bash
cd sigweb-frontend
npm install
npm run dev
```

**Variables d'environnement (.env.local):**
```
VITE_API_URL=http://localhost:3001
VITE_API_TIMEOUT=30000
```

### 3. Base de données (MySQL/MariaDB)

```bash
# Importer le schéma
mysql -u root -p < sigweb_database.sql

# Ou avec votre utilisateur
mysql -u sigweb_app -p sigweb_db < sigweb_database.sql
```

## Workflow de démarrage

### Option 1: Démarrage manuel (2 terminaux)

**Terminal 1 - Backend:**
```bash
cd sigweb-backend
npm run dev
# Port 3001 - Backend API
```

**Terminal 2 - Frontend:**
```bash
cd sigweb-frontend
npm run dev
# Port 5173 - Application web
```

### Option 2: Démarrage concurrentiel

Créez un script `start-dev.sh` (ou `.bat` sur Windows):

```bash
#!/bin/bash
# start-dev.sh

# Démarrer le backend
cd sigweb-backend
npm run dev &
BACKEND_PID=$!

# Démarrer le frontend
cd ../sigweb-frontend
npm run dev &
FRONTEND_PID=$!

echo "Backend PID: $BACKEND_PID"
echo "Frontend PID: $FRONTEND_PID"
echo ""
echo "Backend: http://localhost:3001"
echo "Frontend: http://localhost:5173"
echo ""
echo "Press Ctrl+C to stop both servers"

# Attendre Ctrl+C
trap "kill $BACKEND_PID $FRONTEND_PID" EXIT
wait
```

## Vérification de la configuration

1. **Backend est accessible:**
   ```bash
   curl http://localhost:3001/api/sync/status
   ```
   Doit retourner:
   ```json
   {
     "success": true,
     "database": "connected",
     "version": "1.0.0"
   }
   ```

2. **Frontend charge:**
   - Ouvrir http://localhost:5173
   - Doit afficher la page de connexion SigWeb

3. **Connexion API:**
   - Dans les outils de développement (F12)
   - Onglet Network
   - Essayer de se connecter avec les identifiants par défaut
   - Les requêtes doivent aller vers `http://localhost:3001/api/...`

## Routes API disponibles

### Authentification
- `POST /api/auth/login` - Connexion
- `POST /api/auth/logout` - Déconnexion

### Couches
- `GET /api/layers` - Récupérer les couches
- `POST /api/layers/upload` - Télécharger un fichier
- `GET /api/layers/import` - Importer depuis BD
- `POST /api/layers/export` - Exporter vers BD
- `POST /api/layers/save` - Sauvegarder les modifications
- `PUT /api/layers/:id/style` - Mettre à jour le style
- `PATCH /api/layers/:id/visibility` - Changer la visibilité
- `DELETE /api/layers/:id` - Supprimer une couche

### Synchronisation
- `GET /api/sync/status` - Statut du système

## Dépannage

### Erreur "Cannot find module"
```bash
# Réinstaller les dépendances
npm install
# Ou
npm ci
```

### Erreur de port déjà utilisé
```bash
# Changer le port dans vite.config.ts ou .env
# Ou tuer le processus existant
# Linux/Mac: lsof -i :3001 | kill -9
# Windows: netstat -ano | findstr :3001
```

### CORS error
- Vérifier que FRONTEND_URL dans .env du backend correspond à l'adresse du frontend
- Par défaut: `http://localhost:5173`

### Database connection error
- Vérifier MySQL est en cours d'exécution
- Vérifier les credentials dans .env
- Vérifier que la BD `sigweb_db` existe

## Structure des types TypeScript

```
src/types/
├── auth.ts      # User, LoginRequest, AuthResponse
├── layer.ts     # Layer, LayerStyle, LayerMetadata
├── api.ts       # ApiResponse, ApiErrorResponse
└── index.ts     # Export de tous les types
```

## Structure des services

```
src/services/
├── apiClient.ts    # Instance Axios + intercepteurs
├── authService.ts  # Gestion authentification
├── layerService.ts # Gestion des couches
└── index.ts        # Export des services
```

## Hooks et patterns

### Récupérer les couches au montage du composant
```tsx
useEffect(() => {
  const loadLayers = async () => {
    try {
      const fetchedLayers = await layerService.getLayers()
      setLayers(fetchedLayers)
    } catch (err) {
      showMessage('Erreur lors du chargement', 'error')
    }
  }
  loadLayers()
}, [])
```

### Afficher un message temporaire
```tsx
const showMessage = (msg, type = 'success') => {
  if (type === 'error') {
    setError(msg)
    setTimeout(() => setError(null), 5000)
  } else {
    setSuccess(msg)
    setTimeout(() => setSuccess(null), 3000)
  }
}
```

## Prochaines étapes

1. **Intégrer une librairie de cartographie:**
   - Leaflet
   - OpenLayers
   - MapBox GL

2. **Ajouter des fonctionnalités avancées:**
   - Édition de géométries
   - Export dans différents formats
   - Recherche et filtrage
   - Historique des modifications

3. **Améliorer l'UI/UX:**
   - Dark mode
   - Thème personnalisable
   - Responsive design mobile

## Ressources

- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [TypeScript Documentation](https://www.typescriptlang.org)
- [Tailwind CSS](https://tailwindcss.com)
- [Axios Documentation](https://axios-http.com)
- [Leaflet Documentation](https://leafletjs.com) (pour la cartographie)
