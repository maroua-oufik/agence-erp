/* Plateforme de gestion commerciale (ERP léger) - Agences web
Script SQL complet - MySQL 8+ */

CREATE DATABASE IF NOT EXISTS agence_erp
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE agence_erp;

/* Table: users */

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  prenom VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'employe') NOT NULL DEFAULT 'employe',
  actif TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_email (email),
  INDEX idx_users_role (role)
) ENGINE=InnoDB;


/* Table: clients */

CREATE TABLE clients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  entreprise VARCHAR(150) NOT NULL,
  contact_principal VARCHAR(150),
  email VARCHAR(150),
  telephone VARCHAR(30),
  adresse VARCHAR(255),
  ville VARCHAR(100),
  pays VARCHAR(100),
  created_by INT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_clients_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_clients_entreprise (entreprise),
  INDEX idx_clients_email (email)
) ENGINE=InnoDB;

/* Table: projects */

CREATE TABLE projects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(150) NOT NULL,
  description TEXT,
  client_id INT NOT NULL,
  date_debut DATE,
  date_fin_prevue DATE,
  statut ENUM('en_attente', 'en_cours', 'termine', 'suspendu') NOT NULL DEFAULT 'en_attente',
  created_by INT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_projects_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE,
  CONSTRAINT fk_projects_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_projects_statut (statut),
  INDEX idx_projects_client (client_id)
) ENGINE=InnoDB;


/* Table: quotes (devis) */

CREATE TABLE quotes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  numero VARCHAR(30) NOT NULL UNIQUE,
  client_id INT NOT NULL,
  date_creation DATE NOT NULL,
  date_expiration DATE,
  statut ENUM('brouillon', 'envoye', 'accepte', 'refuse') NOT NULL DEFAULT 'brouillon',
  taux_tva DECIMAL(5,2) NOT NULL DEFAULT 20.00,
  sous_total DECIMAL(12,2) NOT NULL DEFAULT 0,
  montant_tva DECIMAL(12,2) NOT NULL DEFAULT 0,
  total_ttc DECIMAL(12,2) NOT NULL DEFAULT 0,
  created_by INT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_quotes_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE,
  CONSTRAINT fk_quotes_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_quotes_statut (statut),
  INDEX idx_quotes_client (client_id),
  INDEX idx_quotes_numero (numero)
) ENGINE=InnoDB;

/* Table: quote_items (lignes de devis) */

CREATE TABLE quote_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  quote_id INT NOT NULL,
  description VARCHAR(255) NOT NULL,
  quantite DECIMAL(10,2) NOT NULL DEFAULT 1,
  prix_unitaire DECIMAL(12,2) NOT NULL DEFAULT 0,
  total_ligne DECIMAL(12,2) NOT NULL DEFAULT 0,
  ordre INT NOT NULL DEFAULT 0,
  CONSTRAINT fk_quote_items_quote FOREIGN KEY (quote_id) REFERENCES quotes(id) ON DELETE CASCADE,
  INDEX idx_quote_items_quote (quote_id)
) ENGINE=InnoDB;


/* Table: invoices (factures) */

CREATE TABLE invoices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  numero VARCHAR(30) NOT NULL UNIQUE,
  client_id INT NOT NULL,
  quote_id INT NULL,
  date_emission DATE NOT NULL,
  date_echeance DATE,
  statut ENUM('en_attente', 'emise', 'en_retard', 'annulee') NOT NULL DEFAULT 'en_attente',
  taux_tva DECIMAL(5,2) NOT NULL DEFAULT 20.00,
  montant_ht DECIMAL(12,2) NOT NULL DEFAULT 0,
  montant_tva DECIMAL(12,2) NOT NULL DEFAULT 0,
  montant_ttc DECIMAL(12,2) NOT NULL DEFAULT 0,
  created_by INT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_invoices_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE,
  CONSTRAINT fk_invoices_quote FOREIGN KEY (quote_id) REFERENCES quotes(id) ON DELETE SET NULL,
  CONSTRAINT fk_invoices_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_invoices_statut (statut),
  INDEX idx_invoices_client (client_id),
  INDEX idx_invoices_numero (numero)
) ENGINE=InnoDB;


/* Table: invoice_items (lignes de facture) */

CREATE TABLE invoice_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  invoice_id INT NOT NULL,
  description VARCHAR(255) NOT NULL,
  quantite DECIMAL(10,2) NOT NULL DEFAULT 1,
  prix_unitaire DECIMAL(12,2) NOT NULL DEFAULT 0,
  total_ligne DECIMAL(12,2) NOT NULL DEFAULT 0,
  ordre INT NOT NULL DEFAULT 0,
  CONSTRAINT fk_invoice_items_invoice FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
  INDEX idx_invoice_items_invoice (invoice_id)
) ENGINE=InnoDB;


/* Table: notifications */

CREATE TABLE notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  type ENUM('devis_expire', 'facture_retard', 'nouveau_projet', 'autre') NOT NULL DEFAULT 'autre',
  titre VARCHAR(150) NOT NULL,
  message VARCHAR(255),
  entite_type VARCHAR(30),
  entite_id INT,
  lue TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_notifications_user (user_id),
  INDEX idx_notifications_lue (lue)
) ENGINE=InnoDB;

