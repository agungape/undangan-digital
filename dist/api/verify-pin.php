<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';

initApiHeaders();
requireMethod('POST');

$body = readJsonBody();
$pdo = getPdo();
$storedHash = getStoredPinHash($pdo);

if ($storedHash === null) {
    jsonResponse([
        'ok' => true,
        'valid' => true,
        'hasAdminPin' => false,
    ]);
}

$pin = trim((string) ($body['pin'] ?? extractAdminPin($body)));
if ($pin === '' || !password_verify($pin, $storedHash)) {
    jsonResponse([
        'ok' => false,
        'valid' => false,
        'hasAdminPin' => true,
        'error' => 'PIN tidak sesuai. Coba lagi.',
    ], 401);
}

jsonResponse([
    'ok' => true,
    'valid' => true,
    'hasAdminPin' => true,
]);
