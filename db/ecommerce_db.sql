-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3306
-- Generation Time: Dec 02, 2026 at 01:24 PM
-- Server version: 8.4.7
-- PHP Version: 8.3.28

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `ecommerce_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `activity_logs`
--

DROP TABLE IF EXISTS `activity_logs`;
CREATE TABLE IF NOT EXISTS `activity_logs` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` bigint UNSIGNED DEFAULT NULL,
  `action` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `subject_type` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `subject_id` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ip` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `properties` json DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `activity_logs`
--

INSERT INTO `activity_logs` (`id`, `user_id`, `action`, `subject_type`, `subject_id`, `description`, `ip`, `user_agent`, `properties`, `created_at`, `updated_at`) VALUES
(1, 2, 'auth.login', 'User', '2', 'Admin login ke dashboard', '127.0.0.1', 'Seeder', NULL, '2026-11-20 03:00:00', '2026-11-20 03:00:00'),
(2, 2, 'order.status.update', 'Order', '2', 'Status pesanan diubah menjadi SHIPPED', '127.0.0.1', 'Seeder', '{\"to\": \"SHIPPED\", \"from\": \"PACKED\"}', '2026-11-16 03:00:00', '2026-11-16 03:00:00'),
(3, 3, 'inventory.adjust', 'Product', '12', 'Adjustment stok -2', '127.0.0.1', 'Seeder', '{\"after\": 12, \"before\": 14}', '2026-11-19 03:00:00', '2026-11-19 03:00:00'),
(4, 1, 'coupon.create', 'Coupon', '4', 'Membuat kupon WEEKEND15', '127.0.0.1', 'Seeder', NULL, '2026-11-21 03:00:00', '2026-11-21 03:00:00'),
(5, 1, 'payment.sync', 'order', '11', 'Sinkronisasi status pembayaran LMR-20261122-EEJKEH', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '{\"ok\": true, \"status\": \"PENDING\"}', '2026-11-22 09:52:59', '2026-11-22 09:52:59'),
(6, 1, 'inventory.adjust', 'product', '16', 'Penyesuaian stok (in) sebanyak 5', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '{\"after\": 12, \"before\": 7, \"variantId\": null}', '2026-11-22 09:58:24', '2026-11-22 09:58:24'),
(7, 1, 'order.status', 'order', '11', 'Mengubah status pesanan #11 menjadi PACKED', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '{\"note\": \"\", \"tracking\": \"0190242600007734\"}', '2026-11-22 10:08:13', '2026-11-22 10:08:13'),
(8, 1, 'shipment.update', 'shipment', '6', 'Memperbarui pengiriman pesanan #11', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '{\"status\": \"PENDING\", \"courier\": \"jne\", \"trackingNumber\": \"0190242600007734\"}', '2026-11-22 10:08:47', '2026-11-22 10:08:47'),
(9, 1, 'shipment.update', 'shipment', '6', 'Memperbarui pengiriman pesanan #11', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '{\"status\": \"PICKED_UP\", \"courier\": \"lion\", \"trackingNumber\": \"0190242600007734\"}', '2026-11-22 10:09:13', '2026-11-22 10:09:13'),
(10, 1, 'shipment.update', 'shipment', '6', 'Memperbarui pengiriman pesanan #11', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '{\"status\": \"IN_TRANSIT\", \"courier\": \"lion\", \"trackingNumber\": \"0190242600007734\"}', '2026-11-22 10:09:21', '2026-11-22 10:09:21'),
(11, 1, 'shipment.update', 'shipment', '6', 'Memperbarui pengiriman pesanan #11', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '{\"status\": \"IN_TRANSIT\", \"courier\": \"jne\", \"trackingNumber\": \"0190242600007734\"}', '2026-11-22 10:09:30', '2026-11-22 10:09:30');

-- --------------------------------------------------------

--
-- Table structure for table `banners`
--

DROP TABLE IF EXISTS `banners`;
CREATE TABLE IF NOT EXISTS `banners` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` varchar(190) COLLATE utf8mb4_unicode_ci NOT NULL,
  `subtitle` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `image` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `mobile_image` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cta_text` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cta_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `badge` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `position` enum('hero','promo','popup') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'hero',
  `background_color` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `display_order` int NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `starts_at` datetime DEFAULT NULL,
  `expires_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `banners`
--

INSERT INTO `banners` (`id`, `title`, `subtitle`, `description`, `image`, `mobile_image`, `cta_text`, `cta_url`, `badge`, `position`, `background_color`, `display_order`, `is_active`, `starts_at`, `expires_at`, `created_at`, `updated_at`) VALUES
(1, 'Koleksi Musim Ini', 'Dapatkan diskon hingga 30% untuk koleksi terbaru.', 'Siluet ringan, bahan alami, dan warna netral untuk hari-hari yang lebih hangat.', 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1800&q=80', 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80', 'Belanja Sekarang', '/shop', 'Spring / Summer 2026', 'hero', '#f2ede6', 1, 1, '2026-11-12 02:08:28', '2027-02-10 02:08:28', '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(2, 'Esensial untuk Pria Modern', 'Potongan rapi, bahan nyaman, gaya tanpa usaha.', 'Denim, linen, dan tailoring ringan yang dirancang untuk dipakai setiap hari.', 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1800&q=80', 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80', 'Lihat Koleksi Pria', '/category/men', 'Men\'s Edit', 'hero', '#e8e4dd', 2, 1, '2026-11-12 02:08:28', '2027-02-10 02:08:28', '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(3, 'Aksesori yang Berbicara', 'Detail kecil, kesan yang bertahan lama.', 'Dari jam tangan minimalis hingga tas anyaman buatan pengrajin lokal.', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1800&q=80', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=80', 'Jelajahi Aksesori', '/category/accessories', 'Accessories', 'hero', '#efe9df', 3, 1, '2026-11-12 02:08:28', '2027-02-10 02:08:28', '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(4, 'The Soft Tailoring Edit', 'Blazer, rok plisket, dan blouse silk dalam warna netral.', 'Kapsul wardrobe yang mudah dipadupadankan dari pagi hingga malam.', 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1400&q=80', NULL, 'Shop the Edit', '/shop?sort=newest', 'Editor\'s Picks', 'promo', '#e7e1d8', 1, 1, NULL, NULL, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(5, 'Tas untuk Setiap Hari', 'Kulit full-grain dan anyaman tangan, dibuat untuk bertahan.', 'Koleksi tas dengan siluet abadi dan detail buatan tangan.', 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1400&q=80', NULL, 'Lihat Koleksi Tas', '/category/bags', 'Bags', 'promo', '#eae3d9', 2, 1, NULL, NULL, '2026-11-22 02:08:28', '2026-11-22 02:08:28');

-- --------------------------------------------------------

--
-- Table structure for table `brands`
--

DROP TABLE IF EXISTS `brands`;
CREATE TABLE IF NOT EXISTS `brands` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `logo` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `brands`
--

INSERT INTO `brands` (`id`, `name`, `slug`, `logo`, `description`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'ZMSTORE', 'zmstore', NULL, 'Label utama kami: fashion modern dengan material pilihan.', 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(2, 'Atelier Nara', 'atelier-nara', NULL, 'Atelier slow-fashion dari Bandung.', 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(3, 'Maison Rive', 'maison-rive', NULL, 'Tailoring kontemporer untuk perempuan.', 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(4, 'Sable Studio', 'sable-studio', NULL, 'Denim dan ready-to-wear kasual.', 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(5, 'Ode & Co', 'ode-and-co', NULL, 'Aksesori kulit buatan pengrajin lokal.', 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28');

-- --------------------------------------------------------

--
-- Table structure for table `carts`
--

DROP TABLE IF EXISTS `carts`;
CREATE TABLE IF NOT EXISTS `carts` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` bigint UNSIGNED DEFAULT NULL,
  `session_token` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`),
  UNIQUE KEY `session_token` (`session_token`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `carts`
--

INSERT INTO `carts` (`id`, `user_id`, `session_token`, `created_at`, `updated_at`) VALUES
(1, 9, NULL, '2026-11-22 09:20:01', '2026-11-22 09:20:01'),
(2, 1, NULL, '2026-11-25 20:08:12', '2026-11-25 20:08:12');

-- --------------------------------------------------------

--
-- Table structure for table `cart_items`
--

DROP TABLE IF EXISTS `cart_items`;
CREATE TABLE IF NOT EXISTS `cart_items` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `cart_id` bigint UNSIGNED NOT NULL,
  `product_id` bigint UNSIGNED NOT NULL,
  `variant_id` bigint UNSIGNED DEFAULT NULL,
  `quantity` int UNSIGNED NOT NULL DEFAULT '1',
  `unit_price` decimal(15,2) NOT NULL DEFAULT '0.00',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `cart_id` (`cart_id`),
  KEY `product_id` (`product_id`),
  KEY `variant_id` (`variant_id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `cart_items`
--

INSERT INTO `cart_items` (`id`, `cart_id`, `product_id`, `variant_id`, `quantity`, `unit_price`, `created_at`, `updated_at`) VALUES
(2, 2, 15, 56, 1, 459000.00, '2026-11-25 20:08:12', '2026-11-25 20:08:12'),
(3, 1, 16, 62, 2, 1199000.00, '2026-11-25 20:30:08', '2026-11-25 20:30:08'),
(4, 1, 1, 7, 1, 689000.00, '2026-11-28 12:34:59', '2026-11-28 12:34:59');

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
CREATE TABLE IF NOT EXISTS `categories` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `parent_id` bigint UNSIGNED DEFAULT NULL,
  `name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `image` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `display_order` int NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`),
  KEY `parent_id` (`parent_id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`id`, `parent_id`, `name`, `slug`, `image`, `description`, `display_order`, `is_active`, `created_at`, `updated_at`) VALUES
(1, NULL, 'Women', 'women', 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80', 'Koleksi pakaian dan aksesori untuk perempuan modern.', 1, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(2, NULL, 'Men', 'men', 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1200&q=80', 'Potongan rapi dan bahan berkualitas untuk pria.', 2, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(3, NULL, 'Accessories', 'accessories', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&q=80', 'Detail kecil yang menyempurnakan gaya.', 3, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(4, 3, 'Bags', 'bags', 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1200&q=80', 'Tas kulit dan anyaman dengan siluet abadi.', 4, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(5, NULL, 'Shoes', 'shoes', 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1200&q=80', 'Sepatu nyaman untuk langkah setiap hari.', 5, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28');

-- --------------------------------------------------------

--
-- Table structure for table `coupons`
--

DROP TABLE IF EXISTS `coupons`;
CREATE TABLE IF NOT EXISTS `coupons` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `code` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `discount_type` enum('percentage','fixed') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'percentage',
  `value` decimal(15,2) NOT NULL,
  `min_purchase` decimal(15,2) NOT NULL DEFAULT '0.00',
  `max_discount` decimal(15,2) DEFAULT NULL,
  `usage_limit` int UNSIGNED DEFAULT NULL,
  `used_count` int UNSIGNED NOT NULL DEFAULT '0',
  `per_customer_limit` int UNSIGNED NOT NULL DEFAULT '1',
  `starts_at` datetime DEFAULT NULL,
  `expires_at` datetime DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `coupons`
--

INSERT INTO `coupons` (`id`, `code`, `description`, `discount_type`, `value`, `min_purchase`, `max_discount`, `usage_limit`, `used_count`, `per_customer_limit`, `starts_at`, `expires_at`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'WELCOME10', 'Diskon 10% untuk pembelian pertama (maks. Rp 100.000).', 'percentage', 10.00, 300000.00, 100000.00, 500, 25, 1, '2026-10-23 02:08:28', '2027-02-20 02:08:28', 1, '2026-11-22 02:08:28', '2026-11-22 09:51:47'),
(2, 'HEMAT50K', 'Potongan langsung Rp 50.000 dengan minimum belanja Rp 400.000.', 'fixed', 50000.00, 400000.00, NULL, 100, 12, 2, '2026-11-08 02:08:28', '2026-12-22 02:08:28', 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(3, 'ZMSTORE20', 'Diskon 20% untuk koleksi baru, maksimal Rp 200.000.', 'percentage', 20.00, 750000.00, 200000.00, 200, 6, 1, '2026-11-17 02:08:28', '2026-12-17 02:08:28', 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(4, 'WEEKEND15', 'Diskon 15% khusus akhir pekan (maks. Rp 150.000).', 'percentage', 15.00, 500000.00, 150000.00, 150, 0, 1, '2026-11-22 02:08:28', '2027-01-21 02:08:28', 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28');

-- --------------------------------------------------------

--
-- Table structure for table `coupon_usages`
--

DROP TABLE IF EXISTS `coupon_usages`;
CREATE TABLE IF NOT EXISTS `coupon_usages` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `coupon_id` bigint UNSIGNED NOT NULL,
  `user_id` bigint UNSIGNED DEFAULT NULL,
  `order_id` bigint UNSIGNED NOT NULL,
  `discount_amount` decimal(15,2) NOT NULL,
  `used_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `coupon_id` (`coupon_id`),
  KEY `user_id` (`user_id`),
  KEY `order_id` (`order_id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `coupon_usages`
--

INSERT INTO `coupon_usages` (`id`, `coupon_id`, `user_id`, `order_id`, `discount_amount`, `used_at`, `created_at`, `updated_at`) VALUES
(1, 1, 4, 1, 94800.00, '2026-11-12 03:00:00', '2026-11-12 03:00:00', '2026-11-12 03:00:00'),
(2, 2, 6, 3, 50000.00, '2026-11-17 03:00:00', '2026-11-17 03:00:00', '2026-11-17 03:00:00'),
(3, 3, 7, 4, 189800.00, '2026-11-20 03:00:00', '2026-11-20 03:00:00', '2026-11-20 03:00:00'),
(4, 4, 6, 9, 137700.00, '2026-11-22 03:00:00', '2026-11-22 03:00:00', '2026-11-22 03:00:00'),
(5, 1, 9, 11, 74900.00, '2026-11-22 09:51:47', '2026-11-22 09:51:47', '2026-11-22 09:51:47');

-- --------------------------------------------------------

--
-- Table structure for table `email_logs`
--

DROP TABLE IF EXISTS `email_logs`;
CREATE TABLE IF NOT EXISTS `email_logs` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` bigint UNSIGNED DEFAULT NULL,
  `order_id` bigint UNSIGNED DEFAULT NULL,
  `to_email` varchar(190) COLLATE utf8mb4_unicode_ci NOT NULL,
  `template` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `subject` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('SENT','FAILED','SKIPPED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'SENT',
  `error` text COLLATE utf8mb4_unicode_ci,
  `message_id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `email_logs_order_template` (`order_id`,`template`),
  KEY `email_logs_status` (`status`),
  KEY `email_logs_template` (`template`),
  KEY `email_logs_created_at` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `email_logs`
--

INSERT INTO `email_logs` (`id`, `user_id`, `order_id`, `to_email`, `template`, `subject`, `status`, `error`, `message_id`, `created_at`, `updated_at`) VALUES
(1, 9, NULL, 'fullo@email.com', 'verification', 'Verifikasi email kamu — ZMSTORE', 'SKIPPED', 'EMAIL_DEV_MODE=log', NULL, '2026-11-22 09:13:44', '2026-11-22 09:13:44'),
(2, 9, NULL, 'fullo@email.com', 'verification', 'Verifikasi email kamu — ZMSTORE', 'SKIPPED', 'EMAIL_DEV_MODE=log', NULL, '2026-11-22 09:15:33', '2026-11-22 09:15:33'),
(3, 9, NULL, 'fullo@email.com', 'verification', 'Verifikasi email kamu — ZMSTORE', 'SENT', NULL, '<b957b9bd-b5ca-54ee-0b8e-255173b45316@zmstore.id>', '2026-11-22 09:18:20', '2026-11-22 09:18:20'),
(4, 9, NULL, 'fullo@email.com', 'welcome', 'Selamat datang di ZMSTORE', 'SENT', NULL, '<47e0ba59-adbd-7186-db21-f45fa555612e@zmstore.id>', '2026-11-22 09:46:07', '2026-11-22 09:46:07'),
(5, NULL, 11, 'hello@zmstore.id', 'admin-new-order', '[Pesanan Baru] LMR-20261122-EEJKEH — Fullo', 'SENT', NULL, '<3abcb3c2-0b06-59a4-4f2a-30db3945d5ec@zmstore.id>', '2026-11-22 09:51:53', '2026-11-22 09:51:53'),
(6, NULL, 11, 'fullo@email.com', 'order-created', 'Pesanan LMR-20261122-EEJKEH diterima — ZMSTORE', 'FAILED', 'Data command failed: 550 5.7.0 Too many emails per second. Please upgrade your plan https://mailtrap.io/billing/plans/testing', NULL, '2026-11-22 09:51:54', '2026-11-22 09:51:54'),
(7, NULL, 11, 'hello@zmstore.id', 'admin-payment-received', '[Pembayaran Diterima] LMR-20261122-EEJKEH — Rp 767.852', 'SENT', NULL, '<41de239c-1684-3e8a-0e43-f2fa69344aad@zmstore.id>', '2026-11-22 09:55:02', '2026-11-22 09:55:02'),
(8, NULL, 11, 'fullo@email.com', 'payment-success', 'Pembayaran berhasil — LMR-20261122-EEJKEH', 'FAILED', 'Data command failed: 550 5.7.0 Too many emails per second. Please upgrade your plan https://mailtrap.io/billing/plans/testing', NULL, '2026-11-22 09:55:02', '2026-11-22 09:55:02'),
(9, NULL, 11, 'fullo@email.com', 'order-processing', 'Pesanan LMR-20261122-EEJKEH sedang diproses — ZMSTORE', 'SENT', NULL, '<542eb8ef-077d-8203-d773-137fad10c3f6@zmstore.id>', '2026-11-22 10:08:18', '2026-11-22 10:08:18');

-- --------------------------------------------------------

--
-- Table structure for table `email_verification_tokens`
--

DROP TABLE IF EXISTS `email_verification_tokens`;
CREATE TABLE IF NOT EXISTS `email_verification_tokens` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` bigint UNSIGNED NOT NULL,
  `token_hash` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expires_at` datetime NOT NULL,
  `used_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `token_hash` (`token_hash`),
  KEY `email_verification_tokens_user` (`user_id`),
  KEY `email_verification_tokens_expires` (`expires_at`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `email_verification_tokens`
--

INSERT INTO `email_verification_tokens` (`id`, `user_id`, `token_hash`, `expires_at`, `used_at`, `created_at`, `updated_at`) VALUES
(3, 9, '5341adbadf0a23aa8491ee656bd45bdf7931ab15c58b75227af285c8cc8e7ab1', '2026-11-23 09:18:15', '2026-11-22 09:46:01', '2026-11-22 09:18:15', '2026-11-22 09:46:01');

-- --------------------------------------------------------

--
-- Table structure for table `inventory_transactions`
--

DROP TABLE IF EXISTS `inventory_transactions`;
CREATE TABLE IF NOT EXISTS `inventory_transactions` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `product_id` bigint UNSIGNED NOT NULL,
  `variant_id` bigint UNSIGNED DEFAULT NULL,
  `type` enum('in','out','adjustment') COLLATE utf8mb4_unicode_ci NOT NULL,
  `quantity` int NOT NULL,
  `stock_before` int NOT NULL DEFAULT '0',
  `stock_after` int NOT NULL DEFAULT '0',
  `reference` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `note` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_id` bigint UNSIGNED DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `product_id` (`product_id`),
  KEY `variant_id` (`variant_id`),
  KEY `user_id` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `inventory_transactions`
--

INSERT INTO `inventory_transactions` (`id`, `product_id`, `variant_id`, `type`, `quantity`, `stock_before`, `stock_after`, `reference`, `note`, `user_id`, `created_at`, `updated_at`) VALUES
(1, 2, NULL, 'out', 1, 24, 23, 'LMR-20261110-A1B2C3', 'Penjualan', 2, '2026-11-12 03:00:00', '2026-11-12 03:00:00'),
(2, 4, NULL, 'out', 1, 25, 24, 'LMR-20261110-A1B2C3', 'Penjualan', 2, '2026-11-12 03:00:00', '2026-11-12 03:00:00'),
(3, 1, NULL, 'out', 1, 33, 32, 'LMR-20261112-D4E5F6', 'Penjualan', 2, '2026-11-14 03:00:00', '2026-11-14 03:00:00'),
(4, 1, NULL, 'in', 20, 32, 52, 'PO-2026-11', 'Restock dari supplier', 3, '2026-11-16 03:00:00', '2026-11-16 03:00:00'),
(5, 12, NULL, 'adjustment', -2, 14, 12, 'ADJ-001', 'Koreksi stok setelah stock opname', 3, '2026-11-19 03:00:00', '2026-11-19 03:00:00'),
(6, 2, 11, 'out', -1, 9, 8, 'LMR-20261122-EEJKEH', 'Reservasi stok pesanan', 9, '2026-11-22 09:51:47', '2026-11-22 09:51:47'),
(7, 16, NULL, 'in', 5, 7, 12, 'admin-manual', 'Re-stock', 1, '2026-11-22 09:58:24', '2026-11-22 09:58:24');

-- --------------------------------------------------------

--
-- Table structure for table `newsletter_subscribers`
--

DROP TABLE IF EXISTS `newsletter_subscribers`;
CREATE TABLE IF NOT EXISTS `newsletter_subscribers` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `email` varchar(190) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `newsletter_subscribers`
--

INSERT INTO `newsletter_subscribers` (`id`, `email`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'citra@example.com', 1, '2026-11-02 02:08:28', '2026-11-22 02:08:28'),
(2, 'budi@example.com', 1, '2026-11-07 02:08:28', '2026-11-22 02:08:28'),
(3, 'maya@example.com', 1, '2026-11-13 02:08:28', '2026-11-22 02:08:28'),
(4, 'reza@example.com', 1, '2026-11-18 02:08:28', '2026-11-22 02:08:28'),
(5, 'tari@example.com', 1, '2026-11-21 02:08:28', '2026-11-22 02:08:28');

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
CREATE TABLE IF NOT EXISTS `orders` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_number` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint UNSIGNED DEFAULT NULL,
  `status` enum('PENDING','PROCESSING','PACKED','SHIPPED','DELIVERED','COMPLETED','CANCELLED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `payment_status` enum('UNPAID','PENDING','PAID','FAILED','EXPIRED','CANCELLED','REFUNDED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'UNPAID',
  `customer_name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_email` varchar(190) COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_phone` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `shipping_address` json NOT NULL,
  `shipping_method` enum('courier','pickup') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'courier',
  `shipping_courier` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `shipping_service` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `shipping_etd` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `shipping_cost` decimal(15,2) NOT NULL DEFAULT '0.00',
  `subtotal` decimal(15,2) NOT NULL DEFAULT '0.00',
  `discount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `tax` decimal(15,2) NOT NULL DEFAULT '0.00',
  `grand_total` decimal(15,2) NOT NULL DEFAULT '0.00',
  `weight` int UNSIGNED NOT NULL DEFAULT '0',
  `coupon_id` bigint UNSIGNED DEFAULT NULL,
  `coupon_code` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `paid_at` datetime DEFAULT NULL,
  `expires_at` datetime DEFAULT NULL,
  `completed_at` datetime DEFAULT NULL,
  `cancelled_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `order_number` (`order_number`),
  KEY `user_id` (`user_id`),
  KEY `orders_coupon_id_fk` (`coupon_id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `orders`
--

INSERT INTO `orders` (`id`, `order_number`, `user_id`, `status`, `payment_status`, `customer_name`, `customer_email`, `customer_phone`, `shipping_address`, `shipping_method`, `shipping_courier`, `shipping_service`, `shipping_etd`, `shipping_cost`, `subtotal`, `discount`, `tax`, `grand_total`, `weight`, `coupon_id`, `coupon_code`, `notes`, `paid_at`, `expires_at`, `completed_at`, `cancelled_at`, `created_at`, `updated_at`) VALUES
(1, 'LMR-20261110-A1B2C3', 4, 'COMPLETED', 'PAID', 'Anindya Kirana', 'customer@zmstore.id', '081234567890', '{\"email\": \"customer@zmstore.id\", \"label\": \"Rumah\", \"phone\": \"081234567890\", \"address\": \"Jl. Senopati No. 45, RT 03/RW 02, Senayan\", \"city_id\": null, \"city_name\": \"Jakarta Selatan\", \"district_id\": \"1507\", \"postal_code\": \"12190\", \"province_id\": null, \"district_name\": \"Kebayoran Baru\", \"province_name\": \"DKI Jakarta\", \"recipient_name\": \"Anindya Kirana\"}', 'courier', 'jne', 'REG', '2-3 hari', 19000.00, 948000.00, 94800.00, 0.00, 872200.00, 480, 1, 'WELCOME10', NULL, '2026-11-12 04:00:00', NULL, '2026-11-15 03:00:00', NULL, '2026-11-12 03:00:00', '2026-11-12 03:00:00'),
(2, 'LMR-20261112-D4E5F6', 5, 'SHIPPED', 'PAID', 'Raka Pratama', 'raka@example.com', '081298765432', '{\"email\": \"raka@example.com\", \"label\": \"Rumah\", \"phone\": \"081298765432\", \"address\": \"Jl. Citarum No. 18, Citarum\", \"city_id\": null, \"city_name\": \"Bandung\", \"district_id\": \"1521\", \"postal_code\": \"40115\", \"province_id\": null, \"district_name\": \"Bandung Wetan\", \"province_name\": \"Jawa Barat\", \"recipient_name\": \"Raka Pratama\"}', 'courier', 'sicepat', 'REG', '1-2 hari', 28000.00, 1338000.00, 0.00, 0.00, 1366000.00, 1550, NULL, NULL, NULL, '2026-11-14 04:00:00', NULL, NULL, NULL, '2026-11-14 03:00:00', '2026-11-14 03:00:00'),
(3, 'LMR-20261115-G7H8I9', 6, 'PROCESSING', 'PAID', 'Salsabila Putri', 'salsa@example.com', '081377788899', '{\"email\": \"salsa@example.com\", \"label\": \"Rumah\", \"phone\": \"081377788899\", \"address\": \"Jl. Airlangga No. 7, Gubeng\", \"city_id\": null, \"city_name\": \"Surabaya\", \"district_id\": \"1530\", \"postal_code\": \"60286\", \"province_id\": null, \"district_name\": \"Gubeng\", \"province_name\": \"Jawa Timur\", \"recipient_name\": \"Salsabila Putri\"}', 'courier', 'jnt', 'EZ', '2-3 hari', 35000.00, 1298000.00, 50000.00, 0.00, 1283000.00, 1100, 2, 'HEMAT50K', NULL, '2026-11-17 04:00:00', NULL, NULL, NULL, '2026-11-17 03:00:00', '2026-11-17 03:00:00'),
(4, 'LMR-20261118-J1K2L3', 7, 'PENDING', 'PENDING', 'Dimas Arya', 'dimas@example.com', '081455566677', '{\"email\": \"dimas@example.com\", \"label\": \"Rumah\", \"phone\": \"081455566677\", \"address\": \"Jl. Baciro No. 21, Gondokusuman\", \"city_id\": null, \"city_name\": \"Yogyakarta\", \"district_id\": \"1580\", \"postal_code\": \"55225\", \"province_id\": null, \"district_name\": \"Gondokusuman\", \"province_name\": \"DI Yogyakarta\", \"recipient_name\": \"Dimas Arya\"}', 'courier', 'jne', 'REG', '2-3 hari', 31000.00, 949000.00, 189800.00, 0.00, 790200.00, 900, 3, 'ZMSTORE20', NULL, NULL, '2026-11-21 03:00:00', NULL, NULL, '2026-11-20 03:00:00', '2026-11-20 03:00:00'),
(5, 'LMR-20261119-M4N5O6', 8, 'PENDING', 'PENDING', 'Nadia Prameswari', 'nadia@example.com', '081511122233', '{\"email\": \"nadia@example.com\", \"label\": \"Rumah\", \"phone\": \"081511122233\", \"address\": \"Jl. Dauh Puri No. 9, Denpasar Barat\", \"city_id\": null, \"city_name\": \"Denpasar\", \"district_id\": \"1550\", \"postal_code\": \"80113\", \"province_id\": null, \"district_name\": \"Denpasar Barat\", \"province_name\": \"Bali\", \"recipient_name\": \"Nadia Prameswari\"}', 'courier', 'anteraja', 'REG', '2-3 hari', 0.00, 1199000.00, 0.00, 0.00, 1199000.00, 700, NULL, NULL, NULL, NULL, '2026-11-22 03:00:00', NULL, NULL, '2026-11-21 03:00:00', '2026-11-21 03:00:00'),
(6, 'LMR-20261111-P7Q8R9', NULL, 'CANCELLED', 'EXPIRED', 'Guest Shopper', 'guest@example.com', '081200001111', '{\"email\": \"guest@example.com\", \"label\": \"Rumah\", \"phone\": \"081200001111\", \"address\": \"Jl. Petisah Hulu No. 3\", \"city_id\": null, \"city_name\": \"Medan\", \"district_id\": \"1560\", \"postal_code\": \"20153\", \"province_id\": null, \"district_name\": \"Medan Baru\", \"province_name\": \"Sumatera Utara\", \"recipient_name\": \"Guest Shopper\"}', 'courier', 'jne', 'REG', '3-5 hari', 42000.00, 1299000.00, 0.00, 0.00, 1341000.00, 1100, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-14 05:00:00', '2026-11-13 03:00:00', '2026-11-13 03:00:00'),
(7, 'LMR-20261114-S1T2U3', 4, 'DELIVERED', 'PAID', 'Anindya Kirana', 'customer@zmstore.id', '081234567890', '{\"email\": \"customer@zmstore.id\", \"label\": \"Rumah\", \"phone\": \"081234567890\", \"address\": \"Jl. Senopati No. 45, RT 03/RW 02, Senayan\", \"city_id\": null, \"city_name\": \"Jakarta Selatan\", \"district_id\": \"1507\", \"postal_code\": \"12190\", \"province_id\": null, \"district_name\": \"Kebayoran Baru\", \"province_name\": \"DKI Jakarta\", \"recipient_name\": \"Anindya Kirana\"}', 'courier', 'jne', 'REG', '2-3 hari', 19000.00, 1148000.00, 0.00, 0.00, 1167000.00, 440, NULL, NULL, NULL, '2026-11-16 04:00:00', NULL, NULL, NULL, '2026-11-16 03:00:00', '2026-11-16 03:00:00'),
(8, 'LMR-20261116-V4W5X6', 5, 'PACKED', 'PAID', 'Raka Pratama', 'raka@example.com', '081298765432', '{\"email\": \"raka@example.com\", \"label\": \"Rumah\", \"phone\": \"081298765432\", \"address\": \"Jl. Citarum No. 18, Citarum\", \"city_id\": null, \"city_name\": \"Bandung\", \"district_id\": \"1521\", \"postal_code\": \"40115\", \"province_id\": null, \"district_name\": \"Bandung Wetan\", \"province_name\": \"Jawa Barat\", \"recipient_name\": \"Raka Pratama\"}', 'courier', 'sicepat', 'BEST', '1-2 hari', 28000.00, 1988000.00, 0.00, 0.00, 2016000.00, 580, NULL, NULL, NULL, '2026-11-18 04:00:00', NULL, NULL, NULL, '2026-11-18 03:00:00', '2026-11-18 03:00:00'),
(9, 'LMR-20261120-X7Y8Z9', 6, 'PENDING', 'UNPAID', 'Salsabila Putri', 'salsa@example.com', '081377788899', '{\"email\": \"salsa@example.com\", \"label\": \"Rumah\", \"phone\": \"081377788899\", \"address\": \"Jl. Airlangga No. 7, Gubeng\", \"city_id\": null, \"city_name\": \"Surabaya\", \"district_id\": \"1530\", \"postal_code\": \"60286\", \"province_id\": null, \"district_name\": \"Gubeng\", \"province_name\": \"Jawa Timur\", \"recipient_name\": \"Salsabila Putri\"}', 'courier', 'jnt', 'EZ', '2-3 hari', 35000.00, 918000.00, 137700.00, 0.00, 815300.00, 800, 4, 'WEEKEND15', 'Tolong kemas sebagai hadiah.', NULL, NULL, NULL, NULL, '2026-11-22 02:00:00', '2026-11-22 02:00:00'),
(10, 'LMR-20261108-B1C2D3', 8, 'COMPLETED', 'PAID', 'Nadia Prameswari', 'nadia@example.com', '081511122233', '{\"email\": \"nadia@example.com\", \"label\": \"Rumah\", \"phone\": \"081511122233\", \"address\": \"Jl. Dauh Puri No. 9, Denpasar Barat\", \"city_id\": null, \"city_name\": \"Denpasar\", \"district_id\": \"1550\", \"postal_code\": \"80113\", \"province_id\": null, \"district_name\": \"Denpasar Barat\", \"province_name\": \"Bali\", \"recipient_name\": \"Nadia Prameswari\"}', 'courier', 'jne', 'REG', '2-3 hari', 19000.00, 768000.00, 0.00, 0.00, 787000.00, 530, NULL, NULL, NULL, '2026-11-10 04:00:00', NULL, '2026-11-13 03:00:00', NULL, '2026-11-10 03:00:00', '2026-11-10 03:00:00'),
(11, 'LMR-20261122-EEJKEH', 9, 'PACKED', 'PAID', 'Fullo', 'fullo@email.com', '082223088917', '{\"email\": \"fullo@email.com\", \"label\": null, \"phone\": \"082223088917\", \"address\": \"Jl. Hang Tuah Barat\", \"city_id\": null, \"city_name\": \"TEGAL\", \"district_id\": \"72309\", \"postal_code\": \"52111\", \"province_id\": null, \"district_name\": \"TEGAL BARAT, TEGAL\", \"province_name\": \"JAWA TENGAH\", \"recipient_name\": \"Fullo\"}', 'courier', 'lion', 'REGPACK', '3-5 day', 93752.00, 749000.00, 74900.00, 0.00, 767852.00, 400, 1, 'WELCOME10', NULL, '2026-11-22 09:54:56', '2026-11-23 09:51:46', NULL, NULL, '2026-11-22 09:51:47', '2026-11-22 10:08:12');

-- --------------------------------------------------------

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
CREATE TABLE IF NOT EXISTS `order_items` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_id` bigint UNSIGNED NOT NULL,
  `product_id` bigint UNSIGNED DEFAULT NULL,
  `variant_id` bigint UNSIGNED DEFAULT NULL,
  `product_name` varchar(190) COLLATE utf8mb4_unicode_ci NOT NULL,
  `product_sku` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `variant_label` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `image` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `unit_price` decimal(15,2) NOT NULL,
  `quantity` int UNSIGNED NOT NULL,
  `total_price` decimal(15,2) NOT NULL,
  `weight` int UNSIGNED NOT NULL DEFAULT '0',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `order_id` (`order_id`),
  KEY `product_id` (`product_id`),
  KEY `variant_id` (`variant_id`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `order_items`
--

INSERT INTO `order_items` (`id`, `order_id`, `product_id`, `variant_id`, `product_name`, `product_sku`, `variant_label`, `image`, `unit_price`, `quantity`, `total_price`, `weight`, `created_at`, `updated_at`) VALUES
(1, 1, 2, NULL, 'Green Button Midi Dress', 'LMR-DRS-002', 'Sage Green / S', 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=1200&q=80', 749000.00, 1, 749000.00, 400, '2026-11-12 03:00:00', '2026-11-12 03:00:00'),
(2, 1, 4, NULL, 'Tortoiseshell Drop Earrings', 'LMR-ACC-004', 'Amber / All Size', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&q=80', 199000.00, 1, 199000.00, 80, '2026-11-12 03:00:00', '2026-11-12 03:00:00'),
(3, 2, 1, NULL, 'Denim Trucker Jacket', 'LMR-DNM-001', 'Medium Indigo / L', 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1200&q=80', 689000.00, 1, 689000.00, 800, '2026-11-14 03:00:00', '2026-11-14 03:00:00'),
(4, 2, 9, NULL, 'Relaxed Light-Wash Jeans', 'LMR-DNM-009', 'Light Wash / 32', 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=1200&q=80', 649000.00, 1, 649000.00, 750, '2026-11-14 03:00:00', '2026-11-14 03:00:00'),
(5, 3, 13, NULL, 'Classic White Sneakers', 'LMR-SHO-013', 'White / 39', 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1200&q=80', 899000.00, 1, 899000.00, 950, '2026-11-17 03:00:00', '2026-11-17 03:00:00'),
(6, 3, 6, NULL, 'Tan Leather Wallet', 'LMR-ACC-006', 'Tan / All Size', 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1200&q=80', 399000.00, 1, 399000.00, 150, '2026-11-17 03:00:00', '2026-11-17 03:00:00'),
(7, 4, 12, NULL, 'Structured Wool Blazer', 'LMR-OUT-012', 'Charcoal / M', 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1200&q=80', 949000.00, 1, 949000.00, 900, '2026-11-20 03:00:00', '2026-11-20 03:00:00'),
(8, 5, 16, NULL, 'Mini Leather Tote', 'LMR-BAG-016', 'Espresso / One Size', 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=80', 1199000.00, 1, 1199000.00, 700, '2026-11-21 03:00:00', '2026-11-21 03:00:00'),
(9, 6, 5, NULL, 'Leather Lace-Up Boots', 'LMR-SHO-005', 'Cognac / 41', 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1200&q=80', 1299000.00, 1, 1299000.00, 1100, '2026-11-13 03:00:00', '2026-11-13 03:00:00'),
(10, 7, 18, NULL, 'Sculptural Gold Necklace', 'LMR-ACC-018', 'Gold / All Size', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&q=80', 549000.00, 1, 549000.00, 90, '2026-11-16 03:00:00', '2026-11-16 03:00:00'),
(11, 7, 14, NULL, 'Pleated Midi Skirt', 'LMR-SKT-014', 'Oat / M', 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80', 599000.00, 1, 599000.00, 350, '2026-11-16 03:00:00', '2026-11-16 03:00:00'),
(12, 8, 3, NULL, 'White Linen Belted Dress', 'LMR-DRS-003', 'Ivory / M', 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=1200&q=80', 689000.00, 1, 689000.00, 380, '2026-11-18 03:00:00', '2026-11-18 03:00:00'),
(13, 8, 11, NULL, 'Minimalist Leather Watch', 'LMR-ACC-011', 'Brown / All Size', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80', 1299000.00, 1, 1299000.00, 200, '2026-11-18 03:00:00', '2026-11-18 03:00:00'),
(14, 9, 15, NULL, 'Oversized Cotton Shirt', 'LMR-SHT-015', 'White / L', 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=1200&q=80', 459000.00, 2, 918000.00, 400, '2026-11-22 02:00:00', '2026-11-22 02:00:00'),
(15, 10, 8, NULL, 'Round Rattan Crossbody Bag', 'LMR-BAG-008', 'Natural / One Size', 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1200&q=80', 569000.00, 1, 569000.00, 450, '2026-11-10 03:00:00', '2026-11-10 03:00:00'),
(16, 10, 4, NULL, 'Tortoiseshell Drop Earrings', 'LMR-ACC-004', 'Amber / All Size', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&q=80', 199000.00, 1, 199000.00, 80, '2026-11-10 03:00:00', '2026-11-10 03:00:00'),
(17, 11, 2, 11, 'Green Button Midi Dress', 'LMR-DRS-002-SAGE-M', 'Sage Green / M', 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=1200&q=80', 749000.00, 1, 749000.00, 400, '2026-11-22 09:51:47', '2026-11-22 09:51:47');

-- --------------------------------------------------------

--
-- Table structure for table `order_status_histories`
--

DROP TABLE IF EXISTS `order_status_histories`;
CREATE TABLE IF NOT EXISTS `order_status_histories` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_id` bigint UNSIGNED NOT NULL,
  `status` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `note` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `changed_by` bigint UNSIGNED DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `order_id` (`order_id`),
  KEY `changed_by` (`changed_by`)
) ENGINE=InnoDB AUTO_INCREMENT=35 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `order_status_histories`
--

INSERT INTO `order_status_histories` (`id`, `order_id`, `status`, `note`, `changed_by`, `created_at`, `updated_at`) VALUES
(1, 1, 'PENDING', 'Pesanan dibuat', NULL, '2026-11-12 03:00:00', '2026-11-12 03:00:00'),
(2, 1, 'PROCESSING', 'Pembayaran diterima', 2, '2026-11-12 04:00:00', '2026-11-12 04:00:00'),
(3, 1, 'PACKED', 'Pesanan dikemas', 3, '2026-11-12 23:00:00', '2026-11-12 23:00:00'),
(4, 1, 'SHIPPED', 'Paket diserahkan ke kurir', 3, '2026-11-13 09:00:00', '2026-11-13 09:00:00'),
(5, 1, 'DELIVERED', 'Paket diterima customer', 3, '2026-11-14 15:00:00', '2026-11-14 15:00:00'),
(6, 1, 'COMPLETED', 'Pesanan selesai', 2, '2026-11-15 03:00:00', '2026-11-15 03:00:00'),
(7, 2, 'PENDING', 'Pesanan dibuat', NULL, '2026-11-14 03:00:00', '2026-11-14 03:00:00'),
(8, 2, 'PROCESSING', 'Pembayaran diterima', 2, '2026-11-14 04:00:00', '2026-11-14 04:00:00'),
(9, 2, 'PACKED', 'Pesanan dikemas', 3, '2026-11-14 23:00:00', '2026-11-14 23:00:00'),
(10, 2, 'SHIPPED', 'Paket diserahkan ke kurir', 3, '2026-11-15 09:00:00', '2026-11-15 09:00:00'),
(11, 3, 'PENDING', 'Pesanan dibuat', NULL, '2026-11-17 03:00:00', '2026-11-17 03:00:00'),
(12, 3, 'PROCESSING', 'Pembayaran diterima', 2, '2026-11-17 04:00:00', '2026-11-17 04:00:00'),
(13, 4, 'PENDING', 'Pesanan dibuat', NULL, '2026-11-20 03:00:00', '2026-11-20 03:00:00'),
(14, 5, 'PENDING', 'Pesanan dibuat', NULL, '2026-11-21 03:00:00', '2026-11-21 03:00:00'),
(15, 6, 'PENDING', 'Pesanan dibuat', NULL, '2026-11-13 03:00:00', '2026-11-13 03:00:00'),
(16, 6, 'CANCELLED', 'Pembayaran kedaluwarsa', 2, '2026-11-14 05:00:00', '2026-11-14 05:00:00'),
(17, 7, 'PENDING', 'Pesanan dibuat', NULL, '2026-11-16 03:00:00', '2026-11-16 03:00:00'),
(18, 7, 'PROCESSING', 'Pembayaran diterima', 2, '2026-11-16 04:00:00', '2026-11-16 04:00:00'),
(19, 7, 'PACKED', 'Pesanan dikemas', 3, '2026-11-16 23:00:00', '2026-11-16 23:00:00'),
(20, 7, 'SHIPPED', 'Paket diserahkan ke kurir', 3, '2026-11-17 09:00:00', '2026-11-17 09:00:00'),
(21, 7, 'DELIVERED', 'Paket diterima customer', 3, '2026-11-18 15:00:00', '2026-11-18 15:00:00'),
(22, 8, 'PENDING', 'Pesanan dibuat', NULL, '2026-11-18 03:00:00', '2026-11-18 03:00:00'),
(23, 8, 'PROCESSING', 'Pembayaran diterima', 2, '2026-11-18 04:00:00', '2026-11-18 04:00:00'),
(24, 8, 'PACKED', 'Pesanan dikemas', 3, '2026-11-18 23:00:00', '2026-11-18 23:00:00'),
(25, 9, 'PENDING', 'Pesanan dibuat', NULL, '2026-11-22 02:00:00', '2026-11-22 02:00:00'),
(26, 10, 'PENDING', 'Pesanan dibuat', NULL, '2026-11-10 03:00:00', '2026-11-10 03:00:00'),
(27, 10, 'PROCESSING', 'Pembayaran diterima', 2, '2026-11-10 04:00:00', '2026-11-10 04:00:00'),
(28, 10, 'PACKED', 'Pesanan dikemas', 3, '2026-11-10 23:00:00', '2026-11-10 23:00:00'),
(29, 10, 'SHIPPED', 'Paket diserahkan ke kurir', 3, '2026-11-11 09:00:00', '2026-11-11 09:00:00'),
(30, 10, 'DELIVERED', 'Paket diterima customer', 3, '2026-11-12 15:00:00', '2026-11-12 15:00:00'),
(31, 10, 'COMPLETED', 'Pesanan selesai', 2, '2026-11-13 03:00:00', '2026-11-13 03:00:00'),
(32, 11, 'PENDING', 'Pesanan dibuat dan stok direservasi.', 9, '2026-11-22 09:51:47', '2026-11-22 09:51:47'),
(33, 11, 'PAID', 'Pembayaran berhasil diverifikasi.', NULL, '2026-11-22 09:54:56', '2026-11-22 09:54:56'),
(34, 11, 'PACKED', NULL, 1, '2026-11-22 10:08:13', '2026-11-22 10:08:13');

-- --------------------------------------------------------

--
-- Table structure for table `payments`
--

DROP TABLE IF EXISTS `payments`;
CREATE TABLE IF NOT EXISTS `payments` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_id` bigint UNSIGNED NOT NULL,
  `provider` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'midtrans',
  `payment_type` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `method_label` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `bank` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `va_number` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `bill_key` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `biller_code` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `store` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `payment_code` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `qr_string` text COLLATE utf8mb4_unicode_ci,
  `qr_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `deeplink_url` varchar(1000) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `provider_order_id` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `transaction_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `transaction_status` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('PENDING','PAID','FAILED','EXPIRED','CANCELLED','REFUNDED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `gross_amount` decimal(15,2) NOT NULL,
  `fraud_status` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `expiry_time` datetime DEFAULT NULL,
  `paid_at` datetime DEFAULT NULL,
  `raw_response` json DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `provider_order_id` (`provider_order_id`),
  UNIQUE KEY `transaction_id` (`transaction_id`),
  KEY `order_id` (`order_id`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `payments`
--

INSERT INTO `payments` (`id`, `order_id`, `provider`, `payment_type`, `method_label`, `bank`, `va_number`, `bill_key`, `biller_code`, `store`, `payment_code`, `qr_string`, `qr_url`, `deeplink_url`, `provider_order_id`, `transaction_id`, `transaction_status`, `status`, `gross_amount`, `fraud_status`, `expiry_time`, `paid_at`, `raw_response`, `created_at`, `updated_at`) VALUES
(1, 1, 'midtrans', 'bank_transfer', 'BCA Virtual Account', 'bca', '8808123456789011', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'LMR-20261110-A1B2C3-P1', 'demo-trx-001', 'settlement', 'PAID', 872200.00, NULL, '2026-11-13 03:00:00', '2026-11-12 04:00:00', '{\"demo\": true}', '2026-11-12 03:00:00', '2026-11-12 04:00:00'),
(2, 2, 'midtrans', 'qris', 'QRIS', NULL, NULL, NULL, NULL, NULL, NULL, '00020101021226670016COM.GOJEK.WWW01189360091400000000000215ID1020261120000000015204481453033605405100005802ID5907ZMSTORE6007JAKARTA61051219062070703A016304ABCD', NULL, NULL, 'LMR-20261112-D4E5F6-P1', 'demo-trx-002', 'settlement', 'PAID', 1366000.00, NULL, '2026-11-15 03:00:00', '2026-11-14 04:00:00', '{\"demo\": true}', '2026-11-14 03:00:00', '2026-11-14 04:00:00'),
(3, 3, 'midtrans', 'echannel', 'Mandiri Bill Payment', NULL, NULL, '123456789012', '70012', NULL, NULL, NULL, NULL, NULL, 'LMR-20261115-G7H8I9-P1', 'demo-trx-003', 'settlement', 'PAID', 1283000.00, NULL, '2026-11-18 03:00:00', '2026-11-17 05:00:00', '{\"demo\": true}', '2026-11-17 03:00:00', '2026-11-17 05:00:00'),
(4, 4, 'midtrans', 'bank_transfer', 'BCA Virtual Account', 'bca', '8808123456789012', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'LMR-20261118-J1K2L3-P1', 'demo-trx-004', 'pending', 'PENDING', 790200.00, NULL, '2026-11-21 03:00:00', NULL, '{\"demo\": true}', '2026-11-20 03:00:00', '2026-11-20 03:00:00'),
(5, 5, 'midtrans', 'qris', 'QRIS', NULL, NULL, NULL, NULL, NULL, NULL, '00020101021226670016COM.GOJEK.WWW01189360091400000000000215ID1020261120000000015204481453033605405100005802ID5907ZMSTORE6007JAKARTA61051219062070703A016304ABCD', NULL, NULL, 'LMR-20261119-M4N5O6-P1', 'demo-trx-005', 'pending', 'PENDING', 1199000.00, NULL, '2026-11-22 03:00:00', NULL, '{\"demo\": true}', '2026-11-21 03:00:00', '2026-11-21 03:00:00'),
(6, 6, 'midtrans', 'bank_transfer', 'BCA Virtual Account', 'bca', '8808123456789013', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'LMR-20261111-P7Q8R9-P1', 'demo-trx-006', 'expire', 'EXPIRED', 1341000.00, NULL, '2026-11-14 03:00:00', NULL, '{\"demo\": true}', '2026-11-13 03:00:00', '2026-11-14 03:00:00'),
(7, 7, 'midtrans', 'bank_transfer', 'BNI Virtual Account', 'bni', '9888123456789014', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'LMR-20261114-S1T2U3-P1', 'demo-trx-007', 'settlement', 'PAID', 1167000.00, NULL, '2026-11-17 03:00:00', '2026-11-16 04:00:00', '{\"demo\": true}', '2026-11-16 03:00:00', '2026-11-16 04:00:00'),
(8, 8, 'midtrans', 'gopay', 'GoPay', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'https://simulator.sandbox.midtrans.com/gopay/partner/app/payment?trx_id=demo', 'LMR-20261116-V4W5X6-P1', 'demo-trx-008', 'settlement', 'PAID', 2016000.00, NULL, '2026-11-19 03:00:00', '2026-11-18 04:00:00', '{\"demo\": true}', '2026-11-18 03:00:00', '2026-11-18 04:00:00'),
(9, 10, 'midtrans', 'credit_card', 'Kartu Kredit / Debit', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'LMR-20261108-B1C2D3-P1', 'demo-trx-009', 'settlement', 'PAID', 787000.00, NULL, '2026-11-11 03:00:00', '2026-11-10 04:00:00', '{\"demo\": true}', '2026-11-10 03:00:00', '2026-11-10 04:00:00'),
(10, 11, 'midtrans', 'bank_transfer', 'BCA Virtual Account', 'bca', '52643091821535968329470', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'LMR-20261122-EEJKEH-P1', '316ff4d8-f7ac-4b8c-a2b9-80bf3c7ca884', 'settlement', 'PAID', 767852.00, 'accept', '2026-11-23 09:51:46', '2026-11-22 09:54:56', '{\"currency\": \"IDR\", \"order_id\": \"LMR-20261122-EEJKEH-P1\", \"va_numbers\": [{\"bank\": \"bca\", \"va_number\": \"52643091821535968329470\"}], \"expiry_time\": \"2026-11-23 09:51:46\", \"merchant_id\": \"M330052643\", \"status_code\": \"200\", \"fraud_status\": \"accept\", \"gross_amount\": \"767852.00\", \"payment_type\": \"bank_transfer\", \"signature_key\": \"87ca30de75571aac919a10902b9ada12229ac5d2fb91524020e152a61c9e0667e9a45df0fef2dfc54b977486d358e4ec1e9bb72ad28605054b0959b1600aa348\", \"status_message\": \"Success, transaction is found\", \"transaction_id\": \"316ff4d8-f7ac-4b8c-a2b9-80bf3c7ca884\", \"payment_amounts\": [], \"settlement_time\": \"2026-11-22 09:54:50\", \"transaction_time\": \"2026-11-22 09:51:46\", \"transaction_status\": \"settlement\"}', '2026-11-22 09:51:47', '2026-11-22 09:54:56');

-- --------------------------------------------------------

--
-- Table structure for table `payment_notifications`
--

DROP TABLE IF EXISTS `payment_notifications`;
CREATE TABLE IF NOT EXISTS `payment_notifications` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `payment_id` bigint UNSIGNED DEFAULT NULL,
  `order_id` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `transaction_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `transaction_status` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status_code` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `gross_amount` decimal(15,2) DEFAULT NULL,
  `signature_key` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `raw_body` json DEFAULT NULL,
  `is_processed` tinyint(1) NOT NULL DEFAULT '0',
  `processed_at` datetime DEFAULT NULL,
  `note` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `payment_id` (`payment_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `permissions`
--

DROP TABLE IF EXISTS `permissions`;
CREATE TABLE IF NOT EXISTS `permissions` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `label` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `group` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'general',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `permissions`
--

INSERT INTO `permissions` (`id`, `name`, `label`, `group`, `created_at`, `updated_at`) VALUES
(1, 'dashboard.view', 'Lihat dashboard', 'dashboard', '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(2, 'products.view', 'Lihat produk', 'products', '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(3, 'products.create', 'Tambah produk', 'products', '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(4, 'products.update', 'Ubah produk', 'products', '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(5, 'products.delete', 'Hapus produk', 'products', '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(6, 'categories.manage', 'Kelola kategori', 'catalog', '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(7, 'brands.manage', 'Kelola brand', 'catalog', '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(8, 'inventory.manage', 'Kelola stok', 'inventory', '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(9, 'orders.view', 'Lihat pesanan', 'orders', '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(10, 'orders.update', 'Ubah status pesanan', 'orders', '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(11, 'orders.cancel', 'Batalkan pesanan', 'orders', '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(12, 'customers.view', 'Lihat customer', 'customers', '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(13, 'payments.view', 'Lihat pembayaran', 'payments', '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(14, 'shipping.manage', 'Kelola pengiriman', 'shipping', '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(15, 'coupons.manage', 'Kelola kupon', 'promotions', '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(16, 'banners.manage', 'Kelola banner', 'promotions', '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(17, 'reviews.manage', 'Moderasi ulasan', 'reviews', '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(18, 'reports.view', 'Lihat laporan', 'reports', '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(19, 'settings.manage', 'Kelola pengaturan', 'settings', '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(20, 'staff.manage', 'Kelola staff & role', 'staff', '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(21, 'email_logs.view', 'Lihat log email', 'email', '2026-11-22 02:08:27', '2026-11-22 02:08:27');

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
CREATE TABLE IF NOT EXISTS `products` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `category_id` bigint UNSIGNED DEFAULT NULL,
  `brand_id` bigint UNSIGNED DEFAULT NULL,
  `name` varchar(190) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(220) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sku` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `short_description` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `price` decimal(15,2) NOT NULL DEFAULT '0.00',
  `sale_price` decimal(15,2) DEFAULT NULL,
  `weight` int UNSIGNED NOT NULL DEFAULT '500' COMMENT 'gram',
  `stock` int NOT NULL DEFAULT '0',
  `is_featured` tinyint(1) NOT NULL DEFAULT '0',
  `status` enum('draft','active','archived') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active',
  `rating_avg` decimal(3,2) NOT NULL DEFAULT '0.00',
  `review_count` int UNSIGNED NOT NULL DEFAULT '0',
  `sold_count` int UNSIGNED NOT NULL DEFAULT '0',
  `meta_title` varchar(190) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `meta_description` varchar(320) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`),
  UNIQUE KEY `sku` (`sku`),
  KEY `category_id` (`category_id`),
  KEY `brand_id` (`brand_id`)
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `category_id`, `brand_id`, `name`, `slug`, `sku`, `short_description`, `description`, `price`, `sale_price`, `weight`, `stock`, `is_featured`, `status`, `rating_avg`, `review_count`, `sold_count`, `meta_title`, `meta_description`, `created_at`, `updated_at`) VALUES
(1, 2, 4, 'Denim Trucker Jacket', 'denim-trucker-jacket', 'LMR-DNM-001', 'Jaket denim klasik dengan potongan boxy dan wash medium indigo.', 'Denim trucker jacket dengan siluet boxy yang modern. Dibuat dari 100% cotton denim 12 oz, dilengkapi kancing logam matte dan empat kantong fungsional. Semakin nyaman seiring pemakaian.', 889000.00, 689000.00, 800, 64, 1, 'active', 4.80, 34, 128, NULL, NULL, '2026-11-18 02:08:28', '2026-11-22 02:08:28'),
(2, 1, 3, 'Green Button Midi Dress', 'green-button-midi-dress', 'LMR-DRS-002', 'Midi dress hijau sage dengan detail kancing dan belt senada.', 'Midi dress dengan bahan viscose yang jatuh lembut di badan. Detail kancing depan dan belt yang dapat dilepas memberi siluet yang fleksibel, dari kantor hingga makan malam.', 749000.00, NULL, 400, 35, 1, 'active', 4.90, 28, 97, NULL, NULL, '2026-11-20 02:08:28', '2026-11-22 09:54:56'),
(3, 1, 1, 'White Linen Belted Dress', 'white-linen-belted-dress', 'LMR-DRS-003', 'Dress linen putih dengan ikat pinggang dan saku samping.', 'Dress linen blend berwarna ivory dengan potongan relaxed. Dilengkapi saku samping tersembunyi dan belt kain yang dapat diikat sesuai selera.', 689000.00, NULL, 380, 30, 1, 'active', 4.70, 21, 87, NULL, NULL, '2026-11-15 02:08:28', '2026-11-22 02:08:28'),
(4, 3, 5, 'Tortoiseshell Drop Earrings', 'tortoiseshell-drop-earrings', 'LMR-ACC-004', 'Anting akrilik motif tortoiseshell dengan kait hypoallergenic.', 'Anting drop ringan dengan motif tortoiseshell yang khas. Kait berbahan stainless steel berlapis emas 18k, aman untuk kulit sensitif.', 249000.00, 199000.00, 80, 24, 0, 'active', 4.60, 44, 210, NULL, NULL, '2026-11-10 02:08:28', '2026-11-22 02:08:28'),
(5, 5, 1, 'Leather Lace-Up Boots', 'leather-lace-up-boots', 'LMR-SHO-005', 'Boots kulit sapi dengan sol karet dan tali kulit asli.', 'Lace-up boots dengan upper kulit sapi full-grain dan lining kulit domba. Sol karet bergaya commando memberi cengkeraman di segala medan.', 1299000.00, NULL, 1100, 30, 1, 'active', 4.80, 17, 54, NULL, NULL, '2026-11-02 02:08:28', '2026-11-22 02:08:28'),
(6, 3, 5, 'Tan Leather Wallet', 'tan-leather-wallet', 'LMR-ACC-006', 'Dompet bifold kulit dengan 8 slot kartu dan kompartemen uang.', 'Dompet bifold dari kulit sapi nabati yang akan membentuk patina indah. Dilengkapi RFID blocking layer untuk keamanan kartu.', 499000.00, 399000.00, 150, 18, 0, 'active', 4.70, 31, 143, NULL, NULL, '2026-11-07 02:08:28', '2026-11-22 02:08:28'),
(7, 1, 2, 'Ink-Dot Wrap Dress', 'ink-dot-wrap-dress', 'LMR-DRS-007', 'Wrap dress bermotif titik tinta dengan lengan bishop.', 'Wrap dress dengan motif titik yang digambar tangan. Lengan bishop dan ikatan pinggang menciptakan proporsi yang feminin.', 829000.00, NULL, 420, 21, 0, 'active', 4.50, 13, 62, NULL, NULL, '2026-11-13 02:08:28', '2026-11-22 02:08:28'),
(8, 4, 2, 'Round Rattan Crossbody Bag', 'round-rattan-crossbody-bag', 'LMR-BAG-008', 'Tas anyaman rotan bulat dengan strap kulit.', 'Tas rotan anyaman tangan dengan lining kanvas dan strap kulit yang dapat disesuaikan. Dibuat oleh pengrajin di Jepara.', 569000.00, NULL, 450, 12, 1, 'active', 4.60, 19, 71, NULL, NULL, '2026-11-17 02:08:28', '2026-11-22 02:08:28'),
(9, 2, 4, 'Relaxed Light-Wash Jeans', 'relaxed-light-wash-jeans', 'LMR-DNM-009', 'Jeans relaxed fit dengan wash biru muda dan hem mentah.', 'Jeans dengan potongan relaxed melalui pinggul dan paha. Denim 13 oz dengan wash ringan, dilengkapi lima kantong klasik.', 649000.00, NULL, 750, 50, 1, 'active', 4.70, 39, 156, NULL, NULL, '2026-11-19 02:08:28', '2026-11-22 02:08:28'),
(10, 2, 1, 'Linen Crew-Neck Shirt Set', 'linen-crew-neck-shirt-set', 'LMR-SET-010', 'Set kaus dan celana linen dengan potongan santai.', 'Set dua potong dari linen blend yang breathable. Kaus crew-neck dan celana dengan tali serut, cocok untuk cuaca tropis.', 589000.00, 489000.00, 520, 36, 0, 'active', 4.40, 11, 48, NULL, NULL, '2026-11-11 02:08:28', '2026-11-22 02:08:28'),
(11, 3, 5, 'Minimalist Leather Watch', 'minimalist-leather-watch', 'LMR-ACC-011', 'Jam tangan minimalis dengan strap kulit dan mesin Jepang.', 'Jam tangan dengan dial 38mm, kaca sapphire, dan strap kulit Italia. Mesin quartz Jepang dengan ketahanan air 5 ATM.', 1599000.00, 1299000.00, 200, 8, 1, 'active', 4.90, 12, 39, NULL, NULL, '2026-10-28 02:08:28', '2026-11-22 02:08:28'),
(12, 1, 3, 'Structured Wool Blazer', 'structured-wool-blazer', 'LMR-OUT-012', 'Blazer wol berpotongan terstruktur dengan bahu lembut.', 'Blazer dari wol campuran dengan lining satin. Potongan single-breasted dengan dua kancing dan bahu yang tidak kaku.', 1149000.00, 949000.00, 900, 48, 1, 'active', 4.80, 22, 57, NULL, NULL, '2026-11-16 02:08:28', '2026-11-22 02:08:28'),
(13, 5, 4, 'Classic White Sneakers', 'classic-white-sneakers', 'LMR-SHO-013', 'Sneakers kulit putih minimalis dengan sol karet natural.', 'Sneakers low-top dari kulit lembut dengan lining breathable. Sol karet vulkanisir memberi kenyamanan sepanjang hari.', 999000.00, 899000.00, 950, 48, 1, 'active', 4.60, 52, 187, NULL, NULL, '2026-11-14 02:08:28', '2026-11-22 02:08:28'),
(14, 1, 2, 'Pleated Midi Skirt', 'pleated-midi-skirt', 'LMR-SKT-014', 'Rok plisket midi dengan pinggang elastis.', 'Rok plisket dengan jatuhan lembut dan pinggang elastis yang nyaman. Panjang midi yang mudah dipadukan dengan kaus atau blazer.', 599000.00, NULL, 350, 33, 0, 'active', 4.50, 15, 64, NULL, NULL, '2026-11-09 02:08:28', '2026-11-22 02:08:28'),
(15, 2, 1, 'Oversized Cotton Shirt', 'oversized-cotton-shirt', 'LMR-SHT-015', 'Kemeja katun oversized dengan kerah klasik.', 'Kemeja dari katun poplin 100% dengan potongan oversized. Cocok dipakai terbuka sebagai layer atau dikancing penuh.', 459000.00, NULL, 400, 96, 0, 'active', 4.40, 16, 92, NULL, NULL, '2026-11-21 02:08:28', '2026-11-22 02:08:28'),
(16, 4, 3, 'Mini Leather Tote', 'mini-leather-tote', 'LMR-BAG-016', 'Tote mini kulit dengan magnet closure dan strap panjang.', 'Tote mini dari kulit sapi dengan struktur tegas. Muat ponsel, dompet, dan kosmetik kecil; dilengkapi strap yang dapat dilepas.', 1499000.00, 1199000.00, 700, 12, 1, 'active', 4.80, 14, 45, NULL, NULL, '2026-11-12 02:08:28', '2026-11-22 09:58:24'),
(17, 1, 3, 'Silk Wrap Blouse', 'silk-wrap-blouse', 'LMR-BLS-017', 'Blouse silk dengan detail wrap dan manset lipat.', 'Blouse dari silk blend dengan drape yang elegan. Detail wrap menciptakan garis V yang flattering, cocok untuk acara formal.', 799000.00, NULL, 300, 36, 0, 'active', 4.70, 9, 38, NULL, NULL, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(18, 3, 5, 'Sculptural Gold Necklace', 'sculptural-gold-necklace', 'LMR-ACC-018', 'Kalung gold-plated dengan pendant sculptural.', 'Kalung dengan rantai torsi dan pendant organik berlapis emas 18k. Panjang 45cm dengan extender 5cm.', 549000.00, NULL, 90, 15, 0, 'active', 4.60, 20, 77, NULL, NULL, '2026-11-04 02:08:28', '2026-11-22 02:08:28');

-- --------------------------------------------------------

--
-- Table structure for table `product_attributes`
--

DROP TABLE IF EXISTS `product_attributes`;
CREATE TABLE IF NOT EXISTS `product_attributes` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` enum('select','text','number') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'select',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`),
  UNIQUE KEY `slug` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `product_attributes`
--

INSERT INTO `product_attributes` (`id`, `name`, `slug`, `type`, `created_at`, `updated_at`) VALUES
(1, 'Material', 'material', 'select', '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(2, 'Care', 'care', 'text', '2026-11-22 02:08:28', '2026-11-22 02:08:28');

-- --------------------------------------------------------

--
-- Table structure for table `product_attribute_values`
--

DROP TABLE IF EXISTS `product_attribute_values`;
CREATE TABLE IF NOT EXISTS `product_attribute_values` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `product_id` bigint UNSIGNED NOT NULL,
  `attribute_id` bigint UNSIGNED NOT NULL,
  `value` varchar(190) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `product_id` (`product_id`),
  KEY `attribute_id` (`attribute_id`)
) ENGINE=InnoDB AUTO_INCREMENT=37 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `product_attribute_values`
--

INSERT INTO `product_attribute_values` (`id`, `product_id`, `attribute_id`, `value`, `sort_order`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 'Premium Cotton Blend', 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(2, 1, 2, 'Dry clean atau hand wash dengan air dingin.', 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(3, 2, 1, 'Premium Cotton Blend', 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(4, 2, 2, 'Dry clean atau hand wash dengan air dingin.', 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(5, 3, 1, 'Premium Cotton Blend', 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(6, 3, 2, 'Dry clean atau hand wash dengan air dingin.', 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(7, 4, 1, 'Premium Cotton Blend', 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(8, 4, 2, 'Dry clean atau hand wash dengan air dingin.', 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(9, 5, 1, 'Leather / Textile', 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(10, 5, 2, 'Dry clean atau hand wash dengan air dingin.', 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(11, 6, 1, 'Premium Cotton Blend', 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(12, 6, 2, 'Dry clean atau hand wash dengan air dingin.', 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(13, 7, 1, 'Premium Cotton Blend', 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(14, 7, 2, 'Dry clean atau hand wash dengan air dingin.', 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(15, 8, 1, 'Premium Cotton Blend', 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(16, 8, 2, 'Dry clean atau hand wash dengan air dingin.', 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(17, 9, 1, 'Premium Cotton Blend', 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(18, 9, 2, 'Dry clean atau hand wash dengan air dingin.', 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(19, 10, 1, 'Premium Cotton Blend', 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(20, 10, 2, 'Dry clean atau hand wash dengan air dingin.', 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(21, 11, 1, 'Premium Cotton Blend', 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(22, 11, 2, 'Dry clean atau hand wash dengan air dingin.', 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(23, 12, 1, 'Premium Cotton Blend', 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(24, 12, 2, 'Dry clean atau hand wash dengan air dingin.', 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(25, 13, 1, 'Leather / Textile', 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(26, 13, 2, 'Dry clean atau hand wash dengan air dingin.', 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(27, 14, 1, 'Premium Cotton Blend', 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(28, 14, 2, 'Dry clean atau hand wash dengan air dingin.', 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(29, 15, 1, 'Premium Cotton Blend', 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(30, 15, 2, 'Dry clean atau hand wash dengan air dingin.', 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(31, 16, 1, 'Premium Cotton Blend', 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(32, 16, 2, 'Dry clean atau hand wash dengan air dingin.', 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(33, 17, 1, 'Premium Cotton Blend', 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(34, 17, 2, 'Dry clean atau hand wash dengan air dingin.', 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(35, 18, 1, 'Premium Cotton Blend', 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(36, 18, 2, 'Dry clean atau hand wash dengan air dingin.', 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28');

-- --------------------------------------------------------

--
-- Table structure for table `product_images`
--

DROP TABLE IF EXISTS `product_images`;
CREATE TABLE IF NOT EXISTS `product_images` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `product_id` bigint UNSIGNED NOT NULL,
  `url` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `alt` varchar(190) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_primary` tinyint(1) NOT NULL DEFAULT '0',
  `sort_order` int NOT NULL DEFAULT '0',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `product_id` (`product_id`)
) ENGINE=InnoDB AUTO_INCREMENT=37 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `product_images`
--

INSERT INTO `product_images` (`id`, `product_id`, `url`, `alt`, `is_primary`, `sort_order`, `created_at`, `updated_at`) VALUES
(1, 1, 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1200&q=80', 'Denim Trucker Jacket', 1, 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(2, 1, 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=1200&q=80', 'Denim Trucker Jacket — detail', 0, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(3, 2, 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=1200&q=80', 'Green Button Midi Dress', 1, 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(4, 2, 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1200&q=80', 'Green Button Midi Dress — detail', 0, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(5, 3, 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=1200&q=80', 'White Linen Belted Dress', 1, 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(6, 3, 'https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?auto=format&fit=crop&w=1200&q=80', 'White Linen Belted Dress — detail', 0, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(7, 4, 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&q=80', 'Tortoiseshell Drop Earrings', 1, 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(8, 4, 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=1200&q=80', 'Tortoiseshell Drop Earrings — detail', 0, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(9, 5, 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1200&q=80', 'Leather Lace-Up Boots', 1, 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(10, 5, 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1200&q=80', 'Leather Lace-Up Boots — detail', 0, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(11, 6, 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1200&q=80', 'Tan Leather Wallet', 1, 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(12, 6, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=80', 'Tan Leather Wallet — detail', 0, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(13, 7, 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1200&q=80', 'Ink-Dot Wrap Dress', 1, 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(14, 7, 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=1200&q=80', 'Ink-Dot Wrap Dress — detail', 0, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(15, 8, 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1200&q=80', 'Round Rattan Crossbody Bag', 1, 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(16, 8, 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1200&q=80', 'Round Rattan Crossbody Bag — detail', 0, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(17, 9, 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=1200&q=80', 'Relaxed Light-Wash Jeans', 1, 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(18, 9, 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=1200&q=80', 'Relaxed Light-Wash Jeans — detail', 0, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(19, 10, 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1200&q=80', 'Linen Crew-Neck Shirt Set', 1, 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(20, 10, 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=1200&q=80', 'Linen Crew-Neck Shirt Set — detail', 0, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(21, 11, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80', 'Minimalist Leather Watch', 1, 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(22, 11, 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=1200&q=80', 'Minimalist Leather Watch — detail', 0, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(23, 12, 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1200&q=80', 'Structured Wool Blazer', 1, 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(24, 12, 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=80', 'Structured Wool Blazer — detail', 0, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(25, 13, 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1200&q=80', 'Classic White Sneakers', 1, 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(26, 13, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80', 'Classic White Sneakers — detail', 0, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(27, 14, 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80', 'Pleated Midi Skirt', 1, 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(28, 14, 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1200&q=80', 'Pleated Midi Skirt — detail', 0, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(29, 15, 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=1200&q=80', 'Oversized Cotton Shirt', 1, 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(30, 15, 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=80', 'Oversized Cotton Shirt — detail', 0, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(31, 16, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=80', 'Mini Leather Tote', 1, 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(32, 16, 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1200&q=80', 'Mini Leather Tote — detail', 0, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(33, 17, 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1200&q=80', 'Silk Wrap Blouse', 1, 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(34, 17, 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80', 'Silk Wrap Blouse — detail', 0, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(35, 18, 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&q=80', 'Sculptural Gold Necklace', 1, 0, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(36, 18, 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=1200&q=80', 'Sculptural Gold Necklace — detail', 0, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28');

-- --------------------------------------------------------

--
-- Table structure for table `product_variants`
--

DROP TABLE IF EXISTS `product_variants`;
CREATE TABLE IF NOT EXISTS `product_variants` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `product_id` bigint UNSIGNED NOT NULL,
  `sku` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `size` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `color` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `color_hex` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `price` decimal(15,2) DEFAULT NULL,
  `stock` int NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `sku` (`sku`),
  KEY `product_id` (`product_id`)
) ENGINE=InnoDB AUTO_INCREMENT=68 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `product_variants`
--

INSERT INTO `product_variants` (`id`, `product_id`, `sku`, `size`, `color`, `color_hex`, `price`, `stock`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 1, 'LMR-DNM-001-MEDI-S', 'S', 'Medium Indigo', '#3b4a62', NULL, 8, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(2, 1, 'LMR-DNM-001-MEDI-M', 'M', 'Medium Indigo', '#3b4a62', NULL, 8, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(3, 1, 'LMR-DNM-001-MEDI-L', 'L', 'Medium Indigo', '#3b4a62', NULL, 8, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(4, 1, 'LMR-DNM-001-MEDI-XL', 'XL', 'Medium Indigo', '#3b4a62', NULL, 8, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(5, 1, 'LMR-DNM-001-LIGH-S', 'S', 'Light Wash', '#9db2c6', NULL, 8, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(6, 1, 'LMR-DNM-001-LIGH-M', 'M', 'Light Wash', '#9db2c6', NULL, 8, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(7, 1, 'LMR-DNM-001-LIGH-L', 'L', 'Light Wash', '#9db2c6', NULL, 8, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(8, 1, 'LMR-DNM-001-LIGH-XL', 'XL', 'Light Wash', '#9db2c6', NULL, 8, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(9, 2, 'LMR-DRS-002-SAGE-XS', 'XS', 'Sage Green', '#7f8f75', NULL, 9, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(10, 2, 'LMR-DRS-002-SAGE-S', 'S', 'Sage Green', '#7f8f75', NULL, 9, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(11, 2, 'LMR-DRS-002-SAGE-M', 'M', 'Sage Green', '#7f8f75', NULL, 8, 1, '2026-11-22 02:08:28', '2026-11-22 09:51:47'),
(12, 2, 'LMR-DRS-002-SAGE-L', 'L', 'Sage Green', '#7f8f75', NULL, 9, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(13, 3, 'LMR-DRS-003-IVOR-S', 'S', 'Ivory', '#f1ebe1', NULL, 10, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(14, 3, 'LMR-DRS-003-IVOR-M', 'M', 'Ivory', '#f1ebe1', NULL, 10, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(15, 3, 'LMR-DRS-003-IVOR-L', 'L', 'Ivory', '#f1ebe1', NULL, 10, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(16, 4, 'LMR-ACC-004-AMBE-ALLSIZE', NULL, 'Amber', '#9a5b2d', NULL, 24, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(17, 5, 'LMR-SHO-005-COGN-39', '39', 'Cognac', '#7a4a2b', NULL, 6, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(18, 5, 'LMR-SHO-005-COGN-40', '40', 'Cognac', '#7a4a2b', NULL, 6, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(19, 5, 'LMR-SHO-005-COGN-41', '41', 'Cognac', '#7a4a2b', NULL, 6, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(20, 5, 'LMR-SHO-005-COGN-42', '42', 'Cognac', '#7a4a2b', NULL, 6, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(21, 5, 'LMR-SHO-005-COGN-43', '43', 'Cognac', '#7a4a2b', NULL, 6, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(22, 6, 'LMR-ACC-006-TAN-ALLSIZE', NULL, 'Tan', '#b57a4d', NULL, 18, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(23, 7, 'LMR-DRS-007-INK-S', 'S', 'Ink', '#252a36', NULL, 7, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(24, 7, 'LMR-DRS-007-INK-M', 'M', 'Ink', '#252a36', NULL, 7, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(25, 7, 'LMR-DRS-007-INK-L', 'L', 'Ink', '#252a36', NULL, 7, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(26, 8, 'LMR-BAG-008-NATU-ALLSIZE', NULL, 'Natural', '#c8a26a', NULL, 12, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(27, 9, 'LMR-DNM-009-LIGH-28', '28', 'Light Wash', '#a8bfd4', NULL, 10, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(28, 9, 'LMR-DNM-009-LIGH-30', '30', 'Light Wash', '#a8bfd4', NULL, 10, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(29, 9, 'LMR-DNM-009-LIGH-32', '32', 'Light Wash', '#a8bfd4', NULL, 10, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(30, 9, 'LMR-DNM-009-LIGH-34', '34', 'Light Wash', '#a8bfd4', NULL, 10, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(31, 9, 'LMR-DNM-009-LIGH-36', '36', 'Light Wash', '#a8bfd4', NULL, 10, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(32, 10, 'LMR-SET-010-SAND-S', 'S', 'Sand', '#d6c7ad', NULL, 9, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(33, 10, 'LMR-SET-010-SAND-M', 'M', 'Sand', '#d6c7ad', NULL, 9, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(34, 10, 'LMR-SET-010-SAND-L', 'L', 'Sand', '#d6c7ad', NULL, 9, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(35, 10, 'LMR-SET-010-SAND-XL', 'XL', 'Sand', '#d6c7ad', NULL, 9, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(36, 11, 'LMR-ACC-011-BROW-ALLSIZE', NULL, 'Brown', '#6b4423', NULL, 8, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(37, 12, 'LMR-OUT-012-CHAR-S', 'S', 'Charcoal', '#3d3d3d', NULL, 6, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(38, 12, 'LMR-OUT-012-CHAR-M', 'M', 'Charcoal', '#3d3d3d', NULL, 6, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(39, 12, 'LMR-OUT-012-CHAR-L', 'L', 'Charcoal', '#3d3d3d', NULL, 6, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(40, 12, 'LMR-OUT-012-CHAR-XL', 'XL', 'Charcoal', '#3d3d3d', NULL, 6, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(41, 12, 'LMR-OUT-012-CAME-S', 'S', 'Camel', '#b58a5e', NULL, 6, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(42, 12, 'LMR-OUT-012-CAME-M', 'M', 'Camel', '#b58a5e', NULL, 6, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(43, 12, 'LMR-OUT-012-CAME-L', 'L', 'Camel', '#b58a5e', NULL, 6, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(44, 12, 'LMR-OUT-012-CAME-XL', 'XL', 'Camel', '#b58a5e', NULL, 6, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(45, 13, 'LMR-SHO-013-WHIT-39', '39', 'White', '#f5f5f5', NULL, 8, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(46, 13, 'LMR-SHO-013-WHIT-40', '40', 'White', '#f5f5f5', NULL, 8, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(47, 13, 'LMR-SHO-013-WHIT-41', '41', 'White', '#f5f5f5', NULL, 8, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(48, 13, 'LMR-SHO-013-WHIT-42', '42', 'White', '#f5f5f5', NULL, 8, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(49, 13, 'LMR-SHO-013-WHIT-43', '43', 'White', '#f5f5f5', NULL, 8, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(50, 13, 'LMR-SHO-013-WHIT-44', '44', 'White', '#f5f5f5', NULL, 8, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(51, 14, 'LMR-SKT-014-OAT-S', 'S', 'Oat', '#d8ccb8', NULL, 11, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(52, 14, 'LMR-SKT-014-OAT-M', 'M', 'Oat', '#d8ccb8', NULL, 11, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(53, 14, 'LMR-SKT-014-OAT-L', 'L', 'Oat', '#d8ccb8', NULL, 11, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(54, 15, 'LMR-SHT-015-WHIT-S', 'S', 'White', '#fafafa', NULL, 12, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(55, 15, 'LMR-SHT-015-WHIT-M', 'M', 'White', '#fafafa', NULL, 12, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(56, 15, 'LMR-SHT-015-WHIT-L', 'L', 'White', '#fafafa', NULL, 12, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(57, 15, 'LMR-SHT-015-WHIT-XL', 'XL', 'White', '#fafafa', NULL, 12, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(58, 15, 'LMR-SHT-015-SKY-S', 'S', 'Sky', '#a9c2d9', NULL, 12, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(59, 15, 'LMR-SHT-015-SKY-M', 'M', 'Sky', '#a9c2d9', NULL, 12, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(60, 15, 'LMR-SHT-015-SKY-L', 'L', 'Sky', '#a9c2d9', NULL, 12, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(61, 15, 'LMR-SHT-015-SKY-XL', 'XL', 'Sky', '#a9c2d9', NULL, 12, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(62, 16, 'LMR-BAG-016-ESPR-ALLSIZE', NULL, 'Espresso', '#4a3327', NULL, 7, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(63, 17, 'LMR-BLS-017-PEAR-XS', 'XS', 'Pearl', '#e8e2d8', NULL, 9, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(64, 17, 'LMR-BLS-017-PEAR-S', 'S', 'Pearl', '#e8e2d8', NULL, 9, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(65, 17, 'LMR-BLS-017-PEAR-M', 'M', 'Pearl', '#e8e2d8', NULL, 9, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(66, 17, 'LMR-BLS-017-PEAR-L', 'L', 'Pearl', '#e8e2d8', NULL, 9, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(67, 18, 'LMR-ACC-018-GOLD-ALLSIZE', NULL, 'Gold', '#c9a227', NULL, 15, 1, '2026-11-22 02:08:28', '2026-11-22 02:08:28');

-- --------------------------------------------------------

--
-- Table structure for table `refunds`
--

DROP TABLE IF EXISTS `refunds`;
CREATE TABLE IF NOT EXISTS `refunds` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `payment_id` bigint UNSIGNED NOT NULL,
  `order_id` bigint UNSIGNED NOT NULL,
  `amount` decimal(15,2) NOT NULL,
  `reason` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('REQUESTED','APPROVED','REJECTED','FAILED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'REQUESTED',
  `midtrans_refund_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `raw_response` json DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `payment_id` (`payment_id`),
  KEY `order_id` (`order_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `reviews`
--

DROP TABLE IF EXISTS `reviews`;
CREATE TABLE IF NOT EXISTS `reviews` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `product_id` bigint UNSIGNED NOT NULL,
  `user_id` bigint UNSIGNED NOT NULL,
  `order_item_id` bigint UNSIGNED DEFAULT NULL,
  `rating` int UNSIGNED NOT NULL DEFAULT '5',
  `title` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `comment` text COLLATE utf8mb4_unicode_ci,
  `status` enum('pending','approved','rejected') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `admin_note` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `product_id` (`product_id`),
  KEY `user_id` (`user_id`),
  KEY `order_item_id` (`order_item_id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `reviews`
--

INSERT INTO `reviews` (`id`, `product_id`, `user_id`, `order_item_id`, `rating`, `title`, `comment`, `status`, `admin_note`, `created_at`, `updated_at`) VALUES
(1, 2, 4, 1, 5, 'Bahan jatuh dan nyaman', 'Warna sage-nya cantik banget, pas untuk acara kantor maupun dinner. Ukuran sesuai chart.', 'approved', NULL, '2026-11-15 03:00:00', '2026-11-15 03:00:00'),
(2, 4, 4, 2, 4, 'Ringan dipakai seharian', 'Motifnya unik dan ringan. Kaitnya aman untuk telinga sensitif.', 'approved', NULL, '2026-11-15 03:00:00', '2026-11-15 03:00:00'),
(3, 1, 5, 3, 5, 'Denim favorit', 'Potongan boxy-nya pas, bahan tebal tapi tidak kaku. Worth it.', 'approved', NULL, '2026-11-17 03:00:00', '2026-11-17 03:00:00'),
(4, 9, 5, 4, 5, 'Fit-nya bagus', 'Relaxed fit yang tidak terlalu longgar. Panjangnya pas untuk 175cm.', 'approved', NULL, '2026-11-17 03:00:00', '2026-11-17 03:00:00'),
(5, 13, 6, 5, 4, 'Putihnya bersih', 'Nyaman untuk jalan jauh. Satu ukuran lebih besar dari biasanya.', 'approved', NULL, '2026-11-19 03:00:00', '2026-11-19 03:00:00'),
(6, 18, 4, 10, 5, 'Elegan', 'Pendant-nya unik, cocok dipadukan dengan kemeja putih.', 'approved', NULL, '2026-11-19 03:00:00', '2026-11-19 03:00:00'),
(7, 14, 4, 11, 4, 'Rok andalan', 'Plisketnya rapi dan tidak mudah kusut. Pinggang elastis nyaman.', 'approved', NULL, '2026-11-19 03:00:00', '2026-11-19 03:00:00'),
(8, 8, 8, 15, 5, 'Cantik untuk liburan', 'Anyamannya rapi, muat barang penting. Banyak yang tanya beli di mana.', 'approved', NULL, '2026-11-13 03:00:00', '2026-11-13 03:00:00');

-- --------------------------------------------------------

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
CREATE TABLE IF NOT EXISTS `roles` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `label` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_system` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `roles`
--

INSERT INTO `roles` (`id`, `name`, `label`, `description`, `is_system`, `created_at`, `updated_at`) VALUES
(1, 'SUPER_ADMIN', 'Super Administrator', 'Akses penuh ke seluruh sistem.', 1, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(2, 'ADMIN', 'Administrator', 'Mengelola operasional toko.', 1, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(3, 'STAFF', 'Staff Operasional', 'Mengelola pesanan dan stok.', 1, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(4, 'CUSTOMER', 'Customer', 'Pembeli di storefront.', 1, '2026-11-22 02:08:27', '2026-11-22 02:08:27');

-- --------------------------------------------------------

--
-- Table structure for table `role_permissions`
--

DROP TABLE IF EXISTS `role_permissions`;
CREATE TABLE IF NOT EXISTS `role_permissions` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `role_id` bigint UNSIGNED NOT NULL,
  `permission_id` bigint UNSIGNED NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `role_id` (`role_id`),
  KEY `permission_id` (`permission_id`)
) ENGINE=InnoDB AUTO_INCREMENT=49 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `role_permissions`
--

INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES
(1, 1, 1, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(2, 1, 2, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(3, 1, 3, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(4, 1, 4, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(5, 1, 5, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(6, 1, 6, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(7, 1, 7, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(8, 1, 8, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(9, 1, 9, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(10, 1, 10, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(11, 1, 11, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(12, 1, 12, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(13, 1, 13, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(14, 1, 14, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(15, 1, 15, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(16, 1, 16, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(17, 1, 17, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(18, 1, 18, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(19, 1, 19, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(20, 1, 20, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(21, 1, 21, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(22, 2, 1, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(23, 2, 2, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(24, 2, 3, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(25, 2, 4, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(26, 2, 5, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(27, 2, 6, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(28, 2, 7, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(29, 2, 8, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(30, 2, 9, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(31, 2, 10, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(32, 2, 11, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(33, 2, 12, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(34, 2, 13, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(35, 2, 14, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(36, 2, 15, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(37, 2, 16, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(38, 2, 17, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(39, 2, 18, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(40, 2, 19, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(41, 2, 21, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(42, 3, 1, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(43, 3, 2, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(44, 3, 8, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(45, 3, 9, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(46, 3, 10, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(47, 3, 14, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(48, 3, 17, '2026-11-22 02:08:27', '2026-11-22 02:08:27');

-- --------------------------------------------------------

--
-- Table structure for table `sequelizemeta`
--

DROP TABLE IF EXISTS `sequelizemeta`;
CREATE TABLE IF NOT EXISTS `sequelizemeta` (
  `name` varchar(255) COLLATE utf8mb3_unicode_ci NOT NULL,
  PRIMARY KEY (`name`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

--
-- Dumping data for table `sequelizemeta`
--

INSERT INTO `sequelizemeta` (`name`) VALUES
('001-create-auth.cjs'),
('002-create-catalog.cjs'),
('003-create-shopping.cjs'),
('004-create-orders.cjs'),
('005-create-payments.cjs'),
('006-create-shipping.cjs'),
('007-create-promotions.cjs'),
('008-create-system.cjs'),
('009-create-email-logs.cjs'),
('010-create-email-verification-tokens.cjs'),
('011-rebrand-zmstore.cjs'),
('012-seed-email-settings.cjs');

-- --------------------------------------------------------

--
-- Table structure for table `shipments`
--

DROP TABLE IF EXISTS `shipments`;
CREATE TABLE IF NOT EXISTS `shipments` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_id` bigint UNSIGNED NOT NULL,
  `courier` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `service` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cost` decimal(15,2) NOT NULL DEFAULT '0.00',
  `tracking_number` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('PENDING','PICKED_UP','IN_TRANSIT','DELIVERED','FAILED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `shipped_at` datetime DEFAULT NULL,
  `delivered_at` datetime DEFAULT NULL,
  `destination` json DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `order_id` (`order_id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `shipments`
--

INSERT INTO `shipments` (`id`, `order_id`, `courier`, `service`, `cost`, `tracking_number`, `status`, `shipped_at`, `delivered_at`, `destination`, `created_at`, `updated_at`) VALUES
(1, 1, 'jne', 'REG', 19000.00, 'JNE000111222333', 'DELIVERED', '2026-11-13 03:00:00', '2026-11-14 03:00:00', '{\"city\": \"Jakarta Selatan\"}', '2026-11-12 03:00:00', '2026-11-14 03:00:00'),
(2, 2, 'sicepat', 'REG', 28000.00, 'SC000444555666', 'IN_TRANSIT', '2026-11-16 03:00:00', NULL, '{\"city\": \"Bandung\"}', '2026-11-14 03:00:00', '2026-11-16 03:00:00'),
(3, 3, 'jnt', 'EZ', 35000.00, NULL, 'PENDING', NULL, NULL, '{\"city\": \"Surabaya\"}', '2026-11-17 03:00:00', '2026-11-17 03:00:00'),
(4, 7, 'jne', 'REG', 19000.00, 'JNE000777888999', 'DELIVERED', '2026-11-17 03:00:00', '2026-11-18 03:00:00', '{\"city\": \"Jakarta Selatan\"}', '2026-11-16 03:00:00', '2026-11-18 03:00:00'),
(5, 8, 'sicepat', 'BEST', 28000.00, 'SC000777888999', 'PENDING', NULL, NULL, '{\"city\": \"Bandung\"}', '2026-11-18 03:00:00', '2026-11-18 03:00:00'),
(6, 11, 'jne', 'REGPACK', 93752.00, '0190242600007734', 'IN_TRANSIT', '2026-11-22 10:09:21', NULL, '{\"email\": \"fullo@email.com\", \"label\": null, \"phone\": \"082223088917\", \"address\": \"Jl. Hang Tuah Barat\", \"city_id\": null, \"city_name\": \"TEGAL\", \"district_id\": \"72309\", \"postal_code\": \"52111\", \"province_id\": null, \"district_name\": \"TEGAL BARAT, TEGAL\", \"province_name\": \"JAWA TENGAH\", \"recipient_name\": \"Fullo\"}', '2026-11-22 09:51:47', '2026-11-22 10:09:30');

-- --------------------------------------------------------

--
-- Table structure for table `shipping_services`
--

DROP TABLE IF EXISTS `shipping_services`;
CREATE TABLE IF NOT EXISTS `shipping_services` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `origin_id` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `destination_id` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `courier` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `service` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(190) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cost` decimal(15,2) NOT NULL DEFAULT '0.00',
  `etd` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `weight` int UNSIGNED NOT NULL DEFAULT '0',
  `source` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'rajaongkir',
  `fetched_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=57 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `shipping_services`
--

INSERT INTO `shipping_services` (`id`, `origin_id`, `destination_id`, `courier`, `service`, `description`, `cost`, `etd`, `weight`, `source`, `fetched_at`, `created_at`, `updated_at`) VALUES
(1, '1507', '72309', 'tiki', 'DAT', 'Tiki Daun', 58000.00, '3 day', 400, 'rajaongkir', '2026-11-22 09:21:24', '2026-11-22 09:21:24', '2026-11-22 09:21:24'),
(2, '1507', '72309', 'tiki', 'REG', 'Reguler Service', 58000.00, '3 day', 400, 'rajaongkir', '2026-11-22 09:21:24', '2026-11-22 09:21:24', '2026-11-22 09:21:24'),
(3, '1507', '72309', 'jne', 'REG', 'Layanan Reguler', 85000.00, '9 day', 400, 'rajaongkir', '2026-11-22 09:21:24', '2026-11-22 09:21:24', '2026-11-22 09:21:24'),
(4, '1507', '72309', 'pos', 'Pos Reguler', '240', 91000.00, '13 day', 400, 'rajaongkir', '2026-11-22 09:21:24', '2026-11-22 09:21:24', '2026-11-22 09:21:24'),
(5, '1507', '72309', 'lion', 'REGPACK', 'Regular Service', 93752.00, '3-5 day', 400, 'rajaongkir', '2026-11-22 09:21:24', '2026-11-22 09:21:24', '2026-11-22 09:21:24'),
(6, '1507', '72309', 'jnt', 'EZ', 'Reguler', 109000.00, '', 400, 'rajaongkir', '2026-11-22 09:21:24', '2026-11-22 09:21:24', '2026-11-22 09:21:24'),
(7, '1507', '72309', 'jne', 'JTR', 'JNE Trucking', 340000.00, '23 day', 400, 'rajaongkir', '2026-11-22 09:21:24', '2026-11-22 09:21:24', '2026-11-22 09:21:24'),
(8, '1507', '72309', 'tiki', 'TRC', 'Trucking', 420000.00, '15 day', 400, 'rajaongkir', '2026-11-22 09:21:24', '2026-11-22 09:21:24', '2026-11-22 09:21:24'),
(9, '1507', '72309', 'tiki', 'DAT', 'Tiki Daun', 58000.00, '3 day', 400, 'rajaongkir', '2026-11-22 09:48:24', '2026-11-22 09:48:24', '2026-11-22 09:48:24'),
(10, '1507', '72309', 'tiki', 'REG', 'Reguler Service', 58000.00, '3 day', 400, 'rajaongkir', '2026-11-22 09:48:24', '2026-11-22 09:48:24', '2026-11-22 09:48:24'),
(11, '1507', '72309', 'jne', 'REG', 'Layanan Reguler', 85000.00, '9 day', 400, 'rajaongkir', '2026-11-22 09:48:24', '2026-11-22 09:48:24', '2026-11-22 09:48:24'),
(12, '1507', '72309', 'pos', 'Pos Reguler', '240', 91000.00, '13 day', 400, 'rajaongkir', '2026-11-22 09:48:24', '2026-11-22 09:48:24', '2026-11-22 09:48:24'),
(13, '1507', '72309', 'lion', 'REGPACK', 'Regular Service', 93752.00, '3-5 day', 400, 'rajaongkir', '2026-11-22 09:48:24', '2026-11-22 09:48:24', '2026-11-22 09:48:24'),
(14, '1507', '72309', 'jnt', 'EZ', 'Reguler', 109000.00, '', 400, 'rajaongkir', '2026-11-22 09:48:24', '2026-11-22 09:48:24', '2026-11-22 09:48:24'),
(15, '1507', '72309', 'jne', 'JTR', 'JNE Trucking', 340000.00, '23 day', 400, 'rajaongkir', '2026-11-22 09:48:24', '2026-11-22 09:48:24', '2026-11-22 09:48:24'),
(16, '1507', '72309', 'tiki', 'TRC', 'Trucking', 420000.00, '15 day', 400, 'rajaongkir', '2026-11-22 09:48:24', '2026-11-22 09:48:24', '2026-11-22 09:48:24'),
(17, '1507', '72309', 'tiki', 'DAT', 'Tiki Daun', 58000.00, '3 day', 400, 'rajaongkir', '2026-11-22 09:48:32', '2026-11-22 09:48:32', '2026-11-22 09:48:32'),
(18, '1507', '72309', 'tiki', 'REG', 'Reguler Service', 58000.00, '3 day', 400, 'rajaongkir', '2026-11-22 09:48:32', '2026-11-22 09:48:32', '2026-11-22 09:48:32'),
(19, '1507', '72309', 'jne', 'REG', 'Layanan Reguler', 85000.00, '9 day', 400, 'rajaongkir', '2026-11-22 09:48:32', '2026-11-22 09:48:32', '2026-11-22 09:48:32'),
(20, '1507', '72309', 'pos', 'Pos Reguler', '240', 91000.00, '13 day', 400, 'rajaongkir', '2026-11-22 09:48:32', '2026-11-22 09:48:32', '2026-11-22 09:48:32'),
(21, '1507', '72309', 'lion', 'REGPACK', 'Regular Service', 93752.00, '3-5 day', 400, 'rajaongkir', '2026-11-22 09:48:32', '2026-11-22 09:48:32', '2026-11-22 09:48:32'),
(22, '1507', '72309', 'jnt', 'EZ', 'Reguler', 109000.00, '', 400, 'rajaongkir', '2026-11-22 09:48:32', '2026-11-22 09:48:32', '2026-11-22 09:48:32'),
(23, '1507', '72309', 'jne', 'JTR', 'JNE Trucking', 340000.00, '23 day', 400, 'rajaongkir', '2026-11-22 09:48:32', '2026-11-22 09:48:32', '2026-11-22 09:48:32'),
(24, '1507', '72309', 'tiki', 'TRC', 'Trucking', 420000.00, '15 day', 400, 'rajaongkir', '2026-11-22 09:48:32', '2026-11-22 09:48:32', '2026-11-22 09:48:32'),
(25, '1507', '72309', 'tiki', 'DAT', 'Tiki Daun', 58000.00, '3 day', 400, 'rajaongkir', '2026-11-22 09:50:37', '2026-11-22 09:50:37', '2026-11-22 09:50:37'),
(26, '1507', '72309', 'tiki', 'REG', 'Reguler Service', 58000.00, '3 day', 400, 'rajaongkir', '2026-11-22 09:50:37', '2026-11-22 09:50:37', '2026-11-22 09:50:37'),
(27, '1507', '72309', 'jne', 'REG', 'Layanan Reguler', 85000.00, '9 day', 400, 'rajaongkir', '2026-11-22 09:50:37', '2026-11-22 09:50:37', '2026-11-22 09:50:37'),
(28, '1507', '72309', 'pos', 'Pos Reguler', '240', 91000.00, '13 day', 400, 'rajaongkir', '2026-11-22 09:50:37', '2026-11-22 09:50:37', '2026-11-22 09:50:37'),
(29, '1507', '72309', 'lion', 'REGPACK', 'Regular Service', 93752.00, '3-5 day', 400, 'rajaongkir', '2026-11-22 09:50:37', '2026-11-22 09:50:37', '2026-11-22 09:50:37'),
(30, '1507', '72309', 'jnt', 'EZ', 'Reguler', 109000.00, '', 400, 'rajaongkir', '2026-11-22 09:50:37', '2026-11-22 09:50:37', '2026-11-22 09:50:37'),
(31, '1507', '72309', 'jne', 'JTR', 'JNE Trucking', 340000.00, '23 day', 400, 'rajaongkir', '2026-11-22 09:50:37', '2026-11-22 09:50:37', '2026-11-22 09:50:37'),
(32, '1507', '72309', 'tiki', 'TRC', 'Trucking', 420000.00, '15 day', 400, 'rajaongkir', '2026-11-22 09:50:37', '2026-11-22 09:50:37', '2026-11-22 09:50:37'),
(33, '1507', '72309', 'tiki', 'DAT', 'Tiki Daun', 58000.00, '3 day', 400, 'rajaongkir', '2026-11-22 09:51:35', '2026-11-22 09:51:35', '2026-11-22 09:51:35'),
(34, '1507', '72309', 'tiki', 'REG', 'Reguler Service', 58000.00, '3 day', 400, 'rajaongkir', '2026-11-22 09:51:35', '2026-11-22 09:51:35', '2026-11-22 09:51:35'),
(35, '1507', '72309', 'jne', 'REG', 'Layanan Reguler', 85000.00, '9 day', 400, 'rajaongkir', '2026-11-22 09:51:35', '2026-11-22 09:51:35', '2026-11-22 09:51:35'),
(36, '1507', '72309', 'pos', 'Pos Reguler', '240', 91000.00, '13 day', 400, 'rajaongkir', '2026-11-22 09:51:35', '2026-11-22 09:51:35', '2026-11-22 09:51:35'),
(37, '1507', '72309', 'lion', 'REGPACK', 'Regular Service', 93752.00, '3-5 day', 400, 'rajaongkir', '2026-11-22 09:51:35', '2026-11-22 09:51:35', '2026-11-22 09:51:35'),
(38, '1507', '72309', 'jnt', 'EZ', 'Reguler', 109000.00, '', 400, 'rajaongkir', '2026-11-22 09:51:35', '2026-11-22 09:51:35', '2026-11-22 09:51:35'),
(39, '1507', '72309', 'jne', 'JTR', 'JNE Trucking', 340000.00, '23 day', 400, 'rajaongkir', '2026-11-22 09:51:35', '2026-11-22 09:51:35', '2026-11-22 09:51:35'),
(40, '1507', '72309', 'tiki', 'TRC', 'Trucking', 420000.00, '15 day', 400, 'rajaongkir', '2026-11-22 09:51:35', '2026-11-22 09:51:35', '2026-11-22 09:51:35'),
(41, '1507', '72309', 'tiki', 'DAT', 'Tiki Daun', 58000.00, '3 day', 400, 'rajaongkir', '2026-11-22 09:51:47', '2026-11-22 09:51:47', '2026-11-22 09:51:47'),
(42, '1507', '72309', 'tiki', 'REG', 'Reguler Service', 58000.00, '3 day', 400, 'rajaongkir', '2026-11-22 09:51:47', '2026-11-22 09:51:47', '2026-11-22 09:51:47'),
(43, '1507', '72309', 'jne', 'REG', 'Layanan Reguler', 85000.00, '9 day', 400, 'rajaongkir', '2026-11-22 09:51:47', '2026-11-22 09:51:47', '2026-11-22 09:51:47'),
(44, '1507', '72309', 'pos', 'Pos Reguler', '240', 91000.00, '13 day', 400, 'rajaongkir', '2026-11-22 09:51:47', '2026-11-22 09:51:47', '2026-11-22 09:51:47'),
(45, '1507', '72309', 'lion', 'REGPACK', 'Regular Service', 93752.00, '3-5 day', 400, 'rajaongkir', '2026-11-22 09:51:47', '2026-11-22 09:51:47', '2026-11-22 09:51:47'),
(46, '1507', '72309', 'jnt', 'EZ', 'Reguler', 109000.00, '', 400, 'rajaongkir', '2026-11-22 09:51:47', '2026-11-22 09:51:47', '2026-11-22 09:51:47'),
(47, '1507', '72309', 'jne', 'JTR', 'JNE Trucking', 340000.00, '23 day', 400, 'rajaongkir', '2026-11-22 09:51:47', '2026-11-22 09:51:47', '2026-11-22 09:51:47'),
(48, '1507', '72309', 'tiki', 'TRC', 'Trucking', 420000.00, '15 day', 400, 'rajaongkir', '2026-11-22 09:51:47', '2026-11-22 09:51:47', '2026-11-22 09:51:47'),
(49, '1507', '72309', 'tiki', 'DAT', 'Tiki Daun', 116000.00, '3 day', 2200, 'rajaongkir', '2026-11-28 12:35:57', '2026-11-28 12:35:57', '2026-11-28 12:35:57'),
(50, '1507', '72309', 'tiki', 'REG', 'Reguler Service', 116000.00, '3 day', 2200, 'rajaongkir', '2026-11-28 12:35:57', '2026-11-28 12:35:57', '2026-11-28 12:35:57'),
(51, '1507', '72309', 'jne', 'REG', 'Layanan Reguler', 170000.00, '9 day', 2200, 'rajaongkir', '2026-11-28 12:35:57', '2026-11-28 12:35:57', '2026-11-28 12:35:57'),
(52, '1507', '72309', 'pos', 'Pos Reguler', '240', 182000.00, '13 day', 2200, 'rajaongkir', '2026-11-28 12:35:57', '2026-11-28 12:35:57', '2026-11-28 12:35:57'),
(53, '1507', '72309', 'lion', 'REGPACK', 'Regular Service', 187504.00, '3-5 day', 2200, 'rajaongkir', '2026-11-28 12:35:57', '2026-11-28 12:35:57', '2026-11-28 12:35:57'),
(54, '1507', '72309', 'jnt', 'EZ', 'Reguler', 218000.00, '', 2200, 'rajaongkir', '2026-11-28 12:35:57', '2026-11-28 12:35:57', '2026-11-28 12:35:57'),
(55, '1507', '72309', 'jne', 'JTR', 'JNE Trucking', 340000.00, '23 day', 2200, 'rajaongkir', '2026-11-28 12:35:57', '2026-11-28 12:35:57', '2026-11-28 12:35:57'),
(56, '1507', '72309', 'tiki', 'TRC', 'Trucking', 420000.00, '15 day', 2200, 'rajaongkir', '2026-11-28 12:35:57', '2026-11-28 12:35:57', '2026-11-28 12:35:57');

-- --------------------------------------------------------

--
-- Table structure for table `store_settings`
--

DROP TABLE IF EXISTS `store_settings`;
CREATE TABLE IF NOT EXISTS `store_settings` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `key` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` text COLLATE utf8mb4_unicode_ci,
  `group` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'general',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `key` (`key`)
) ENGINE=InnoDB AUTO_INCREMENT=27 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `store_settings`
--

INSERT INTO `store_settings` (`id`, `key`, `value`, `group`, `created_at`, `updated_at`) VALUES
(1, 'store_name', 'ZMSTORE', 'general', '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(2, 'store_tagline', 'Modern Fashion, Timeless Elegance', 'general', '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(3, 'store_description', 'ZMSTORE menghadirkan koleksi fashion modern dengan material pilihan dan desain yang abadi. Dibuat untuk kamu yang percaya bahwa gaya adalah bahasa.', 'general', '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(4, 'store_email', 'hello@zmstore.id', 'general', '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(5, 'store_phone', '0812-3456-7890', 'general', '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(6, 'store_address', 'Jl. Senopati No. 88, Kebayoran Baru, Jakarta Selatan 12110', 'general', '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(7, 'instagram_url', 'https://instagram.com', 'social', '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(8, 'facebook_url', 'https://facebook.com', 'social', '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(9, 'tiktok_url', 'https://tiktok.com', 'social', '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(10, 'origin_district_id', '1507', 'shipping', '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(11, 'origin_city_id', '152', 'shipping', '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(12, 'origin_label', 'Kebayoran Baru, Jakarta Selatan', 'shipping', '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(13, 'default_courier', 'jne', 'shipping', '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(14, 'shipping_enabled', 'true', 'shipping', '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(15, 'free_shipping_min', '750000', 'shipping', '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(16, 'tax_enabled', 'false', 'tax', '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(17, 'tax_percent', '11', 'tax', '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(18, 'payment_enabled', 'true', 'payment', '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(19, 'cod_enabled', 'false', 'payment', '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(20, 'enabled_payment_methods', 'bca_va,bni_va,bri_va,permata_va,mandiri_bill,qris,gopay,shopeepay,indomaret,alfamart,credit_card', 'payment', '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(21, 'bank_accounts', '[{\"bank\":\"BCA\",\"number\":\"1234567890\",\"holder\":\"ZMSTORE\"},{\"bank\":\"Mandiri\",\"number\":\"0987654321\",\"holder\":\"ZMSTORE\"}]', 'payment', '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(22, 'seo_title', 'ZMSTORE — Modern Fashion Store', 'seo', '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(23, 'seo_description', 'Koleksi fashion modern untuk wanita & pria. Pengiriman ke seluruh Indonesia.', 'seo', '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(24, 'maintenance_mode', 'false', 'general', '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(25, 'require_email_verification', 'true', 'email', '2026-11-22 02:08:28', '2026-11-22 02:08:28'),
(26, 'notify_admin_new_order', 'true', 'email', '2026-11-22 02:08:28', '2026-11-22 02:08:28');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
CREATE TABLE IF NOT EXISTS `users` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `role_id` bigint UNSIGNED NOT NULL,
  `name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(190) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `avatar` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('active','inactive','banned') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active',
  `email_verified_at` datetime DEFAULT NULL,
  `last_login_at` datetime DEFAULT NULL,
  `reset_token_hash` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reset_token_expires_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `role_id` (`role_id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `role_id`, `name`, `email`, `password_hash`, `phone`, `avatar`, `status`, `email_verified_at`, `last_login_at`, `reset_token_hash`, `reset_token_expires_at`, `created_at`, `updated_at`) VALUES
(1, 1, 'Super Admin', 'superadmin@zmstore.id', '$2b$10$q52vbcu/YYG/i.rLUu9wxOMnd1gupO7ebsk7japgvwzCSRo.EwgV2', '081200000001', NULL, 'active', '2026-11-22 02:08:27', '2026-11-25 20:08:12', NULL, NULL, '2026-11-22 02:08:27', '2026-11-25 20:08:12'),
(2, 2, 'Admin Toko', 'admin@zmstore.id', '$2b$10$iNklvsVdpPuS/pXTyLTm4uV3tF6garTQMwBwTIXVKHJXcSHJs3WIa', '081200000002', NULL, 'active', '2026-11-22 02:08:27', NULL, NULL, NULL, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(3, 3, 'Staff Operasional', 'staff@zmstore.id', '$2b$10$QegC2BamJ2jiGEl9Yq1OM.JEPAD.xg0TAdLIAhwkY/g7UZWv2CrPa', '081200000003', NULL, 'active', '2026-11-22 02:08:27', NULL, NULL, NULL, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(4, 4, 'Anindya Kirana', 'customer@zmstore.id', '$2b$10$boWTOFDcJpbNEgPZnthvTuh3u8tN1aukNhI4YLcu7xp/0wJ1N/laC', '081234567890', NULL, 'active', '2026-11-22 02:08:27', NULL, NULL, NULL, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(5, 4, 'Raka Pratama', 'raka@example.com', '$2b$10$XLeYTmMVb1ZruEQYrYAfkO4Up/j3MEgpu2wfhtsUDwON325nVEm6O', '081298765432', NULL, 'active', '2026-11-22 02:08:27', NULL, NULL, NULL, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(6, 4, 'Salsabila Putri', 'salsa@example.com', '$2b$10$sTt6k5oz76xUZmGUvd02zOej3VLX0bl5czmS3bjklQ/9ROSjq0Yvm', '081377788899', NULL, 'active', '2026-11-22 02:08:27', NULL, NULL, NULL, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(7, 4, 'Dimas Arya', 'dimas@example.com', '$2b$10$K70bGVfP/jDZL6yKwZmaGOtiHt.vbgTWnZaDEVOXhBZ/mEmx3GCZC', '081455566677', NULL, 'active', '2026-11-22 02:08:27', NULL, NULL, NULL, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(8, 4, 'Nadia Prameswari', 'nadia@example.com', '$2b$10$dTHHJBVBu3QAxCf4qMeC0.bpva/8FnvT526ugE0yex5fh74Apgiti', '081511122233', NULL, 'active', '2026-11-22 02:08:27', NULL, NULL, NULL, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(9, 4, 'Mohammad Taufik Saefulloh', 'fullo@email.com', '$2b$12$WF3VjFAI3TjflQ2vTXnhY.OC.C.zj7aKMVYEZRV74pyHX4HctGhlu', '082223088917', NULL, 'active', '2026-11-22 09:46:01', '2026-11-28 12:34:47', NULL, NULL, '2026-11-22 09:13:42', '2026-11-28 12:34:47');

-- --------------------------------------------------------

--
-- Table structure for table `user_addresses`
--

DROP TABLE IF EXISTS `user_addresses`;
CREATE TABLE IF NOT EXISTS `user_addresses` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` bigint UNSIGNED NOT NULL,
  `label` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Rumah',
  `recipient_name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `province_id` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `province_name` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `city_id` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `city_name` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `district_id` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `district_name` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `postal_code` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_default` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `user_addresses`
--

INSERT INTO `user_addresses` (`id`, `user_id`, `label`, `recipient_name`, `phone`, `province_id`, `province_name`, `city_id`, `city_name`, `district_id`, `district_name`, `postal_code`, `address`, `is_default`, `created_at`, `updated_at`) VALUES
(1, 4, 'Rumah', 'Anindya Kirana', '081234567890', '6', 'DKI Jakarta', '152', 'Jakarta Selatan', '1507', 'Kebayoran Baru', '12190', 'Jl. Senopati No. 45, RT 03/RW 02, Senayan', 1, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(2, 4, 'Kantor', 'Anindya Kirana', '081234567890', '6', 'DKI Jakarta', '151', 'Jakarta Pusat', '1508', 'Menteng', '10310', 'Menara Sudirman Lt. 12, Jl. Jend. Sudirman Kav. 60', 0, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(3, 5, 'Rumah', 'Raka Pratama', '081298765432', '9', 'Jawa Barat', '23', 'Bandung', '1521', 'Bandung Wetan', '40115', 'Jl. Citarum No. 18, Citarum', 1, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(4, 6, 'Rumah', 'Salsabila Putri', '081377788899', '11', 'Jawa Timur', '444', 'Surabaya', '1530', 'Gubeng', '60286', 'Jl. Airlangga No. 7, Gubeng', 1, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(5, 7, 'Rumah', 'Dimas Arya', '081455566677', '5', 'DI Yogyakarta', '501', 'Yogyakarta', '1580', 'Gondokusuman', '55225', 'Jl. Baciro No. 21, Gondokusuman', 1, '2026-11-22 02:08:27', '2026-11-22 02:08:27'),
(6, 9, 'Rumah', 'Fullo', '082223088917', NULL, 'Jawa Tengah', NULL, 'Kota Tegal', NULL, NULL, '52111', 'Jl. Hang Tuah Barat', 1, '2026-11-22 09:19:34', '2026-11-22 09:19:34');

-- --------------------------------------------------------

--
-- Table structure for table `wishlists`
--

DROP TABLE IF EXISTS `wishlists`;
CREATE TABLE IF NOT EXISTS `wishlists` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` bigint UNSIGNED NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `wishlists`
--

INSERT INTO `wishlists` (`id`, `user_id`, `created_at`, `updated_at`) VALUES
(1, 9, '2026-11-22 09:13:42', '2026-11-22 09:13:42');

-- --------------------------------------------------------

--
-- Table structure for table `wishlist_items`
--

DROP TABLE IF EXISTS `wishlist_items`;
CREATE TABLE IF NOT EXISTS `wishlist_items` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `wishlist_id` bigint UNSIGNED NOT NULL,
  `product_id` bigint UNSIGNED NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `wishlist_id` (`wishlist_id`),
  KEY `product_id` (`product_id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `wishlist_items`
--

INSERT INTO `wishlist_items` (`id`, `wishlist_id`, `product_id`, `created_at`, `updated_at`) VALUES
(1, 1, 16, '2026-11-25 20:31:19', '2026-11-25 20:31:19');

--
-- Constraints for dumped tables
--

--
-- Constraints for table `activity_logs`
--
ALTER TABLE `activity_logs`
  ADD CONSTRAINT `activity_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `carts`
--
ALTER TABLE `carts`
  ADD CONSTRAINT `carts_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `cart_items`
--
ALTER TABLE `cart_items`
  ADD CONSTRAINT `cart_items_ibfk_1` FOREIGN KEY (`cart_id`) REFERENCES `carts` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `cart_items_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `cart_items_ibfk_3` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `categories`
--
ALTER TABLE `categories`
  ADD CONSTRAINT `categories_ibfk_1` FOREIGN KEY (`parent_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `coupon_usages`
--
ALTER TABLE `coupon_usages`
  ADD CONSTRAINT `coupon_usages_ibfk_1` FOREIGN KEY (`coupon_id`) REFERENCES `coupons` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `coupon_usages_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `coupon_usages_ibfk_3` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `email_logs`
--
ALTER TABLE `email_logs`
  ADD CONSTRAINT `email_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `email_logs_ibfk_2` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `email_verification_tokens`
--
ALTER TABLE `email_verification_tokens`
  ADD CONSTRAINT `email_verification_tokens_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `inventory_transactions`
--
ALTER TABLE `inventory_transactions`
  ADD CONSTRAINT `inventory_transactions_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `inventory_transactions_ibfk_2` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `inventory_transactions_ibfk_3` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `orders_coupon_id_fk` FOREIGN KEY (`coupon_id`) REFERENCES `coupons` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `order_items`
--
ALTER TABLE `order_items`
  ADD CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `order_items_ibfk_3` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `order_status_histories`
--
ALTER TABLE `order_status_histories`
  ADD CONSTRAINT `order_status_histories_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `order_status_histories_ibfk_2` FOREIGN KEY (`changed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `payments`
--
ALTER TABLE `payments`
  ADD CONSTRAINT `payments_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `payment_notifications`
--
ALTER TABLE `payment_notifications`
  ADD CONSTRAINT `payment_notifications_ibfk_1` FOREIGN KEY (`payment_id`) REFERENCES `payments` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `products`
--
ALTER TABLE `products`
  ADD CONSTRAINT `products_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `products_ibfk_2` FOREIGN KEY (`brand_id`) REFERENCES `brands` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `product_attribute_values`
--
ALTER TABLE `product_attribute_values`
  ADD CONSTRAINT `product_attribute_values_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `product_attribute_values_ibfk_2` FOREIGN KEY (`attribute_id`) REFERENCES `product_attributes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `product_images`
--
ALTER TABLE `product_images`
  ADD CONSTRAINT `product_images_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `product_variants`
--
ALTER TABLE `product_variants`
  ADD CONSTRAINT `product_variants_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `refunds`
--
ALTER TABLE `refunds`
  ADD CONSTRAINT `refunds_ibfk_1` FOREIGN KEY (`payment_id`) REFERENCES `payments` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `refunds_ibfk_2` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `reviews`
--
ALTER TABLE `reviews`
  ADD CONSTRAINT `reviews_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `reviews_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `reviews_ibfk_3` FOREIGN KEY (`order_item_id`) REFERENCES `order_items` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `role_permissions`
--
ALTER TABLE `role_permissions`
  ADD CONSTRAINT `role_permissions_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `role_permissions_ibfk_2` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `shipments`
--
ALTER TABLE `shipments`
  ADD CONSTRAINT `shipments_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `users_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

--
-- Constraints for table `user_addresses`
--
ALTER TABLE `user_addresses`
  ADD CONSTRAINT `user_addresses_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `wishlists`
--
ALTER TABLE `wishlists`
  ADD CONSTRAINT `wishlists_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `wishlist_items`
--
ALTER TABLE `wishlist_items`
  ADD CONSTRAINT `wishlist_items_ibfk_1` FOREIGN KEY (`wishlist_id`) REFERENCES `wishlists` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `wishlist_items_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
