<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';

initApiHeaders();
requireMethod('GET');

$pdo = getPdo();

$stmt = $pdo->query('SELECT settings_json, admin_pin_hash, updated_at FROM invitation_config WHERE id = 1 LIMIT 1');
$configRow = $stmt->fetch();

$hasServerData = false;
$hasAdminPin = false;
$data = null;
$updatedAt = null;

if ($configRow) {
    $hasAdminPin = !empty($configRow['admin_pin_hash']);
    $updatedAt = isset($configRow['updated_at']) ? (string) $configRow['updated_at'] : null;

    if (!empty($configRow['settings_json'])) {
        $decoded = json_decode((string) $configRow['settings_json'], true);
        if (is_array($decoded) && isset($decoded['baby'], $decoded['parents'], $decoded['event'])) {
            $hasServerData = true;
            if (!isset($decoded['appearance']) || !is_array($decoded['appearance'])) {
                $decoded['appearance'] = [];
            }
            // Jangan pernah mengirim PIN plaintext ke browser publik
            $decoded['appearance']['adminPin'] = '';
            $data = $decoded;
        }
    }
}

$wishes = fetchAllWishes($pdo);

$counterStmt = $pdo->prepare('SELECT counter_value FROM invitation_counters WHERE counter_key = ? LIMIT 1');
$counterStmt->execute(['aamiin']);
$counterRow = $counterStmt->fetch();

$aamiinInitialized = $counterRow !== false;
$aamiinCount = $counterRow !== false ? (int) $counterRow['counter_value'] : DEFAULT_AAMIIN_SEED;

jsonResponse([
    'ok' => true,
    'configured' => true,
    'hasServerData' => $hasServerData,
    'hasAdminPin' => $hasAdminPin,
    'data' => $data,
    'wishes' => $wishes,
    'aamiinCount' => $aamiinCount,
    'aamiinInitialized' => $aamiinInitialized,
    'updatedAt' => $updatedAt,
]);
