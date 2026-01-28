# 🗺️ SigWeb - Système d'Information Géographique

**Une solution complète et production-ready pour la gestion de couches géographiques**

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Status](https://img.shields.io/badge/status-Production%20Ready-brightgreen)

---

## 🎯 Vue d'Ensemble

**SigWeb** est un système web complet de gestion de couches géographiques conçu pour les **cabinets d'experts géomètres**. Il permet:

- ✅ **Authentification sécurisée** avec JWT tokens
- ✅ **Import/Export** de fichiers géographiques (GeoJSON, SHP, DXF)
- ✅ **Gestion des couches** avec visibilité et suppression
- ✅ **Symbologie avancée** (couleurs, épaisseurs, opacité)
- ✅ **Persistance** en base de données MySQL
- ✅ **Historique complet** des modifications
- ✅ **Interface moderne** avec React + TailwindCSS

---

## 📁 Structure du Projet

```
SigWeb/
├── 📄 README.md (ce fichier)
├── 📊 sigweb_database.sql .............. Schéma MySQL complet
├── 🔧 sigweb-backend-server.js ........ Code backend Node.js/Express
├── 📚 Documentation/
│   ├── SIGWEB_API_BACKEND.md .......... API REST complète
│   ├── SIGWEB_INSTALLATION_GUIDE.md .. Guide d'installation
│   ├── SIGWEB_USER_MANAGEMENT.md .... Gestion des utilisateurs
│   ├── SIGWEB_IMPLEMENTATION_SUMMARY.md . Résumé et checklist
│   ├── SIGWEB_READY_TO_USE_CONFIG.md . Config prête à copier
│   ├── SIGWEB_POSTMAN_TESTS.md ...... Tests et exemples
│   └── README.md (ce fichier)

sigweb-backend/
├── server.js .......................... (à copier de sigweb-backend-server.js)
├── package.json
├── .env
└── node_modules/

sigweb-frontend/
├── src/
│   ├── App.jsx ....................... Interface React
│   ├── config.js ..................... Config API
│   ├── api.js ........................ Utilitaires API
│   ├── main.jsx
│   └── index.css
├── package.json
├── .env
├── tailwind.config.js
├── vite.config.js
└── node_modules/
```

---

## 🚀 Démarrage Rapide (15 minutes)

### Prérequis
- Node.js 16+
- MySQL 8.0+
- npm/yarn

### 1. Base de Données
```bash
mysql -u root -p < sigweb_database.sql
```

### 2. Backend
```bash
cd sigweb-backend
npm install
npm run dev
```
Serveur sur `http://localhost:3000`

### 3. Frontend
```bash
cd sigweb-frontend
npm install
npm run dev
```
App sur `http://localhost:5173`

### 4. Test Login
- Username: `operateur1`
- Password: `password`

---

## 📋 Fichiers Clés Expliqués

### 🗄️ `sigweb_database.sql` (600+ lignes)
**Schéma MySQL production-ready:**
- Tables normalisées pour utilisateurs, couches, styles
- Vues pour statistiques et rapports
- Procédures stockées pour opérations courantes
- Triggers pour validation des données
- Données d'exemple incluses
- Utilisateur applicatif sécurisé

**À faire:**
```bash
mysql -u root -p < sigweb_database.sql
```

### 🔧 `sigweb-backend-server.js` (700+ lignes)
**Backend Node.js/Express complet:**
- Authentification JWT
- 10 endpoints API testés
- Upload de fichiers avec Multer
- Gestion d'erreurs standardisée
- CORS configuré
- Pool de connexions MySQL

**À faire:**
1. Créer un dossier `sigweb-backend`
2. Copier le contenu du fichier dans `server.js`
3. `npm install express cors mysql2 jsonwebtoken bcryptjs multer dotenv`
4. Créer `.env` avec vos credentials
5. `npm run dev`

### 📚 Documentation
Consultez les fichiers `.md` pour:
- **API_BACKEND.md**: Tous les endpoints avec exemples
- **INSTALLATION_GUIDE.md**: Instructions détaillées par étape
- **USER_MANAGEMENT.md**: Gestion des comptes et sécurité
- **POSTMAN_TESTS.md**: Tests et validation
- **READY_TO_USE_CONFIG.md**: Configurations prêtes à copier

---

## 🎨 Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend React + Vite                     │
│  (App.jsx + TailwindCSS + Lucide Icons)                    │
│  • Page de connexion                                        │
│  • Gestion des couches                                      │
│  • Édition de symbologie                                    │
│  • Interface responsive                                     │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTP/JSON
                           │
        ┌──────────────────┴──────────────────┐
        │                                     │
        ▼                                     ▼
  ┌──────────────────┐            ┌──────────────────┐
  │ Express.js API   │            │ MySQL Database   │
  │ (Port 3000)      │            │ (Port 3306)      │
  │                  │            │                  │
  │ • Authentication │            │ • users          │
  │ • Layer CRUD     │            │ • layers         │
  │ • File Upload    │            │ • layer_styles   │
  │ • JWT Validation │            │ • layer_history  │
  │ • Error Handler  │            │ • user_sessions  │
  └──────────────────┘            └──────────────────┘
```

---

## 🔐 Sécurité

- ✅ **JWT Tokens** pour authentification stateless
- ✅ **Bcrypt Hashing** pour mots de passe (10 rounds)
- ✅ **CORS** limité au frontend
- ✅ **SQL Injection Protection** (prepared statements)
- ✅ **File Size Limits** (100 MB max)
- ✅ **Audit Trail** avec historique complet
- ✅ **Row-level Security** (isolation utilisateur)
- ✅ **Password Reset** avec hash sécurisé

---

## 📊 API Endpoints

### Authentification
| Méthode | Endpoint | Auth | Description |
|---------|----------|------|-------------|
| `POST` | `/api/auth/login` | ❌ | Connexion utilisateur |
| `POST` | `/api/auth/logout` | ✅ | Déconnexion |

### Couches
| Méthode | Endpoint | Auth | Description |
|---------|----------|------|-------------|
| `GET` | `/api/layers` | ✅ | Récupérer les couches |
| `POST` | `/api/layers/upload` | ✅ | Importer un fichier |
| `GET` | `/api/layers/import` | ✅ | Importer depuis BD |
| `POST` | `/api/layers/export` | ✅ | Exporter vers BD |
| `POST` | `/api/layers/save` | ✅ | Sauvegarder |
| `PUT` | `/api/layers/:id/style` | ✅ | Modifier le style |
| `PATCH` | `/api/layers/:id/visibility` | ✅ | Changer visibilité |
| `DELETE` | `/api/layers/:id` | ✅ | Supprimer |

### Synchronisation
| Méthode | Endpoint | Auth | Description |
|---------|----------|------|-------------|
| `GET` | `/api/sync/status` | ❌ | Statut système |

---

## 💾 Structure Base de Données

### Tables Principales
- **users** - Authentification (Admin, Opérateur, Visualiseur)
- **layers** - Couches géographiques importées
- **layer_styles** - Symbologie (couleur, épaisseur, opacité)
- **layer_history** - Audit trail des modifications
- **user_sessions** - Gestion des sessions JWT
- **bornage_data** - Données cadastrales optionnelles

### Vues
- `v_layers_complete` - Couches avec styles
- `v_user_layers` - Statistiques par utilisateur
- `v_stats_globales` - Statistiques globales

### Procédures Stockées
- `sp_create_user()` - Créer utilisateur
- `sp_insert_layer()` - Insérer couche
- `sp_update_layer_style()` - Modifier style
- `sp_delete_layer()` - Supprimer couche
- `sp_get_user_layers()` - Récupérer couches
- `sp_log_layer_action()` - Enregistrer action

---

## 🛠️ Technologies Utilisées

### Frontend
- **React 18** - Framework UI
- **Vite** - Build tool rapide
- **TailwindCSS** - Styling CSS
- **Lucide React** - Icons
- **JavaScript ES6+** - Modern JS

### Backend
- **Node.js** - Runtime JavaScript
- **Express.js** - Framework API REST
- **MySQL2/Promise** - Async MySQL
- **JWT** - Authentication tokens
- **Bcryptjs** - Password hashing
- **Multer** - File uploads
- **CORS** - Cross-origin requests

### Database
- **MySQL 8.0+** ou **MariaDB**
- Optimisé pour performance
- Backup et restore prêts

---

## 📈 Fonctionnalités

### ✅ Actuellement Implémentées
- [x] Authentification JWT
- [x] Gestion des couches (CRUD)
- [x] Import de fichiers GeoJSON/SHP/DXF
- [x] Édition de symbologie
- [x] Persistance en BD
- [x] Historique des modifications
- [x] Gestion des rôles utilisateur
- [x] API REST complète
- [x] Validation des données
- [x] Gestion d'erreurs

### 🎯 Prochaines Étapes
- [ ] Intégration Leaflet/MapBox (affichage cartographique)
- [ ] WebSockets pour synchronisation temps réel
- [ ] Partage de couches entre utilisateurs
- [ ] Export PDF/PNG
- [ ] Recherche et filtrage avancés
- [ ] 2FA (deux facteurs)
- [ ] Tests automatisés (Jest/Vitest)
- [ ] Documentation API Swagger
- [ ] Docker/Kubernetes
- [ ] Déploiement cloud

---

## 🧪 Tests & Validation

### Avec Postman
- 📄 Guide complet dans `SIGWEB_POSTMAN_TESTS.md`
- Exemples de requêtes/réponses
- Collection Postman JSON à importer
- Scénarios de test complets

### Avec curl
```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"operateur1","password":"password"}'

# Get layers
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3000/api/layers
```

### Test Frontend
1. Aller à `http://localhost:5173`
2. Se connecter avec `operateur1` / `password`
3. Importer un fichier GeoJSON
4. Modifier les styles
5. Sauvegarder les modifications

---

## 📖 Documentation Complète

### Pour Démarrer
1. Lire **INSTALLATION_GUIDE.md** (étapes par étape)
2. Suivre les 4 phases: MySQL → Backend → Frontend → Validation

### Pour Développer
1. **API_BACKEND.md** - Tous les endpoints
2. **READY_TO_USE_CONFIG.md** - Configurations prêtes
3. **CODE_EXAMPLES.md** - Snippets et patterns

### Pour Déployer
1. **INSTALLATION_GUIDE.md** section "Déploiement"
2. Préparer serveur (Ubuntu/CentOS)
3. Configurer SSL/HTTPS
4. Setup reverse proxy (Nginx)

### Pour Maintenir
1. **USER_MANAGEMENT.md** - Gestion des comptes
2. Scripts de backup MySQL
3. Monitoring et logs
4. Mise à jour dépendances

---

## 📦 Installation Complète

### Option 1: Installation Manuelle (Recommandée pour développement)
```bash
# 1. MySQL
mysql -u root -p < sigweb_database.sql

# 2. Backend
cd sigweb-backend
npm install
cp .env.example .env  # Éditer avec vos credentials
npm run dev

# 3. Frontend (nouveau terminal)
cd sigweb-frontend
npm install
npm run dev
```

### Option 2: Docker (Recommandé pour production)
```bash
docker-compose up
```
(À configurer)

---

## 🆘 Troubleshooting

### Backend refuse de démarrer
```bash
# Vérifier Node.js
node --version

# Vérifier les dépendances
npm install

# Vérifier .env
cat .env

# Tester la connexion MySQL
mysql -u sigweb_app -p sigweb_db
```

### Frontend ne se connecte pas au backend
```bash
# Vérifier VITE_API_URL dans .env
cat .env

# Vérifier que backend écoute sur 3000
lsof -i :3000

# Vérifier CORS dans server.js
```

### Base de données non trouvée
```bash
# Vérifier les bases
mysql -u root -p
SHOW DATABASES;
USE sigweb_db;
SHOW TABLES;
```

Voir **INSTALLATION_GUIDE.md** pour plus de solutions.

---

## 📝 License

MIT License - Libre d'utilisation et modification

---

## 👥 Support & Contribution

- 📧 Contact: support@sigweb.local
- 🐛 Bugs: Signaler via GitHub Issues
- 💡 Suggestions: Discuter dans Discussions
- 🤝 Contribution: Fork → Pull Request

---

## 📚 Ressources

### Documentation Officielle
- [Express.js Docs](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [TailwindCSS](https://tailwindcss.com/)
- [MySQL Docs](https://dev.mysql.com/doc/)

### Tutorials
- [JWT Auth with Express](https://jwt.io/introduction)
- [Leaflet Maps](https://leafletjs.com/)
- [GeoJSON Format](https://geojson.org/)

---

## 🎉 Prochaines Étapes

1. ✅ Lire **INSTALLATION_GUIDE.md**
2. ✅ Installer MySQL, Node.js, npm
3. ✅ Lancer les 3 commandes de démarrage
4. ✅ Tester avec Postman (voir **POSTMAN_TESTS.md**)
5. ✅ Ajouter la cartographie (Leaflet/MapBox)
6. ✅ Déployer en production

---

**Version**: 1.0.0
**Dernière mise à jour**: Janvier 2026
**Status**: ✅ Production Ready

