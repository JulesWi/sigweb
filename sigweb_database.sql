-- ============================================================================
-- SigWeb: Base de Données - Système de Gestion de Couches Géographiques
-- ============================================================================

DROP DATABASE IF EXISTS sigweb_db;
CREATE DATABASE sigweb_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE sigweb_db;

-- ============================================================================
-- 1. TABLE AUTHENTIFICATION - Users
-- ============================================================================

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE,
    role ENUM('Admin', 'Opérateur', 'Visualiseur') DEFAULT 'Opérateur',
    full_name VARCHAR(200),
    is_active BOOLEAN DEFAULT TRUE,
    last_login DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_username (username),
    INDEX idx_email (email),
    INDEX idx_role (role)
) ENGINE=InnoDB 
  COMMENT='Utilisateurs du système SigWeb';


-- ============================================================================
-- 2. TABLE COUCHES GÉOGRAPHIQUES - Layers
-- ============================================================================

CREATE TABLE layers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    
    -- Informations de la couche
    name VARCHAR(255) NOT NULL,
    description TEXT,
    layer_type ENUM('GeoJSON', 'SHP', 'DXF', 'WKT', 'KML') NOT NULL,
    
    -- Données géographiques
    geom_data LONGTEXT,  -- Stockage JSON ou WKT des géométries
    feature_count INT DEFAULT 0,
    bounds VARCHAR(255),  -- Format: minX,minY,maxX,maxY
    
    -- Métadonnées
    file_size INT,
    file_mime_type VARCHAR(100),
    source_filename VARCHAR(255),  -- Nom du fichier original
    
    -- Visibilité et état
    is_visible BOOLEAN DEFAULT TRUE,
    is_locked BOOLEAN DEFAULT FALSE,
    
    -- Timestamps
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Clés étrangères et index
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_name (name),
    INDEX idx_layer_type (layer_type),
    INDEX idx_uploaded_at (uploaded_at),
    INDEX idx_user_layers (user_id, uploaded_at)
    
) ENGINE=InnoDB 
  COMMENT='Couches géographiques importées';


-- ============================================================================
-- 3. TABLE SYMBOLOGIE - Layer Styles
-- ============================================================================

CREATE TABLE layer_styles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    layer_id INT NOT NULL UNIQUE,
    
    -- Propriétés de style
    stroke_color VARCHAR(7) DEFAULT '#0000FF',      -- Format: #RRGGBB
    stroke_weight INT DEFAULT 2,                     -- Épaisseur en pixels
    stroke_opacity DECIMAL(3,2) DEFAULT 0.80,        -- 0.0 à 1.0
    fill_color VARCHAR(7) DEFAULT '#0000FF',
    fill_opacity DECIMAL(3,2) DEFAULT 0.30,          -- 0.0 à 1.0
    
    -- Options supplémentaires
    dash_pattern VARCHAR(50),                        -- Ex: "5,5" pour tirets
    line_cap ENUM('butt', 'round', 'square') DEFAULT 'round',
    line_join ENUM('bevel', 'round', 'miter') DEFAULT 'round',
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Clés étrangères
    FOREIGN KEY (layer_id) REFERENCES layers(id) ON DELETE CASCADE,
    INDEX idx_layer_id (layer_id)
    
) ENGINE=InnoDB 
  COMMENT='Styles et symbologie des couches';


-- ============================================================================
-- 4. TABLE HISTORIQUE - Layer History
-- ============================================================================

CREATE TABLE layer_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    layer_id INT NOT NULL,
    user_id INT,  -- Peut être NULL car ON DELETE SET NULL sur la clé étrangère
    
    -- Action effectuée
    action ENUM('created', 'updated', 'style_changed', 'exported', 'deleted') NOT NULL,
    description TEXT,
    
    -- Données avant/après (pour audit)
    old_values JSON,
    new_values JSON,
    
    -- Timestamp
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (layer_id) REFERENCES layers(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_layer_id (layer_id),
    INDEX idx_user_id (user_id),
    INDEX idx_action (action),
    INDEX idx_created_at (created_at)
    
) ENGINE=InnoDB 
  COMMENT='Historique des modifications des couches';


-- ============================================================================
-- 5. TABLE DONNÉES DE BORNAGE (optionnelle, lié aux couches)
-- ============================================================================

CREATE TABLE bornage_data (
    id INT AUTO_INCREMENT PRIMARY KEY,
    layer_id INT,  -- Lien vers la couche si importée depuis SigWeb
    
    -- Identifiants
    ID_plan VARCHAR(10),
    Ref_cmd VARCHAR(10),
    
    -- Localisation
    Commune VARCHAR(100),
    Arrondissement VARCHAR(100),
    Quartier VARCHAR(100),
    
    -- Cadastre
    Requisiti VARCHAR(50),
    Parcelle VARCHAR(50),
    Lot VARCHAR(50),
    Batiment VARCHAR(100),
    Zone VARCHAR(50),
    Prop TEXT,
    
    -- Personnel
    Requeran TEXT,
    Regisseur VARCHAR(200),
    Chef_qui VARCHAR(200),
    Technicien VARCHAR(200),
    Controleu VARCHAR(200),
    
    -- Dates
    Annee YEAR,
    Date_ter DATE,
    Date_valid DATE,
    Heure TIME,
    
    -- Surfaces
    Sup_ini VARCHAR(50),
    Sup_fin VARCHAR(50),
    
    -- Validation
    Problemes TEXT,
    Validation VARCHAR(20),
    Depot_phy VARCHAR(20),
    Borden VARCHAR(50),
    
    -- Métadonnées
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_modification TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (layer_id) REFERENCES layers(id) ON DELETE SET NULL,
    INDEX idx_commune (Commune),
    INDEX idx_date_ter (Date_ter),
    INDEX idx_validation (Validation),
    INDEX idx_layer_id (layer_id)
    
) ENGINE=InnoDB 
  COMMENT='Données de bornage optionnelles';


-- ============================================================================
-- 6. TABLE SESSIONS - User Sessions (pour auth)
-- ============================================================================

CREATE TABLE user_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    token VARCHAR(255) UNIQUE NOT NULL,
    user_agent TEXT,
    ip_address VARCHAR(45),
    is_active BOOLEAN DEFAULT TRUE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME,
    last_activity TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_token (token),
    INDEX idx_expires_at (expires_at)
    
) ENGINE=InnoDB 
  COMMENT='Sessions utilisateur actives';


-- ============================================================================
-- VUES UTILES
-- ============================================================================

-- Vue complète des couches avec style
CREATE VIEW v_layers_complete AS
SELECT 
    l.id,
    l.user_id,
    u.username,
    l.name,
    l.description,
    l.layer_type,
    l.feature_count,
    l.file_size,
    l.is_visible,
    l.source_filename,
    ls.stroke_color,
    ls.stroke_weight,
    ls.stroke_opacity,
    ls.fill_color,
    ls.fill_opacity,
    l.uploaded_at,
    l.updated_at
FROM layers l
LEFT JOIN users u ON l.user_id = u.id
LEFT JOIN layer_styles ls ON l.id = ls.layer_id
ORDER BY l.uploaded_at DESC;

-- Vue des couches par utilisateur
CREATE VIEW v_user_layers AS
SELECT 
    u.id,
    u.username,
    COUNT(l.id) AS total_layers,
    SUM(CASE WHEN l.is_visible = TRUE THEN 1 ELSE 0 END) AS visible_layers,
    SUM(l.file_size) AS total_size_bytes,
    MAX(l.uploaded_at) AS last_upload
FROM users u
LEFT JOIN layers l ON u.id = l.user_id
GROUP BY u.id, u.username;

-- Vue des statistiques globales
CREATE VIEW v_stats_globales AS
SELECT 
    COUNT(DISTINCT u.id) AS total_users,
    COUNT(DISTINCT l.id) AS total_layers,
    SUM(l.file_size) AS total_storage_bytes,
    COUNT(DISTINCT l.layer_type) AS layer_types,
    MAX(l.uploaded_at) AS last_activity
FROM users u
LEFT JOIN layers l ON u.id = l.user_id;


-- ============================================================================
-- PROCÉDURES STOCKÉES
-- ============================================================================

DELIMITER //

-- Créer un nouvel utilisateur
CREATE PROCEDURE sp_create_user(
    IN p_username VARCHAR(100),
    IN p_password_hash VARCHAR(255),
    IN p_email VARCHAR(100),
    IN p_full_name VARCHAR(200),
    IN p_role VARCHAR(50)
)
BEGIN
    INSERT INTO users (username, password_hash, email, full_name, role)
    VALUES (p_username, p_password_hash, p_email, p_full_name, COALESCE(p_role, 'Opérateur'));
    SELECT LAST_INSERT_ID() AS user_id;
END //

-- Insérer une nouvelle couche
CREATE PROCEDURE sp_insert_layer(
    IN p_user_id INT,
    IN p_name VARCHAR(255),
    IN p_layer_type VARCHAR(50),
    IN p_geom_data LONGTEXT,
    IN p_feature_count INT,
    IN p_file_size INT,
    IN p_source_filename VARCHAR(255)
)
BEGIN
    INSERT INTO layers (user_id, name, layer_type, geom_data, feature_count, file_size, source_filename)
    VALUES (p_user_id, p_name, p_layer_type, p_geom_data, p_feature_count, p_file_size, p_source_filename);
    
    DECLARE v_layer_id INT;
    SET v_layer_id = LAST_INSERT_ID();
    
    -- Créer le style par défaut
    INSERT INTO layer_styles (layer_id) VALUES (v_layer_id);
    
    SELECT v_layer_id AS layer_id;
END //

-- Mettre à jour le style d'une couche
CREATE PROCEDURE sp_update_layer_style(
    IN p_layer_id INT,
    IN p_stroke_color VARCHAR(7),
    IN p_stroke_weight INT,
    IN p_stroke_opacity DECIMAL(3,2),
    IN p_fill_color VARCHAR(7),
    IN p_fill_opacity DECIMAL(3,2)
)
BEGIN
    UPDATE layer_styles
    SET 
        stroke_color = COALESCE(p_stroke_color, stroke_color),
        stroke_weight = COALESCE(p_stroke_weight, stroke_weight),
        stroke_opacity = COALESCE(p_stroke_opacity, stroke_opacity),
        fill_color = COALESCE(p_fill_color, fill_color),
        fill_opacity = COALESCE(p_fill_opacity, fill_opacity)
    WHERE layer_id = p_layer_id;
    
    SELECT ROW_COUNT() AS rows_affected;
END //

-- Supprimer une couche et son historique
CREATE PROCEDURE sp_delete_layer(
    IN p_layer_id INT,
    IN p_user_id INT
)
BEGIN
    DECLARE v_layer_name VARCHAR(255);
    
    SELECT name INTO v_layer_name FROM layers WHERE id = p_layer_id;
    
    -- Enregistrer dans l'historique
    INSERT INTO layer_history (layer_id, user_id, action, description)
    VALUES (p_layer_id, p_user_id, 'deleted', CONCAT('Couche supprimée: ', v_layer_name));
    
    -- Supprimer la couche (styles et historique seront supprimés en cascade)
    DELETE FROM layers WHERE id = p_layer_id;
    
    SELECT ROW_COUNT() AS deleted_count;
END //

-- Obtenir les couches d'un utilisateur
CREATE PROCEDURE sp_get_user_layers(
    IN p_user_id INT
)
BEGIN
    SELECT 
        l.id,
        l.name,
        l.description,
        l.layer_type,
        l.feature_count,
        l.file_size,
        l.is_visible,
        l.source_filename,
        l.uploaded_at,
        ls.stroke_color,
        ls.stroke_weight,
        ls.stroke_opacity,
        ls.fill_color,
        ls.fill_opacity
    FROM layers l
    LEFT JOIN layer_styles ls ON l.id = ls.layer_id
    WHERE l.user_id = p_user_id
    ORDER BY l.uploaded_at DESC;
END //

-- Enregistrer une action dans l'historique
CREATE PROCEDURE sp_log_layer_action(
    IN p_layer_id INT,
    IN p_user_id INT,
    IN p_action VARCHAR(50),
    IN p_description TEXT
)
BEGIN
    INSERT INTO layer_history (layer_id, user_id, action, description)
    VALUES (p_layer_id, p_user_id, p_action, p_description);
END //

DELIMITER ;


-- ============================================================================
-- DONNÉES D'EXEMPLE
-- ============================================================================

-- Créer des utilisateurs de test
INSERT INTO users (username, password_hash, email, full_name, role) VALUES
('admin', '$2y$10$admin_hash_example_123456789', 'admin@sigweb.local', 'Administrateur', 'Admin'),
('operateur1', '$2y$10$operateur_hash_example_12345', 'op1@sigweb.local', 'Opérateur 1', 'Opérateur'),
('operateur2', '$2y$10$operateur_hash_example_12345', 'op2@sigweb.local', 'Opérateur 2', 'Opérateur'),
('visualiseur1', '$2y$10$visualiseur_hash_example1234', 'viz@sigweb.local', 'Visualiseur', 'Visualiseur');

-- Insérer des couches d'exemple
INSERT INTO layers (user_id, name, layer_type, feature_count, file_size, source_filename, description) VALUES
(2, 'Parcelles ABOMEY-CALAVI', 'GeoJSON', 150, 245600, 'parcelles_abomey.geojson', 'Couches de parcelles de la commune d''Abomey-Calavi'),
(2, 'Routes principales', 'GeoJSON', 45, 125400, 'routes_principales.geojson', 'Réseau routier principal'),
(3, 'Zones d''inondation', 'GeoJSON', 8, 89200, 'zones_inondation.geojson', 'Zones à risque d''inondation');

-- Insérer les styles par défaut pour les couches
INSERT INTO layer_styles (layer_id, stroke_color, stroke_weight, stroke_opacity, fill_color, fill_opacity) VALUES
(1, '#FF6B6B', 2, 0.8, '#FF6B6B', 0.3),
(2, '#4ECDC4', 3, 0.9, '#4ECDC4', 0.2),
(3, '#95E1D3', 2, 0.8, '#95E1D3', 0.4);

-- Enregistrer quelques actions dans l'historique
INSERT INTO layer_history (layer_id, user_id, action, description) VALUES
(1, 2, 'created', 'Couche de parcelles importée depuis GeoJSON'),
(1, 2, 'style_changed', 'Couleur et opacité modifiées'),
(2, 2, 'created', 'Routes importées depuis fichier GeoJSON');


-- ============================================================================
-- INDICES DE PERFORMANCE
-- ============================================================================

CREATE INDEX idx_layers_user_visibility ON layers(user_id, is_visible);
CREATE INDEX idx_layers_type_user ON layers(layer_type, user_id);
CREATE INDEX idx_history_user_timestamp ON layer_history(user_id, created_at);


-- ============================================================================
-- GRANTS (Utilisateur spécifique pour l'application)
-- ============================================================================

-- Créer un utilisateur pour l'application
CREATE USER IF NOT EXISTS 'sigweb_app'@'localhost' IDENTIFIED BY 'sigweb_password_secure_123';

-- Donner les droits nécessaires
GRANT SELECT, INSERT, UPDATE, DELETE ON sigweb_db.* TO 'sigweb_app'@'localhost';
GRANT EXECUTE ON sigweb_db.* TO 'sigweb_app'@'localhost';

FLUSH PRIVILEGES;
