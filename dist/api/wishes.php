<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';

initApiHeaders();

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$pdo = getPdo();

if ($method === 'GET') {
    jsonResponse([
        'ok' => true,
        'wishes' => fetchAllWishes($pdo),
    ]);
}

if ($method !== 'POST') {
    jsonResponse([
        'ok' => false,
        'error' => 'Metode HTTP tidak diizinkan.',
    ], 405);
}

$body = readJsonBody();
$action = (string) ($body['action'] ?? 'create');

if ($action === 'delete') {
    requireAdminPin($pdo, $body);
    $id = truncateText((string) ($body['id'] ?? ''), 64);
    if ($id === '') {
        jsonResponse(['ok' => false, 'error' => 'ID ucapan wajib diisi.'], 400);
    }

    $stmt = $pdo->prepare('DELETE FROM rsvp_wishes WHERE id = :id');
    $stmt->execute([':id' => $id]);

    jsonResponse([
        'ok' => true,
        'wishes' => fetchAllWishes($pdo),
    ]);
}

if ($action === 'reset') {
    requireAdminPin($pdo, $body);
    $seedWishes = is_array($body['wishes'] ?? null) ? $body['wishes'] : [];

    $pdo->beginTransaction();
    try {
        $pdo->exec('DELETE FROM rsvp_wishes');

        if (count($seedWishes) > 0) {
            $insert = $pdo->prepare(
                'INSERT INTO rsvp_wishes (id, name, relation, attendance, guest_count, message, created_at)
                 VALUES (:id, :name, :relation, :attendance, :guest_count, :message, :created_at)'
            );

            foreach (array_slice($seedWishes, 0, 25) as $item) {
                if (!is_array($item)) {
                    continue;
                }
                $name = truncateText((string) ($item['name'] ?? ''), 160);
                $message = truncateText((string) ($item['message'] ?? ''), 1500);
                if ($name === '' || $message === '') {
                    continue;
                }
                $attendance = (string) ($item['attendance'] ?? 'hadir');
                if (!in_array($attendance, ['hadir', 'ragu', 'tidak_hadir'], true)) {
                    $attendance = 'hadir';
                }
                $rawId = preg_replace('/[^a-zA-Z0-9_-]/', '', (string) ($item['id'] ?? ''));
                $id = $rawId !== '' ? substr($rawId, 0, 64) : ('w-' . bin2hex(random_bytes(5)));
                $relation = truncateText((string) ($item['relation'] ?? 'Tamu Undangan'), 160);
                $guestCount = $attendance === 'tidak_hadir'
                    ? 0
                    : max(1, min(20, (int) ($item['guestCount'] ?? 1)));

                $parsedTs = strtotime((string) ($item['createdAt'] ?? 'now'));
                $createdAtSql = gmdate('Y-m-d H:i:s', $parsedTs !== false ? $parsedTs : time());

                $insert->execute([
                    ':id' => $id,
                    ':name' => $name,
                    ':relation' => $relation !== '' ? $relation : 'Tamu Undangan',
                    ':attendance' => $attendance,
                    ':guest_count' => $guestCount,
                    ':message' => $message,
                    ':created_at' => $createdAtSql,
                ]);
            }
        }

        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        error_log('[RSVP Reset Error] ' . $e->getMessage());
        jsonResponse(['ok' => false, 'error' => 'Gagal mereset ucapan di database.'], 500);
    }

    jsonResponse([
        'ok' => true,
        'wishes' => fetchAllWishes($pdo),
    ]);
}

// Default: create (submit ucapan & RSVP tamu publik)
$name = truncateText((string) ($body['name'] ?? ''), 160);
$relation = truncateText((string) ($body['relation'] ?? 'Tamu Undangan'), 160);
$attendance = (string) ($body['attendance'] ?? 'hadir');
$message = truncateText((string) ($body['message'] ?? ''), 1500);

if ($name === '' || $message === '') {
    jsonResponse([
        'ok' => false,
        'error' => 'Nama dan ucapan doa wajib diisi.',
    ], 400);
}

if (!in_array($attendance, ['hadir', 'ragu', 'tidak_hadir'], true)) {
    $attendance = 'hadir';
}

$guestCount = $attendance === 'tidak_hadir'
    ? 0
    : max(1, min(20, (int) ($body['guestCount'] ?? 1)));

$rawId = preg_replace('/[^a-zA-Z0-9_-]/', '', (string) ($body['id'] ?? ''));
$id = strlen($rawId) >= 3
    ? substr($rawId, 0, 64)
    : ('w-' . time() . '-' . bin2hex(random_bytes(3)));

$createdAtSql = gmdate('Y-m-d H:i:s');
$createdAtIso = gmdate('c');

$stmt = $pdo->prepare(
    'INSERT INTO rsvp_wishes (id, name, relation, attendance, guest_count, message, created_at)
     VALUES (:id, :name, :relation, :attendance, :guest_count, :message, :created_at)
     ON DUPLICATE KEY UPDATE
       name = VALUES(name),
       relation = VALUES(relation),
       attendance = VALUES(attendance),
       guest_count = VALUES(guest_count),
       message = VALUES(message)'
);
$stmt->execute([
    ':id' => $id,
    ':name' => $name,
    ':relation' => $relation !== '' ? $relation : 'Tamu Undangan',
    ':attendance' => $attendance,
    ':guest_count' => $guestCount,
    ':message' => $message,
    ':created_at' => $createdAtSql,
]);

jsonResponse([
    'ok' => true,
    'wish' => [
        'id' => $id,
        'name' => $name,
        'relation' => $relation !== '' ? $relation : 'Tamu Undangan',
        'attendance' => $attendance,
        'guestCount' => $guestCount,
        'message' => $message,
        'createdAt' => $createdAtIso,
    ],
    'wishes' => fetchAllWishes($pdo),
]);
