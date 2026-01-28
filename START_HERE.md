# 🎯 START HERE - SigWeb Frontend/Backend Setup

Bienvenue dans **SigWeb** ! Voici votre guide pour commencer.

## ⚡ Les 5 Prochaines Étapes (5 minutes)

### 1️⃣ Lire le bon fichier
```
Vous êtes pressé ? → QUICK_START.md (2 min)
Vous voulez tout comprendre ? → README.md (10 min)
Vous avez des problèmes ? → DEVELOPMENT_SETUP.md (troubleshooting)
Vous voulez les détails ? → RESTRUCTURE_SUMMARY.md
```

### 2️⃣ Vérifier les Prérequis
```bash
node --version    # v16 ou plus
npm --version     # v8 ou plus
```

### 3️⃣ Installer les Dépendances
```bash
# Auto (si npm existe)
cd sigweb-backend && npm install && cd ..
cd sigweb-frontend && npm install && cd ..
```

### 4️⃣ Démarrer l'Application
```powershell
# Windows (meilleur)
.\start-dev.ps1

# Ou manuel
cd sigweb-backend && npm run dev
# Nouveau terminal
cd sigweb-frontend && npm run dev
```

### 5️⃣ Accéder à l'App
- Frontend: **http://localhost:5173**
- Backend: **http://localhost:3001**

---

## 📚 Lire la Documentation

| Fichier | But | Temps |
|---------|-----|-------|
| **QUICK_START.md** ⭐ | Démarrer vite | 2 min |
| **README.md** | Vue d'ensemble | 10 min |
| **DEVELOPMENT_SETUP.md** | Guide complet | 20 min |
| **RESTRUCTURE_SUMMARY.md** | Qu'est-ce qui a changé | 10 min |
| **FILES_MODIFIED.md** | Liste des changements | 5 min |

---

## ✅ Checklist

- [ ] Node.js/npm installé
- [ ] Dépendances npm installées
- [ ] Variables d'environnement `.env` en place
- [ ] Backend démarré (`npm run dev`)
- [ ] Frontend démarré (`npm run dev`)
- [ ] Application accessible (http://localhost:5173)

---

## 🎨 Tech Stack

| Partie | Technology | Version |
|--------|-----------|---------|
| Frontend | React + TypeScript | Latest |
| Build Tool | Vite | 4.5+ |
| Backend | Express.js | 4.18+ |
| Database | MySQL | 5.7+ |
| Auth | JWT | - |

---

## 🚀 Architecture Rapide

```
┌─────────────────────────────────────────────────────────┐
│                     Your Browser                        │
│               http://localhost:5173                     │
└──────────────────────┬──────────────────────────────────┘
                       │ HTTP/CORS
                       ↓
┌──────────────────────────────────────────────────────────┐
│              Frontend (React + Vite)                     │
│  • Components, Services, Types                          │
│  • Axios API Client with JWT                            │
│  • Vite HMR enabled                                      │
└──────────────────────┬──────────────────────────────────┘
                       │ (Vite Proxy)
                       ↓
┌──────────────────────────────────────────────────────────┐
│              Backend (Express.js)                        │
│               http://localhost:3001                      │
│  • REST API endpoints                                    │
│  • JWT authentication                                    │
│  • Database integration                                  │
└──────────────────────┬──────────────────────────────────┘
                       │ SQL
                       ↓
┌──────────────────────────────────────────────────────────┐
│               MySQL Database                             │
│                  sigweb_db                               │
└──────────────────────────────────────────────────────────┘
```

---

## 📍 Structure des Dossiers

```
Template SIG/                          ← Vous êtes ici
│
├── sigweb-backend/                   ← API (Express)
│   ├── server.js                     ← Routes, DB, Auth
│   ├── package.json
│   ├── .env
│   └── node_modules/
│
├── sigweb-frontend/                  ← UI (React)
│   ├── src/
│   │   ├── components/               ← React components
│   │   ├── services/                 ← API calls
│   │   ├── types/                    ← TypeScript types
│   │   └── main.tsx                  ← App entry
│   ├── vite.config.ts                ← Aliases configured!
│   ├── tsconfig.json
│   ├── .env.local
│   └── node_modules/
│
├── QUICK_START.md                    ← ⭐ START HERE
├── README.md                         ← Full docs
├── DEVELOPMENT_SETUP.md              ← Detailed guide
├── RESTRUCTURE_SUMMARY.md            ← What changed
└── start-dev.ps1                     ← Auto-start script
```

---

## 🔗 Important Ports & URLs

| Service | URL | Status |
|---------|-----|--------|
| Frontend | http://localhost:5173 | ✅ Ready |
| Backend | http://localhost:3001 | ✅ Ready |
| API Status | http://localhost:3001/api/sync/status | ✅ Ready |

---

## ❓ Common Questions

**Q: Le port 5173 est occupé?**
A: C'est OK! Vite utilisera 5174, c'est automatique.

**Q: Comment arrêter les serveurs?**
A: Appuyez sur `Ctrl+C` dans chaque terminal.

**Q: Comment voir les logs?**
A: Les logs apparaissent dans le terminal.

**Q: Comment déboguer le frontend?**
A: Ouvrez les DevTools du navigateur (`F12`).

**Q: Comment déboguer le backend?**
A: Les logs Express s'affichent dans le terminal.

---

## 🚀 Next Steps

### 1. Commencer à développer
- Modifiez les fichiers dans `src/`
- Le frontend rechargera automatiquement (HMR)
- Le backend rechargera avec nodemon

### 2. Créer des composants
```typescript
// src/components/MyComponent.tsx
import React from 'react'

export default function MyComponent() {
  return <div>Hello World</div>
}
```

### 3. Appeler l'API
```typescript
// src/services/myService.ts
import { apiClient } from './apiClient'

export async function myFunction() {
  const response = await apiClient.get('/my-endpoint')
  return response.data
}
```

### 4. Ajouter des types
```typescript
// src/types/my.ts
export interface MyType {
  id: number
  name: string
}
```

---

## 📖 Learn More

- [Vite Documentation](https://vitejs.dev/)
- [React Documentation](https://react.dev/)
- [Express.js Guide](https://expressjs.com/)
- [TypeScript Handbook](https://www.typescriptlang.org/)

---

## ⚠️ Troubleshooting Quick Links

| Issue | See |
|-------|-----|
| Import errors | DEVELOPMENT_SETUP.md → Troubleshooting |
| CORS errors | DEVELOPMENT_SETUP.md → Troubleshooting |
| Cannot connect to API | DEVELOPMENT_SETUP.md → Troubleshooting |
| MySQL errors | DEVELOPMENT_SETUP.md → Troubleshooting |
| Port conflicts | QUICK_START.md → Common Issues |

---

## 🎉 You're All Set!

Everything is configured and ready. Just run:

```powershell
.\start-dev.ps1
```

Then open your browser to **http://localhost:5173** and start coding! 🚀

---

**Questions?** Check the documentation files mentioned above.

**Happy coding!** 💻
