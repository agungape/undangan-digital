<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';

initApiHeaders();
requireMethod('POST');

$body = readJsonBody();
$pdo = getPdo();

requireAdminPin($pdo, $body);

$data = $body['data'] ?? null;
if (!is_array($data) || !isset($data['baby'], $data['parents'], $data['event'])) {
    jsonResponse([
        'ok' => false,
        'error' => 'Payload data undangan tidak lengkap.',
    ], 400);
}

if (!isset($data['appearance']) || !is_array($data['appearance'])) {
    $data['appearance'] = [];
}
// Selalu bersihkan adminPin dari settings_json sebelum disimpan
$data['appearance']['adminPin'] = '';

$settingsJson = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
if ($settingsJson === false) {
    jsonResponse([
        'ok' => false,
        'error' => 'Gagal mengonversi pengaturan undangan ke JSON.',
    ], 400);
}

$pinAction = (string) ($body['pinAction'] ?? 'keep');
$currentHash = getStoredPinHash($pdo);
$nextHash = $currentHash;

if ($pinAction === 'clear') {
    $nextHash = null;
} elseif ($pinAction === 'set') {
    $newPin = trim((string) ($body['newPin'] ?? ''));
    if ($newPin === '') {
        $nextHash = null;
    } else {
        if (strlen($newPin) > 32) {
            jsonResponse([
                'ok' => false,
                'error' => 'PIN maksimal 32 karakter.',
            ], 400);
        }
        $nextHash = password_hash($newPin, PASSWORD_DEFAULT);
    }
}

$stmt = $pdo->prepare(
    'INSERT INTO invitation_config (id, settings_json, admin_pin_hash)
     VALUES (1, :settings_json, :admin_pin_hash)
     ON DUPLICATE KEY UPDATE
       settings_json = VALUES(settings_json),
       admin_pin_hash = VALUES(admin_pin_hash)'
);
$stmt->execute([
    ':settings_json' => $settingsJson,
    ':admin_pin_hash' => $nextHash,
]);

// Opsi opsional: sinkronisasi counter aamiin awal jika belum pernah dibuat di server
if (isset($body['seedAamiin']) && is_numeric($body['seedAamiin'])) {
    $seedValue = max(0, (int) $body['seedAamiin']);
    $seedStmt = $pdo->prepare(
        'INSERT IGNORE INTO invitation_counters (counter_key, counter_value) VALUES (?, ?)'
    );
    $seedStmt->execute(['aamiin', $seedValue]);
}

jsonResponse([
    'ok' => true,
    'hasAdminPin' => $nextHash !== null && $nextHash !== '',
    'updatedAt' => date('c'),
]);
