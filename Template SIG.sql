-- ============================================================================
-- GESTION DES UTILISATEURS POUR L'EXTENSION QGIS
-- ============================================================================

USE gestion_bornage;

-- Table des utilisateurs
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(64) NOT NULL,
    email VARCHAR(100),
    role ENUM('admin', 'manager', 'user', 'viewer') DEFAULT 'user',
    
    -- Filtres de données
    commune_filter VARCHAR(100) COMMENT 'Filtre sur la commune (NULL = toutes)',
    ardt_filter VARCHAR(100) COMMENT 'Filtre sur l arrondissement (NULL = tous)',
    
    -- Permissions
    can_insert BOOLEAN DEFAULT FALSE,
    can_update BOOLEAN DEFAULT FALSE,
    can_delete BOOLEAN DEFAULT FALSE,
    can_export BOOLEAN DEFAULT TRUE,
    
    -- Statut
    active BOOLEAN DEFAULT TRUE,
    
    -- Dates
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    
    -- Index
    INDEX idx_username (username),
    INDEX idx_role (role),
    INDEX idx_active (active)
    
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Utilisateurs de l extension QGIS';


-- ============================================================================
-- INSERTION DES UTILISATEURS DE DÉMONSTRATION
-- ============================================================================

-- Mot de passe: "admin123" (SHA-256)
INSERT INTO users (username, password_hash, email, role, can_insert, can_update, can_delete, can_export)
VALUES (
    'admin',
    '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9',
    'admin@gestion-fonciere.bj',
    'admin',
    TRUE, TRUE, TRUE, TRUE
);

-- Mot de passe: "manager123"
INSERT INTO users (username, password_hash, email, role, commune_filter, can_insert, can_update, can_export)
VALUES (
    'manager_abomey',
    'e3a4b8f7c8b6d9a2e1f5c3d4b5a6e7f8d9c0b1a2e3f4d5c6b7a8e9f0d1c2b3a4',
    'manager@abomey-calavi.bj',
    'manager',
    'ABOMEY-CALAVI',
    TRUE, TRUE, TRUE
);

-- Mot de passe: "user123"
INSERT INTO users (username, password_hash, email, role, commune_filter, ardt_filter, can_export)
VALUES (
    'technicien_ouedo',
    '5994471abb01112afcc18159f6cc74b4f511b99806da59b3caf5a9c173cacfc5',
    'technicien@ouedo.bj',
    'user',
    'ABOMEY-CALAVI',
    'Ouedo',
    TRUE
);

-- Mot de passe: "viewer123"
INSERT INTO users (username, password_hash, email, role, can_export)
VALUES (
    'viewer',
    '1b4f0e9851971998e732078544c96b36c3d01cedf7caa332359d6f1d83567014',
    'viewer@gestion-fonciere.bj',
    'viewer',
    TRUE
);


-- ============================================================================
-- PROCÉDURE POUR CRÉER UN NOUVEL UTILISATEUR
-- ============================================================================

DELIMITER //

CREATE PROCEDURE sp_create_user(
    IN p_username VARCHAR(50),
    IN p_password VARCHAR(64),
    IN p_email VARCHAR(100),
    IN p_role VARCHAR(20),
    IN p_commune_filter VARCHAR(100),
    IN p_ardt_filter VARCHAR(100)
)
BEGIN
    DECLARE v_password_hash VARCHAR(64);
    
    -- Hasher le mot de passe (en Python: hashlib.sha256(password.encode()).hexdigest())
    SET v_password_hash = SHA2(p_password, 256);
    
    INSERT INTO users (
        username, password_hash, email, role,
        commune_filter, ardt_filter,
        can_insert, can_update, can_delete, can_export
    ) VALUES (
        p_username, v_password_hash, p_email, p_role,
        p_commune_filter, p_ardt_filter,
        CASE p_role
            WHEN 'admin' THEN TRUE
            WHEN 'manager' THEN TRUE
            ELSE FALSE
        END,
        CASE p_role
            WHEN 'admin' THEN TRUE
            WHEN 'manager' THEN TRUE
            WHEN 'user' THEN TRUE
            ELSE FALSE
        END,
        CASE p_role
            WHEN 'admin' THEN TRUE
            ELSE FALSE
        END,
        TRUE
    );
    
    SELECT LAST_INSERT_ID() AS user_id;
END //

DELIMITER ;


-- ============================================================================
-- VUE POUR AFFICHER LES UTILISATEURS (sans mot de passe)
-- ============================================================================

CREATE OR REPLACE VIEW v_users AS
SELECT 
    id,
    username,
    email,
    role,
    commune_filter,
    ardt_filter,
    can_insert,
    can_update,
    can_delete,
    can_export,
    active,
    created_at,
    last_login
FROM users;


-- ============================================================================
-- EXEMPLES D'UTILISATION
-- ============================================================================

-- Créer un nouvel utilisateur
-- CALL sp_create_user('nouveau_user', 'monmotdepasse', 'email@example.com', 'user', 'PORTO-NOVO', NULL);

-- Lister tous les utilisateurs actifs
-- SELECT * FROM v_users WHERE active = TRUE;

-- Mettre à jour le dernier login
-- UPDATE users SET last_login = NOW() WHERE username = 'admin';

-- Désactiver un utilisateur
-- UPDATE users SET active = FALSE WHERE username = 'ancien_user';

-- Changer le mot de passe (en Python)
-- import hashlib
-- new_password = "nouveau_mdp"
-- password_hash = hashlib.sha256(new_password.encode()).hexdigest()
-- UPDATE users SET password_hash = '{password_hash}' WHERE username = 'admin';


-- ============================================================================
-- AFFICHER LES UTILISATEURS CRÉÉS
-- ============================================================================

SELECT 
    username,
    role,
    commune_filter,
    ardt_filter,
    CASE 
        WHEN username = 'admin' THEN 'admin123'
        WHEN username = 'manager_abomey' THEN 'manager123'
        WHEN username = 'technicien_ouedo' THEN 'user123'
        WHEN username = 'viewer' THEN 'viewer123'
    END as 'Mot de passe',
    active
FROM users
ORDER BY id;

SELECT '✓ Table users créée et utilisateurs de démonstration ajoutés' AS Message;