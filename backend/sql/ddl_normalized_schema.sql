-- =============================================
-- Database DDL for normalized model (3NF)
-- =============================================

-- 1) Create database (UTF8MB4) and select it
CREATE DATABASE IF NOT EXISTS pd_menelik_puerta_gosling
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

USE pd_menelik_puerta_gosling;

-- 2) Tables
-- 2.1 Customers
CREATE TABLE IF NOT EXISTS customers (
  customer_id      INT AUTO_INCREMENT PRIMARY KEY,
  full_name        VARCHAR(150) NOT NULL,
  national_id      VARCHAR(50)  NULL,
  email            VARCHAR(150) NULL,
  phone            VARCHAR(30)  NULL,
  address          VARCHAR(255) NULL,
  CONSTRAINT uk_customers_national UNIQUE (national_id),
  CONSTRAINT uk_customers_email    UNIQUE (email)
) ENGINE=InnoDB;

-- 2.2 Platforms
CREATE TABLE IF NOT EXISTS platforms (
  platform_id  INT AUTO_INCREMENT PRIMARY KEY,
  name         VARCHAR(100) NOT NULL,
  CONSTRAINT uk_platforms_name UNIQUE (name)
) ENGINE=InnoDB;

-- 2.3 Invoices
CREATE TABLE IF NOT EXISTS invoices (
  invoice_id      INT AUTO_INCREMENT PRIMARY KEY,
  invoice_number  VARCHAR(50)  NOT NULL,
  billing_period  VARCHAR(20)  NOT NULL,      -- e.g. 2025-08 or 2025-Q3
  amount         DECIMAL(12,2) NOT NULL,
  customer_id     INT          NOT NULL,
  CONSTRAINT uk_invoices_number UNIQUE (invoice_number),
  CONSTRAINT fk_invoices_customer
    FOREIGN KEY (customer_id)
    REFERENCES customers(customer_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  INDEX idx_invoices_customer (customer_id)
) ENGINE=InnoDB;

-- 2.4 Transactions
CREATE TABLE IF NOT EXISTS transactions (
  transaction_id         BIGINT AUTO_INCREMENT PRIMARY KEY,
  transaction_external_id VARCHAR(64) NOT NULL, -- ID from the source system / CSV
  transaction_datetime    DATETIME    NOT NULL,
  transaction_amount      DECIMAL(12,2) NOT NULL,
  paid_amount             DECIMAL(12,2) NULL,
  transaction_status      VARCHAR(30)  NOT NULL,
  transaction_type        VARCHAR(50)  NOT NULL,
  platform_id             INT          NOT NULL,
  customer_id             INT          NOT NULL,
  invoice_id              INT          NULL,
  CONSTRAINT uk_transactions_external UNIQUE (transaction_external_id),
  CONSTRAINT fk_transactions_platform
    FOREIGN KEY (platform_id)
    REFERENCES platforms(platform_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_transactions_customer
    FOREIGN KEY (customer_id)
    REFERENCES customers(customer_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_transactions_invoice
    FOREIGN KEY (invoice_id)
    REFERENCES invoices(invoice_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  INDEX idx_transactions_datetime (transaction_datetime),
  INDEX idx_transactions_customer (customer_id, transaction_datetime),
  INDEX idx_transactions_platform (platform_id, transaction_datetime),
  INDEX idx_transactions_invoice (invoice_id)
) ENGINE=InnoDB;

-- =============================================
-- End of DDL
-- =============================================
