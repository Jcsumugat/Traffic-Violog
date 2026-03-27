-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: localhost
-- Generation Time: Mar 27, 2026 at 02:17 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `traffic_violog`
--

-- --------------------------------------------------------

--
-- Table structure for table `attendance`
--

CREATE TABLE `attendance` (
  `id` int(10) UNSIGNED NOT NULL,
  `officer_id` int(10) UNSIGNED NOT NULL,
  `login_time` timestamp NOT NULL DEFAULT current_timestamp(),
  `logout_time` timestamp NULL DEFAULT NULL,
  `location_login` varchar(255) DEFAULT NULL,
  `location_logout` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `cache`
--

CREATE TABLE `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `cache_locks`
--

CREATE TABLE `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `etickets`
--

CREATE TABLE `etickets` (
  `id` int(10) UNSIGNED NOT NULL,
  `violation_id` int(10) UNSIGNED NOT NULL,
  `ticket_number` varchar(20) NOT NULL,
  `violator_name` varchar(100) NOT NULL,
  `violator_email` varchar(100) DEFAULT NULL,
  `violator_phone` varchar(20) DEFAULT NULL,
  `fine_amount` decimal(10,2) NOT NULL,
  `due_date` date NOT NULL,
  `status` enum('issued','delivered','paid','overdue','disputed','dismissed') NOT NULL DEFAULT 'issued',
  `sent_via` enum('email','sms','manual') DEFAULT 'manual',
  `sent_date` timestamp NULL DEFAULT NULL,
  `paid_date` timestamp NULL DEFAULT NULL,
  `payment_reference` varchar(50) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `etickets`
--

INSERT INTO `etickets` (`id`, `violation_id`, `ticket_number`, `violator_name`, `violator_email`, `violator_phone`, `fine_amount`, `due_date`, `status`, `sent_via`, `sent_date`, `paid_date`, `payment_reference`, `created_at`, `updated_at`) VALUES
(3, 12, 'VLG-20260315-00001', 'Edilberto Saguinsin', NULL, '09171009988', 500.00, '2026-03-18', 'issued', 'manual', NULL, NULL, NULL, '2026-03-15 06:16:14', '2026-03-15 06:16:14');

-- --------------------------------------------------------

--
-- Table structure for table `failed_jobs`
--

CREATE TABLE `failed_jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `uuid` varchar(255) NOT NULL,
  `connection` text NOT NULL,
  `queue` text NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `jobs`
--

CREATE TABLE `jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `attempts` tinyint(3) UNSIGNED NOT NULL,
  `reserved_at` int(10) UNSIGNED DEFAULT NULL,
  `available_at` int(10) UNSIGNED NOT NULL,
  `created_at` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `job_batches`
--

CREATE TABLE `job_batches` (
  `id` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `total_jobs` int(11) NOT NULL,
  `pending_jobs` int(11) NOT NULL,
  `failed_jobs` int(11) NOT NULL,
  `failed_job_ids` longtext NOT NULL,
  `options` mediumtext DEFAULT NULL,
  `cancelled_at` int(11) DEFAULT NULL,
  `created_at` int(11) NOT NULL,
  `finished_at` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '0001_01_01_000000_create_users_table', 1),
(2, '0001_01_01_000001_create_cache_table', 1),
(3, '0001_01_01_000002_create_jobs_table', 1);

-- --------------------------------------------------------

--
-- Table structure for table `officers`
--

CREATE TABLE `officers` (
  `id` int(10) UNSIGNED NOT NULL,
  `username` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `first_name` varchar(50) NOT NULL,
  `last_name` varchar(50) NOT NULL,
  `sex` enum('Male','Female') NOT NULL,
  `address` text DEFAULT NULL,
  `birthdate` date DEFAULT NULL,
  `badge_number` varchar(20) DEFAULT NULL,
  `rank` varchar(50) DEFAULT NULL,
  `department` varchar(100) DEFAULT NULL,
  `role` enum('officer','pnp_admin','lgu_admin') NOT NULL DEFAULT 'officer',
  `phone` varchar(20) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `last_login` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `officers`
--

INSERT INTO `officers` (`id`, `username`, `email`, `password`, `remember_token`, `first_name`, `last_name`, `sex`, `address`, `birthdate`, `badge_number`, `rank`, `department`, `role`, `phone`, `is_active`, `last_login`, `created_at`, `updated_at`) VALUES
(2, 'jcsumugatxd@gmail.com', 'jcsumugatxd@gmail.com', '$2y$12$gPC7lpMVUVltF0uXkturGeWJ0LTZXVQq6hkUq.3vT4w2pwOdm8oi6', '8yLpBS19R1RLnxJleZBFzEPc5Nwu2c87i4Z2fwr3pxPhet00KZBM5XPpUWxE', 'John Carlo', 'Sumugat', 'Male', 'Culasi Antique, Philippines', '2003-08-08', '080', NULL, NULL, 'pnp_admin', '09567460163', 1, NULL, '2026-02-28 18:25:08', '2026-03-18 16:05:51'),
(3, 'SPO1', 'jcsumugat@gmail.com', '$2y$12$9e0Rn58UbEattpgHjlODku0O8ICYTAqUT9ueHL2fiMGWOaqct1Q2q', 'lhhHp1v5H9WOtvXuAkUm8Oj6cqDSVUAx13SXxxZmyrbuta1Fcynq0QjJcxSo', 'Jc', 'Sumugat', 'Male', 'Culasi Antique, Philippines', '2003-08-08', '808', NULL, NULL, 'officer', '09567460164', 1, NULL, '2026-02-28 18:27:01', '2026-03-15 12:57:27'),
(4, 'maria08', 'treasurer@gmail.com', '$2y$12$IVfqDmM8fK.y2htv6iXfp.EOPbkU8YqMDgwrSRtzDaO6vWeoi4Mw.', 'vMUanQKzjXFimvRdGqDjIXHJTmmOafQF5ikuw1yzI4SnWKjy718J05CN8gPA', 'Maria', 'Santos', 'Female', 'Culasi Antique, Philippines', '2002-02-05', NULL, NULL, NULL, 'lgu_admin', '09567460153', 1, NULL, '2026-02-28 18:28:37', '2026-03-18 16:05:31');

-- --------------------------------------------------------

--
-- Table structure for table `password_reset_tokens`
--

CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `payments`
--

CREATE TABLE `payments` (
  `id` int(10) UNSIGNED NOT NULL,
  `eticket_id` int(10) UNSIGNED NOT NULL,
  `amount_paid` decimal(10,2) NOT NULL,
  `payment_method` enum('cash','check','online','bank_transfer') NOT NULL DEFAULT 'cash',
  `payment_date` date NOT NULL,
  `received_by` int(10) UNSIGNED NOT NULL,
  `reference_number` varchar(50) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `sessions`
--

CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `sessions`
--

INSERT INTO `sessions` (`id`, `user_id`, `ip_address`, `user_agent`, `payload`, `last_activity`) VALUES
('TQLuo4UnMclWjjCNlb9yXat1bgQGzgpX9POpo7pS', 2, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36', 'YTo0OntzOjY6Il90b2tlbiI7czo0MDoicFdwVFdhSzdabDRMeHVCRlZWV3pvdEFNcXJCbU1RQ0NwWWNNNHlhUyI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6Mjc6Imh0dHA6Ly8xMjcuMC4wLjE6ODA4MS9sb2dpbiI7czo1OiJyb3V0ZSI7czo1OiJsb2dpbiI7fXM6NjoiX2ZsYXNoIjthOjI6e3M6Mzoib2xkIjthOjA6e31zOjM6Im5ldyI7YTowOnt9fXM6NTA6ImxvZ2luX3dlYl81OWJhMzZhZGRjMmIyZjk0MDE1ODBmMDE0YzdmNThlYTRlMzA5ODlkIjtpOjI7fQ==', 1773849112),
('XTk1UTNWstf8tEopnwPRvaB2ROxjgFx1RY1oSzXH', 2, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiUTZiOXFvT084U3BXZDJ5eVF1TVdYVVNRcDNHRnBXRHVuWG5RVmtBUiI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319czo1MDoibG9naW5fd2ViXzU5YmEzNmFkZGMyYjJmOTQwMTU4MGYwMTRjN2Y1OGVhNGUzMDk4OWQiO2k6Mjt9', 1773849985);

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `violations`
--

CREATE TABLE `violations` (
  `id` int(10) UNSIGNED NOT NULL,
  `officer_id` int(10) UNSIGNED NOT NULL,
  `vehicle_plate` varchar(20) DEFAULT NULL,
  `vehicle_type` enum('Car','Motorcycle','Van','Others') NOT NULL,
  `vehicle_license_number` varchar(30) DEFAULT NULL,
  `violation_type_id` int(10) UNSIGNED NOT NULL,
  `violation_date` date NOT NULL,
  `location` varchar(255) DEFAULT NULL,
  `latitude` decimal(10,8) DEFAULT NULL,
  `longitude` decimal(11,8) DEFAULT NULL,
  `violator_name` varchar(100) NOT NULL,
  `violator_contact` varchar(100) DEFAULT NULL,
  `violator_sex` enum('Male','Female') DEFAULT NULL,
  `violator_address` text DEFAULT NULL,
  `violator_birthdate` date DEFAULT NULL,
  `violator_age` int(11) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `photo_evidence` varchar(255) DEFAULT NULL,
  `attempt_count` int(11) NOT NULL DEFAULT 1,
  `status` enum('recorded','submitted','ticketed','paid','contested','dismissed') NOT NULL DEFAULT 'recorded',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `violations`
--

INSERT INTO `violations` (`id`, `officer_id`, `vehicle_plate`, `vehicle_type`, `vehicle_license_number`, `violation_type_id`, `violation_date`, `location`, `latitude`, `longitude`, `violator_name`, `violator_contact`, `violator_sex`, `violator_address`, `violator_birthdate`, `violator_age`, `description`, `photo_evidence`, `attempt_count`, `status`, `created_at`, `updated_at`) VALUES
(8, 3, 'ABX-4421', 'Motorcycle', 'N01-22-456789', 1, '2026-03-10', 'Brgy. Culasi Proper, Culasi, Antique – National Highway', 11.43215600, 122.05473200, 'Roberto Dagalea', '09171234567', 'Male', 'Brgy. Culasi Proper, Culasi, Antique', '1988-04-15', 37, 'Motorist clocked at 78 km/h in a 60 km/h zone near the market entrance.', NULL, 1, 'submitted', '2026-03-10 00:14:00', '2026-03-10 00:45:00'),
(9, 3, 'LRT-9902', 'Car', 'N01-19-112233', 1, '2026-03-11', 'Brgy. Camindangan, Culasi, Antique – Provincial Road', 11.43018900, 122.06112400, 'Lourdes Pañares', '09285556789', 'Female', 'Brgy. Camindangan, Culasi, Antique', '1995-11-22', 30, 'Vehicle overtook on a curve at excessive speed. Dashcam footage captured.', NULL, 1, 'submitted', '2026-03-11 02:30:00', '2026-03-11 02:30:00'),
(10, 3, 'MKP-7751', 'Van', 'N01-20-334455', 1, '2026-03-12', 'Brgy. Magsaysay, Culasi, Antique – Highway Bypass', 11.44102300, 122.04887600, 'Hernando Bacalso', '09394441122', 'Male', 'Brgy. Magsaysay, Culasi, Antique', '1979-07-03', 46, 'Passenger van speeding through school zone during dismissal hours.', NULL, 1, 'submitted', '2026-03-12 06:22:00', '2026-03-12 06:22:00'),
(11, 3, 'PQD-3318', 'Motorcycle', 'N01-21-667788', 1, '2026-03-13', 'Brgy. Poblacion Sur, Culasi, Antique – Intersection', 11.43554400, 122.05201800, 'Salvacion Torralba', '09562223344', 'Female', 'Brgy. Poblacion Sur, Culasi, Antique', '2001-02-17', 25, 'Motorcycle exceeded speed limit at intersection; no helmet worn by backrider.', NULL, 1, 'submitted', '2026-03-13 01:50:00', '2026-03-13 01:50:00'),
(12, 3, 'GWT-5584', 'Car', 'N01-23-998877', 1, '2026-03-14', 'Brgy. Flores, Culasi, Antique – National Highway km 42', 11.42788100, 122.06654300, 'Edilberto Saguinsin', '09171009988', 'Male', 'Brgy. Flores, Culasi, Antique', '1983-09-28', 42, 'Motorist sped through a narrow bridge section; flagged by roving patrol.', NULL, 1, 'ticketed', '2026-03-14 07:40:00', '2026-03-15 06:16:14');

-- --------------------------------------------------------

--
-- Table structure for table `violation_types`
--

CREATE TABLE `violation_types` (
  `id` int(10) UNSIGNED NOT NULL,
  `code` varchar(10) NOT NULL,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `base_fine` decimal(10,2) NOT NULL,
  `repeat_offense_multiplier` decimal(5,2) NOT NULL DEFAULT 1.50,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `violation_types`
--

INSERT INTO `violation_types` (`id`, `code`, `name`, `description`, `base_fine`, `repeat_offense_multiplier`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'SPEED', 'Overspeeding', NULL, 500.00, 1.50, 1, '2026-02-28 21:15:29', '2026-02-28 21:42:23');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `attendance`
--
ALTER TABLE `attendance`
  ADD PRIMARY KEY (`id`),
  ADD KEY `officer_id` (`officer_id`);

--
-- Indexes for table `cache`
--
ALTER TABLE `cache`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_expiration_index` (`expiration`);

--
-- Indexes for table `cache_locks`
--
ALTER TABLE `cache_locks`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_locks_expiration_index` (`expiration`);

--
-- Indexes for table `etickets`
--
ALTER TABLE `etickets`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `ticket_number` (`ticket_number`),
  ADD KEY `violation_id` (`violation_id`);

--
-- Indexes for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`);

--
-- Indexes for table `jobs`
--
ALTER TABLE `jobs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `jobs_queue_index` (`queue`);

--
-- Indexes for table `job_batches`
--
ALTER TABLE `job_batches`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `officers`
--
ALTER TABLE `officers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `badge_number` (`badge_number`);

--
-- Indexes for table `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  ADD PRIMARY KEY (`email`);

--
-- Indexes for table `payments`
--
ALTER TABLE `payments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `eticket_id` (`eticket_id`),
  ADD KEY `received_by` (`received_by`);

--
-- Indexes for table `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sessions_user_id_index` (`user_id`),
  ADD KEY `sessions_last_activity_index` (`last_activity`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`);

--
-- Indexes for table `violations`
--
ALTER TABLE `violations`
  ADD PRIMARY KEY (`id`),
  ADD KEY `officer_id` (`officer_id`),
  ADD KEY `violation_type_id` (`violation_type_id`);

--
-- Indexes for table `violation_types`
--
ALTER TABLE `violation_types`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `attendance`
--
ALTER TABLE `attendance`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `etickets`
--
ALTER TABLE `etickets`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `jobs`
--
ALTER TABLE `jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `officers`
--
ALTER TABLE `officers`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `payments`
--
ALTER TABLE `payments`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `violations`
--
ALTER TABLE `violations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `violation_types`
--
ALTER TABLE `violation_types`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `attendance`
--
ALTER TABLE `attendance`
  ADD CONSTRAINT `attendance_ibfk_1` FOREIGN KEY (`officer_id`) REFERENCES `officers` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `etickets`
--
ALTER TABLE `etickets`
  ADD CONSTRAINT `etickets_ibfk_1` FOREIGN KEY (`violation_id`) REFERENCES `violations` (`id`);

--
-- Constraints for table `payments`
--
ALTER TABLE `payments`
  ADD CONSTRAINT `payments_ibfk_1` FOREIGN KEY (`eticket_id`) REFERENCES `etickets` (`id`),
  ADD CONSTRAINT `payments_ibfk_2` FOREIGN KEY (`received_by`) REFERENCES `officers` (`id`);

--
-- Constraints for table `violations`
--
ALTER TABLE `violations`
  ADD CONSTRAINT `violations_ibfk_1` FOREIGN KEY (`officer_id`) REFERENCES `officers` (`id`),
  ADD CONSTRAINT `violations_ibfk_2` FOREIGN KEY (`violation_type_id`) REFERENCES `violation_types` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
