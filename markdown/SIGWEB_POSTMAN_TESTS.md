# 🧪 Tests API avec Postman - SigWeb

## 📦 Collection Postman Prête à l'Emploi

Vous pouvez **importer cette collection directement** dans Postman.

---

## 🔐 1. AUTHENTIFICATION

### POST /api/auth/login

**URL:** `http://localhost:3000/api/auth/login`

**Method:** `POST`

**Headers:**
```
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "username": "operateur1",
  "password": "password"
}
```

**Expected Response (200):**
```json
{
  "success": true,
  "id": 2,
  "username": "operateur1",
  "email": "op1@sigweb.local",
  "full_name": "Opérateur 1",
  "role": "Opérateur",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MiwiZXhwIjoxNjQyMzQ1Njc4fQ.gxQdN8N5kJ...",
  "expires_in": 86400
}
```

**Save the token for other requests!**

---

### POST /api/auth/logout

**URL:** `http://localhost:3000/api/auth/logout`

**Method:** `POST`

**Headers:**
```
Authorization: Bearer {YOUR_TOKEN_HERE}
Content-Type: application/json
```

**Body:** (empty)

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Déconnexion réussie"
}
```

---

## 📂 2. GESTION DES COUCHES

### GET /api/layers - Récupérer les couches

**URL:** `http://localhost:3000/api/layers`

**Method:** `GET`

**Headers:**
```
Authorization: Bearer {YOUR_TOKEN_HERE}
```

**Expected Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Parcelles ABOMEY-CALAVI",
      "type": "geojson",
      "visible": true,
      "data": {
        "type": "FeatureCollection",
        "features": [...]
      },
      "style": {
        "color": "#FF6B6B",
        "weight": 2,
        "opacity": 0.8,
        "fillColor": "#FF6B6B",
        "fillOpacity": 0.3
      },
      "metadata": {
        "uploadDate": "2026-01-22T10:30:00.000Z",
        "size": 245600,
        "features": 150
      }
    }
  ],
  "count": 3
}
```

**Test in Postman:**
1. Remplacer `{YOUR_TOKEN_HERE}` par le token de login
2. Cliquer "Send"
3. Vérifier la réponse

---

### POST /api/layers/upload - Importer un fichier

**URL:** `http://localhost:3000/api/layers/upload`

**Method:** `POST`

**Headers:**
```
Authorization: Bearer {YOUR_TOKEN_HERE}
```

**Body - form-data:**
```
file: [Sélectionner un fichier GeoJSON]
name: Mon Fichier de Couches
```

**Expected Response (201):**
```json
{
  "success": true,
  "message": "Fichier importé avec succès",
  "layer": {
    "id": 4,
    "name": "Mon Fichier de Couches",
    "type": "geojson",
    "visible": true,
    "uploadDate": "2026-01-22T11:00:00Z",
    "fileSize": 125400,
    "features": 45
  }
}
```

**Test in Postman:**
1. Aller à l'onglet "Body"
2. Sélectionner "form-data"
3. Ajouter une clé "file" et sélectionner un fichier GeoJSON
4. Ajouter une clé "name" avec la valeur textuelle
5. Cliquer "Send"

**Fichier GeoJSON d'exemple à créer (`test.geojson`):**
```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": {
        "name": "Test Feature 1",
        "id": 1
      },
      "geometry": {
        "type": "Point",
        "coordinates": [2.3522, 48.8566]
      }
    },
    {
      "type": "Feature",
      "properties": {
        "name": "Test Feature 2",
        "id": 2
      },
      "geometry": {
        "type": "Point",
        "coordinates": [2.3523, 48.8567]
      }
    }
  ]
}
```

---

### PUT /api/layers/:id/style - Modifier le style

**URL:** `http://localhost:3000/api/layers/1/style`

**Method:** `PUT`

**Headers:**
```
Authorization: Bearer {YOUR_TOKEN_HERE}
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "stroke_color": "#FF0000",
  "stroke_weight": 4,
  "stroke_opacity": 0.9,
  "fill_color": "#00FF00",
  "fill_opacity": 0.5
}
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Style mis à jour",
  "layer_id": 1
}
```

---

### PATCH /api/layers/:id/visibility - Changer la visibilité

**URL:** `http://localhost:3000/api/layers/1/visibility`

**Method:** `PATCH`

**Headers:**
```
Authorization: Bearer {YOUR_TOKEN_HERE}
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "visible": false
}
```

**Expected Response (200):**
```json
{
  "success": true,
  "layer_id": 1,
  "visible": false
}
```

---

### POST /api/layers/save - Sauvegarder les couches

**URL:** `http://localhost:3000/api/layers/save`

**Method:** `POST`

**Headers:**
```
Authorization: Bearer {YOUR_TOKEN_HERE}
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "layers": [
    {
      "id": 1,
      "name": "Parcelles ABOMEY-CALAVI - Modifiées",
      "visible": true,
      "style": {
        "color": "#FF6B6B",
        "weight": 3,
        "opacity": 0.85,
        "fillColor": "#FF6B6B",
        "fillOpacity": 0.35
      }
    }
  ]
}
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Modifications sauvegardées",
  "savedCount": 1
}
```

---

### POST /api/layers/export - Exporter vers BD

**URL:** `http://localhost:3000/api/layers/export`

**Method:** `POST`

**Headers:**
```
Authorization: Bearer {YOUR_TOKEN_HERE}
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "layers": [
    {
      "id": 1,
      "name": "Parcelles",
      "type": "geojson",
      "visible": true,
      "data": {
        "type": "FeatureCollection",
        "features": []
      },
      "style": {
        "color": "#FF6B6B",
        "weight": 2,
        "opacity": 0.8,
        "fillColor": "#FF6B6B",
        "fillOpacity": 0.3
      }
    }
  ]
}
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Couches exportées avec succès",
  "exportedCount": 1,
  "timestamp": "2026-01-22T11:05:00Z"
}
```

---

### DELETE /api/layers/:id - Supprimer une couche

**URL:** `http://localhost:3000/api/layers/4`

**Method:** `DELETE`

**Headers:**
```
Authorization: Bearer {YOUR_TOKEN_HERE}
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Couche supprimée",
  "deletedId": 4
}
```

---

## 🔄 3. SYNCHRONISATION

### GET /api/sync/status - Statut du système

**URL:** `http://localhost:3000/api/sync/status`

**Method:** `GET`

**Headers:** (aucun requis)

**Expected Response (200):**
```json
{
  "success": true,
  "database": "connected",
  "version": "1.0.0",
  "server_time": "2026-01-22T11:10:00Z",
  "user_layers_count": 3,
  "storage_used_mb": 10.5
}
```

---

## 🧪 Scénario de Test Complet

Exécuter dans cet ordre pour tester tout le système:

### 1. Login
- POST `/api/auth/login` avec `operateur1` / `password`
- **Copier le token**

### 2. Récupérer les couches existantes
- GET `/api/layers` avec le token

### 3. Importer un nouveau fichier
- POST `/api/layers/upload` avec un fichier GeoJSON
- **Copier l'ID de la couche créée**

### 4. Modifier le style
- PUT `/api/layers/{ID}/style` avec nouvelles couleurs

### 5. Changer la visibilité
- PATCH `/api/layers/{ID}/visibility` avec `visible: false`

### 6. Sauvegarder les modifications
- POST `/api/layers/save` avec toutes les couches

### 7. Exporter vers BD
- POST `/api/layers/export` avec toutes les couches

### 8. Supprimer la couche de test
- DELETE `/api/layers/{ID}`

### 9. Vérifier le statut
- GET `/api/sync/status` (sans authentification)

### 10. Logout
- POST `/api/auth/logout` avec le token

---

## 💡 Variables Postman

Pour automatiser, créer des **variables d'environnement** dans Postman:

1. **Créer un nouvel environnement** "SigWeb Dev"
2. **Ajouter les variables:**

| Variable | Type | Value |
|----------|------|-------|
| `base_url` | string | `http://localhost:3000` |
| `token` | string | (vide) |
| `user_id` | number | (vide) |
| `layer_id` | number | (vide) |

3. **Utiliser dans les requêtes:**
   - URL: `{{base_url}}/api/layers`
   - Header: `Authorization: Bearer {{token}}`

4. **Mettre à jour après login:**
   ```javascript
   // Dans l'onglet "Tests" du POST login
   const response = pm.response.json();
   pm.environment.set("token", response.token);
   pm.environment.set("user_id", response.id);
   ```

---

## 📊 Erreurs Courantes et Solutions

| Erreur | Cause | Solution |
|--------|-------|----------|
| `401 Unauthorized` | Token manquant ou expiré | Relancer le login |
| `403 Forbidden` | Accès refusé | Vérifier que vous avez les droits |
| `404 Not Found` | Layer ID n'existe pas | Utiliser un ID valide |
| `413 Payload Too Large` | Fichier > 100MB | Réduire la taille du fichier |
| `CORS Error` | Frontend ≠ Backend URL | Vérifier FRONTEND_URL dans .env |
| `Connection Refused` | Backend n'est pas lancé | Démarrer avec `npm run dev` |

---

## 🎯 Endpoints Rapides

**Pour copier-coller rapidement:**

```
Login:
POST http://localhost:3000/api/auth/login

Get Layers:
GET http://localhost:3000/api/layers

Upload:
POST http://localhost:3000/api/layers/upload

Save:
POST http://localhost:3000/api/layers/save

Export:
POST http://localhost:3000/api/layers/export

Delete (remplacer ID):
DELETE http://localhost:3000/api/layers/ID

Sync Status:
GET http://localhost:3000/api/sync/status
```

---

## 📥 Import Collection Postman

**Pour importer automatiquement:**

1. Créer un fichier `SigWeb.postman_collection.json`
2. Copier ce contenu:

```json
{
  "info": {
    "name": "SigWeb API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Auth",
      "item": [
        {
          "name": "Login",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\"username\": \"operateur1\", \"password\": \"password\"}"
            },
            "url": {
              "raw": "{{base_url}}/api/auth/login",
              "host": ["{{base_url}}"],
              "path": ["api", "auth", "login"]
            }
          }
        }
      ]
    },
    {
      "name": "Layers",
      "item": [
        {
          "name": "Get All Layers",
          "request": {
            "method": "GET",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "url": {
              "raw": "{{base_url}}/api/layers",
              "host": ["{{base_url}}"],
              "path": ["api", "layers"]
            }
          }
        }
      ]
    },
    {
      "name": "Sync",
      "item": [
        {
          "name": "Status",
          "request": {
            "method": "GET",
            "url": {
              "raw": "{{base_url}}/api/sync/status",
              "host": ["{{base_url}}"],
              "path": ["api", "sync", "status"]
            }
          }
        }
      ]
    }
  ]
}
```

3. Dans Postman: File → Import → Coller le JSON

---

**Vous avez maintenant tous les tests pour valider votre API !** ✅

