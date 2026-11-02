-- ============================================================
--  JOD SHOES STORE — Complete MySQL Database Schema + Seed Data
--  Database: jod_shoes_store
--  Encoding: utf8mb4
--  Default Admin: admin@jodshoes.com / password (bcrypt hash below)
--  Default User:  john@example.com  / password
-- ============================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

-- Create and select database
CREATE DATABASE IF NOT EXISTS `jod_shoes_store`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE `jod_shoes_store`;

-- -------------------------------------------------------
-- TABLE: users
-- -------------------------------------------------------
CREATE TABLE `users` (
  `id`            INT UNSIGNED      NOT NULL AUTO_INCREMENT,
  `name`          VARCHAR(120)      NOT NULL,
  `email`         VARCHAR(180)      NOT NULL UNIQUE,
  `password_hash` VARCHAR(255)      NOT NULL,
  `password_plain` VARCHAR(255)     DEFAULT NULL,
  `phone`         VARCHAR(30)       DEFAULT NULL,
  `avatar`        VARCHAR(255)      DEFAULT NULL,
  `role`          ENUM('customer','admin') NOT NULL DEFAULT 'customer',
  `status`        ENUM('active','inactive','suspended') NOT NULL DEFAULT 'active',
  `is_active`     TINYINT(1)        NOT NULL DEFAULT 1,
  `created_at`    TIMESTAMP         NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`    TIMESTAMP         NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_users_email` (`email`),
  KEY `idx_users_role`  (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------
-- TABLE: admins
-- -------------------------------------------------------
CREATE TABLE `admins` (
  `id`            INT UNSIGNED      NOT NULL AUTO_INCREMENT,
  `name`          VARCHAR(120)      NOT NULL,
  `email`         VARCHAR(180)      NOT NULL UNIQUE,
  `password_hash` VARCHAR(255)      NOT NULL,
  `role`          ENUM('super_admin','admin','moderator') NOT NULL DEFAULT 'admin',
  `is_active`     TINYINT(1)        NOT NULL DEFAULT 1,
  `created_at`    TIMESTAMP         NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`    TIMESTAMP         NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------
-- TABLE: categories
-- -------------------------------------------------------
CREATE TABLE `categories` (
  `id`          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  `name`        VARCHAR(80)   NOT NULL UNIQUE,
  `slug`        VARCHAR(80)   NOT NULL UNIQUE,
  `description` TEXT          DEFAULT NULL,
  `image_url`   VARCHAR(255)  DEFAULT NULL,
  `is_active`   TINYINT(1)    NOT NULL DEFAULT 1,
  `sort_order`  INT           NOT NULL DEFAULT 0,
  `created_at`  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_categories_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------
-- TABLE: brands
-- -------------------------------------------------------
CREATE TABLE `brands` (
  `id`          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  `name`        VARCHAR(80)   NOT NULL UNIQUE,
  `slug`        VARCHAR(80)   NOT NULL UNIQUE,
  `logo_url`    VARCHAR(255)  DEFAULT NULL,
  `description` TEXT          DEFAULT NULL,
  `is_active`   TINYINT(1)    NOT NULL DEFAULT 1,
  `created_at`  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------
-- TABLE: products
-- -------------------------------------------------------
CREATE TABLE `products` (
  `id`              INT UNSIGNED      NOT NULL AUTO_INCREMENT,
  `category_id`     INT UNSIGNED      NOT NULL,
  `brand_id`        INT UNSIGNED      DEFAULT NULL,
  `name`            VARCHAR(200)      NOT NULL,
  `slug`            VARCHAR(220)      NOT NULL UNIQUE,
  `description`     TEXT              DEFAULT NULL,
  `specifications`  JSON              DEFAULT NULL,
  `price`           DECIMAL(10,2)     NOT NULL,
  `discount_pct`    DECIMAL(5,2)      NOT NULL DEFAULT 0.00,
  `stock_qty`       INT               NOT NULL DEFAULT 0,
  `sizes`           JSON              DEFAULT NULL,
  `colors`          JSON              DEFAULT NULL,
  `primary_image`   VARCHAR(255)      DEFAULT NULL,
  `is_featured`     TINYINT(1)        NOT NULL DEFAULT 0,
  `is_trending`     TINYINT(1)        NOT NULL DEFAULT 0,
  `is_new_arrival`  TINYINT(1)        NOT NULL DEFAULT 0,
  `is_best_seller`  TINYINT(1)        NOT NULL DEFAULT 0,
  `is_premium`      TINYINT(1)        NOT NULL DEFAULT 0,
  `is_active`       TINYINT(1)        NOT NULL DEFAULT 1,
  `avg_rating`      DECIMAL(3,2)      NOT NULL DEFAULT 0.00,
  `review_count`    INT               NOT NULL DEFAULT 0,
  `sold_count`      INT               NOT NULL DEFAULT 0,
  `created_at`      TIMESTAMP         NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`      TIMESTAMP         NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_products_category` (`category_id`),
  KEY `idx_products_brand`    (`brand_id`),
  KEY `idx_products_slug`     (`slug`),
  KEY `idx_products_featured` (`is_featured`),
  KEY `idx_products_active`   (`is_active`),
  CONSTRAINT `fk_products_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_products_brand`    FOREIGN KEY (`brand_id`)    REFERENCES `brands`     (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------
-- TABLE: product_images
-- -------------------------------------------------------
CREATE TABLE `product_images` (
  `id`          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  `product_id`  INT UNSIGNED  NOT NULL,
  `image_url`   VARCHAR(255)  NOT NULL,
  `alt_text`    VARCHAR(150)  DEFAULT NULL,
  `sort_order`  INT           NOT NULL DEFAULT 0,
  `created_at`  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_product_images_product` (`product_id`),
  CONSTRAINT `fk_product_images_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------
-- TABLE: cart
-- -------------------------------------------------------
CREATE TABLE `cart` (
  `id`          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  `user_id`     INT UNSIGNED  NOT NULL UNIQUE,
  `created_at`  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_cart_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------
-- TABLE: cart_items
-- -------------------------------------------------------
CREATE TABLE `cart_items` (
  `id`          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  `cart_id`     INT UNSIGNED  NOT NULL,
  `product_id`  INT UNSIGNED  NOT NULL,
  `quantity`    INT           NOT NULL DEFAULT 1,
  `size`        VARCHAR(10)   NOT NULL,
  `color`       VARCHAR(40)   DEFAULT NULL,
  `created_at`  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_cart_item` (`cart_id`, `product_id`, `size`, `color`),
  CONSTRAINT `fk_cart_items_cart`    FOREIGN KEY (`cart_id`)    REFERENCES `cart`     (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_cart_items_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------
-- TABLE: wishlist
-- -------------------------------------------------------
CREATE TABLE `wishlist` (
  `id`          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  `user_id`     INT UNSIGNED  NOT NULL UNIQUE,
  `created_at`  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_wishlist_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------
-- TABLE: wishlist_items
-- -------------------------------------------------------
CREATE TABLE `wishlist_items` (
  `id`          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  `wishlist_id` INT UNSIGNED  NOT NULL,
  `product_id`  INT UNSIGNED  NOT NULL,
  `added_at`    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_wishlist_item` (`wishlist_id`, `product_id`),
  CONSTRAINT `fk_wishlist_items_list`    FOREIGN KEY (`wishlist_id`) REFERENCES `wishlist`  (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_wishlist_items_product` FOREIGN KEY (`product_id`)  REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------
-- TABLE: addresses
-- -------------------------------------------------------
CREATE TABLE `addresses` (
  `id`            INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  `user_id`       INT UNSIGNED  NOT NULL,
  `label`         VARCHAR(40)   NOT NULL DEFAULT 'Home',
  `full_name`     VARCHAR(120)  NOT NULL,
  `phone`         VARCHAR(30)   NOT NULL,
  `address_line1` VARCHAR(200)  NOT NULL,
  `address_line2` VARCHAR(200)  DEFAULT NULL,
  `city`          VARCHAR(80)   NOT NULL,
  `state`         VARCHAR(80)   NOT NULL,
  `postal_code`   VARCHAR(20)   NOT NULL,
  `country`       VARCHAR(60)   NOT NULL DEFAULT 'India',
  `is_default`    TINYINT(1)    NOT NULL DEFAULT 0,
  `created_at`    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_addresses_user` (`user_id`),
  CONSTRAINT `fk_addresses_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------
-- TABLE: orders
-- -------------------------------------------------------
CREATE TABLE `orders` (
  `id`              INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  `order_number`    VARCHAR(30)   NOT NULL UNIQUE,
  `user_id`         INT UNSIGNED  NOT NULL,
  `address_id`      INT UNSIGNED  DEFAULT NULL,
  `status`          ENUM('pending','confirmed','processing','shipped','delivered','cancelled') NOT NULL DEFAULT 'pending',
  `payment_method`  VARCHAR(40)   NOT NULL DEFAULT 'cod',
  `payment_status`  ENUM('pending','paid','failed','refunded') NOT NULL DEFAULT 'pending',
  `subtotal`        DECIMAL(10,2) NOT NULL,
  `discount_amt`    DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `shipping_amt`    DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `tax_amt`         DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `total`           DECIMAL(10,2) NOT NULL,
  `coupon_code`     VARCHAR(40)   DEFAULT NULL,
  `notes`           TEXT          DEFAULT NULL,
  `shipped_at`      DATETIME      DEFAULT NULL,
  `delivered_at`    DATETIME      DEFAULT NULL,
  `created_at`      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_orders_user`   (`user_id`),
  KEY `idx_orders_status` (`status`),
  KEY `idx_orders_number` (`order_number`),
  CONSTRAINT `fk_orders_user`    FOREIGN KEY (`user_id`)    REFERENCES `users`     (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_orders_address` FOREIGN KEY (`address_id`) REFERENCES `addresses` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------
-- TABLE: order_items
-- -------------------------------------------------------
CREATE TABLE `order_items` (
  `id`          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  `order_id`    INT UNSIGNED  NOT NULL,
  `product_id`  INT UNSIGNED  NOT NULL,
  `product_name`VARCHAR(200)  NOT NULL,
  `image_url`   VARCHAR(255)  DEFAULT NULL,
  `size`        VARCHAR(10)   NOT NULL,
  `color`       VARCHAR(40)   DEFAULT NULL,
  `quantity`    INT           NOT NULL DEFAULT 1,
  `unit_price`  DECIMAL(10,2) NOT NULL,
  `discount_pct`DECIMAL(5,2)  NOT NULL DEFAULT 0.00,
  `total_price` DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_order_items_order`   (`order_id`),
  KEY `idx_order_items_product` (`product_id`),
  CONSTRAINT `fk_order_items_order`   FOREIGN KEY (`order_id`)   REFERENCES `orders`   (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_order_items_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------
-- TABLE: reviews
-- -------------------------------------------------------
CREATE TABLE `reviews` (
  `id`          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  `product_id`  INT UNSIGNED  NOT NULL,
  `user_id`     INT UNSIGNED  NOT NULL,
  `rating`      TINYINT       NOT NULL DEFAULT 5,
  `title`       VARCHAR(120)  DEFAULT NULL,
  `body`        TEXT          DEFAULT NULL,
  `is_approved` TINYINT(1)    NOT NULL DEFAULT 1,
  `created_at`  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_review_user_product` (`product_id`, `user_id`),
  KEY `idx_reviews_product` (`product_id`),
  CONSTRAINT `fk_reviews_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_reviews_user`    FOREIGN KEY (`user_id`)    REFERENCES `users`    (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------
-- TABLE: coupons
-- -------------------------------------------------------
CREATE TABLE `coupons` (
  `id`              INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  `code`            VARCHAR(40)   NOT NULL UNIQUE,
  `description`     VARCHAR(200)  DEFAULT NULL,
  `discount_type`   ENUM('percent','fixed') NOT NULL DEFAULT 'percent',
  `discount_value`  DECIMAL(10,2) NOT NULL,
  `min_order_amt`   DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `max_discount`    DECIMAL(10,2) DEFAULT NULL,
  `usage_limit`     INT           DEFAULT NULL,
  `used_count`      INT           NOT NULL DEFAULT 0,
  `expires_at`      DATE          DEFAULT NULL,
  `is_active`       TINYINT(1)    NOT NULL DEFAULT 1,
  `created_at`      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_coupons_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------
-- TABLE: messages
-- -------------------------------------------------------
CREATE TABLE `messages` (
  `id`          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  `user_id`     INT UNSIGNED  DEFAULT NULL,
  `name`        VARCHAR(120)  NOT NULL,
  `email`       VARCHAR(180)  NOT NULL,
  `phone`       VARCHAR(30)   DEFAULT NULL,
  `subject`     VARCHAR(200)  DEFAULT NULL,
  `message`     TEXT          NOT NULL,
  `is_read`     TINYINT(1)    NOT NULL DEFAULT 0,
  `created_at`  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_messages_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- SEED DATA
-- ============================================================

-- Admins (password: "password" hashed with bcrypt cost 12)
INSERT INTO `admins` (`name`, `email`, `password_hash`, `role`) VALUES
('JOD Admin', 'admin@jodshoes.com', '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'super_admin'),
('Store Manager', 'manager@jodshoes.com', '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');

-- Categories
INSERT INTO `categories` (`name`, `slug`, `description`, `image_url`, `sort_order`) VALUES
('Men',      'men',      'Premium footwear for men',           'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80', 1),
('Women',    'women',    'Elegant footwear for women',         'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80', 2),
('Kids',     'kids',     'Fun & durable shoes for children',   'https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=800&q=80', 3),
('Premium',  'premium',  'Exclusive luxury collection',        'https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=800&q=80', 4),
('Sports',   'sports',   'High-performance athletic shoes',    'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=800&q=80', 5),
('Running',  'running',  'Engineered for speed & endurance',  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80', 6),
('Sneakers', 'sneakers', 'Iconic street-style sneakers',       'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=800&q=80', 7),
('Casual',   'casual',   'Everyday comfort and style',         'https://images.unsplash.com/photo-1560072810-1cffb09faf0f?auto=format&fit=crop&w=800&q=80', 8),
('Formal',   'formal',   'Classic elegance for every occasion','https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=800&q=80', 9);

-- Brands
INSERT INTO `brands` (`name`, `slug`, `description`) VALUES
('JOD Originals', 'jod-originals', 'JOD in-house premium collection'),
('Nike',           'nike',          'World-leading athletic footwear'),
('Adidas',         'adidas',        'Performance and lifestyle footwear'),
('Puma',           'puma',          'Sport and lifestyle brand'),
('New Balance',    'new-balance',   'Crafted for serious runners'),
('Reebok',         'reebok',        'Classic sport and fitness footwear'),
('Skechers',       'skechers',      'Comfort and casual lifestyle brand'),
('Bata',           'bata',          'Trusted everyday footwear brand'),
('Jordan',         'jordan',        'Legendary basketball & streetwear heritage'),
('Asics',          'asics',         'Japanese high-performance athletic footwear'),
('Converse',       'converse',      'All Star canvas and street icon'),
('Clarks',         'clarks',        'British craftsmanship & iconic desert boots'),
('Timberland',     'timberland',    'Original waterproof outdoor boots'),
('Dr. Martens',    'dr-martens',    'Subcultural air-cushioned bouncing soles'),
('Antigravity',    'antigravity',   'Next-gen zero-gravity nitrogen footwear');

-- Products
INSERT INTO `products`
  (`category_id`, `brand_id`, `name`, `slug`, `description`, `specifications`, `price`, `discount_pct`, `stock_qty`, `sizes`, `colors`, `primary_image`, `is_featured`, `is_trending`, `is_new_arrival`, `is_best_seller`, `is_premium`, `avg_rating`, `review_count`, `sold_count`)
VALUES
-- 1: Men Shoes
(1, 15, 'Antigravity Quantum Pulse X',
  'antigravity-quantum-pulse-x',
  'Engineered with revolutionary zero-gravity nitrogen foam and dynamic carbon plate rebound technology. Designed for supreme agility and unmatched street aesthetics.',
  '{"material":"PrimeKnit & Carbon Weave","sole":"Dual-Density Nitrogen Foam & Vibram","closure":"Speed Lacing","weight":"295g"}',
  8999.00, 15.00, 18,
  '["7","8","9","10","11","12"]',
  '["Black","Neon Orange","Chrome"]',
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
  1, 1, 1, 1, 1, 4.90, 48, 120),

(1, 2, 'Nike Air Zoom Alphafly Stealth',
  'nike-air-zoom-alphafly-stealth',
  'Designed for high-performance marathons and luxury lifestyle. Features dual Zoom Air pods, full-length carbon fiber plate, and AtomKnit breathable upper.',
  '{"material":"AtomKnit 2.0","sole":"ZoomX Foam + Dual Visible Air Pods","closure":"Micro Lacing","weight":"210g"}',
  11999.00, 10.00, 8,
  '["7","8","9","10","11"]',
  '["Stealth Black","Volt Green","Silver"]',
  'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=800&q=80',
  1, 0, 0, 1, 1, 4.80, 32, 85),

(1, 3, 'Adidas Ultraboost 1.0 Obsidian',
  'adidas-ultraboost-1-0-obsidian',
  'The ultimate fusion of high-fashion culture and legendary energy return. Continental Rubber outsole delivers extreme traction on dry and wet surfaces.',
  '{"material":"Primeknit 50% Recycled Yarn","sole":"Full-Length BOOST Cushioning","closure":"Lace-Up","weight":"310g"}',
  8499.00, 20.00, 14,
  '["8","9","10","11","12"]',
  '["Obsidian Black","Triple White","Solar Red"]',
  'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=800&q=80',
  1, 1, 0, 1, 0, 4.70, 64, 190),

(1, 9, 'Air Jordan 1 Retro High OG Chicago',
  'air-jordan-1-retro-high-og-chicago',
  'The iconic high-top silhouette in the legendary Chicago red and black colorway featuring premium leather construction, padded high ankle collars, and Air-Sole cushioning.',
  '{"material":"Full-Grain Genuine Leather","sole":"Solid Rubber Cupsole with Encapsulated Air","closure":"Lace-Up","weight":"430g"}',
  16995.00, 10.00, 9,
  '["7","8","9","10","11","12"]',
  '["Varsity Red/White/Black","Bred Toe","Royal Blue"]',
  'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=800&q=80',
  1, 1, 1, 1, 1, 4.95, 128, 310),

(1, 5, 'New Balance 550 Vintage White Navy',
  'new-balance-550-vintage-white-navy',
  'Tribute to 1989 basketball heritage. Clean low-top silhouette with perforated side panels, vintage off-white accents, and rugged rubber traction sole.',
  '{"material":"Premium Cow Leather & Suede","sole":"Non-Marking Heritage Rubber Cupsole","closure":"Lace-Up","weight":"390g"}',
  10999.00, 15.00, 15,
  '["7","8","9","10","11"]',
  '["White/Navy","White/Green","Panda"]',
  'https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?auto=format&fit=crop&w=800&q=80',
  0, 1, 0, 1, 0, 4.75, 56, 140),

(1, 6, 'Reebok Club C 85 Vintage Chalk',
  'reebok-club-c-85-vintage-chalk',
  'Authentic 80s court styling rendered in ultra-soft garment leather with soft terry cloth lining and archival vintage logo window.',
  '{"material":"Soft Garment Leather","sole":"Die-cut EVA Midsole + Rubber Outsole","closure":"Lace-Up","weight":"340g"}',
  6599.00, 25.00, 20,
  '["7","8","9","10","11"]',
  '["Chalk/Glen Green","Triple White","Chalk/Navy"]',
  'https://images.unsplash.com/photo-1531310197839-ccf54634509e?auto=format&fit=crop&w=800&q=80',
  0, 0, 0, 0, 0, 4.65, 42, 98),

-- 2: Women Shoes
(2, 2, 'Nike Air Force 1 Shadow Pastel Glow',
  'nike-air-force-1-shadow-pastel-glow',
  'A playful twist on the classic AF1 design. Featuring double branding, layered pastel leather panels, and an exaggerated midsole for a modern feminine statement.',
  '{"material":"Layered Genuine Leather","sole":"Exaggerated Foam Midsole with Nike Air","closure":"Lace-Up","weight":"345g"}',
  7999.00, 15.00, 12,
  '["4","5","6","7","8","9"]',
  '["Pastel Ivory/Pink","Triple White","Coconut Milk"]',
  'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80',
  1, 1, 0, 1, 0, 4.80, 42, 115),

(2, 1, 'JOD Celestial Stiletto Diamond Edition',
  'jod-celestial-stiletto-diamond-edition',
  'Handcrafted in Italy from mirror-finish metallic leather. Accented with pave crystals on the delicate ankle strap and elevated on a signature 100mm carbon-stabilized heel.',
  '{"material":"Mirror Metallic Italian Calfskin","sole":"Hand-Finished Genuine Leather Outsole","closure":"Crystal Ankle Strap","weight":"190g"}',
  14999.00, 10.00, 6,
  '["5","6","7","8","9"]',
  '["Electric Gold","Silver Diamond","Midnight Sapphire"]',
  'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=80',
  1, 0, 1, 0, 1, 4.90, 29, 65),

(2, 4, 'Puma Carina Street Prism Luxe',
  'puma-carina-street-prism-luxe',
  'Retro 80s California street style elevated with modern platform profile and SoftFoam+ comfort insert for all-day cushioning.',
  '{"material":"Premium Full-Grain Leather","sole":"Elevated Platform Rubber Outsole","closure":"Standard Laces","weight":"320g"}',
  4999.00, 25.00, 14,
  '["5","6","7","8","9"]',
  '["Puma White","Prism Violet","Rose Mist"]',
  'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=800&q=80',
  0, 0, 0, 1, 0, 4.60, 18, 54),

(2, 5, 'New Balance 327 Sea Salt Moonbeam',
  'new-balance-327-sea-salt-moonbeam',
  'Bold 70s wedge silhouette redesigned with an oversized asymmetric N logo and wrap-around trail-inspired lugged rubber outsole.',
  '{"material":"Suede Overlays & Nylon","sole":"Flared EVA Midsole + Lugged Rubber","closure":"Lace-Up","weight":"275g"}',
  8999.00, 20.00, 11,
  '["4","5","6","7","8"]',
  '["Sea Salt/Moonbeam","Castlerock","Rose Water"]',
  'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=80',
  1, 1, 0, 1, 0, 4.82, 61, 150),

(2, 1, 'JOD Milano Velvet Pointed Pump',
  'jod-milano-velvet-pointed-pump',
  'Sculpted in rich Italian plush velvet with cushioned memory foam arch support and a sleek 85mm stiletto heel for formal galas and cocktail evenings.',
  '{"material":"Italian Silk Velvet","sole":"Hand-Stitched Calf Leather","closure":"Slip-On","weight":"210g"}',
  11499.00, 0.00, 7,
  '["5","6","7","8","9"]',
  '["Royal Burgundy","Midnight Navy","Emerald Green"]',
  'https://images.unsplash.com/photo-1588117260148-b47818741c74?auto=format&fit=crop&w=800&q=80',
  1, 0, 1, 0, 1, 4.92, 24, 40),

-- 3: Kids Shoes
(3, 2, 'Nike Air Max Bolt Kids Neon Pulse',
  'nike-air-max-bolt-kids-neon-pulse',
  'Built for speed, games, and energy. Full visible Max Air unit under the heel offers supreme bounce, reinforced by a double-stitched durable toe cap.',
  '{"material":"Breathable Mesh & Leather Overlays","sole":"Max Air Heel Pod & Rubber Waffle Tread","closure":"Elastic Laces + Velcro Strap","weight":"185g"}',
  3999.00, 10.00, 15,
  '["1","2","3","4","5"]',
  '["Neon Green/Black","Hyper Royal","Wolf Grey"]',
  'https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=800&q=80',
  1, 1, 1, 0, 0, 4.80, 23, 75),

(3, 3, 'Adidas Tensaur Run Kids Active',
  'adidas-tensaur-run-kids-active',
  'Lightweight, durable, and ready for all-day recess. Features hook-and-loop adjustable strap closure and non-marking EVA compound sole.',
  '{"material":"High-Flex Synthetic Textile","sole":"Non-Marking EVA Unitsole","closure":"Dual Velcro Straps","weight":"160g"}',
  2999.00, 20.00, 22,
  '["1","2","3","4","5"]',
  '["Signal Red","Bright Royal","Core Black"]',
  'https://images.unsplash.com/photo-1575537302964-96cd47c06b1b?auto=format&fit=crop&w=800&q=80',
  1, 0, 0, 1, 0, 4.60, 35, 110),

(3, 4, 'Puma Smash V2 Kids Leather Court',
  'puma-smash-v2-kids-leather-court',
  'Durable clean leather upper built with easy hook-and-loop velcro closures and a non-marking rubber sole built for school and playground sports.',
  '{"material":"Genuine Leather & Overlays","sole":"Non-Marking Rubber Cupsole","closure":"Velcro Straps","weight":"195g"}',
  2499.00, 15.00, 25,
  '["1","2","3","4"]',
  '["White/Black","Navy/White","All White"]',
  'https://images.unsplash.com/photo-1508609349937-5ec4ae374ebf?auto=format&fit=crop&w=800&q=80',
  0, 0, 0, 1, 0, 4.62, 28, 92),

(3, 7, 'Skechers S-Lights Mega-Surge Glow',
  'skechers-s-lights-mega-surge-glow',
  'Lightweight athletic sneaker with integrated kinetic shock-absorbing pods that illuminate with vibrant LED bursts upon every energetic step.',
  '{"material":"Woven Mesh Fabric","sole":"Light-Up Shock Absorbing Midsole","closure":"Slip-On with Bungee & Strap","weight":"175g"}',
  3299.00, 20.00, 14,
  '["1","2","3","4"]',
  '["Navy/Lime Light","Black/Red Glow","Blue/Orange"]',
  'https://images.unsplash.com/photo-1565814636199-ae8133055c1c?auto=format&fit=crop&w=800&q=80',
  0, 1, 1, 0, 0, 4.78, 31, 88),

-- 4: Premium Shoes
(4, 1, 'JOD Sovereign Imperial 24K Loafer',
  'jod-sovereign-imperial-24k-loafer',
  'Meticulously crafted from midnight black calfskin leather and adorned with an authentic 24K electroplated gold crest. Individually numbered collector drop.',
  '{"material":"French Calfskin & 24K Gold Crest","sole":"Goodyear Welted Oak-Bark Leather","closure":"Slip-On Formal Loafer","weight":"410g"}',
  18999.00, 5.00, 5,
  '["7","8","9","10","11"]',
  '["Onyx Black & Gold","Rich Espresso","Imperial Burgundy"]',
  'https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=800&q=80',
  1, 0, 0, 1, 1, 4.95, 21, 35),

(4, 15, 'Antigravity HyperNova Quantum Gold',
  'antigravity-hypernova-quantum-gold',
  'The pinnacle of high-tech footwear. Featuring illuminated electroluminescent side panels, bespoke carbon fiber arch chassis, and custom zero-gravity foam matrix.',
  '{"material":"Kevlar Weave + Electro-Responsive Accents","sole":"Dual Carbon Plates + Nitrogen Cloud Soles","closure":"Motorized Auto-Tighten Micro-Dial","weight":"270g"}',
  22999.00, 10.00, 4,
  '["8","9","10","11"]',
  '["Quantum Gold","Cyber Chrome","Void Black"]',
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
  1, 1, 1, 0, 1, 5.00, 14, 28),

(4, 1, 'JOD Eclipse Carbon Limited Drop',
  'jod-eclipse-carbon-limited-drop',
  'Strictly limited to 500 numbered pairs worldwide. Constructed with aerospace-grade carbon fiber shank, nitrogen foam midsole, and titanium lace eyelets.',
  '{"material":"Reflective Carbon Matrix & Italian Nubuck","sole":"Nitrogen Foam + Aerospace Carbon Plate","closure":"Titanium Speed Lacing","weight":"245g"}',
  24999.00, 0.00, 3,
  '["7","8","9","10","11"]',
  '["Midnight Black","Stealth Titanium Grey"]',
  'https://images.unsplash.com/photo-1597045566677-8cf032ed6634?auto=format&fit=crop&w=800&q=80',
  1, 0, 1, 0, 1, 5.00, 22, 18),

(4, 15, 'Triple S Clear Sole Chunky Luxury',
  'triple-s-clear-sole-chunky-luxury',
  'The definitive architectural chunky luxury sneaker. Featuring a 3-layered clear injected TPU sole, size embroidery at edge of toe, and two-tone athletic hiking laces.',
  '{"material":"Non-Leather Mesh & Technical Fabric","sole":"3-Layered Clear Injected Sole with TPU","closure":"Athletic Round Laces","weight":"690g"}',
  28999.00, 15.00, 6,
  '["7","8","9","10","11"]',
  '["Clear Sole Noir","Triple White","Fluo Yellow/Grey"]',
  'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=800&q=80',
  1, 1, 0, 0, 1, 4.88, 36, 45),

-- 5: Sports Shoes
(5, 2, 'Nike ZoomX Vaporfly NEXT% 3 Electric',
  'nike-zoomx-vaporfly-next-3-electric',
  'Catch them if you can. The undisputed marathon king built with ultralight ZoomX foam and an aggressive full-length carbon Flyplate for explosive forward propulsion.',
  '{"material":"Engineered Flyknit Breathable","sole":"Nike ZoomX Foam + Carbon Fiber Flyplate","closure":"Offset Speed Lacing","weight":"198g"}',
  15999.00, 10.00, 11,
  '["7","8","9","10","11","12"]',
  '["Electric Lime / Volt","Deep Royal Blue","Laser Orange"]',
  'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=800&q=80',
  1, 1, 1, 1, 0, 4.90, 53, 140),

(5, 3, 'Adidas Adizero Adios Pro 3 Solar',
  'adidas-adizero-adios-pro-3-solar',
  'Record-shattering marathon racing shoe with carbon-infused ENERGYRODS 2.0 and dual layers of resilient Lightstrike Pro foam cushioning.',
  '{"material":"Celermesh 2.0 Ultralight Monomesh","sole":"Dual Lightstrike Pro + Carbon ENERGYRODS","closure":"Performance Lacing","weight":"215g"}',
  16499.00, 15.00, 8,
  '["8","9","10","11","12"]',
  '["Solar Red/Pulse Mint","Core Black/Beam Yellow"]',
  'https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?auto=format&fit=crop&w=800&q=80',
  0, 1, 0, 1, 0, 4.89, 47, 120),

(5, 4, 'Puma Deviate Nitro Elite 2 Fireglow',
  'puma-deviate-nitro-elite-2-fireglow',
  'Ultra-responsive racing shoe built with NITRO Elite nitrogen-injected PEBA foam and INNOPLATE thermoformed carbon fiber propulsion.',
  '{"material":"Mono-Mesh with PWRTAPE","sole":"NITRO Elite Foam + Carbon INNOPLATE","closure":"Lace-Up","weight":"191g"}',
  12999.00, 20.00, 13,
  '["7","8","9","10","11"]',
  '["Fireglow Orange","Fast Yellow","Puma White"]',
  'https://images.unsplash.com/photo-1562183241-b937e95585b6?auto=format&fit=crop&w=800&q=80',
  0, 0, 0, 0, 0, 4.76, 33, 78),

-- 6: Running Shoes
(6, 10, 'Asics Superblast 2 Turbo Energy',
  'asics-superblast-2-turbo-energy',
  'Max-cushion powerhouse engineered with FF BLAST TURBO foam for springy rebound and supreme road endurance without excess weight.',
  '{"material":"Asymmetric Woven Mesh","sole":"FF BLAST TURBO + FF BLAST PLUS Stack","closure":"Gusseted Tongue Lacing","weight":"249g"}',
  14500.00, 10.00, 10,
  '["8","9","10","11"]',
  '["Paris Red / Neon Lime","Sunrise Red","Deep Navy"]',
  'https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=800&q=80',
  1, 1, 1, 1, 0, 4.94, 62, 160),

(6, 5, 'New Balance Fresh Foam X 1080v13 Ocean',
  'new-balance-fresh-foam-x-1080v13-ocean',
  'Cloud-soft underfoot cushioning with seamless engineered mesh upper and rocker profile for silky smooth heel-to-toe transitions.',
  '{"material":"Hypoknit Breathable Upper","sole":"Fresh Foam X Bio-Based + NDurance Rubber","closure":"Lace-Up","weight":"262g"}',
  11999.00, 15.00, 14,
  '["7","8","9","10","11","12"]',
  '["Ocean Blue/Cobalt","Black/White","Starlight Silver"]',
  'https://images.unsplash.com/photo-1605348532760-6753d2c43329?auto=format&fit=crop&w=800&q=80',
  0, 0, 0, 0, 0, 4.81, 45, 95),

-- 7: Sneakers
(7, 2, 'Nike Dunk Low Retro Panda Black White',
  'nike-dunk-low-retro-panda-black-white',
  'The world-famous streetwear staple. Crisp monochrome black and white leather overlays with padded low collar and iconic pivot-circle traction.',
  '{"material":"Genuine Leather Color Blocking","sole":"Stitched Rubber Cupsole with Pivot Circle","closure":"Flat Woven Laces","weight":"390g"}',
  8295.00, 5.00, 24,
  '["6","7","8","9","10","11"]',
  '["Black/White Panda","Medium Olive","Grey Fog"]',
  'https://images.unsplash.com/photo-1582588678413-dbf45f4823e9?auto=format&fit=crop&w=800&q=80',
  1, 1, 0, 1, 0, 4.91, 210, 450),

(7, 9, 'Air Jordan 4 Retro Military Black',
  'air-jordan-4-retro-military-black',
  'Iconic 1989 Tinker Hatfield masterpiece featuring mesh quarter panels, sculpted wing eyelets, visible Air-Sole unit, and smooth white leather upper.',
  '{"material":"Smooth White Leather & Suede Toe","sole":"Polyurethane Midsole + Visible Air","closure":"Lace-Up with TPU Wings","weight":"475g"}',
  17995.00, 10.00, 7,
  '["8","9","10","11","12"]',
  '["White/Black/Neutral Grey","Bred 4","Thunder Yellow"]',
  'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?auto=format&fit=crop&w=800&q=80',
  1, 1, 1, 1, 1, 4.96, 114, 280),

(7, 11, 'Converse Chuck 70 Vintage High Red',
  'converse-chuck-70-vintage-high-red',
  'Built to original 1970s specifications with heavy-grade 12oz organic canvas, higher gloss rubber foxing, winged tongue stitching, and cushioned OrthoLite footbed.',
  '{"material":"12oz Heavy Organic Canvas","sole":"Glossy Rubber Foxing + OrthoLite","closure":"Nickel Eyelets Lace-Up","weight":"410g"}',
  5499.00, 20.00, 19,
  '["5","6","7","8","9","10","11"]',
  '["Enamel Red","Parchment Off-White","Black Vintage"]',
  'https://images.unsplash.com/photo-1607522370275-f14206abe5d3?auto=format&fit=crop&w=800&q=80',
  0, 0, 0, 0, 0, 4.79, 76, 195),

(7, 3, 'Adidas Originals Samba OG Cloud White',
  'adidas-originals-samba-og-cloud-white',
  'Archival indoor soccer legend transformed into a worldwide fashion staple. Features suede T-toe reinforcement, serrated leather 3-Stripes, and gum rubber outsole.',
  '{"material":"Full-Grain Leather with Suede T-Toe","sole":"Low-Profile Gum Rubber Outsole","closure":"Lace-Up","weight":"335g"}',
  7999.00, 10.00, 21,
  '["6","7","8","9","10","11"]',
  '["Cloud White/Core Black/Gum","Core Black/White","Collegiate Green"]',
  'https://images.unsplash.com/photo-1556906781-9a412961c28c?auto=format&fit=crop&w=800&q=80',
  1, 1, 0, 1, 0, 4.87, 182, 380),

-- 8: Casual Shoes & Boots
(8, 13, 'Timberland 6-Inch Premium Wheat Boot',
  'timberland-6-inch-premium-wheat-boot',
  'The original waterproof boot made from premium nubuck leather, seam-sealed construction, rustproof hardware, and anti-fatigue comfort technology.',
  '{"material":"Waterproof Premium Nubuck","sole":"Lugged Rubber Outsole + Anti-Fatigue Insole","closure":"Taslan Fiber Laces","weight":"680g"}',
  13999.00, 10.00, 12,
  '["7","8","9","10","11"]',
  '["Classic Wheat Nubuck","All Black","Rust Brown"]',
  'https://images.unsplash.com/photo-1603808033192-082d6919d3e1?auto=format&fit=crop&w=800&q=80',
  1, 1, 0, 1, 0, 4.89, 142, 290),

(8, 12, 'Clarks Desert Boot Beeswax Leather',
  'clarks-desert-boot-beeswax-leather',
  'Designed in 1949 by Nathan Clark. Authentic beeswax pull-up leather upper with simple two-eyelet lacing and natural plantation crepe rubber sole.',
  '{"material":"Beeswax Pull-Up Leather","sole":"Natural Plantation Crepe Rubber","closure":"Two-Eyelet Lace-Up","weight":"430g"}',
  8499.00, 15.00, 18,
  '["7","8","9","10","11"]',
  '["Beeswax Brown","Oak Suede","Black Leather"]',
  'https://images.unsplash.com/photo-1560072810-1cffb09faf0f?auto=format&fit=crop&w=800&q=80',
  0, 0, 0, 0, 0, 4.77, 68, 110),

(8, 14, 'Dr. Martens 1461 Smooth Leather 3-Eye',
  'dr-martens-1461-smooth-leather-3-eye',
  'Subcultural icon built with ultra-durable smooth leather, yellow welt stitching, grooved edges, and air-cushioned bouncing soles.',
  '{"material":"100% Airwair Smooth Leather","sole":"Air-Cushioned Bouncing Sole Goodyear Welt","closure":"3-Eyelet Lacing","weight":"520g"}',
  11999.00, 10.00, 14,
  '["6","7","8","9","10","11"]',
  '["Black Smooth","Cherry Red","White Smooth"]',
  'https://images.unsplash.com/photo-1578116922645-3976907a7671?auto=format&fit=crop&w=800&q=80',
  1, 1, 0, 0, 0, 4.86, 95, 180),

(8, 7, 'Skechers GOwalk 6 Slip-On Cloud Walk',
  'skechers-gowalk-6-slip-on-cloud-walk',
  'Effortless slip-on comfort featuring high-rebound ultra-lightweight Hyper Pillar Technology and Air-Cooled Goga Mat breathable insole.',
  '{"material":"Stretch Fit Engineered Knit","sole":"Dual-Density Hyper Pillar + ULTRA GO","closure":"Slip-On Stretch Fit","weight":"190g"}',
  4799.00, 20.00, 26,
  '["5","6","7","8","9"]',
  '["Charcoal Grey","Mauve Pink","Black/White"]',
  'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80',
  0, 0, 0, 1, 0, 4.74, 81, 175),

-- 9: Formal Shoes
(9, 8, 'Bata Ambassador Handcrafted Brogue',
  'bata-ambassador-handcrafted-brogue',
  'Hand-burnished cognac European calfskin leather with intricate wingtip perforations, stacked wooden heel, and Blake-stitched leather sole.',
  '{"material":"Hand-Finished Calfskin Leather","sole":"Blake-Stitched Leather & Anti-Skid Pod","closure":"Waxed Cotton Closed Lacing","weight":"440g"}',
  4499.00, 15.00, 20,
  '["7","8","9","10","11"]',
  '["Cognac Tan","Midnight Black","Rich Walnut Brown"]',
  'https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=800&q=80',
  1, 0, 0, 1, 0, 4.65, 67, 130),

(9, 1, 'JOD Prestige Cap-Toe Oxford Onyx',
  'jod-prestige-cap-toe-oxford-onyx',
  'The definitive executive formal dress shoe. Seamless closed lacing, full-grain Italian box calf leather, and mirror-gloss hand-finished toe cap.',
  '{"material":"Italian Box Calf Leather","sole":"Goodyear Welt Leather Sole","closure":"5-Eyelet Oxford Lacing","weight":"430g"}',
  13999.00, 10.00, 8,
  '["7","8","9","10","11"]',
  '["Onyx Black","Bordeaux Cherry","Deep Tan"]',
  'https://images.unsplash.com/photo-1590099543482-3b036573c7fa?auto=format&fit=crop&w=800&q=80',
  1, 0, 1, 0, 1, 4.93, 38, 70),

(9, 12, 'Clarks Craftmaster Derby Brown Tan',
  'clarks-craftmaster-derby-brown-tan',
  'British heritage Derby crafted with hand-selected wax leather, leather welt, and dual-density Cushion Plus footbed for effortless office elegance.',
  '{"material":"Hand-Selected Waxed Leather","sole":"Dual-Density Cushion Plus Insole","closure":"Open Derby Lacing","weight":"415g"}',
  7999.00, 20.00, 15,
  '["7","8","9","10","11"]',
  '["British Tan","Dark Brown","Black"]',
  'https://images.unsplash.com/photo-1535043934128-cf0b28d52f95?auto=format&fit=crop&w=800&q=80',
  0, 0, 0, 0, 0, 4.72, 49, 85),

(9, 1, 'JOD Bella Suede Stiletto Pump Nude',
  'jod-bella-suede-stiletto-pump-nude',
  'Handmade Italian velvet suede high heel with sculpted 90mm stiletto, padded leather footbed, and non-slip rose gold accented sole.',
  '{"material":"Italian Kid Suede Leather","sole":"Natural Leather Outsole Anti-Slip","closure":"Slip-On","weight":"205g"}',
  9999.00, 15.00, 9,
  '["5","6","7","8","9"]',
  '["Nude Blush","Classic Black Suede","Scarlet Red"]',
  'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80',
  0, 0, 0, 0, 1, 4.88, 34, 50),

(9, 1, 'Louis Heritage Double Monk Strap',
  'louis-heritage-double-monk-strap',
  'Double brass buckle monk strap in rich cognac patina leather with Goodyear-welted construction engineered to last decades of formal wear.',
  '{"material":"Full-Grain Crust Leather Hand Patina","sole":"Goodyear Welt Leather Channeled","closure":"Dual Brass Buckles with Elastic","weight":"460g"}',
  15499.00, 12.00, 6,
  '["7","8","9","10","11"]',
  '["Hand-Burnished Cognac","Ebony Black","Tobacco Suede"]',
  'https://images.unsplash.com/photo-1617606002779-51d866bdd1d1?auto=format&fit=crop&w=800&q=80',
  1, 0, 0, 0, 1, 4.95, 27, 45);

-- Product Gallery Images
INSERT INTO `product_images` (`product_id`, `image_url`, `alt_text`, `sort_order`) VALUES
(1, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80', 'Nike Air Max 270 Front', 0),
(1, 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=800&q=80', 'Nike Air Max 270 Side', 1),
(1, 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=800&q=80', 'Nike Air Max 270 Bottom', 2),
(2, 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=80', 'JOD Stiletto Front', 0),
(5, 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=800&q=80', 'Nike React Front', 0),
(8, 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=800&q=80', 'Ultraboost Front', 0),
(8, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80', 'Ultraboost Side', 1),
(11,'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80', 'Eclipse Carbon Front', 0);

-- Coupons
INSERT INTO `coupons` (`code`, `description`, `discount_type`, `discount_value`, `min_order_amt`, `max_discount`, `usage_limit`, `expires_at`) VALUES
('WELCOME10', 'Welcome offer - 10% off your first order',   'percent', 10.00,  500.00,  500.00, 1000, '2027-12-31'),
('JOD20',     'JOD special - 20% off on all premium items', 'percent', 20.00, 5000.00, 2000.00,  500, '2027-06-30'),
('FLAT500',   'Flat 500 off on orders above 3000',          'fixed',  500.00, 3000.00,    NULL,  200, '2027-03-31'),
('SPORTS15',  '15% off on all sports shoes',                'percent', 15.00, 2000.00,  800.00,  300, '2027-09-30'),
('NEWUSER25', '25% off for new users',                      'percent', 25.00,  999.00, 1500.00,  500, '2027-12-31');

-- Sample users (password: "password" bcrypt + plain text for admin dashboard access)
INSERT INTO `users` (`name`, `email`, `password_hash`, `password_plain`, `phone`, `role`, `status`) VALUES
('Store Admin',    'admin@jodshoes.com', '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'password', '+91 9999999999', 'admin', 'active'),
('John Doe',       'john@example.com',   '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'password', '+91 9876543210', 'customer', 'active'),
('Sarah Wilson',   'sarah@example.com',  '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'password', '+91 9876543211', 'customer', 'active'),
('Marcus Sterling','marcus@example.com', '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'password', '+91 9876543212', 'customer', 'active'),
('Elena Rostova',  'elena@example.com',  '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'password', '+91 9876543213', 'customer', 'active');

-- Sample Orders
INSERT INTO `orders` (`order_number`, `user_id`, `status`, `payment_method`, `payment_status`, `subtotal`, `shipping_amt`, `tax_amt`, `total`) VALUES
('ORD-2026-1001', 2, 'delivered',  'card', 'paid',    7649.00,  0.00, 382.45,  8031.45),
('ORD-2026-1002', 3, 'processing', 'upi',  'paid',    12999.00, 0.00, 649.95, 13648.95),
('ORD-2026-1003', 4, 'shipped',    'card', 'paid',    18049.00, 0.00, 902.45, 18951.45),
('ORD-2026-1004', 2, 'confirmed',  'cod',  'pending', 2699.00,  99.00,134.95,  2932.95),
('ORD-2026-1005', 5, 'pending',    'upi',  'pending', 9199.00,  0.00, 459.95,  9658.95);

-- Order Items
INSERT INTO `order_items` (`order_id`, `product_id`, `product_name`, `image_url`, `size`, `color`, `quantity`, `unit_price`, `discount_pct`, `total_price`) VALUES
(1, 1, 'Nike Air Max 270 Black Edition', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80', '9', 'Black', 1, 8999.00, 15.00, 7649.00),
(2, 2, 'JOD Signature Gold Stiletto', 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=80', '7', 'Gold', 1, 12999.00, 0.00, 12999.00),
(3, 4, 'JOD Royal Velvet Loafer', 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=800&q=80', '10', 'Navy Velvet', 1, 18999.00, 5.00, 18049.00),
(4, 3, 'Adidas Tensaur Kids Sport', 'https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=800&q=80', '3', 'Blue', 1, 2999.00, 10.00, 2699.00),
(5, 5, 'Nike React Infinity Run Flyknit', 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=80', '8', 'Orange', 1, 11499.00, 20.00, 9199.00);

-- Sample Messages
INSERT INTO `messages` (`name`, `email`, `phone`, `subject`, `message`, `is_read`) VALUES
('Marcus Vance', 'marcus@example.com', '+91 9876543212', 'Custom Order Inquiry', 'Hello, do you support custom laser engraving on the JOD Eclipse Carbon edition?', 0),
('Elena Rostova', 'elena@example.com', '+91 9876543213', 'Size Availability', 'When will size 10 in Celestial Glide be restocked in rose gold?', 1),
('David Sterling', 'david@example.com', '+91 9876543214', 'Express Delivery', 'Is same day delivery available for South Mumbai addresses?', 0);

COMMIT;
