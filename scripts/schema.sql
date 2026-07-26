-- ============================================================
-- ISLAMIC MICROFINANCE CBS — COMPLETE DATABASE SCHEMA
-- MySQL 8.0+  |  All 28 Modules
-- ============================================================

CREATE DATABASE IF NOT EXISTS islamic_mfi CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE islamic_mfi;

SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================
-- MODULE 8: CURRENCY
-- ============================================================
CREATE TABLE IF NOT EXISTS currencies (
  currency_id    INT AUTO_INCREMENT PRIMARY KEY,
  currency_code  VARCHAR(3)   NOT NULL UNIQUE,
  currency_name  VARCHAR(100) NOT NULL,
  symbol         VARCHAR(10)  NOT NULL,
  exchange_rate  DECIMAL(15,6) NOT NULL DEFAULT 1.000000,
  is_base        TINYINT(1)   NOT NULL DEFAULT 0,
  status         ENUM('active','inactive') NOT NULL DEFAULT 'active',
  created_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO currencies (currency_code, currency_name, symbol, exchange_rate, is_base) VALUES
  ('USD', 'US Dollar',       '$',  1.000000, 1),
  ('SOS', 'Somali Shilling', 'Sh', 571.000000, 0),
  ('EUR', 'Euro',            '€',  0.920000, 0);

-- ============================================================
-- MODULE 1: BRANCHES
-- ============================================================
CREATE TABLE IF NOT EXISTS branches (
  branch_id    INT AUTO_INCREMENT PRIMARY KEY,
  branch_code  VARCHAR(20)  NOT NULL UNIQUE,
  branch_name  VARCHAR(150) NOT NULL,
  address      TEXT,
  city         VARCHAR(100),
  phone        VARCHAR(20),
  email        VARCHAR(150),
  manager_name VARCHAR(150),
  status       ENUM('active','inactive','closed') NOT NULL DEFAULT 'active',
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS branch_cash (
  cash_id          INT AUTO_INCREMENT PRIMARY KEY,
  branch_id        INT NOT NULL,
  opening_balance  DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  closing_balance  DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  transaction_date DATE NOT NULL,
  currency_id      INT NOT NULL DEFAULT 1,
  created_by       INT,
  FOREIGN KEY (branch_id) REFERENCES branches(branch_id),
  FOREIGN KEY (currency_id) REFERENCES currencies(currency_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS branch_vaults (
  vault_id    INT AUTO_INCREMENT PRIMARY KEY,
  branch_id   INT NOT NULL,
  vault_name  VARCHAR(100) NOT NULL,
  balance     DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  currency_id INT NOT NULL DEFAULT 1,
  status      ENUM('active','inactive') NOT NULL DEFAULT 'active',
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (branch_id) REFERENCES branches(branch_id),
  FOREIGN KEY (currency_id) REFERENCES currencies(currency_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cash_transfers (
  transfer_id     INT AUTO_INCREMENT PRIMARY KEY,
  from_branch_id  INT NOT NULL,
  to_branch_id    INT NOT NULL,
  amount          DECIMAL(18,2) NOT NULL,
  currency_id     INT NOT NULL DEFAULT 1,
  transfer_date   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reference_no    VARCHAR(50),
  notes           TEXT,
  approved_by     INT,
  status          ENUM('pending','completed','cancelled') NOT NULL DEFAULT 'pending',
  FOREIGN KEY (from_branch_id) REFERENCES branches(branch_id),
  FOREIGN KEY (to_branch_id)   REFERENCES branches(branch_id),
  FOREIGN KEY (currency_id)    REFERENCES currencies(currency_id)
) ENGINE=InnoDB;

-- ============================================================
-- MODULE 2: USERS & SECURITY
-- ============================================================
CREATE TABLE IF NOT EXISTS roles (
  role_id     INT AUTO_INCREMENT PRIMARY KEY,
  role_name   VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO roles (role_name, description) VALUES
  ('Administrator',      'Full system access'),
  ('Branch Manager',     'Branch-level management'),
  ('Credit Officer',     'Financing processing'),
  ('Teller',             'Cash transactions'),
  ('Accountant',         'Financial records'),
  ('Auditor',            'Read-only audit access'),
  ('Compliance Officer', 'Compliance and reporting');

CREATE TABLE IF NOT EXISTS permissions (
  permission_id   INT AUTO_INCREMENT PRIMARY KEY,
  permission_name VARCHAR(100) NOT NULL UNIQUE,
  module          VARCHAR(100),
  description     TEXT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS role_permissions (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  role_id       INT NOT NULL,
  permission_id INT NOT NULL,
  UNIQUE KEY uq_role_perm (role_id, permission_id),
  FOREIGN KEY (role_id)       REFERENCES roles(role_id),
  FOREIGN KEY (permission_id) REFERENCES permissions(permission_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS users (
  user_id       INT AUTO_INCREMENT PRIMARY KEY,
  branch_id     INT,
  role_id       INT NOT NULL,
  full_name     VARCHAR(150) NOT NULL,
  username      VARCHAR(80)  NOT NULL UNIQUE,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  phone         VARCHAR(20),
  must_change_pw TINYINT(1)  NOT NULL DEFAULT 1,
  last_login    DATETIME,
  status        ENUM('active','inactive','suspended') NOT NULL DEFAULT 'active',
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (branch_id) REFERENCES branches(branch_id),
  FOREIGN KEY (role_id)   REFERENCES roles(role_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS audit_logs (
  audit_id    BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT,
  action      VARCHAR(100)  NOT NULL,
  table_name  VARCHAR(100),
  record_id   VARCHAR(100),
  old_values  JSON,
  new_values  JSON,
  ip_address  VARCHAR(45),
  user_agent  VARCHAR(500),
  action_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE INDEX idx_audit_user   ON audit_logs(user_id);
CREATE INDEX idx_audit_date   ON audit_logs(action_date);
CREATE INDEX idx_audit_action ON audit_logs(action);

-- ============================================================
-- MODULE 3: CUSTOMERS
-- ============================================================
CREATE TABLE IF NOT EXISTS customers (
  customer_id     INT AUTO_INCREMENT PRIMARY KEY,
  customer_no     VARCHAR(30)  NOT NULL UNIQUE,
  branch_id       INT,
  first_name      VARCHAR(100) NOT NULL,
  last_name       VARCHAR(100) NOT NULL,
  gender          ENUM('male','female') NOT NULL,
  date_of_birth   DATE,
  phone           VARCHAR(20)  NOT NULL,
  phone_alt       VARCHAR(20),
  email           VARCHAR(150),
  national_id     VARCHAR(50),
  address         TEXT,
  city            VARCHAR(100),
  district        VARCHAR(100),
  customer_type   ENUM('individual','group','sme','corporate') NOT NULL DEFAULT 'individual',
  occupation      VARCHAR(100),
  monthly_income  DECIMAL(18,2),
  kyc_status      ENUM('pending','verified','rejected') NOT NULL DEFAULT 'pending',
  blacklisted     TINYINT(1)   NOT NULL DEFAULT 0,
  notes           TEXT,
  status          ENUM('active','inactive','blacklisted') NOT NULL DEFAULT 'active',
  created_by      INT,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (branch_id)  REFERENCES branches(branch_id),
  FOREIGN KEY (created_by) REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE INDEX idx_cust_no     ON customers(customer_no);
CREATE INDEX idx_cust_phone  ON customers(phone);
CREATE INDEX idx_cust_name   ON customers(first_name, last_name);
CREATE INDEX idx_cust_status ON customers(status);

CREATE TABLE IF NOT EXISTS customer_documents (
  document_id   INT AUTO_INCREMENT PRIMARY KEY,
  customer_id   INT NOT NULL,
  document_type VARCHAR(100) NOT NULL,
  file_name     VARCHAR(255),
  file_path     VARCHAR(500),
  file_size     INT,
  mime_type     VARCHAR(100),
  uploaded_by   INT,
  uploaded_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id)  REFERENCES customers(customer_id) ON DELETE CASCADE,
  FOREIGN KEY (uploaded_by)  REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS document_verifications (
  verification_id     INT AUTO_INCREMENT PRIMARY KEY,
  document_id         INT NOT NULL,
  verified_by         INT,
  verification_date   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  verification_status ENUM('pending','verified','rejected') NOT NULL DEFAULT 'pending',
  notes               TEXT,
  FOREIGN KEY (document_id) REFERENCES customer_documents(document_id) ON DELETE CASCADE,
  FOREIGN KEY (verified_by) REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================================
-- MODULE 4: GROUPS
-- ============================================================
CREATE TABLE IF NOT EXISTS groups (
  group_id       INT AUTO_INCREMENT PRIMARY KEY,
  branch_id      INT,
  group_code     VARCHAR(30)  NOT NULL UNIQUE,
  group_name     VARCHAR(150) NOT NULL,
  group_leader   INT,
  formation_date DATE,
  meeting_day    VARCHAR(20),
  meeting_time   TIME,
  status         ENUM('active','inactive','dissolved') NOT NULL DEFAULT 'active',
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (branch_id)    REFERENCES branches(branch_id),
  FOREIGN KEY (group_leader) REFERENCES customers(customer_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS group_members (
  member_id   INT AUTO_INCREMENT PRIMARY KEY,
  group_id    INT NOT NULL,
  customer_id INT NOT NULL,
  role        ENUM('leader','secretary','treasurer','member') NOT NULL DEFAULT 'member',
  joined_date DATE NOT NULL DEFAULT (CURRENT_DATE),
  left_date   DATE,
  status      ENUM('active','inactive') NOT NULL DEFAULT 'active',
  UNIQUE KEY uq_group_member (group_id, customer_id),
  FOREIGN KEY (group_id)    REFERENCES groups(group_id) ON DELETE CASCADE,
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
) ENGINE=InnoDB;

-- ============================================================
-- MODULE 5: SAVINGS
-- ============================================================
CREATE TABLE IF NOT EXISTS account_types (
  account_type_id   INT AUTO_INCREMENT PRIMARY KEY,
  account_name      VARCHAR(100) NOT NULL,
  description       TEXT,
  minimum_balance   DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  monthly_fee       DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  withdrawal_limit  DECIMAL(18,2),
  is_sharia_compliant TINYINT(1)  NOT NULL DEFAULT 1,
  status            ENUM('active','inactive') NOT NULL DEFAULT 'active',
  created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO account_types (account_name, description, minimum_balance) VALUES
  ('Kayd Caadi',      'Standard savings account',    0.00),
  ('Kayd Gaar ah',    'Fixed deposit savings',      50.00),
  ('Kayd Xiddigta',   'Premium savings account',   100.00);

CREATE TABLE IF NOT EXISTS accounts (
  account_id      INT AUTO_INCREMENT PRIMARY KEY,
  customer_id     INT NOT NULL,
  branch_id       INT NOT NULL,
  account_type_id INT NOT NULL,
  currency_id     INT NOT NULL DEFAULT 1,
  account_no      VARCHAR(30) NOT NULL UNIQUE,
  balance         DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  locked_amount   DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  status          ENUM('active','dormant','frozen','closed') NOT NULL DEFAULT 'active',
  opened_date     DATE NOT NULL DEFAULT (CURRENT_DATE),
  closed_date     DATE,
  opened_by       INT,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id)     REFERENCES customers(customer_id),
  FOREIGN KEY (branch_id)       REFERENCES branches(branch_id),
  FOREIGN KEY (account_type_id) REFERENCES account_types(account_type_id),
  FOREIGN KEY (currency_id)     REFERENCES currencies(currency_id),
  FOREIGN KEY (opened_by)       REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE INDEX idx_acc_no       ON accounts(account_no);
CREATE INDEX idx_acc_customer ON accounts(customer_id);

CREATE TABLE IF NOT EXISTS account_transactions (
  transaction_id   BIGINT AUTO_INCREMENT PRIMARY KEY,
  account_id       INT NOT NULL,
  transaction_type ENUM('deposit','withdrawal','transfer','fee','reversal') NOT NULL,
  amount           DECIMAL(18,2) NOT NULL,
  balance_before   DECIMAL(18,2) NOT NULL,
  balance_after    DECIMAL(18,2) NOT NULL,
  reference_no     VARCHAR(50),
  narration        VARCHAR(255),
  teller_id        INT,
  transaction_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reversal_of      BIGINT,
  FOREIGN KEY (account_id) REFERENCES accounts(account_id),
  FOREIGN KEY (teller_id)  REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE INDEX idx_txn_account ON account_transactions(account_id);
CREATE INDEX idx_txn_date    ON account_transactions(transaction_date);

-- ============================================================
-- MODULE 6: SHARES
-- ============================================================
CREATE TABLE IF NOT EXISTS share_products (
  share_product_id  INT AUTO_INCREMENT PRIMARY KEY,
  share_product_name VARCHAR(150) NOT NULL,
  nominal_value     DECIMAL(18,2) NOT NULL DEFAULT 1.00,
  description       TEXT,
  status            ENUM('active','inactive') NOT NULL DEFAULT 'active',
  created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS share_accounts (
  share_account_id  INT AUTO_INCREMENT PRIMARY KEY,
  customer_id       INT NOT NULL,
  share_product_id  INT NOT NULL,
  total_shares      INT NOT NULL DEFAULT 0,
  total_value       DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  opened_date       DATE NOT NULL DEFAULT (CURRENT_DATE),
  status            ENUM('active','inactive') NOT NULL DEFAULT 'active',
  FOREIGN KEY (customer_id)      REFERENCES customers(customer_id),
  FOREIGN KEY (share_product_id) REFERENCES share_products(share_product_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS share_transactions (
  transaction_id    INT AUTO_INCREMENT PRIMARY KEY,
  share_account_id  INT NOT NULL,
  transaction_type  ENUM('purchase','sale','transfer','dividend') NOT NULL,
  shares            INT NOT NULL,
  price_per_share   DECIMAL(18,2) NOT NULL,
  amount            DECIMAL(18,2) NOT NULL,
  transaction_date  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  processed_by      INT,
  FOREIGN KEY (share_account_id) REFERENCES share_accounts(share_account_id),
  FOREIGN KEY (processed_by)     REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================================
-- MODULE 7: PRODUCT GROUPS
-- ============================================================
CREATE TABLE IF NOT EXISTS product_groups (
  product_group_id   INT AUTO_INCREMENT PRIMARY KEY,
  group_code         VARCHAR(20)  NOT NULL UNIQUE,
  group_name         VARCHAR(150) NOT NULL,
  sharia_contract    ENUM('murabaha','musharaka','mudaraba','ijara','qard_hasan','salam','istisna') NOT NULL,
  description        TEXT,
  status             ENUM('active','inactive') NOT NULL DEFAULT 'active',
  created_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO product_groups (group_code, group_name, sharia_contract) VALUES
  ('MRB', 'Murabaha',   'murabaha'),
  ('MSH', 'Musharaka',  'musharaka'),
  ('MDB', 'Mudaraba',   'mudaraba'),
  ('IJR', 'Ijara',      'ijara'),
  ('QRH', 'Qard Hasan', 'qard_hasan');

-- ============================================================
-- MODULE 9: FUNDING SOURCES
-- ============================================================
CREATE TABLE IF NOT EXISTS funding_sources (
  funding_source_id   INT AUTO_INCREMENT PRIMARY KEY,
  funding_source_name VARCHAR(150) NOT NULL,
  source_type         ENUM('equity','donation','borrowing','government','ngo','other') NOT NULL,
  available_amount    DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  disbursed_amount    DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  currency_id         INT NOT NULL DEFAULT 1,
  start_date          DATE,
  end_date            DATE,
  status              ENUM('active','inactive','exhausted') NOT NULL DEFAULT 'active',
  created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (currency_id) REFERENCES currencies(currency_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS funding_allocations (
  allocation_id       INT AUTO_INCREMENT PRIMARY KEY,
  funding_source_id   INT NOT NULL,
  product_id          INT,
  allocated_amount    DECIMAL(18,2) NOT NULL,
  utilized_amount     DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  allocation_date     DATE NOT NULL DEFAULT (CURRENT_DATE),
  FOREIGN KEY (funding_source_id) REFERENCES funding_sources(funding_source_id)
) ENGINE=InnoDB;

-- ============================================================
-- MODULE 10: PAYMENT TYPES
-- ============================================================
CREATE TABLE IF NOT EXISTS payment_types (
  payment_type_id   INT AUTO_INCREMENT PRIMARY KEY,
  payment_type_name VARCHAR(100) NOT NULL,
  description       TEXT,
  is_mobile_money   TINYINT(1) NOT NULL DEFAULT 0,
  status            ENUM('active','inactive') NOT NULL DEFAULT 'active'
) ENGINE=InnoDB;

INSERT INTO payment_types (payment_type_name, description, is_mobile_money) VALUES
  ('Cash',          'Physical cash payment',     0),
  ('EVC Plus',      'Hormuud EVC Plus',           1),
  ('Zaad',          'Telesom Zaad',               1),
  ('E-Dahab',       'Somtel E-Dahab',             1),
  ('Bank Transfer', 'Bank wire transfer',         0),
  ('Cheque',        'Cheque payment',             0);

-- ============================================================
-- MODULE 11: FINANCING PRODUCTS
-- ============================================================
CREATE TABLE IF NOT EXISTS financing_products (
  product_id          INT AUTO_INCREMENT PRIMARY KEY,
  product_group_id    INT NOT NULL,
  currency_id         INT NOT NULL DEFAULT 1,
  funding_source_id   INT,
  product_code        VARCHAR(30)  NOT NULL UNIQUE,
  product_name        VARCHAR(150) NOT NULL,
  description         TEXT,
  minimum_amount      DECIMAL(18,2) NOT NULL,
  maximum_amount      DECIMAL(18,2) NOT NULL,
  profit_rate         DECIMAL(8,4)  NOT NULL COMMENT 'Annual percentage',
  repayment_frequency ENUM('weekly','biweekly','monthly','quarterly','lump_sum') NOT NULL DEFAULT 'monthly',
  minimum_term        INT NOT NULL DEFAULT 1  COMMENT 'Months',
  maximum_term        INT NOT NULL DEFAULT 24 COMMENT 'Months',
  grace_period        INT NOT NULL DEFAULT 0  COMMENT 'Days',
  requires_guarantor  TINYINT(1) NOT NULL DEFAULT 0,
  requires_collateral TINYINT(1) NOT NULL DEFAULT 0,
  requires_savings    TINYINT(1) NOT NULL DEFAULT 0,
  status              ENUM('active','inactive','draft') NOT NULL DEFAULT 'draft',
  created_by          INT,
  approved_by         INT,
  created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (product_group_id)  REFERENCES product_groups(product_group_id),
  FOREIGN KEY (currency_id)       REFERENCES currencies(currency_id),
  FOREIGN KEY (funding_source_id) REFERENCES funding_sources(funding_source_id),
  FOREIGN KEY (created_by)        REFERENCES users(user_id) ON DELETE SET NULL,
  FOREIGN KEY (approved_by)       REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================================
-- MODULE 12: PRODUCT CONFIGURATION
-- ============================================================
CREATE TABLE IF NOT EXISTS product_rules (
  rule_id    INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  rule_name  VARCHAR(100) NOT NULL,
  rule_value VARCHAR(500),
  rule_type  ENUM('validation','restriction','calculation') NOT NULL DEFAULT 'validation',
  FOREIGN KEY (product_id) REFERENCES financing_products(product_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS product_charges (
  charge_id   INT AUTO_INCREMENT PRIMARY KEY,
  product_id  INT NOT NULL,
  charge_name VARCHAR(100) NOT NULL,
  charge_type ENUM('flat','percentage') NOT NULL DEFAULT 'flat',
  amount      DECIMAL(18,4) NOT NULL,
  when_to_apply ENUM('upfront','on_disbursement','on_repayment','monthly') NOT NULL DEFAULT 'upfront',
  FOREIGN KEY (product_id) REFERENCES financing_products(product_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS product_requirements (
  requirement_id   INT AUTO_INCREMENT PRIMARY KEY,
  product_id       INT NOT NULL,
  requirement_name VARCHAR(100) NOT NULL,
  is_mandatory     TINYINT(1) NOT NULL DEFAULT 1,
  description      TEXT,
  FOREIGN KEY (product_id) REFERENCES financing_products(product_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- MODULE 13: CREDIT SCORING
-- ============================================================
CREATE TABLE IF NOT EXISTS credit_score_factors (
  factor_id        INT AUTO_INCREMENT PRIMARY KEY,
  factor_name      VARCHAR(100) NOT NULL,
  weight_percentage DECIMAL(5,2) NOT NULL,
  description      TEXT
) ENGINE=InnoDB;

INSERT INTO credit_score_factors (factor_name, weight_percentage) VALUES
  ('Payment History',       35.00),
  ('Income Stability',      25.00),
  ('Savings Balance',       15.00),
  ('Group Membership',      10.00),
  ('Business Experience',   10.00),
  ('Collateral Value',       5.00);

CREATE TABLE IF NOT EXISTS credit_scores (
  score_id      INT AUTO_INCREMENT PRIMARY KEY,
  customer_id   INT NOT NULL,
  score_value   DECIMAL(5,2) NOT NULL,
  risk_level    ENUM('low','medium','high','very_high') NOT NULL,
  max_eligible  DECIMAL(18,2),
  score_date    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  scored_by     INT,
  notes         TEXT,
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id),
  FOREIGN KEY (scored_by)   REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS customer_score_details (
  detail_id    INT AUTO_INCREMENT PRIMARY KEY,
  score_id     INT NOT NULL,
  factor_id    INT NOT NULL,
  factor_score DECIMAL(5,2) NOT NULL,
  notes        TEXT,
  FOREIGN KEY (score_id)  REFERENCES credit_scores(score_id) ON DELETE CASCADE,
  FOREIGN KEY (factor_id) REFERENCES credit_score_factors(factor_id)
) ENGINE=InnoDB;

-- ============================================================
-- MODULE 14: GUARANTORS
-- ============================================================
CREATE TABLE IF NOT EXISTS guarantors (
  guarantor_id        INT AUTO_INCREMENT PRIMARY KEY,
  customer_id         INT NOT NULL,
  full_name           VARCHAR(150) NOT NULL,
  phone               VARCHAR(20),
  national_id         VARCHAR(50),
  relationship        VARCHAR(100),
  occupation          VARCHAR(100),
  employer            VARCHAR(150),
  monthly_income      DECIMAL(18,2),
  address             TEXT,
  verification_status ENUM('pending','verified','rejected') NOT NULL DEFAULT 'pending',
  verified_by         INT,
  verified_at         DATETIME,
  created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id),
  FOREIGN KEY (verified_by) REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS guaranteed_savings (
  guaranteed_savings_id INT AUTO_INCREMENT PRIMARY KEY,
  guarantor_id          INT NOT NULL,
  account_id            INT NOT NULL,
  contract_id           INT,
  locked_amount         DECIMAL(18,2) NOT NULL,
  locked_date           DATE NOT NULL DEFAULT (CURRENT_DATE),
  released_date         DATE,
  status                ENUM('locked','released') NOT NULL DEFAULT 'locked',
  FOREIGN KEY (guarantor_id) REFERENCES guarantors(guarantor_id),
  FOREIGN KEY (account_id)   REFERENCES accounts(account_id)
) ENGINE=InnoDB;

-- ============================================================
-- MODULE 15: COLLATERAL
-- ============================================================
CREATE TABLE IF NOT EXISTS collaterals (
  collateral_id         INT AUTO_INCREMENT PRIMARY KEY,
  customer_id           INT NOT NULL,
  collateral_type       ENUM('land','building','vehicle','equipment','livestock','other') NOT NULL,
  collateral_name       VARCHAR(150) NOT NULL,
  description           TEXT,
  estimated_value       DECIMAL(18,2),
  market_value          DECIMAL(18,2),
  forced_sale_value     DECIMAL(18,2),
  ownership_document_no VARCHAR(100),
  location              TEXT,
  valuation_date        DATE,
  valuated_by           VARCHAR(150),
  verification_status   ENUM('pending','verified','rejected') NOT NULL DEFAULT 'pending',
  verified_by           INT,
  photos_path           TEXT,
  status                ENUM('available','pledged','released','disposed') NOT NULL DEFAULT 'available',
  created_at            DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id),
  FOREIGN KEY (verified_by) REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================================
-- MODULE 16: FINANCING APPLICATIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS financing_applications (
  application_id     INT AUTO_INCREMENT PRIMARY KEY,
  application_no     VARCHAR(30) NOT NULL UNIQUE,
  customer_id        INT NOT NULL,
  branch_id          INT NOT NULL,
  product_id         INT NOT NULL,
  group_id           INT,
  requested_amount   DECIMAL(18,2) NOT NULL,
  requested_term     INT NOT NULL COMMENT 'Months',
  purpose            VARCHAR(500),
  purpose_category   VARCHAR(100),
  business_type      VARCHAR(100),
  repayment_source   TEXT,
  guarantor_id       INT,
  collateral_id      INT,
  credit_score_id    INT,
  credit_officer_id  INT,
  application_date   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status             ENUM('draft','submitted','under_review','in_committee','approved','rejected','withdrawn','disbursed') NOT NULL DEFAULT 'draft',
  rejection_reason   TEXT,
  submitted_at       DATETIME,
  reviewed_at        DATETIME,
  decided_at         DATETIME,
  FOREIGN KEY (customer_id)       REFERENCES customers(customer_id),
  FOREIGN KEY (branch_id)         REFERENCES branches(branch_id),
  FOREIGN KEY (product_id)        REFERENCES financing_products(product_id),
  FOREIGN KEY (group_id)          REFERENCES groups(group_id) ON DELETE SET NULL,
  FOREIGN KEY (guarantor_id)      REFERENCES guarantors(guarantor_id) ON DELETE SET NULL,
  FOREIGN KEY (collateral_id)     REFERENCES collaterals(collateral_id) ON DELETE SET NULL,
  FOREIGN KEY (credit_officer_id) REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE INDEX idx_app_customer ON financing_applications(customer_id);
CREATE INDEX idx_app_status   ON financing_applications(status);
CREATE INDEX idx_app_date     ON financing_applications(application_date);

-- ============================================================
-- MODULE 17: APPROVAL WORKFLOW
-- ============================================================
CREATE TABLE IF NOT EXISTS approval_levels (
  level_id         INT AUTO_INCREMENT PRIMARY KEY,
  level_name       VARCHAR(100) NOT NULL,
  level_order      INT NOT NULL,
  min_amount       DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  max_amount       DECIMAL(18,2),
  required_role_id INT,
  FOREIGN KEY (required_role_id) REFERENCES roles(role_id) ON DELETE SET NULL
) ENGINE=InnoDB;

INSERT INTO approval_levels (level_name, level_order, min_amount, max_amount) VALUES
  ('Credit Officer Review', 1, 0,        5000.00),
  ('Branch Manager',        2, 0,        20000.00),
  ('Credit Committee',      3, 5000.01,  NULL);

CREATE TABLE IF NOT EXISTS approval_workflows (
  workflow_id     INT AUTO_INCREMENT PRIMARY KEY,
  application_id  INT NOT NULL,
  level_id        INT NOT NULL,
  assigned_to     INT,
  assigned_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  deadline        DATETIME,
  status          ENUM('pending','approved','rejected','escalated','bypassed') NOT NULL DEFAULT 'pending',
  UNIQUE KEY uq_app_level (application_id, level_id),
  FOREIGN KEY (application_id) REFERENCES financing_applications(application_id),
  FOREIGN KEY (level_id)       REFERENCES approval_levels(level_id),
  FOREIGN KEY (assigned_to)    REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS approval_history (
  history_id     INT AUTO_INCREMENT PRIMARY KEY,
  workflow_id    INT NOT NULL,
  action         ENUM('approved','rejected','returned','escalated','comment') NOT NULL,
  action_by      INT,
  action_date    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  comments       TEXT,
  FOREIGN KEY (workflow_id) REFERENCES approval_workflows(workflow_id) ON DELETE CASCADE,
  FOREIGN KEY (action_by)   REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================================
-- MODULE 18: CREDIT COMMITTEE
-- ============================================================
CREATE TABLE IF NOT EXISTS credit_committees (
  committee_id   INT AUTO_INCREMENT PRIMARY KEY,
  committee_name VARCHAR(150) NOT NULL,
  quorum_count   INT NOT NULL DEFAULT 3,
  status         ENUM('active','inactive') NOT NULL DEFAULT 'active',
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS committee_members (
  member_id    INT AUTO_INCREMENT PRIMARY KEY,
  committee_id INT NOT NULL,
  user_id      INT NOT NULL,
  role         ENUM('chairperson','secretary','member') NOT NULL DEFAULT 'member',
  UNIQUE KEY uq_comm_user (committee_id, user_id),
  FOREIGN KEY (committee_id) REFERENCES credit_committees(committee_id),
  FOREIGN KEY (user_id)      REFERENCES users(user_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS committee_meetings (
  meeting_id     INT AUTO_INCREMENT PRIMARY KEY,
  committee_id   INT NOT NULL,
  meeting_date   DATETIME NOT NULL,
  location       VARCHAR(255),
  minutes        TEXT,
  status         ENUM('scheduled','completed','cancelled') NOT NULL DEFAULT 'scheduled',
  FOREIGN KEY (committee_id) REFERENCES credit_committees(committee_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS committee_decisions (
  decision_id    INT AUTO_INCREMENT PRIMARY KEY,
  committee_id   INT NOT NULL,
  meeting_id     INT,
  application_id INT NOT NULL,
  decision       ENUM('approved','rejected','deferred','conditional') NOT NULL,
  approved_amount DECIMAL(18,2),
  conditions     TEXT,
  voted_yes      INT NOT NULL DEFAULT 0,
  voted_no       INT NOT NULL DEFAULT 0,
  decided_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  notes          TEXT,
  FOREIGN KEY (committee_id)   REFERENCES credit_committees(committee_id),
  FOREIGN KEY (meeting_id)     REFERENCES committee_meetings(meeting_id) ON DELETE SET NULL,
  FOREIGN KEY (application_id) REFERENCES financing_applications(application_id)
) ENGINE=InnoDB;

-- ============================================================
-- MODULE 19: FINANCING CONTRACTS
-- ============================================================
CREATE TABLE IF NOT EXISTS financing_contracts (
  contract_id       INT AUTO_INCREMENT PRIMARY KEY,
  application_id    INT NOT NULL UNIQUE,
  branch_id         INT NOT NULL,
  customer_id       INT NOT NULL,
  contract_no       VARCHAR(50) NOT NULL UNIQUE,
  approved_amount   DECIMAL(18,2) NOT NULL,
  profit_amount     DECIMAL(18,2) NOT NULL,
  total_payable     DECIMAL(18,2) NOT NULL,
  disbursed_amount  DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  outstanding       DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  profit_rate       DECIMAL(8,4)  NOT NULL,
  term_months       INT NOT NULL,
  frequency         ENUM('weekly','biweekly','monthly','quarterly','lump_sum') NOT NULL DEFAULT 'monthly',
  contract_date     DATE NOT NULL DEFAULT (CURRENT_DATE),
  first_payment_date DATE,
  maturity_date     DATE,
  disbursement_date  DATE,
  disbursement_mode  VARCHAR(100),
  status             ENUM('pending_disbursement','active','completed','defaulted','written_off','restructured') NOT NULL DEFAULT 'pending_disbursement',
  officer_id         INT,
  created_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (application_id) REFERENCES financing_applications(application_id),
  FOREIGN KEY (branch_id)      REFERENCES branches(branch_id),
  FOREIGN KEY (customer_id)    REFERENCES customers(customer_id),
  FOREIGN KEY (officer_id)     REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE INDEX idx_contract_customer ON financing_contracts(customer_id);
CREATE INDEX idx_contract_status   ON financing_contracts(status);

CREATE TABLE IF NOT EXISTS contract_collaterals (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  contract_id   INT NOT NULL,
  collateral_id INT NOT NULL,
  FOREIGN KEY (contract_id)   REFERENCES financing_contracts(contract_id),
  FOREIGN KEY (collateral_id) REFERENCES collaterals(collateral_id)
) ENGINE=InnoDB;

-- ============================================================
-- MODULE 20: REPAYMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS repayment_schedules (
  schedule_id     INT AUTO_INCREMENT PRIMARY KEY,
  contract_id     INT NOT NULL,
  installment_no  INT NOT NULL,
  due_date        DATE NOT NULL,
  amount_due      DECIMAL(18,2) NOT NULL,
  principal_due   DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  profit_due      DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  amount_paid     DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  balance         DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  paid_date       DATE,
  days_overdue    INT GENERATED ALWAYS AS (
    CASE WHEN amount_paid < amount_due AND CURRENT_DATE > due_date
    THEN DATEDIFF(CURRENT_DATE, due_date) ELSE 0 END
  ) VIRTUAL,
  status          ENUM('pending','partial','paid','overdue','waived') NOT NULL DEFAULT 'pending',
  UNIQUE KEY uq_contract_inst (contract_id, installment_no),
  FOREIGN KEY (contract_id) REFERENCES financing_contracts(contract_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_schedule_due    ON repayment_schedules(due_date);
CREATE INDEX idx_schedule_status ON repayment_schedules(status);

CREATE TABLE IF NOT EXISTS repayments (
  repayment_id    INT AUTO_INCREMENT PRIMARY KEY,
  schedule_id     INT NOT NULL,
  contract_id     INT NOT NULL,
  payment_type_id INT NOT NULL DEFAULT 1,
  amount_paid     DECIMAL(18,2) NOT NULL,
  penalty_paid    DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  payment_date    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reference_no    VARCHAR(100),
  mobile_txn_ref  VARCHAR(100),
  received_by     INT,
  notes           TEXT,
  FOREIGN KEY (schedule_id)     REFERENCES repayment_schedules(schedule_id),
  FOREIGN KEY (contract_id)     REFERENCES financing_contracts(contract_id),
  FOREIGN KEY (payment_type_id) REFERENCES payment_types(payment_type_id),
  FOREIGN KEY (received_by)     REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE INDEX idx_repay_contract ON repayments(contract_id);
CREATE INDEX idx_repay_date     ON repayments(payment_date);

-- ============================================================
-- MODULE 21: MOBILE MONEY
-- ============================================================
CREATE TABLE IF NOT EXISTS mobile_wallets (
  wallet_id    INT AUTO_INCREMENT PRIMARY KEY,
  customer_id  INT NOT NULL,
  provider     ENUM('evc_plus','zaad','edahab','other') NOT NULL,
  phone_number VARCHAR(20) NOT NULL,
  is_primary   TINYINT(1) NOT NULL DEFAULT 0,
  is_verified  TINYINT(1) NOT NULL DEFAULT 0,
  status       ENUM('active','inactive') NOT NULL DEFAULT 'active',
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_wallet (customer_id, provider, phone_number),
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS mobile_money_transactions (
  transaction_id    BIGINT AUTO_INCREMENT PRIMARY KEY,
  wallet_id         INT,
  customer_id       INT NOT NULL,
  txn_type          ENUM('payment','collection','disbursement','refund') NOT NULL,
  amount            DECIMAL(18,2) NOT NULL,
  currency          VARCHAR(3) NOT NULL DEFAULT 'USD',
  provider_ref      VARCHAR(100),
  internal_ref      VARCHAR(100),
  status            ENUM('pending','success','failed','reversed') NOT NULL DEFAULT 'pending',
  provider_response JSON,
  contract_id       INT,
  transaction_date  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (wallet_id)   REFERENCES mobile_wallets(wallet_id) ON DELETE SET NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id),
  FOREIGN KEY (contract_id) REFERENCES financing_contracts(contract_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================================
-- MODULE 22: SMS & NOTIFICATIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS sms_templates (
  template_id    INT AUTO_INCREMENT PRIMARY KEY,
  template_name  VARCHAR(100) NOT NULL UNIQUE,
  template_code  VARCHAR(50)  NOT NULL UNIQUE,
  message_body   TEXT NOT NULL COMMENT 'Use {variable} placeholders',
  language       ENUM('so','en','ar') NOT NULL DEFAULT 'so',
  status         ENUM('active','inactive') NOT NULL DEFAULT 'active',
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO sms_templates (template_name, template_code, message_body, language) VALUES
  ('Loan Approved',    'LOAN_APPROVED',    'Mudane {name}, codsigaaga maalgelin ee ${amount} waa la ansixiyay. Contract No: {contract_no}', 'so'),
  ('Repayment Due',    'REPAY_DUE',        'Mudane {name}, lacagta dib-u-bixinta {amount} waxay bixinaysa {due_date}. Fadlan bixi waqtigii.', 'so'),
  ('Repayment Received','REPAY_RECEIVED',  'Lacagta ${amount} waa la helay. Mahadsanid. Ref: {ref_no}', 'so'),
  ('Account Opened',   'ACCOUNT_OPENED',   'Mudane {name}, akoonkaaga #{account_no} ayaa la furay. Mahadsanid.', 'so');

CREATE TABLE IF NOT EXISTS sms_logs (
  log_id        BIGINT AUTO_INCREMENT PRIMARY KEY,
  customer_id   INT,
  phone_number  VARCHAR(20) NOT NULL,
  template_id   INT,
  message_body  TEXT NOT NULL,
  status        ENUM('queued','sent','delivered','failed') NOT NULL DEFAULT 'queued',
  provider_ref  VARCHAR(100),
  sent_at       DATETIME,
  delivered_at  DATETIME,
  error_message TEXT,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id) ON DELETE SET NULL,
  FOREIGN KEY (template_id) REFERENCES sms_templates(template_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notification_queue (
  queue_id      INT AUTO_INCREMENT PRIMARY KEY,
  notification_type ENUM('sms','email','push') NOT NULL DEFAULT 'sms',
  recipient_id  INT,
  recipient_ref VARCHAR(50),
  payload       JSON,
  scheduled_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  processed_at  DATETIME,
  status        ENUM('pending','processed','failed') NOT NULL DEFAULT 'pending',
  attempts      INT NOT NULL DEFAULT 0,
  FOREIGN KEY (recipient_id) REFERENCES customers(customer_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================================
-- MODULE 23: GENERAL LEDGER
-- ============================================================
CREATE TABLE IF NOT EXISTS chart_of_accounts (
  gl_account_id  INT AUTO_INCREMENT PRIMARY KEY,
  parent_id      INT,
  account_code   VARCHAR(20)  NOT NULL UNIQUE,
  account_name   VARCHAR(150) NOT NULL,
  account_type   ENUM('asset','liability','equity','income','expense') NOT NULL,
  account_nature ENUM('debit','credit') NOT NULL,
  is_control     TINYINT(1) NOT NULL DEFAULT 0,
  currency_id    INT NOT NULL DEFAULT 1,
  balance        DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  status         ENUM('active','inactive') NOT NULL DEFAULT 'active',
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (parent_id)   REFERENCES chart_of_accounts(gl_account_id) ON DELETE SET NULL,
  FOREIGN KEY (currency_id) REFERENCES currencies(currency_id)
) ENGINE=InnoDB;

-- Default Chart of Accounts
INSERT INTO chart_of_accounts (account_code, account_name, account_type, account_nature) VALUES
  ('1000', 'Assets',                    'asset',     'debit'),
  ('1100', 'Cash and Bank',             'asset',     'debit'),
  ('1110', 'Cash in Hand',              'asset',     'debit'),
  ('1120', 'Cash at Bank',              'asset',     'debit'),
  ('1200', 'Financing Portfolio',       'asset',     'debit'),
  ('1210', 'Murabaha Receivables',      'asset',     'debit'),
  ('1220', 'Musharaka Investments',     'asset',     'debit'),
  ('1230', 'Ijara Assets',              'asset',     'debit'),
  ('1300', 'Other Assets',              'asset',     'debit'),
  ('2000', 'Liabilities',               'liability', 'credit'),
  ('2100', 'Member Savings',            'liability', 'credit'),
  ('2200', 'Share Capital',             'liability', 'credit'),
  ('2300', 'Borrowings',                'liability', 'credit'),
  ('3000', 'Equity',                    'equity',    'credit'),
  ('3100', 'Retained Earnings',         'equity',    'credit'),
  ('4000', 'Income',                    'income',    'credit'),
  ('4100', 'Profit from Financing',     'income',    'credit'),
  ('4200', 'Service Charges',           'income',    'credit'),
  ('5000', 'Expenses',                  'expense',   'debit'),
  ('5100', 'Staff Costs',               'expense',   'debit'),
  ('5200', 'Operating Expenses',        'expense',   'debit'),
  ('5300', 'Provision for Bad Debts',   'expense',   'debit');

CREATE TABLE IF NOT EXISTS gl_journals (
  journal_id     INT AUTO_INCREMENT PRIMARY KEY,
  reference_no   VARCHAR(50)  NOT NULL UNIQUE,
  journal_type   ENUM('manual','system','reversal') NOT NULL DEFAULT 'system',
  journal_date   DATE NOT NULL DEFAULT (CURRENT_DATE),
  description    VARCHAR(500),
  posted_by      INT,
  posted_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reversed_by    INT,
  reversed_at    DATETIME,
  status         ENUM('draft','posted','reversed') NOT NULL DEFAULT 'posted',
  FOREIGN KEY (posted_by)   REFERENCES users(user_id) ON DELETE SET NULL,
  FOREIGN KEY (reversed_by) REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS gl_journal_details (
  detail_id      INT AUTO_INCREMENT PRIMARY KEY,
  journal_id     INT NOT NULL,
  gl_account_id  INT NOT NULL,
  debit          DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  credit         DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  narration      VARCHAR(500),
  FOREIGN KEY (journal_id)    REFERENCES gl_journals(journal_id) ON DELETE CASCADE,
  FOREIGN KEY (gl_account_id) REFERENCES chart_of_accounts(gl_account_id)
) ENGINE=InnoDB;

CREATE INDEX idx_jrn_date    ON gl_journals(journal_date);
CREATE INDEX idx_jrn_type    ON gl_journals(journal_type);
CREATE INDEX idx_jrd_account ON gl_journal_details(gl_account_id);

-- ============================================================
-- MODULE 24: BANK RECONCILIATION
-- ============================================================
CREATE TABLE IF NOT EXISTS bank_accounts (
  bank_account_id  INT AUTO_INCREMENT PRIMARY KEY,
  branch_id        INT,
  bank_name        VARCHAR(150) NOT NULL,
  account_name     VARCHAR(150) NOT NULL,
  account_number   VARCHAR(50)  NOT NULL,
  currency_id      INT NOT NULL DEFAULT 1,
  gl_account_id    INT,
  balance          DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  status           ENUM('active','inactive') NOT NULL DEFAULT 'active',
  FOREIGN KEY (branch_id)     REFERENCES branches(branch_id),
  FOREIGN KEY (currency_id)   REFERENCES currencies(currency_id),
  FOREIGN KEY (gl_account_id) REFERENCES chart_of_accounts(gl_account_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS bank_statements (
  statement_id     INT AUTO_INCREMENT PRIMARY KEY,
  bank_account_id  INT NOT NULL,
  statement_date   DATE NOT NULL,
  description      VARCHAR(500),
  debit            DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  credit           DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  balance          DECIMAL(18,2),
  reference        VARCHAR(100),
  is_matched       TINYINT(1) NOT NULL DEFAULT 0,
  matched_with     INT,
  imported_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (bank_account_id) REFERENCES bank_accounts(bank_account_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS bank_reconciliations (
  reconciliation_id INT AUTO_INCREMENT PRIMARY KEY,
  bank_account_id   INT NOT NULL,
  period_start      DATE NOT NULL,
  period_end        DATE NOT NULL,
  book_balance      DECIMAL(18,2) NOT NULL,
  bank_balance      DECIMAL(18,2) NOT NULL,
  difference        DECIMAL(18,2) GENERATED ALWAYS AS (bank_balance - book_balance) VIRTUAL,
  status            ENUM('draft','completed') NOT NULL DEFAULT 'draft',
  reconciled_by     INT,
  reconciled_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (bank_account_id) REFERENCES bank_accounts(bank_account_id),
  FOREIGN KEY (reconciled_by)   REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================================
-- MODULE 25: RISK MANAGEMENT
-- ============================================================
CREATE TABLE IF NOT EXISTS risk_categories (
  category_id   INT AUTO_INCREMENT PRIMARY KEY,
  category_name VARCHAR(100) NOT NULL,
  description   TEXT
) ENGINE=InnoDB;

INSERT INTO risk_categories (category_name) VALUES
  ('Credit Risk'), ('Liquidity Risk'), ('Operational Risk'),
  ('Market Risk'), ('Compliance Risk'), ('Reputational Risk');

CREATE TABLE IF NOT EXISTS risk_assessments (
  assessment_id  INT AUTO_INCREMENT PRIMARY KEY,
  category_id    INT NOT NULL,
  risk_name      VARCHAR(150) NOT NULL,
  description    TEXT,
  likelihood     ENUM('rare','unlikely','possible','likely','almost_certain') NOT NULL,
  impact         ENUM('negligible','minor','moderate','major','catastrophic') NOT NULL,
  risk_score     INT GENERATED ALWAYS AS (
    CASE likelihood
      WHEN 'rare'           THEN 1
      WHEN 'unlikely'       THEN 2
      WHEN 'possible'       THEN 3
      WHEN 'likely'         THEN 4
      WHEN 'almost_certain' THEN 5
    END *
    CASE impact
      WHEN 'negligible'   THEN 1
      WHEN 'minor'        THEN 2
      WHEN 'moderate'     THEN 3
      WHEN 'major'        THEN 4
      WHEN 'catastrophic' THEN 5
    END
  ) VIRTUAL,
  mitigation     TEXT,
  owner          INT,
  review_date    DATE,
  status         ENUM('open','mitigated','accepted','closed') NOT NULL DEFAULT 'open',
  assessed_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES risk_categories(category_id),
  FOREIGN KEY (owner)       REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS risk_events (
  event_id       INT AUTO_INCREMENT PRIMARY KEY,
  category_id    INT NOT NULL,
  title          VARCHAR(255) NOT NULL,
  description    TEXT,
  severity       ENUM('low','medium','high','critical') NOT NULL,
  financial_loss DECIMAL(18,2),
  reported_by    INT,
  occurred_at    DATE,
  reported_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  resolution     TEXT,
  status         ENUM('open','investigating','resolved','closed') NOT NULL DEFAULT 'open',
  FOREIGN KEY (category_id) REFERENCES risk_categories(category_id),
  FOREIGN KEY (reported_by) REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================================
-- MODULE 26: SOCIAL PERFORMANCE
-- ============================================================
CREATE TABLE IF NOT EXISTS surveys (
  survey_id    INT AUTO_INCREMENT PRIMARY KEY,
  survey_name  VARCHAR(150) NOT NULL,
  description  TEXT,
  survey_type  ENUM('poverty','satisfaction','impact','exit') NOT NULL DEFAULT 'impact',
  status       ENUM('draft','active','closed') NOT NULL DEFAULT 'draft',
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS survey_questions (
  question_id   INT AUTO_INCREMENT PRIMARY KEY,
  survey_id     INT NOT NULL,
  question_text TEXT NOT NULL,
  question_type ENUM('text','number','yes_no','multiple_choice','scale') NOT NULL DEFAULT 'text',
  options       JSON,
  is_required   TINYINT(1) NOT NULL DEFAULT 1,
  order_no      INT NOT NULL DEFAULT 1,
  FOREIGN KEY (survey_id) REFERENCES surveys(survey_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS survey_responses (
  response_id   INT AUTO_INCREMENT PRIMARY KEY,
  survey_id     INT NOT NULL,
  customer_id   INT NOT NULL,
  submitted_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  submitted_by  INT,
  FOREIGN KEY (survey_id)   REFERENCES surveys(survey_id),
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id),
  FOREIGN KEY (submitted_by) REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS survey_answers (
  answer_id    INT AUTO_INCREMENT PRIMARY KEY,
  response_id  INT NOT NULL,
  question_id  INT NOT NULL,
  answer_text  TEXT,
  answer_value DECIMAL(10,2),
  FOREIGN KEY (response_id) REFERENCES survey_responses(response_id) ON DELETE CASCADE,
  FOREIGN KEY (question_id) REFERENCES survey_questions(question_id)
) ENGINE=InnoDB;

-- ============================================================
-- MODULE 27: API & INTEGRATION
-- ============================================================
CREATE TABLE IF NOT EXISTS api_clients (
  client_id     INT AUTO_INCREMENT PRIMARY KEY,
  client_name   VARCHAR(150) NOT NULL,
  client_type   VARCHAR(100),
  contact_email VARCHAR(150),
  is_active     TINYINT(1) NOT NULL DEFAULT 1,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS api_tokens (
  token_id     INT AUTO_INCREMENT PRIMARY KEY,
  client_id    INT NOT NULL,
  token_hash   VARCHAR(255) NOT NULL,
  scopes       JSON,
  expires_at   DATETIME,
  last_used_at DATETIME,
  is_revoked   TINYINT(1) NOT NULL DEFAULT 0,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (client_id) REFERENCES api_clients(client_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS integration_logs (
  log_id        BIGINT AUTO_INCREMENT PRIMARY KEY,
  client_id     INT,
  endpoint      VARCHAR(255),
  method        VARCHAR(10),
  request_body  JSON,
  response_code INT,
  response_body JSON,
  duration_ms   INT,
  logged_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (client_id) REFERENCES api_clients(client_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS webhook_logs (
  webhook_id     INT AUTO_INCREMENT PRIMARY KEY,
  event_type     VARCHAR(100) NOT NULL,
  payload        JSON,
  received_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  processed      TINYINT(1) NOT NULL DEFAULT 0,
  processed_at   DATETIME,
  error_message  TEXT
) ENGINE=InnoDB;

-- ============================================================
-- SEED: Default admin user, branch, and sample data
-- ============================================================
INSERT INTO branches (branch_code, branch_name, address, city, phone, email) VALUES
  ('HQ001', 'Xarunta Dhexe — Muqdisho', 'Makka Al-Mukarama Road', 'Muqdisho', '+252612000001', 'hq@mfi.so'),
  ('BRN002', 'Laanta Xamar Weyne',        'Xamar Weyne District',   'Muqdisho', '+252612000002', 'xamarweyne@mfi.so'),
  ('BRN003', 'Laanta Hodan',              'Hodan District',         'Muqdisho', '+252612000003', 'hodan@mfi.so'),
  ('BRN004', 'Laanta Kismayo',            'Kismayo City Center',    'Kismayo',  '+252612000004', 'kismayo@mfi.so');

-- Password: Admin@1234 (bcrypt hashed)
INSERT INTO users (branch_id, role_id, full_name, username, email, password_hash, must_change_pw, status) VALUES
  (1, 1, 'System Administrator', 'admin',         'admin@mfi.so',         '6c812ea0e3f496f8d8140051f8ce3ca1c663e1ec18fc6fc0428b9483f06f398f', 0, 'active'),
  (1, 2, 'Ahmed Dahir',          'ahmed.manager', 'ahmed@mfi.so',         '6c812ea0e3f496f8d8140051f8ce3ca1c663e1ec18fc6fc0428b9483f06f398f', 1, 'active'),
  (1, 3, 'Faadumo Ali',          'faadumo.co',    'faadumo@mfi.so',       '6c812ea0e3f496f8d8140051f8ce3ca1c663e1ec18fc6fc0428b9483f06f398f', 1, 'active'),
  (1, 4, 'Axmed Cabdi',          'axmed.teller',  'axmed.teller@mfi.so',  '6c812ea0e3f496f8d8140051f8ce3ca1c663e1ec18fc6fc0428b9483f06f398f', 1, 'active');

-- Sample customers
INSERT INTO customers (customer_no, branch_id, first_name, last_name, gender, phone, customer_type, kyc_status, status, created_by) VALUES
  ('CST-2024-0001', 1, 'Faadumo', 'Cali',     'female', '+252611001001', 'individual', 'verified', 'active', 3),
  ('CST-2024-0002', 1, 'Maxamed', 'Xasan',    'male',   '+252611001002', 'individual', 'verified', 'active', 3),
  ('CST-2024-0003', 1, 'Xaliimo', 'Abuukar',  'female', '+252611001003', 'individual', 'verified', 'active', 3),
  ('CST-2024-0004', 1, 'Cabdi',   'Warsame',  'male',   '+252611001004', 'sme',        'verified', 'active', 3);

-- Sample financing product

INSERT INTO funding_sources (funding_source_name, source_type, available_amount, currency_id) VALUES
  ('Shareholder Equity Fund', 'equity', 500000.00, 1),
  ('USAID Grant 2024',        'ngo',    100000.00, 1);

INSERT INTO financing_products (product_group_id, currency_id, funding_source_id, product_code, product_name, minimum_amount, maximum_amount, profit_rate, repayment_frequency, minimum_term, maximum_term, requires_guarantor, status, created_by) VALUES
  (1, 1, 1, 'MRB-001', 'Murabaha Ganacsiga Yar',  500.00,  5000.00,  15.00, 'monthly', 3,  12, 0, 'active', 1),
  (1, 1, 1, 'MRB-002', 'Murabaha Dhismaha',       2000.00, 20000.00, 18.00, 'monthly', 6,  24, 1, 'active', 1),
  (2, 1, 1, 'MSH-001', 'Musharaka Ganacsiga',     5000.00, 50000.00, 20.00, 'monthly', 12, 36, 1, 'active', 1),
  (5, 1, 1, 'QRH-001', 'Qard Hasan Degdeg',        100.00,  1000.00,  0.00, 'monthly', 1,  6,  0, 'active', 1);

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- END OF SCHEMA
-- ============================================================
