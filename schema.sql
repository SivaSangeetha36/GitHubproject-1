-- Database schema for Ramco Library

CREATE TABLE `libraries` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `uuid` VARCHAR(36) NOT NULL UNIQUE,
  `name` VARCHAR(100) NOT NULL,
  `code` VARCHAR(20) NOT NULL UNIQUE,
  `address` TEXT,
  `phone` VARCHAR(20),
  `email` VARCHAR(100),
  `status` ENUM('ACTIVE', 'INACTIVE') DEFAULT 'ACTIVE',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE `roles` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(50) NOT NULL UNIQUE, -- e.g., SUPER_ADMIN, LIBRARY_ADMIN, LIBRARIAN, STUDENT, FACULTY, GUEST
  `description` VARCHAR(255)
);

CREATE TABLE `permissions` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL UNIQUE, -- e.g., users.view, users.create
  `description` VARCHAR(255)
);

CREATE TABLE `role_permissions` (
  `role_id` INT NOT NULL,
  `permission_id` INT NOT NULL,
  PRIMARY KEY (`role_id`, `permission_id`),
  FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`permission_id`) REFERENCES `permissions`(`id`) ON DELETE CASCADE
);

CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `uuid` VARCHAR(36) NOT NULL UNIQUE,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `institutional_id` VARCHAR(50) NULL UNIQUE,
  `email` VARCHAR(100) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `first_name` VARCHAR(50) NOT NULL,
  `last_name` VARCHAR(50) NOT NULL,
  `phone` VARCHAR(20),
  `role_id` INT NOT NULL,
  `library_id` INT,
  `status` ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED') DEFAULT 'ACTIVE',
  `must_change_password` TINYINT(1) DEFAULT 0,
  `last_login` TIMESTAMP NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` TIMESTAMP NULL,
  FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`),
  FOREIGN KEY (`library_id`) REFERENCES `libraries`(`id`)
);

CREATE TABLE `audit_logs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT,
  `action` VARCHAR(100) NOT NULL,
  `ip_address` VARCHAR(45),
  `user_agent` TEXT,
  `timestamp` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `status` VARCHAR(50),
  `details` JSON,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
);

-- Insert initial roles
INSERT INTO `roles` (`name`, `description`) VALUES
('SUPER_ADMIN', 'Super Administrator with access to all libraries'),
('LIBRARY_ADMIN', 'Administrator for a specific library'),
('LIBRARIAN', 'Librarian staff'),
('STUDENT', 'Student member'),
('FACULTY', 'Faculty member'),
('GUEST', 'Guest user');

-- Insert initial permissions
INSERT INTO `permissions` (`name`, `description`) VALUES
('users.view', 'View users'),
('users.create', 'Create users'),
('users.update', 'Update users'),
('users.delete', 'Delete users'),
('books.view', 'View books'),
('books.create', 'Create books'),
('books.update', 'Update books'),
('books.delete', 'Delete books'),
('books.issue', 'Issue books'),
('books.return', 'Return books'),
('reservations.manage', 'Manage reservations'),
('fines.manage', 'Manage fines'),
('reports.view', 'View reports'),
('settings.manage', 'Manage settings'),
('database.manage', 'Manage database');

-- Insert initial library
INSERT INTO `libraries` (`uuid`, `name`, `code`, `status`) VALUES
(UUID(), 'Ramco Library', 'RMC-MAIN', 'ACTIVE');

-- Insert initial Super Admin user (password is 'admin123')
INSERT INTO `users` (`uuid`, `username`, `email`, `password_hash`, `first_name`, `last_name`, `role_id`, `library_id`, `status`)
SELECT 
  UUID(), 
  'admin', 
  'admin@ramco.edu', 
  '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- password
  'Super', 
  'Admin', 
  (SELECT id FROM roles WHERE name = 'SUPER_ADMIN'), 
  (SELECT id FROM libraries WHERE code = 'RMC-MAIN'), 
  'ACTIVE';
