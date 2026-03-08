-- ===============================
-- DATABASE
-- ===============================
CREATE DATABASE IF NOT EXISTS mamta_store CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE mamta_store;

-- ===============================
-- USERS (ADMIN / CASHIER LOGIN)
-- ===============================
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'cashier') NOT NULL,
  email VARCHAR(100),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ===============================
-- PRODUCTS (INVENTORY)
-- ===============================
CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  name_marathi VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  barcode VARCHAR(255) NOT NULL,
  stock INT DEFAULT 0,
  mrp DECIMAL(10,2),
  cost_price DECIMAL(10,2),
  selling_price DECIMAL(10,2),
  wholesale_price DECIMAL(10,2),
  free_item_text VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ===============================
-- SALES BILLS (POS MAIN BILL)
-- ===============================
CREATE TABLE sales_bills (
  id INT AUTO_INCREMENT PRIMARY KEY,
  bill_no INT NOT NULL,
  customer_name VARCHAR(100),
  mobile_number VARCHAR(15),
  employee_id INT NOT NULL,
  total_mrp DECIMAL(10,2),
  total_discount DECIMAL(10,2),
  final_amount DECIMAL(10,2),
  online_payment DECIMAL(10,2) DEFAULT 0,
  card_payment DECIMAL(10,2) DEFAULT 0,
  credit_payment DECIMAL(10,2) DEFAULT 0,
  cash_payment DECIMAL(10,2) DEFAULT 0,
  whatsapp_sent TINYINT(1) DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_sales_employee
    FOREIGN KEY (employee_id)
    REFERENCES users(id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ===============================
-- SALES ITEMS (BILL ITEMS)
-- ===============================
CREATE TABLE sales_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  bill_id INT NOT NULL,
  product_id INT NULL,
  product_name VARCHAR(100),
  barcode VARCHAR(50),
  mrp DECIMAL(10,2),
  discount DECIMAL(10,2),
  price_per_unit DECIMAL(10,2),
  quantity DECIMAL(10,2),
  total DECIMAL(10,2),

  CONSTRAINT fk_sales_items_bill
    FOREIGN KEY (bill_id)
    REFERENCES sales_bills(id)
    ON DELETE CASCADE,

  CONSTRAINT fk_sales_items_product
    FOREIGN KEY (product_id)
    REFERENCES products(id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ===============================
-- PURCHASE BILLS (ADMIN)
-- ===============================
CREATE TABLE purchase_bills (
  id INT AUTO_INCREMENT PRIMARY KEY,
  bill_no INT NOT NULL,
  supplier_name VARCHAR(100),
  contact_no VARCHAR(20),
  gst_no VARCHAR(50),
  payment_date DATE,
  payment_time TIME,
  payment_mode VARCHAR(20),
  total_purchase_amount DECIMAL(10,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ===============================
-- PURCHASE ITEMS
-- ===============================
CREATE TABLE purchase_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  purchase_bill_id INT NOT NULL,
  product_id INT NOT NULL,
  cost_price DECIMAL(10,2),
  quantity INT,

  CONSTRAINT fk_purchase_bill
    FOREIGN KEY (purchase_bill_id)
    REFERENCES purchase_bills(id)
    ON DELETE CASCADE,

  CONSTRAINT fk_purchase_product
    FOREIGN KEY (product_id)
    REFERENCES products(id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ===============================
-- PASSWORD RESET (OTP)
-- ===============================
CREATE TABLE password_resets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  otp VARCHAR(6),
  expires_at DATETIME,
  used BOOLEAN DEFAULT FALSE,

  CONSTRAINT fk_password_user
    FOREIGN KEY (user_id)
    REFERENCES users(id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ===============================
-- SAMPLE USERS (CHANGE PASSWORDS)
-- ===============================
INSERT INTO users (username, password, role, email)
VALUES
('Amit Patil', 'Amit@8221', 'admin', 'amitvpatil8221@gmail.com'),
('Ajit Kane', 'Ajit@123', 'cashier', 'amitvpatil8221@gmail.com');
