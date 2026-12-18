<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';

initApiHeaders();
requireMethod('POST');

$body = readJsonBody();
$pdo = getPdo();

$seed = DEFAULT_AAMIIN_SEED;
if (isset($body['seed']) && is_numeric($body['seed'])) {
    $seed = max(0, min(1000000, (int) $body['seed']));
}

$pdo->beginTransaction();
try {
    $initStmt = $pdo->prepare(
        'INSERT IGNORE INTO invitation_counters (counter_key, counter_value) VALUES (?, ?)'
    );
    $initStmt->execute(['aamiin', $seed]);

    $incStmt = $pdo->prepare(
        'UPDATE invitation_counters SET counter_value = counter_value + 1 WHERE counter_key = ?'
    );
    $incStmt->execute(['aamiin']);

    $selectStmt = $pdo->prepare(
        'SELECT counter_value FROM invitation_counters WHERE counter_key = ? LIMIT 1'
    );
    $selectStmt->execute(['aamiin']);
    $row = $selectStmt->fetch();

    $pdo->commit();

    jsonResponse([
        'ok' => true,
        'aamiinCount' => $row ? (int) $row['counter_value'] : ($seed + 1),
    ]);
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('[Aamiin Counter Error] ' . $e->getMessage());
    jsonResponse([
        'ok' => false,
        'error' => 'Gagal mencatat doa Aamiin di server.',
    ], 500);
}
