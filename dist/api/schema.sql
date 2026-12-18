-- Skema Database MySQL untuk Undangan Digital Aqiqah (Hostinger)
-- Catatan: Tabel di bawah juga dibuat otomatis oleh api/db.php saat endpoint diakses pertama kali.

CREATE TABLE IF NOT EXISTS `invitation_config` (
  `id` TINYINT UNSIGNED NOT NULL PRIMARY KEY,
  `settings_json` LONGTEXT NOT NULL,
  `admin_pin_hash` VARCHAR(255) NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `rsvp_wishes` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `name` VARCHAR(160) NOT NULL,
  `relation` VARCHAR(160) NOT NULL,
  `attendance` ENUM('hadir', 'ragu', 'tidak_hadir') NOT NULL DEFAULT 'hadir',
  `guest_count` SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  `message` TEXT NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `invitation_counters` (
  `counter_key` VARCHAR(64) NOT NULL PRIMARY KEY,
  `counter_value` INT UNSIGNED NOT NULL DEFAULT 0,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
