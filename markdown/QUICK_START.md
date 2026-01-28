# 🚀 DÉMARRAGE RAPIDE - SigWeb en 15 Minutes

**Guide ultra-compact pour démarrer immédiatement**

---

## 📋 Prérequis (à installer au préalable)

```
✅ Node.js 16+ (vérifier: node --version)
✅ npm 8+ (vérifier: npm --version)
✅ MySQL 8.0+ (vérifier: mysql --version)
✅ Git (optionnel)
```

---

## ⚡ Étape 1: Base de Données (3 minutes)

```bash
# Ouvrir MySQL
mysql -u root -p

# Dans MySQL console:
source sigweb_database.sql;

# Vérifier
USE sigweb_db;
SHOW TABLES;
SELECT * FROM users LIMIT 1;

# Quitter
exit;
```

**✅ Résultat**: 7 tables créées + données d'exemple

---

## ⚡ Étape 2: Backend (5 minutes)

```bash
# Créer le dossier
mkdir sigweb-backend
cd sigweb-backend

# Initialiser Node
npm init -y

# Installer les dépendances
npm install express cors mysql2 jsonwebtoken bcryptjs multer dotenv

# Créer les fichiers
touch server.js
touch .env

# Copier le contenu de sigweb-backend-server.js dans server.js

# Créer .env
cat > .env << 'EOF'
PORT=3000
NODE_ENV=development
DB_HOST=localhost
DB_USER=sigweb_app
DB_PASSWORD=sigweb_password_secure_123
DB_NAME=sigweb_db
JWT_SECRET=your-secret-key-here
FRONTEND_URL=http://localhost:5173
EOF

# Lancer le serveur
npm start

# OU pour développement avec rechargement automatique
npm install -g nodemon
nodemon server.js
```

**✅ Résultat**: Backend écoute sur `http://localhost:3000`

---

## ⚡ Étape 3: Frontend (5 minutes)

**Dans un nouveau terminal:**

```bash
# Créer le projet Vite
npm create vite@latest sigweb-frontend -- --template react

# Aller dans le dossier
cd sigweb-frontend

# Installer les dépendances
npm install

# Installer TailwindCSS
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# Installer les icônes
npm install lucide-react

# Créer le fichier .env
cat > .env << 'EOF'
VITE_API_URL=http://localhost:3000
VITE_DEBUG=true
EOF

# Modifier src/index.css (ajouter au début)
cat > src/index.css << 'EOF'
@tailwind base;
@tailwind components;
@tailwind utilities;
EOF

# Copier App.jsx depuis le code React fourni
# Créer src/config.js et src/api.js (voir READY_TO_USE_CONFIG.md)

# Lancer le frontend
npm run dev
```

**✅ Résultat**: Frontend sur `http://localhost:5173`

---

## ⚡ Étape 4: Test de Login (2 minutes)

1. Ouvrir **http://localhost:5173**
2. Entrer les identifiants:
   - **Username**: `operateur1`
   - **Password**: `password`
3. Cliquer "Se connecter"

**✅ Résultat**: Vous êtes connecté!

---

## 📁 Structure Finale

```
sigweb-project/
├── sigweb_database.sql
├── sigweb-backend-server.js
├── 
├── sigweb-backend/
│   ├── server.js
│   ├── package.json
│   ├── .env
│   └── node_modules/
│
└── sigweb-frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── config.js
    │   ├── api.js
    │   └── ...
    ├── package.json
    ├── .env
    └── node_modules/
```

---

## 🧪 Tester Rapidement

### Avec Postman

```
1. Télécharger Postman: https://www.postman.com/downloads/
2. Créer une nouvelle requête POST
3. URL: http://localhost:3000/api/auth/login
4. Body (JSON):
{
  "username": "operateur1",
  "password": "password"
}
5. Cliquer Send
```

**Résultat attendu**:
```json
{
  "success": true,
  "username": "operateur1",
  "token": "eyJhbGc...",
  "expires_in": 86400
}
```

### Avec curl

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"operateur1","password":"password"}'
```

---

## 🎯 Étapes Suivantes

1. ✅ **Importer un fichier GeoJSON**
   - Créer un test.geojson:
   ```json
   {
     "type": "FeatureCollection",
     "features": [
       {
         "type": "Feature",
         "properties": {"id": 1},
         "geometry": {"type": "Point", "coordinates": [2.3522, 48.8566]}
       }
     ]
   }
   ```
   - Cliquer "Importer Fichiers" dans le frontend
   - Sélectionner le fichier

2. ✅ **Modifier les styles**
   - Sélectionner la couche importée
   - Aller à l'onglet "Symbologie"
   - Changer couleur, opacité, épaisseur
   - Cliquer "Sauvegarder"

3. ✅ **Ajouter une cartographie**
   - Installer Leaflet: `npm install leaflet`
   - Afficher les GeoJSON sur la carte

---

## ❓ Problèmes Courants

### Port 3000 ou 5173 déjà utilisé

```bash
# Trouver le processus
lsof -i :3000

# Terminer le processus
kill -9 <PID>

# Ou utiliser un autre port dans .env
PORT=3001
VITE_API_URL=http://localhost:3001
```

### Erreur: "Cannot find module 'express'"

```bash
cd sigweb-backend
npm install
```

### Erreur MySQL: "Access denied"

```bash
# Vérifier les credentials dans .env
# Défaut:
# DB_USER=sigweb_app
# DB_PASSWORD=sigweb_password_secure_123
```

### Erreur CORS

- Vérifier que backend écoute sur `http://localhost:3000`
- Vérifier que frontend est sur `http://localhost:5173`
- Vérifier `FRONTEND_URL` dans .env backend

---

## 📊 Checklist de Validation

- [ ] MySQL démarré
- [ ] Base `sigweb_db` créée
- [ ] Backend lancé sur port 3000
- [ ] Frontend lancé sur port 5173
- [ ] Login réussie sur http://localhost:5173
- [ ] Requête POST /api/auth/login répond
- [ ] Fichier GeoJSON importable
- [ ] Styles modifiables
- [ ] Sauvegarder fonctionne

---

## 🔗 Fichiers Importants

| Fichier | Raison | Quand |
|---------|--------|-------|
| `sigweb_database.sql` | Créer la BD | Étape 1 |
| `sigweb-backend-server.js` | Code backend | Étape 2 |
| `README.md` | Vue d'ensemble | Avant tout |
| `INSTALLATION_GUIDE.md` | Instructions détaillées | En cas de problème |
| `SIGWEB_API_BACKEND.md` | Spec API | Développement |
| `SIGWEB_POSTMAN_TESTS.md` | Tests | Validation |

---

## 💡 Astuces Utiles

### Hot Reload Frontend
```bash
# Déjà configuré avec Vite
# Les changements se rechargent automatiquement
```

### Hot Reload Backend
```bash
# Installer nodemon globalement
npm install -g nodemon

# Lancer avec
nodemon server.js
```

### Voir les logs MySQL
```bash
# Dans MySQL
SET GLOBAL general_log = 'ON';
SELECT * FROM mysql.general_log;
SET GLOBAL general_log = 'OFF';
```

### Réinitialiser la BD
```bash
mysql -u root -p
DROP DATABASE sigweb_db;
source sigweb_database.sql;
```

---

## 🎯 Prochaines Étapes

1. **Lire README.md** (pour bien comprendre)
2. **Lire INSTALLATION_GUIDE.md** (pour les détails)
3. **Consulter SIGWEB_API_BACKEND.md** (pour développer)
4. **Intégrer Leaflet** (pour la cartographie)
5. **Déployer** (voir INSTALLATION_GUIDE.md)

---

## 📞 Besoin d'Aide?

- **Installation**: Voir `INSTALLATION_GUIDE.md`
- **API**: Voir `SIGWEB_API_BACKEND.md`
- **Tests**: Voir `SIGWEB_POSTMAN_TESTS.md`
- **Sécurité**: Voir `USER_MANAGEMENT.md`
- **Config**: Voir `READY_TO_USE_CONFIG.md`

---

**Vous êtes prêt ! 🚀**

Lancez les 3 commandes et vous avez un système SIG fonctionnel !

---

**Version**: 1.0.0
**Durée**: ~15 minutes
**Status**: ✅ Ready to Go

