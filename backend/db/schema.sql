CREATE DATABASE IF NOT EXISTS incident_management
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE incident_management;

CREATE TABLE IF NOT EXISTS roles (
  role_id INT AUTO_INCREMENT PRIMARY KEY,
  role_name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role_id INT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  must_change_password BOOLEAN NOT NULL DEFAULT FALSE,
  FOREIGN KEY (role_id) REFERENCES roles(role_id)
);

CREATE TABLE IF NOT EXISTS categories (
  category_id INT AUTO_INCREMENT PRIMARY KEY,
  category_name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS incidents (
  incident_id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  description TEXT NOT NULL,
  category_id INT NOT NULL,
  criticality TINYINT NOT NULL,
  status ENUM('Open', 'In Progress', 'Resolved', 'Closed') NOT NULL DEFAULT 'Open',
  created_by INT NOT NULL,
  assigned_to INT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(category_id),
  FOREIGN KEY (created_by) REFERENCES users(user_id),
  FOREIGN KEY (assigned_to) REFERENCES users(user_id),
  CHECK (criticality BETWEEN 1 AND 5)
);

CREATE TABLE IF NOT EXISTS action_logs (
  log_id INT AUTO_INCREMENT PRIMARY KEY,
  incident_id INT NOT NULL,
  user_id INT NOT NULL,
  action_text VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (incident_id) REFERENCES incidents(incident_id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(user_id)
);

INSERT IGNORE INTO roles (role_id, role_name) VALUES
  (1, 'Administrasjon'),
  (2, 'IT-avdeling'),
  (3, 'Driftspersonell');

UPDATE roles SET role_name = 'Administrasjon' WHERE role_id = 1;
UPDATE roles SET role_name = 'IT-avdeling' WHERE role_id = 2;
UPDATE roles SET role_name = 'Driftspersonell' WHERE role_id = 3;

INSERT IGNORE INTO categories (category_id, category_name) VALUES
  (1, 'Nettverk'),
  (2, 'Server'),
  (3, 'Sikkerhet'),
  (4, 'Programvare'),
  (5, 'Annet');

UPDATE categories SET category_name = 'Nettverk' WHERE category_id = 1;
UPDATE categories SET category_name = 'Server' WHERE category_id = 2;
UPDATE categories SET category_name = 'Sikkerhet' WHERE category_id = 3;
UPDATE categories SET category_name = 'Programvare' WHERE category_id = 4;
UPDATE categories SET category_name = 'Annet' WHERE category_id = 5;

CREATE USER IF NOT EXISTS 'api_user'@'10.0.30.10' IDENTIFIED BY 'StrongPassword123';
GRANT SELECT, INSERT, UPDATE ON incident_management.* TO 'api_user'@'10.0.30.10';
FLUSH PRIVILEGES;
