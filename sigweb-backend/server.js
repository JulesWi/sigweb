// ============================================================================
// sigweb-backend/server.js
// Backend Express.js pour SigWeb
// ============================================================================

const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const jwt = require('jsonwebtoken'); // JSON Web Tokens for auth of APIs between frontend and backend
const bcrypt = require('bcryptjs');
const multer = require('multer');
require('dotenv').config();

const app = express();

// ============================================================================
// CONFIGURATION
// ============================================================================

const PORT = 4500; // forced to avoid environment collisions during local dev
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this';
const JWT_EXPIRY = '24h';

// Pool MySQL
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'sigweb_app',
  password: process.env.DB_PASSWORD || 'sigweb_password_secure_123',
  database: process.env.DB_NAME || 'sigweb_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true
});

// Upload files configuration
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB max
  },
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['application/json', 'application/geo+json', 'application/x-zip-compressed', 'image/x-dxf', 'text/csv'];
    const allowedExtensions = ['.geojson', '.json', '.zip', '.shp', '.dxf', '.gpkg', '.csv']; // Extensions supportées
    
    const ext = file.originalname.toLowerCase();
    if (allowedMimes.includes(file.mimetype) || allowedExtensions.some(e => ext.endsWith(e))) {
      cb(null, true);
    } else {
      cb(new Error('Type de fichier non autorisé'));
    }
  }
});

// ============================================================================
// MIDDLEWARE
// ============================================================================

// CORS - Support des URLs multiples séparées par des virgules
const corsOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map(url => url.trim());

app.use(cors({
  origin: corsOrigins,
  credentials: true
}));

// Parser JSON
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Logger simple
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ============================================================================
// AUTHENTIFICATION & AUTORISATION
// ============================================================================

// Middleware: Vérifier le token JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Token manquant',
      code: 'NO_TOKEN'
    });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(401).json({
        success: false,
        error: 'Token invalide ou expiré',
        code: 'INVALID_TOKEN'
      });
    }
    req.user = user;
    next();
  });
};

// Générer un JWT
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, JWT_SECRET, { expiresIn: JWT_EXPIRY });
};

// ============================================================================
// ROUTES AUTHENTIFICATION
// ============================================================================

// POST /api/auth/login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        error: 'Username et password requis',
        code: 'MISSING_CREDENTIALS'
      });
    }

    const connection = await pool.getConnection();
    
    // Récupérer l'utilisateur
    const [rows] = await connection.query(
      'SELECT id, username, email, full_name, role, password_hash, is_active FROM users WHERE username = ?',
      [username]
    );

    if (rows.length === 0 || !rows[0].is_active) {
      connection.release();
      return res.status(401).json({
        success: false,
        error: 'Identifiants incorrects',
        code: 'INVALID_CREDENTIALS'
      });
    }

    const user = rows[0];

    // Vérifier le mot de passe
    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      connection.release();
      return res.status(401).json({
        success: false,
        error: 'Identifiants incorrects',
        code: 'INVALID_CREDENTIALS'
      });
    }

    // Générer token
    const token = generateToken(user.id);

    // Enregistrer la session
    const userAgent = req.headers['user-agent'] || '';
    const ipAddress = req.ip || req.connection.remoteAddress;
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await connection.query(
      'INSERT INTO user_sessions (user_id, token, user_agent, ip_address, expires_at) VALUES (?, ?, ?, ?, ?)',
      [user.id, token, userAgent, ipAddress, expiresAt]
    );

    // Mettre à jour last_login
    await connection.query(
      'UPDATE users SET last_login = NOW() WHERE id = ?',
      [user.id]
    );

    connection.release();

    res.status(200).json({
      success: true,
      id: user.id,
      username: user.username,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      token: token,
      expires_in: 86400
    });

  } catch (error) {
    console.error('Erreur login:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur',
      code: 'SERVER_ERROR'
    });
  }
});

// POST /api/auth/logout
app.post('/api/auth/logout', authenticateToken, async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    const authHeader = req.headers['authorization'];
    const token = authHeader.split(' ')[1];

    await connection.query(
      'UPDATE user_sessions SET is_active = FALSE WHERE token = ?',
      [token]
    );

    connection.release();

    res.status(200).json({
      success: true,
      message: 'Déconnexion réussie'
    });

  } catch (error) {
    console.error('Erreur logout:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur'
    });
  }
});

// ============================================================================
// ROUTES COUCHES
// ============================================================================

// GET /api/layers - Récupérer les couches de l'utilisateur
app.get('/api/layers', authenticateToken, async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    const [rows] = await connection.query(
      `SELECT l.id, l.name, l.description, l.layer_type AS type, 
              l.geom_data AS data, l.feature_count, l.file_size AS size,
              l.is_visible AS visible, l.uploaded_at,
              ls.stroke_color, ls.stroke_weight, ls.stroke_opacity,
              ls.fill_color, ls.fill_opacity
       FROM layers l
       LEFT JOIN layer_styles ls ON l.id = ls.layer_id
       WHERE l.user_id = ?
       ORDER BY l.uploaded_at DESC`,
      [req.user.id]
    );

    connection.release();

    // Formatter les données
    const layers = rows.map(row => ({
      id: row.id,
      name: row.name,
      type: row.type.toLowerCase(),
      visible: row.visible,
      data: row.data ? JSON.parse(row.data) : null,
      style: {
        color: row.stroke_color,
        weight: row.stroke_weight,
        opacity: row.stroke_opacity,
        fillColor: row.fill_color,
        fillOpacity: row.fill_opacity
      },
      metadata: {
        uploadDate: row.uploaded_at,
        size: row.size,
        features: row.feature_count
      }
    }));

    res.status(200).json({
      success: true,
      data: layers,
      count: layers.length
    });

  } catch (error) {
    console.error('Erreur GET /layers:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur'
    });
  }
});

// POST /api/layers/upload - Importer des fichiers
app.post('/api/layers/upload', authenticateToken, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'Aucun fichier fourni',
        code: 'NO_FILE'
      });
    }

    const { name, description } = req.body;
    const fileContent = req.file.buffer.toString('utf-8');
    let geomData, featureCount, layerType;

    // Parser le fichier
    const extension = req.file.originalname.split('.').pop().toLowerCase();
    
    if (extension === 'geojson' || extension === 'json') {
      const parsed = JSON.parse(fileContent);
      layerType = 'GeoJSON';
      geomData = JSON.stringify(parsed);
      featureCount = parsed.features ? parsed.features.length : 0;
    } else if (extension === 'csv') {
      // Basic CSV -> GeoJSON converter if latitude/longitude columns present
      try {
        const lines = fileContent.split(/\r?\n/).filter(l => l.trim() !== '');
        const header = lines[0].split(/,|;|\t/).map(h => h.trim().toLowerCase());
        const latIdx = header.findIndex(h => ['lat', 'latitude', 'y'].includes(h));
        const lonIdx = header.findIndex(h => ['lon', 'lng', 'longitude', 'x'].includes(h));

        console.log(`CSV Parse: header=${JSON.stringify(header)}, latIdx=${latIdx}, lonIdx=${lonIdx}, totalLines=${lines.length}`);

        const features = [];
        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(/,|;|\t/).map(c => c.trim());
          const props = {};
          header.forEach((h, idx) => props[h] = cols[idx] ?? null);

          if (latIdx !== -1 && lonIdx !== -1) {
            const lat = parseFloat(cols[latIdx]);
            const lon = parseFloat(cols[lonIdx]);
            if (!isNaN(lat) && !isNaN(lon)) {
              features.push({ type: 'Feature', geometry: { type: 'Point', coordinates: [lon, lat] }, properties: props });
            } else {
              features.push({ type: 'Feature', geometry: null, properties: props });
            }
          } else {
            features.push({ type: 'Feature', geometry: null, properties: props });
          }
        }

        const geo = { type: 'FeatureCollection', features };
        layerType = 'CSV';
        geomData = JSON.stringify(geo);
        featureCount = features.length;
        console.log(`CSV converted: ${featureCount} features with ${features.filter(f => f.geometry && f.geometry.coordinates).length} valid geometries`);
        if (features.length > 0) {
          console.log(`Sample feature: ${JSON.stringify(features[0])}`);
        }
      } catch (err) {
        // Fallback: store raw CSV as string in geom_data wrapper
        console.error('CSV parsing error:', err.message);
        layerType = 'CSV';
        geomData = JSON.stringify({ raw: fileContent });
        featureCount = 0;
      }
    } else if (extension === 'gpkg' || extension === 'zip' || extension === 'shp' || extension === 'dxf') {
      // Binary or complex vector formats - store metadata and keep geom_data null for later processing
      layerType = extension.toUpperCase();
      geomData = null;
      featureCount = 0;
    }

    const connection = await pool.getConnection();

    // Insérer la couche
    const [result] = await connection.query(
      `INSERT INTO layers (user_id, name, description, layer_type, geom_data, 
                           feature_count, file_size, source_filename, is_visible)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, TRUE)`,
      [req.user.id, name || req.file.originalname, description, layerType, 
      geomData, featureCount, req.file.size, req.file.originalname]
    );

    const layerId = result.insertId;

    // Créer le style par défaut
    await connection.query(
      'INSERT INTO layer_styles (layer_id) VALUES (?)',
      [layerId]
    );

    // Enregistrer dans l'historique
    await connection.query(
      `INSERT INTO layer_history (layer_id, user_id, action, description)
       VALUES (?, ?, 'created', ?)`,
      [layerId, req.user.id, `Fichier importé: ${req.file.originalname}`]
    );

    connection.release();

    res.status(201).json({
      success: true,
      message: 'Fichier importé avec succès',
      layer: {
        id: layerId,
        name: name || req.file.originalname,
        type: layerType.toLowerCase(),
        visible: true,
        uploadDate: new Date().toISOString(),
        fileSize: req.file.size,
        features: featureCount
      }
    });

  } catch (error) {
    console.error('Erreur upload:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Erreur lors du traitement du fichier'
    });
  }
});

// GET /api/layers/import - Importer depuis BD
app.get('/api/layers/import', authenticateToken, async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    const [rows] = await connection.query(
      `SELECT l.id, l.name, l.description, l.layer_type AS type, 
              l.geom_data AS data, l.feature_count, l.file_size AS size,
              l.is_visible AS visible, l.uploaded_at,
              ls.stroke_color, ls.stroke_weight, ls.stroke_opacity,
              ls.fill_color, ls.fill_opacity
       FROM layers l
       LEFT JOIN layer_styles ls ON l.id = ls.layer_id
       WHERE l.user_id = ?
       ORDER BY l.uploaded_at DESC`,
      [req.user.id]
    );

    connection.release();

    // Formatter les données
    const layers = rows.map(row => ({
      id: row.id,
      name: row.name,
      type: row.type.toLowerCase(),
      visible: row.visible,
      data: row.data ? JSON.parse(row.data) : null,
      style: {
        color: row.stroke_color,
        weight: row.stroke_weight,
        opacity: row.stroke_opacity,
        fillColor: row.fill_color,
        fillOpacity: row.fill_opacity
      },
      metadata: {
        uploadDate: row.uploaded_at,
        size: row.size,
        features: row.feature_count
      }
    }));

    res.status(200).json({
      success: true,
      data: layers,
      message: 'Couches importées avec succès'
    });

  } catch (error) {
    console.error('Erreur import BD:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur'
    });
  }
});

// POST /api/layers/export - Exporter vers BD
app.post('/api/layers/export', authenticateToken, async (req, res) => {
  try {
    const { layers } = req.body;

    if (!layers || !Array.isArray(layers)) {
      return res.status(400).json({
        success: false,
        error: 'Format de requête invalide'
      });
    }

    const connection = await pool.getConnection();

    for (const layer of layers) {
      const { id, name, data, style, visible } = layer;

      // Mettre à jour la couche
      await connection.query(
        `UPDATE layers 
         SET name = ?, geom_data = ?, is_visible = ?, updated_at = NOW()
         WHERE id = ? AND user_id = ?`,
        [name, JSON.stringify(data), visible, id, req.user.id]
      );

      // Mettre à jour le style
      if (style) {
        await connection.query(
          `UPDATE layer_styles 
           SET stroke_color = ?, stroke_weight = ?, stroke_opacity = ?,
               fill_color = ?, fill_opacity = ?
           WHERE layer_id = ?`,
          [style.color, style.weight, style.opacity, style.fillColor, style.fillOpacity, id]
        );
      }

      // Enregistrer l'action
      await connection.query(
        `INSERT INTO layer_history (layer_id, user_id, action, description)
         VALUES (?, ?, 'exported', 'Couche exportée')`,
        [id, req.user.id]
      );
    }

    connection.release();

    res.status(200).json({
      success: true,
      message: 'Couches exportées avec succès',
      exportedCount: layers.length,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Erreur export:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur'
    });
  }
});

// POST /api/layers/save - Sauvegarder
app.post('/api/layers/save', authenticateToken, async (req, res) => {
  try {
    const { layers } = req.body;

    if (!layers || !Array.isArray(layers)) {
      return res.status(400).json({
        success: false,
        error: 'Format de requête invalide'
      });
    }

    const connection = await pool.getConnection();

    for (const layer of layers) {
      const { id, name, visible, style } = layer;

      // Vérifier que l'utilisateur possède cette couche
      const [owns] = await connection.query(
        'SELECT id FROM layers WHERE id = ? AND user_id = ?',
        [id, req.user.id]
      );

      if (owns.length === 0) {
        connection.release();
        return res.status(403).json({
          success: false,
          error: 'Accès refusé'
        });
      }

      // Mettre à jour la couche
      await connection.query(
        `UPDATE layers 
         SET name = ?, is_visible = ?, updated_at = NOW()
         WHERE id = ?`,
        [name, visible, id]
      );

      // Mettre à jour le style
      if (style) {
        await connection.query(
          `UPDATE layer_styles 
           SET stroke_color = ?, stroke_weight = ?, stroke_opacity = ?,
               fill_color = ?, fill_opacity = ?
           WHERE layer_id = ?`,
          [style.color, style.weight, style.opacity, style.fillColor, style.fillOpacity, id]
        );
      }

      // Enregistrer l'action
      await connection.query(
        `INSERT INTO layer_history (layer_id, user_id, action, description)
         VALUES (?, ?, 'updated', 'Modifications sauvegardées')`,
        [id, req.user.id]
      );
    }

    connection.release();

    res.status(200).json({
      success: true,
      message: 'Modifications sauvegardées',
      savedCount: layers.length
    });

  } catch (error) {
    console.error('Erreur save:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur'
    });
  }
});

// PUT /api/layers/:id/style - Mettre à jour le style
app.put('/api/layers/:id/style', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { stroke_color, stroke_weight, stroke_opacity, fill_color, fill_opacity } = req.body;

    const connection = await pool.getConnection();

    // Vérifier la propriété
    const [owns] = await connection.query(
      'SELECT id FROM layers WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    if (owns.length === 0) {
      connection.release();
      return res.status(403).json({
        success: false,
        error: 'Accès refusé'
      });
    }

    // Mettre à jour le style
    await connection.query(
      `UPDATE layer_styles 
       SET stroke_color = COALESCE(?, stroke_color),
           stroke_weight = COALESCE(?, stroke_weight),
           stroke_opacity = COALESCE(?, stroke_opacity),
           fill_color = COALESCE(?, fill_color),
           fill_opacity = COALESCE(?, fill_opacity)
       WHERE layer_id = ?`,
      [stroke_color, stroke_weight, stroke_opacity, fill_color, fill_opacity, id]
    );

    // Enregistrer l'action
    await connection.query(
      `INSERT INTO layer_history (layer_id, user_id, action, description)
       VALUES (?, ?, 'style_changed', 'Style modifié')`,
      [id, req.user.id]
    );

    connection.release();

    res.status(200).json({
      success: true,
      message: 'Style mis à jour',
      layer_id: parseInt(id)
    });

  } catch (error) {
    console.error('Erreur style:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur'
    });
  }
});

// PATCH /api/layers/:id/visibility - Visibilité
app.patch('/api/layers/:id/visibility', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { visible } = req.body;

    const connection = await pool.getConnection();

    // Vérifier la propriété
    const [owns] = await connection.query(
      'SELECT id FROM layers WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    if (owns.length === 0) {
      connection.release();
      return res.status(403).json({
        success: false,
        error: 'Accès refusé'
      });
    }

    // Mettre à jour la visibilité
    await connection.query(
      'UPDATE layers SET is_visible = ? WHERE id = ?',
      [visible, id]
    );

    connection.release();

    res.status(200).json({
      success: true,
      layer_id: parseInt(id),
      visible: visible
    });

  } catch (error) {
    console.error('Erreur visibility:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur'
    });
  }
});

// DELETE /api/layers/:id - Supprimer
app.delete('/api/layers/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const connection = await pool.getConnection();

    // Vérifier la propriété
    const [owns] = await connection.query(
      'SELECT id FROM layers WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    if (owns.length === 0) {
      connection.release();
      return res.status(403).json({
        success: false,
        error: 'Accès refusé'
      });
    }

    // Appeler la procédure stockée
    await connection.query(
      'CALL sp_delete_layer(?, ?)',
      [id, req.user.id]
    );

    connection.release();

    res.status(200).json({
      success: true,
      message: 'Couche supprimée',
      deletedId: parseInt(id)
    });

  } catch (error) {
    console.error('Erreur delete:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur'
    });
  }
});

// ============================================================================
// ROUTE SYNC
// ============================================================================

// GET /api/sync/status - Statut du système
app.get('/api/sync/status', async (req, res) => {
  try {
    const connection = await pool.getConnection();

    // Statistiques
    const [stats] = await connection.query(
      `SELECT 
        COUNT(DISTINCT user_id) AS user_layers_count,
        SUM(file_size) / (1024 * 1024) AS storage_used_mb
       FROM layers`
    );

    connection.release();

    res.status(200).json({
      success: true,
      database: 'connected',
      version: '1.0.0',
      server_time: new Date().toISOString(),
      user_layers_count: stats[0].user_layers_count || 0,
      storage_used_mb: Math.round((stats[0].storage_used_mb || 0) * 100) / 100
    });

  } catch (error) {
    console.error('Erreur sync status:', error);
    res.status(500).json({
      success: false,
      database: 'disconnected',
      error: 'Erreur de connexion base de données'
    });
  }
});

// ============================================================================
// GESTION DES ERREURS
// ============================================================================

// Route 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route non trouvée',
    code: 'NOT_FOUND',
    path: req.path
  });
});

// Erreur globale
app.use((error, req, res, next) => {
  console.error('Erreur non gérée:', error);
  
  if (error instanceof multer.MulterError) {
    if (error.code === 'FILE_TOO_LARGE') {
      return res.status(413).json({
        success: false,
        error: 'Fichier trop volumineux (max 100MB)',
        code: 'FILE_TOO_LARGE'
      });
    }
  }

  res.status(500).json({
    success: false,
    error: error.message || 'Erreur serveur interne',
    code: 'INTERNAL_ERROR'
  });
});

// ============================================================================
// DÉMARRAGE
// ============================================================================

app.listen(PORT, '0.0.0.0', () => {
  console.log(`
╔════════════════════════════════════════════════════════════════════════════╗
║                       SigWeb Backend Démarré                               ║
╠════════════════════════════════════════════════════════════════════════════╣
║                                                                            ║
║  🚀 Serveur écoute sur: http://localhost:${PORT}                         ║
║  🗄️  Base de données: ${process.env.DB_NAME || 'sigweb_db'}                                 ║
║  📍 CORS autorisé pour: ${process.env.FRONTEND_URL || 'http://localhost:5173'} ║
║  🔐 JWT Secret: ${JWT_SECRET.substring(0, 10)}...                              ║
║                                                                            ║
║  Endpoints disponibles:                                                    ║
║  • POST   /api/auth/login                                                  ║
║  • POST   /api/auth/logout                                                 ║
║  • GET    /api/layers                                                      ║
║  • POST   /api/layers/upload                                               ║
║  • GET    /api/layers/import                                               ║
║  • POST   /api/layers/export                                               ║
║  • POST   /api/layers/save                                                 ║
║  • PUT    /api/layers/:id/style                                            ║
║  • PATCH  /api/layers/:id/visibility                                       ║
║  • DELETE /api/layers/:id                                                  ║
║  • GET    /api/sync/status                                                 ║
║                                                                            ║
╚════════════════════════════════════════════════════════════════════════════╝
  `);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
});

module.exports = app;
