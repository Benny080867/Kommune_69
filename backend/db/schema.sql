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
  (1, 'Administrator'),
  (2, 'IT-avdeling'),
  (3, 'Ansatt');

INSERT IGNORE INTO categories (category_id, category_name) VALUES
  (1, 'Nettverk'),
  (2, 'Server'),
  (3, 'Sikkerhet'),
  (4, 'Programvare'),
  (5, 'Annet');

CREATE USER IF NOT EXISTS 'api_user'@'10.0.30.10' IDENTIFIED BY 'StrongPassword123';
GRANT SELECT, INSERT, UPDATE ON incident_management.* TO 'api_user'@'10.0.30.10';
FLUSH PRIVILEGES;
