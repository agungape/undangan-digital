<?php
declare(strict_types=1);

/**
 * Konfigurasi Database MySQL Hostinger untuk undang.tumbuh.life
 *
 * Cara pakai di Hostinger hPanel:
 * 1. Masuk hPanel -> Databases -> Management -> buat database & user MySQL baru.
 * 2. Salin file ini menjadi `config.php` di folder yang sama (`api/config.php`).
 * 3. Isi db_name, db_user, dan db_pass sesuai kredensial Hostinger Anda.
 * 4. Jangan pernah mengunggah `config.php` asli ke GitHub repository publik.
 */

return [
    'db_host' => 'localhost',
    'db_port' => 3306,
    'db_name' => 'uXXXXXXXXX_aqiqah',
    'db_user' => 'uXXXXXXXXX_admin',
    'db_pass' => 'GANTI_PASSWORD_DATABASE_DISINI',
    'db_charset' => 'utf8mb4',
    'max_upload_mb' => 12,
];
