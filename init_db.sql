DROP DATABASE IF EXISTS sigweb_db;
CREATE DATABASE sigweb_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE sigweb_db;

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE,
    role ENUM('Admin', 'Opérateur', 'Visualiseur') DEFAULT 'Opérateur',
    full_name VARCHAR(200),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE layers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    layer_type VARCHAR(50),
    feature_count INT DEFAULT 0,
    file_size INT,
    source_filename VARCHAR(255),
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE layer_styles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    layer_id INT NOT NULL UNIQUE,
    stroke_color VARCHAR(7) DEFAULT '#0000FF',
    stroke_weight INT DEFAULT 2,
    stroke_opacity DECIMAL(3,2) DEFAULT 0.80,
    fill_color VARCHAR(7) DEFAULT '#0000FF',
    fill_opacity DECIMAL(3,2) DEFAULT 0.30,
    FOREIGN KEY (layer_id) REFERENCES layers(id) ON DELETE CASCADE
) ENGINE=InnoDB;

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
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

INSERT INTO users (username, password_hash, email, full_name, role) VALUES
('admin', '$2y$10$admin_hash_example_123456789', 'admin@sigweb.local', 'Administrateur', 'Admin'),
('operateur1', '$2y$10$operateur_hash_example_12345', 'op1@sigweb.local', 'Opérateur 1', 'Opérateur'),
('operateur2', '$2y$10$operateur_hash_example_12345', 'op2@sigweb.local', 'Opérateur 2', 'Opérateur'),
('visualiseur1', '$2y$10$visualiseur_hash_example1234', 'viz@sigweb.local', 'Visualiseur', 'Visualiseur');

INSERT INTO layers (user_id, name, layer_type, feature_count, file_size, source_filename) VALUES
(2, 'Parcelles ABOMEY-CALAVI', 'GeoJSON', 150, 245600, 'parcelles_abomey.geojson'),
(2, 'Routes principales', 'GeoJSON', 45, 125400, 'routes_principales.geojson'),
(3, 'Zones d''inondation', 'GeoJSON', 8, 89200, 'zones_inondation.geojson');

INSERT INTO layer_styles (layer_id, stroke_color, stroke_weight, fill_color, fill_opacity) VALUES
(1, '#FF6B6B', 2, '#FF6B6B', 0.3),
(2, '#4ECDC4', 3, '#4ECDC4', 0.2),
(3, '#95E1D3', 2, '#95E1D3', 0.4);

CREATE USER IF NOT EXISTS 'sigweb_app'@'localhost' IDENTIFIED BY 'sigweb_password_secure_123';
GRANT SELECT, INSERT, UPDATE, DELETE ON sigweb_db.* TO 'sigweb_app'@'localhost';
FLUSH PRIVILEGES;
