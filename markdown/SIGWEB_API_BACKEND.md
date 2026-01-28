# 📋 Architecture Backend - SigWeb API

## 🎯 Points d'Intégration Frontend-Backend

Le frontend React communique avec ces 4 groupes d'endpoints :

---

## 1️⃣ AUTHENTIFICATION

### 🔐 POST /api/auth/login
**Connexion utilisateur**

**Request:**
```json
{
  "username": "operateur1",
  "password": "password123"
}
```

**Response (200 OK):**
```json
{
  "id": 2,
  "username": "operateur1",
  "email": "op1@sigweb.local",
  "full_name": "Opérateur 1",
  "role": "Opérateur",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expires_in": 86400
}
```

**DB Query:**
```sql
SELECT id, username, email, full_name, role, password_hash
FROM users 
WHERE username = ? AND is_active = TRUE;
```

---

### 🚪 POST /api/auth/logout
**Déconnexion (invalider token)**

**Request:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Déconnexion réussie"
}
```

**DB Action:**
```sql
UPDATE user_sessions 
SET is_active = FALSE, expires_at = NOW()
WHERE token = ? AND user_id = ?;
```

---

## 2️⃣ GESTION DES COUCHES

### 📂 GET /api/layers
**Récupérer les couches de l'utilisateur**

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Parcelles ABOMEY-CALAVI",
      "type": "GeoJSON",
      "visible": true,
      "data": { "type": "FeatureCollection", "features": [...] },
      "style": {
        "color": "#FF6B6B",
        "weight": 2,
        "opacity": 0.8,
        "fillOpacity": 0.3
      },
      "metadata": {
        "uploadDate": "2026-01-22T10:30:00Z",
        "size": 245600,
        "features": 150
      }
    }
  ],
  "count": 3
}
```

**DB Query:**
```sql
CALL sp_get_user_layers(?user_id);
```

---

### ⬆️ POST /api/layers/upload
**Importer des fichiers (GeoJSON, SHP, DXF)**

**Request (multipart/form-data):**
```
file: <binary file content>
name: "Parcelles ABOMEY-CALAVI"
description: "Couche de parcelles"
```

**Response (201 Created):**
```json
{
  "success": true,
  "layer": {
    "id": 4,
    "name": "Parcelles ABOMEY-CALAVI",
    "type": "geojson",
    "visible": true,
    "uploadDate": "2026-01-22T10:45:00Z",
    "fileSize": 245600,
    "features": 150
  }
}
```

**DB Actions:**
```sql
INSERT INTO layers (user_id, name, layer_type, geom_data, feature_count, file_size, source_filename)
VALUES (?, ?, ?, ?, ?, ?, ?);

INSERT INTO layer_styles (layer_id) VALUES (LAST_INSERT_ID());

CALL sp_log_layer_action(?, ?, 'created', 'Fichier importé');
```

---

### 📥 GET /api/layers/import
**Importer depuis la base de données**

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Parcelles ABOMEY-CALAVI",
      "type": "GeoJSON",
      "visible": true,
      "data": { "type": "FeatureCollection", "features": [...] },
      "style": {
        "color": "#FF6B6B",
        "weight": 2,
        "opacity": 0.8,
        "fillOpacity": 0.3
      },
      "metadata": {
        "uploadDate": "2026-01-22T10:30:00Z",
        "size": 245600,
        "features": 150
      }
    }
  ],
  "message": "Couches importées avec succès"
}
```

**DB Query:**
```sql
SELECT l.*, ls.* FROM v_layers_complete l
WHERE l.user_id = ? 
ORDER BY l.uploaded_at DESC;
```

---

### 📤 POST /api/layers/export
**Exporter vers la base de données**

**Request:**
```json
{
  "layers": [
    {
      "id": 1,
      "name": "Parcelles",
      "type": "GeoJSON",
      "visible": true,
      "data": { "type": "FeatureCollection", "features": [...] },
      "style": {
        "color": "#FF6B6B",
        "weight": 2,
        "opacity": 0.8,
        "fillOpacity": 0.3
      }
    }
  ]
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Couches exportées avec succès",
  "exportedCount": 1,
  "timestamp": "2026-01-22T10:50:00Z"
}
```

**DB Actions:**
```sql
UPDATE layers 
SET geom_data = ?, updated_at = NOW()
WHERE id = ? AND user_id = ?;

UPDATE layer_styles 
SET stroke_color = ?, stroke_weight = ?, stroke_opacity = ?,
    fill_color = ?, fill_opacity = ?
WHERE layer_id = ?;

CALL sp_log_layer_action(?, ?, 'exported', 'Couche exportée');
```

---

### 💾 POST /api/layers/save
**Sauvegarder les modifications (couches + styles)**

**Request:**
```json
{
  "layers": [
    {
      "id": 1,
      "name": "Parcelles ABOMEY-CALAVI",
      "visible": true,
      "style": {
        "color": "#FF6B6B",
        "weight": 3,
        "opacity": 0.9,
        "fillOpacity": 0.4
      }
    }
  ]
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Modifications sauvegardées",
  "savedCount": 1
}
```

**DB Actions:**
```sql
-- Mettre à jour la visibilité
UPDATE layers 
SET is_visible = ? 
WHERE id = ? AND user_id = ?;

-- Mettre à jour le style
CALL sp_update_layer_style(?, ?, ?, ?, ?, ?);

-- Enregistrer dans l'historique
CALL sp_log_layer_action(?, ?, 'updated', 'Modifications sauvegardées');
```

---

### 🎨 PUT /api/layers/:id/style
**Mettre à jour le style d'une couche**

**Request:**
```json
{
  "stroke_color": "#FF6B6B",
  "stroke_weight": 3,
  "stroke_opacity": 0.9,
  "fill_color": "#FF6B6B",
  "fill_opacity": 0.4
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Style mis à jour",
  "layer_id": 1
}
```

**DB Action:**
```sql
CALL sp_update_layer_style(?, ?, ?, ?, ?, ?);
```

---

### 👁️ PATCH /api/layers/:id/visibility
**Basculer la visibilité d'une couche**

**Request:**
```json
{
  "visible": false
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "layer_id": 1,
  "visible": false
}
```

**DB Action:**
```sql
UPDATE layers 
SET is_visible = ? 
WHERE id = ? AND user_id = ?;
```

---

### ❌ DELETE /api/layers/:id
**Supprimer une couche**

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Couche supprimée",
  "deletedId": 1
}
```

**DB Action:**
```sql
CALL sp_delete_layer(?, ?user_id);
```

---

## 3️⃣ SYNCHRONISATION & ÉTAT

### 🔄 GET /api/sync/status
**Statut de synchronisation du système**

**Response (200 OK):**
```json
{
  "database": "connected",
  "version": "1.0.0",
  "server_time": "2026-01-22T10:55:00Z",
  "user_layers_count": 3,
  "storage_used_mb": 10.5
}
```

---

## 4️⃣ GESTION DES ERREURS

Tous les endpoints utilisent ces codes HTTP :

| Code | Signification | Exemple |
|------|---------------|---------|
| **200** | Succès | Données récupérées/mises à jour |
| **201** | Créé | Couche importée |
| **400** | Requête invalide | Données manquantes |
| **401** | Non authentifié | Token expiré/invalide |
| **403** | Accès refusé | Pas le droit sur cette couche |
| **404** | Non trouvé | Layer ID inexistant |
| **409** | Conflit | Nom de couche déjà existant |
| **413** | Fichier trop volumineux | > 100MB |
| **500** | Erreur serveur | Database error |

**Format d'erreur standard:**
```json
{
  "success": false,
  "error": "Layer not found",
  "code": "LAYER_NOT_FOUND",
  "details": "Le calque avec l'ID 999 n'existe pas",
  "timestamp": "2026-01-22T10:55:00Z"
}
```

---

## 🔌 Configuration Frontend

**Créer `src/config.js` :**
```javascript
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  API_VERSION: 'v1',
  TIMEOUT: 30000,
  
  // Endpoints
  endpoints: {
    AUTH: '/api/auth',
    LAYERS: '/api/layers',
    SYNC: '/api/sync'
  }
};

export const API_ENDPOINTS = {
  // Auth
  LOGIN: `${API_CONFIG.endpoints.AUTH}/login`,
  LOGOUT: `${API_CONFIG.endpoints.AUTH}/logout`,
  
  // Layers
  GET_LAYERS: `${API_CONFIG.endpoints.LAYERS}`,
  UPLOAD_FILES: `${API_CONFIG.endpoints.LAYERS}/upload`,
  IMPORT_FROM_DB: `${API_CONFIG.endpoints.LAYERS}/import`,
  EXPORT_TO_DB: `${API_CONFIG.endpoints.LAYERS}/export`,
  SAVE_LAYERS: `${API_CONFIG.endpoints.LAYERS}/save`,
  
  // Sync
  SYNC_STATUS: `${API_CONFIG.endpoints.SYNC}/status`
};
```

**Créer `.env` :**
```
VITE_API_URL=http://localhost:3000
```

---

## 📚 Utilisation dans App.jsx

```javascript
import { API_ENDPOINTS } from './config';

// Exemple: Récupérer les couches
const handleDbImport = async () => {
  try {
    const response = await fetch(API_ENDPOINTS.GET_LAYERS, {
      headers: {
        'Authorization': `Bearer ${user.token}`,
        'Content-Type': 'application/json'
      }
    });
    
    const data = await response.json();
    if (data.data) {
      setLayers(prev => [...prev, ...data.data]);
    }
  } catch (error) {
    console.error('Erreur:', error);
  }
};
```

---

## 🚀 Prochaines étapes

1. **Backend Node.js/Express à créer** avec ces endpoints
2. **Authentification JWT** pour sécuriser les requêtes
3. **Upload de fichiers** (multer) avec parsing GeoJSON/SHP
4. **WebSockets** (optionnel) pour synchronisation temps réel
5. **Intégration Leaflet/MapBox** pour la visualisation cartographique

