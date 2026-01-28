# 🚀 Quick Start - SigWeb

## ⚡ Démarrage Ultra-Rapide (2 minutes)

### 1️⃣ Vérifier les Prérequis
```bash
node --version        # v16+
npm --version         # v8+
mysql --version       # Pour MySQL
```

### 2️⃣ Installer les Dépendances
```bash
# Backend
cd sigweb-backend && npm install && cd ..

# Frontend
cd sigweb-frontend && npm install && cd ..
```

### 3️⃣ Démarrer (une seule commande!)

#### Option A : PowerShell (Windows) ⭐ Recommandé
```powershell
.\start-dev.ps1
```

#### Option B : Manuel (3 commandes)
```bash
# Terminal 1
cd sigweb-backend && npm run dev

# Terminal 2 (nouvelle fenêtre)
cd sigweb-frontend && npm run dev
```

### 4️⃣ Accéder à l'App
- Frontend: http://localhost:5173 (ou 5174 si port occupé)
- Backend: http://localhost:3001
- Status: http://localhost:3001/api/sync/status

---

## 📋 Checklist

- [x] Node.js/npm installés
- [x] MySQL en cours d'exécution
- [x] Repository cloné/téléchargé
- [x] Variables d'environnement `.env` présentes
- [x] Dépendances npm installées

---

## ❓ Problèmes Courants

| Problème | Solution |
|----------|----------|
| **Port déjà utilisé** | Normal, Vite utilise un port alternatif |
| **MySQL not found** | Démarrez le service MySQL |
| **Module not found** | Relancez `npm install` |
| **CORS error** | Vérifiez `FRONTEND_URL` dans `.env` backend |

---

## 📂 Structure Rapide

```
Template SIG/
├── sigweb-backend/       ← API (port 3001)
├── sigweb-frontend/      ← Interface (port 5173)
├── start-dev.ps1         ← Script démarrage
├── README.md             ← Documentation
└── DEVELOPMENT_SETUP.md  ← Guide complet
```

---

## 🔗 Liens Utiles

- [README Complet](./README.md)
- [Guide Détaillé](./DEVELOPMENT_SETUP.md)
- [Résumé Restructuration](./RESTRUCTURE_SUMMARY.md)

---

**État:** ✅ **PRÊT À DÉMARRER**

Exécutez `.\start-dev.ps1` et accédez à http://localhost:5173 !

