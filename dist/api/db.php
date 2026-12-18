<?php
declare(strict_types=1);

const DEFAULT_AAMIIN_SEED = 48;

/**
 * Mengirim header JSON anti-cache (termasuk bypass cache LiteSpeed Hostinger)
 * dan menangani preflight CORS OPTIONS.
 */
function initApiHeaders(): void
{
    if (!headers_sent()) {
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
        header('Pragma: no-cache');
        header('Expires: 0');
        header('X-LiteSpeed-Cache-Control: no-cache');

        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
        if ($origin !== '') {
            header('Access-Control-Allow-Origin: ' . $origin);
            header('Vary: Origin');
            header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
            header('Access-Control-Allow-Headers: Content-Type, X-Admin-Pin');
        }
    }

    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

/**
 * Mengirim respons JSON dan menghentikan eksekusi skrip.
 */
function jsonResponse(array $payload, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/**
 * Memastikan metode HTTP sesuai.
 */
function requireMethod(string $method): void
{
    $actual = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    if ($actual !== strtoupper($method)) {
        jsonResponse([
            'ok' => false,
            'error' => 'Metode HTTP tidak diizinkan.',
        ], 405);
    }
}

/**
 * Membaca dan mem-parse request body JSON.
 */
function readJsonBody(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }

    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        jsonResponse([
            'ok' => false,
            'error' => 'Format JSON request tidak valid.',
        ], 400);
    }

    return $decoded;
}

/**
 * Memuat file api/config.php.
 */
function getApiConfig(): array
{
    $configPath = __DIR__ . '/config.php';
    if (!is_file($configPath)) {
        $serverName = strtolower((string) ($_SERVER['SERVER_NAME'] ?? $_SERVER['HTTP_HOST'] ?? ''));
        $serverHost = explode(':', $serverName)[0];
        $isLocalhost =
            in_array($serverHost, ['127.0.0.1', 'localhost', '::1'], true) ||
            substr($serverHost, -5) === '.test' ||
            substr($serverHost, -6) === '.local';
        $localConfigPath = dirname(__DIR__, 2) . '/config.local.php';
        if ($isLocalhost && is_file($localConfigPath)) {
            $configPath = $localConfigPath;
        }
    }

    if (!is_file($configPath)) {
        jsonResponse([
            'ok' => false,
            'configured' => false,
            'code' => 'CONFIG_MISSING',
            'error' => 'Database Hostinger belum dikonfigurasi (file api/config.php belum dibuat).',
        ], 503);
    }

    $config = require $configPath;
    if (!is_array($config) || empty($config['db_name']) || empty($config['db_user'])) {
        jsonResponse([
            'ok' => false,
            'configured' => false,
            'code' => 'CONFIG_INVALID',
            'error' => 'Isi file api/config.php belum lengkap.',
        ], 503);
    }

    return $config;
}

/**
 * Membuat koneksi PDO MySQL dan memastikan skema tabel tersedia.
 */
function getPdo(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $config = getApiConfig();
    $host = (string) ($config['db_host'] ?? 'localhost');
    $port = (int) ($config['db_port'] ?? 3306);
    $dbname = (string) $config['db_name'];
    $charset = (string) ($config['db_charset'] ?? 'utf8mb4');

    $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=%s', $host, $port, $dbname, $charset);

    try {
        $pdo = new PDO($dsn, (string) $config['db_user'], (string) ($config['db_pass'] ?? ''), [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
        ensureSchema($pdo);
        return $pdo;
    } catch (PDOException $e) {
        error_log('[Undangan Aqiqah DB Error] ' . $e->getMessage());
        jsonResponse([
            'ok' => false,
            'configured' => false,
            'code' => 'DB_CONNECTION_FAILED',
            'error' => 'Tidak dapat terhubung ke database MySQL Hostinger. Periksa kredensial di api/config.php.',
        ], 503);
    }
}

/**
 * Membuat tabel database jika belum ada.
 */
function ensureSchema(PDO $pdo): void
{
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS `invitation_config` (
          `id` TINYINT UNSIGNED NOT NULL PRIMARY KEY,
          `settings_json` LONGTEXT NOT NULL,
          `admin_pin_hash` VARCHAR(255) NULL DEFAULT NULL,
          `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );

    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS `rsvp_wishes` (
          `id` VARCHAR(64) NOT NULL PRIMARY KEY,
          `name` VARCHAR(160) NOT NULL,
          `relation` VARCHAR(160) NOT NULL,
          `attendance` ENUM("hadir", "ragu", "tidak_hadir") NOT NULL DEFAULT "hadir",
          `guest_count` SMALLINT UNSIGNED NOT NULL DEFAULT 1,
          `message` TEXT NOT NULL,
          `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          INDEX `idx_created_at` (`created_at`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );

    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS `invitation_counters` (
          `counter_key` VARCHAR(64) NOT NULL PRIMARY KEY,
          `counter_value` INT UNSIGNED NOT NULL DEFAULT 0,
          `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
}

/**
 * Mengambil PIN Admin dari header X-Admin-Pin atau body/POST fallback.
 */
function extractAdminPin(array $body = []): string
{
    $headerPin = $_SERVER['HTTP_X_ADMIN_PIN'] ?? '';
    if ($headerPin !== '') {
        return trim((string) $headerPin);
    }
    if (isset($body['_adminPin'])) {
        return trim((string) $body['_adminPin']);
    }
    if (isset($_POST['_adminPin'])) {
        return trim((string) $_POST['_adminPin']);
    }
    return '';
}

/**
 * Mengambil hash PIN Admin yang tersimpan (atau null jika tidak dikunci PIN).
 */
function getStoredPinHash(PDO $pdo): ?string
{
    $stmt = $pdo->query('SELECT admin_pin_hash FROM invitation_config WHERE id = 1 LIMIT 1');
    $row = $stmt->fetch();
    if (!$row || empty($row['admin_pin_hash'])) {
        return null;
    }
    return (string) $row['admin_pin_hash'];
}

/**
 * Memvalidasi PIN Admin sebelum operasi ubah/hapus dari panel Admin.
 */
function requireAdminPin(PDO $pdo, array $body = []): void
{
    $storedHash = getStoredPinHash($pdo);
    if ($storedHash === null) {
        return;
    }

    $providedPin = extractAdminPin($body);
    if ($providedPin === '' || !password_verify($providedPin, $storedHash)) {
        jsonResponse([
            'ok' => false,
            'code' => 'UNAUTHORIZED',
            'hasAdminPin' => true,
            'error' => 'PIN Admin tidak sesuai atau diperlukan otorisasi ulang.',
        ], 401);
    }
}

/**
 * Mengambil seluruh daftar ucapan RSVP terbaru dari MySQL.
 */
function fetchAllWishes(PDO $pdo): array
{
    $stmt = $pdo->query(
        'SELECT id, name, relation, attendance, guest_count, message, created_at
         FROM rsvp_wishes
         ORDER BY created_at DESC'
    );
    $rows = $stmt->fetchAll();

    return array_map(static function (array $row): array {
        $timestamp = strtotime((string) $row['created_at']);
        $isoDate = $timestamp !== false ? gmdate('c', $timestamp) : (string) $row['created_at'];

        return [
            'id' => (string) $row['id'],
            'name' => (string) $row['name'],
            'relation' => (string) $row['relation'],
            'attendance' => (string) $row['attendance'],
            'guestCount' => (int) $row['guest_count'],
            'message' => (string) $row['message'],
            'createdAt' => $isoDate,
        ];
    }, $rows);
}

/**
 * Memotong teks aman UTF-8.
 */
function truncateText(string $value, int $maxLength): string
{
    $trimmed = trim($value);
    if (function_exists('mb_substr')) {
        return mb_substr($trimmed, 0, $maxLength, 'UTF-8');
    }
    return substr($trimmed, 0, $maxLength);
}
