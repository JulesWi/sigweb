# SigWeb Frontend

Frontend React + TypeScript pour le système d'information géographique SigWeb.

## Structure du projet

```
sigweb-frontend/
├── src/
│   ├── components/      # Composants React
│   │   └── SigWebApp.tsx
│   ├── services/        # Services API (authService, layerService)
│   ├── types/          # Types TypeScript
│   ├── utils/          # Utilitaires
│   ├── main.tsx        # Point d'entrée
│   └── index.css       # Styles Tailwind
├── index.html          # HTML principal
├── vite.config.ts      # Configuration Vite
├── tsconfig.json       # Configuration TypeScript
└── package.json        # Dépendances
```

## Installation

```bash
# Installer les dépendances
npm install

# Ou avec yarn
yarn install
```

## Développement local

### Configuration requise

1. **Backend API** doit fonctionner sur `http://localhost:3001`
   - Voir [sigweb-backend/README.md](../sigweb-backend/README.md)

### Démarrer le serveur de développement

```bash
npm run dev
```

L'application sera disponible sur `http://localhost:5173`

## Variables d'environnement

### Development (.env.local)
```
VITE_API_URL=http://localhost:3001
VITE_API_TIMEOUT=30000
VITE_APP_NAME=SigWeb
VITE_APP_VERSION=1.0.0
```

### Production (.env.production)
```
VITE_API_URL=https://api.sigweb.example.com
VITE_API_TIMEOUT=30000
VITE_APP_NAME=SigWeb
VITE_APP_VERSION=1.0.0
```

## Build

```bash
# Build pour la production
npm run build

# Prévisualiser la build
npm run preview
```

## Services API

### AuthService
```typescript
import { authService } from '@services/authService'

// Connexion
await authService.login({ username: 'user', password: 'pass' })

// Déconnexion
await authService.logout()

// Récupérer l'utilisateur actuel
const user = authService.getCurrentUser()

// Vérifier si connecté
if (authService.isAuthenticated()) { }
```

### LayerService
```typescript
import { layerService } from '@services/layerService'

// Récupérer les couches
const layers = await layerService.getLayers()

// Télécharger un fichier
const layer = await layerService.uploadLayer(file, name, description)

// Importer depuis la BD
const dbLayers = await layerService.importFromDatabase()

// Exporter vers la BD
await layerService.exportToDatabase(layers)

// Sauvegarder
await layerService.saveLayers(layers)

// Mettre à jour le style
await layerService.updateLayerStyle(layerId, { color: '#FF0000' })

// Changer la visibilité
await layerService.updateLayerVisibility(layerId, true)

// Supprimer
await layerService.deleteLayer(layerId)
```

## Workflow d'intégration

1. **Clone/Setup**
   ```bash
   cd sigweb-frontend
   npm install
   ```

2. **Configuration locale**
   - Vérifier que `.env.local` pointe vers le backend local
   - Vérifier que le backend fonctionne sur `http://localhost:3001`

3. **Développement**
   ```bash
   npm run dev
   ```

4. **Build pour production**
   ```bash
   npm run build
   ```

## Authentification

L'application utilise JWT (JSON Web Tokens) pour l'authentification :

- Le token est stocké dans `localStorage` sous la clé `sigweb_token`
- L'utilisateur est stocké dans `localStorage` sous la clé `sigweb_user`
- Le token est envoyé en header `Authorization: Bearer <token>` à chaque requête API
- Si le token expire (401), l'utilisateur est automatiquement redirigé vers la page de connexion

## Gestion des erreurs

Les messages d'erreur et de succès s'affichent en banneau en haut de l'interface :
- Erreurs (rouge) : 5 secondes de visibilité
- Succès (vert) : 3 secondes de visibilité

## Points d'intégration avec la carte

La zone cartographique est un placeholder dans `<main>` avec la classe `mapRef`. 
Pour intégrer une vraie carte, remplacez le contenu par :

```tsx
// Exemple avec Leaflet
import L from 'leaflet'

useEffect(() => {
  if (mapRef.current) {
    const map = L.map(mapRef.current).setView([46.603, 1.888], 6)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map)
    
    // Ajouter les couches...
  }
}, [layers])
```

## Troubleshooting

### Erreur CORS
Vérifiez que le backend a CORS activé pour `http://localhost:5173`

### Erreur 404 API
Vérifiez que le backend fonctionne sur le port 3001

### Token expiré
Reconnectez-vous

## Support & Développement

Pour plus d'informations, consultez la documentation du projet principal.
