# 🔐 Gestion des Utilisateurs et Mots de Passe - SigWeb

## 👥 Créer un Nouvel Utilisateur

### Via SQL Direct (Développement)

```sql
-- Générer un hash de mot de passe avec bcrypt
-- Utiliser: https://bcrypt-generator.com/
-- ou via terminal Node.js

-- Insérer un nouvel utilisateur
INSERT INTO users (username, password_hash, email, full_name, role, is_active) VALUES
('nouvel_operateur', '$2y$10$YOUR_BCRYPT_HASH_HERE', 'operateur@sigweb.local', 'Nouvel Opérateur', 'Opérateur', TRUE);
```

### Via Procédure Stockée (Backend)

**SQL:**
```sql
CALL sp_create_user(
  'nouvel_operateur',
  '$2y$10$YOUR_BCRYPT_HASH_HERE',
  'operateur@sigweb.local',
  'Nouvel Opérateur',
  'Opérateur'
);
```

### Via API (Une fois le backend démarré)

À implémenter : créer un endpoint `POST /api/users` avec permissions admin :

```javascript
// À ajouter dans server.js
app.post('/api/users', authenticateToken, async (req, res) => {
  // Vérifier que l'utilisateur est admin
  if (req.user.role !== 'Admin') {
    return res.status(403).json({ error: 'Accès refusé' });
  }

  const { username, password, email, full_name, role } = req.body;
  
  // Hash le mot de passe avec bcrypt
  const bcrypt = require('bcryptjs');
  const hashedPassword = await bcrypt.hash(password, 10);
  
  const connection = await pool.getConnection();
  
  try {
    const [result] = await connection.query(
      `INSERT INTO users (username, password_hash, email, full_name, role)
       VALUES (?, ?, ?, ?, ?)`,
      [username, hashedPassword, email, full_name, role]
    );
    
    res.status(201).json({
      success: true,
      userId: result.insertId,
      message: 'Utilisateur créé avec succès'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  } finally {
    connection.release();
  }
});
```

---

## 🔑 Générer un Bcrypt Hash

### Option 1: Online Tool (Rapide)
1. Aller sur https://bcrypt-generator.com/
2. Entrer le mot de passe
3. Générer le hash
4. Copier le hash dans la BD

### Option 2: Node.js Terminal

```bash
node -e "
const bcrypt = require('bcryptjs');
const password = 'votre_mot_de_passe';
bcrypt.hash(password, 10, (err, hash) => {
  if (err) throw err;
  console.log('Hash:', hash);
});
"
```

### Option 3: Script Node.js

**Fichier: `hash-password.js`**
```javascript
const bcrypt = require('bcryptjs');

const password = process.argv[2] || 'password';

bcrypt.hash(password, 10, (err, hash) => {
  if (err) {
    console.error('Erreur:', err);
    process.exit(1);
  }
  console.log(`\nMot de passe: ${password}`);
  console.log(`Hash bcrypt:\n${hash}\n`);
});
```

**Utilisation:**
```bash
node hash-password.js "monmotdepasse123"
```

---

## 👤 Utilisateurs de Test par Défaut

Créés lors de l'installation (voir `sigweb_database.sql`):

| Username | Password | Rôle | Email |
|----------|----------|------|-------|
| `admin` | - | Admin | admin@sigweb.local |
| `operateur1` | - | Opérateur | op1@sigweb.local |
| `operateur2` | - | Opérateur | op2@sigweb.local |
| `visualiseur1` | - | Visualiseur | viz@sigweb.local |

**⚠️ Attention**: Les mots de passe sont des hashs. Pour se connecter avec les identifiants réels, il faut créer de nouveaux utilisateurs.

---

## 🔐 Rôles et Permissions

### Admin
- ✅ Créer/éditer/supprimer tous les utilisateurs
- ✅ Accéder à tous les calques
- ✅ Voir les statistiques globales
- ✅ Gérer les paramètres système

### Opérateur
- ✅ Importer/exporter des calques
- ✅ Modifier les calques personnels
- ✅ Voir ses propres calques
- ❌ Accéder aux calques d'autres utilisateurs

### Visualiseur
- ✅ Voir les calques partagés
- ❌ Importer/exporter
- ❌ Modifier les calques
- ❌ Supprimer les calques

---

## 🔄 Réinitialiser un Mot de Passe

### Via SQL

```sql
-- Générer un nouveau hash
-- Exemple: "newpassword123" => $2y$10$...

UPDATE users 
SET password_hash = '$2y$10$NEW_HASH_HERE'
WHERE username = 'operateur1';
```

### Endpoint API (À implémenter)

```javascript
// POST /api/users/:id/reset-password
app.post('/api/users/:id/reset-password', authenticateToken, async (req, res) => {
  const { newPassword } = req.body;
  
  // Vérifier que c'est l'utilisateur lui-même ou un admin
  if (req.user.id !== parseInt(req.params.id) && req.user.role !== 'Admin') {
    return res.status(403).json({ error: 'Accès refusé' });
  }

  const bcrypt = require('bcryptjs');
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  const connection = await pool.getConnection();
  
  await connection.query(
    'UPDATE users SET password_hash = ? WHERE id = ?',
    [hashedPassword, req.params.id]
  );
  
  connection.release();

  res.json({ success: true, message: 'Mot de passe réinitialisé' });
});
```

---

## 📊 Voir les Utilisateurs

### Via SQL

```sql
-- Tous les utilisateurs
SELECT id, username, email, full_name, role, is_active, created_at, last_login
FROM users
ORDER BY created_at DESC;

-- Utilisateurs actifs
SELECT * FROM users WHERE is_active = TRUE;

-- Statistiques par rôle
SELECT role, COUNT(*) as total
FROM users
GROUP BY role;

-- Dernières connexions
SELECT username, role, last_login
FROM users
WHERE is_active = TRUE
ORDER BY last_login DESC;
```

### Via Vue MySQL

```sql
-- Vue complète des utilisateurs avec stats
CREATE VIEW v_users_stats AS
SELECT 
    u.id,
    u.username,
    u.full_name,
    u.role,
    u.email,
    u.is_active,
    u.created_at,
    u.last_login,
    COUNT(l.id) AS total_layers,
    SUM(l.file_size) / (1024*1024) AS storage_mb
FROM users u
LEFT JOIN layers l ON u.id = l.user_id
GROUP BY u.id
ORDER BY u.created_at DESC;

-- Utilisation
SELECT * FROM v_users_stats;
```

---

## 🚪 Session et Authentification

### Voir les Sessions Actives

```sql
-- Sessions actives
SELECT 
    us.id,
    u.username,
    us.ip_address,
    us.created_at,
    us.expires_at,
    us.is_active
FROM user_sessions us
JOIN users u ON us.user_id = u.id
WHERE us.is_active = TRUE
ORDER BY us.created_at DESC;

-- Déconnexion forcée d'un utilisateur
UPDATE user_sessions 
SET is_active = FALSE 
WHERE user_id = ? AND expires_at > NOW();
```

---

## 🔒 Bonnes Pratiques de Sécurité

### ✅ À Faire
1. **Hasher les mots de passe** avec bcrypt
2. **Utiliser HTTPS** en production
3. **Valider les inputs** côté serveur
4. **Limiter les tentatives de connexion**
5. **Enregistrer les connexions** dans l'historique
6. **Expirer les sessions** après 24h
7. **Exiger mots de passe forts** (12+ caractères)
8. **2FA** (optionnel mais recommandé)

### ❌ À Éviter
1. ❌ Stocker des mots de passe en clair
2. ❌ Envoyer des tokens dans l'URL
3. ❌ Partager les mots de passe par email
4. ❌ Laisser les tokens sans expiration
5. ❌ Accepter les uploads sans validation

---

## 📝 Exemples de Scripts

### Script: Créer un utilisateur

**Fichier: `create-user.js`**
```javascript
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const pool = mysql.createPool({
  host: 'localhost',
  user: 'sigweb_app',
  password: 'sigweb_password_secure_123',
  database: 'sigweb_db'
});

async function createUser() {
  const username = await question('Username: ');
  const email = await question('Email: ');
  const fullName = await question('Nom complet: ');
  const password = await question('Mot de passe: ');
  const role = await question('Rôle (Admin/Opérateur/Visualiseur): ');

  const hashedPassword = await bcrypt.hash(password, 10);

  const connection = await pool.getConnection();
  
  try {
    const [result] = await connection.query(
      'INSERT INTO users (username, password_hash, email, full_name, role) VALUES (?, ?, ?, ?, ?)',
      [username, hashedPassword, email, fullName, role]
    );
    
    console.log(`\n✅ Utilisateur créé avec l'ID: ${result.insertId}`);
  } catch (error) {
    console.error('❌ Erreur:', error.message);
  } finally {
    connection.release();
    rl.close();
  }
}

function question(prompt) {
  return new Promise(resolve => {
    rl.question(prompt, resolve);
  });
}

createUser();
```

**Utilisation:**
```bash
node create-user.js
```

---

## 🔧 Maintenance

### Nettoyer les Sessions Expirées

```sql
-- Supprimer les sessions expirées
DELETE FROM user_sessions 
WHERE expires_at < NOW();

-- Désactiver les comptes inactifs depuis 6 mois
UPDATE users 
SET is_active = FALSE
WHERE last_login < DATE_SUB(NOW(), INTERVAL 6 MONTH);
```

### Sauvegarder la Base de Données

```bash
# Dump MySQL
mysqldump -u sigweb_app -p sigweb_db > backup_sigweb_$(date +%Y%m%d).sql

# Restaurer depuis un backup
mysql -u sigweb_app -p sigweb_db < backup_sigweb_20260122.sql
```

---

**Version**: 1.0.0
**Dernière mise à jour**: Janvier 2026
