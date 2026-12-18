<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';

initApiHeaders();
requireMethod('POST');

$config = getApiConfig();
$pdo = getPdo();

requireAdminPin($pdo);

if (!isset($_FILES['file']) || !is_array($_FILES['file'])) {
    jsonResponse([
        'ok' => false,
        'error' => 'File tidak ditemukan dalam permintaan upload.',
    ], 400);
}

$file = $_FILES['file'];
if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
    jsonResponse([
        'ok' => false,
        'error' => 'Gagal menerima file upload (kode error: ' . (int) ($file['error'] ?? -1) . ').',
    ], 400);
}

$maxBytes = max(1, (int) ($config['max_upload_mb'] ?? 12)) * 1024 * 1024;
$size = (int) ($file['size'] ?? 0);
if ($size <= 0 || $size > $maxBytes) {
    jsonResponse([
        'ok' => false,
        'error' => 'Ukuran file melebihi batas maksimal (' . (int) ($config['max_upload_mb'] ?? 12) . ' MB).',
    ], 400);
}

$kind = (string) ($_POST['kind'] ?? 'image');
if (!in_array($kind, ['image', 'audio'], true)) {
    jsonResponse([
        'ok' => false,
        'error' => 'Tipe media tidak didukung.',
    ], 400);
}

$tmpPath = (string) ($file['tmp_name'] ?? '');
if ($tmpPath === '' || !is_uploaded_file($tmpPath)) {
    jsonResponse([
        'ok' => false,
        'error' => 'File upload tidak valid.',
    ], 400);
}

$finfo = new finfo(FILEINFO_MIME_TYPE);
$detectedMime = strtolower((string) $finfo->file($tmpPath));
$originalName = (string) ($file['name'] ?? 'upload');
$originalExt = strtolower((string) pathinfo($originalName, PATHINFO_EXTENSION));

$imageMap = [
    'image/jpeg' => 'jpg',
    'image/jpg' => 'jpg',
    'image/png' => 'png',
    'image/webp' => 'webp',
    'image/gif' => 'gif',
];

$audioMimeMap = [
    'audio/mpeg' => 'mp3',
    'audio/mp3' => 'mp3',
    'audio/mp4' => 'm4a',
    'audio/x-m4a' => 'm4a',
    'audio/aac' => 'm4a',
    'audio/wav' => 'wav',
    'audio/x-wav' => 'wav',
    'audio/wave' => 'wav',
    'audio/ogg' => 'ogg',
    'application/ogg' => 'ogg',
    'audio/webm' => 'webm',
];

$ext = null;
$subdir = $kind === 'audio' ? 'audio' : 'images';

if ($kind === 'image') {
    $ext = $imageMap[$detectedMime] ?? null;
} else {
    $ext = $audioMimeMap[$detectedMime] ?? null;
    if ($ext === null && $detectedMime === 'application/octet-stream' && in_array($originalExt, ['mp3', 'm4a', 'wav', 'ogg'], true)) {
        $ext = $originalExt;
    }
}

if ($ext === null) {
    jsonResponse([
        'ok' => false,
        'error' => $kind === 'image'
            ? 'Format gambar tidak didukung. Gunakan JPG, PNG, WebP, atau GIF.'
            : 'Format audio tidak didukung. Gunakan MP3, M4A, WAV, atau OGG.',
    ], 415);
}

$uploadsRoot = dirname(__DIR__) . '/uploads';
$targetDir = $uploadsRoot . '/' . $subdir;

if (!is_dir($targetDir) && !mkdir($targetDir, 0755, true) && !is_dir($targetDir)) {
    jsonResponse([
        'ok' => false,
        'error' => 'Server tidak dapat membuat folder penyimpanan uploads.',
    ], 500);
}

$prefix = $kind === 'audio' ? 'bgm' : 'img';
$filename = sprintf('%s-%s-%s.%s', $prefix, date('Ymd-His'), bin2hex(random_bytes(4)), $ext);
$destination = $targetDir . '/' . $filename;

if (!move_uploaded_file($tmpPath, $destination)) {
    jsonResponse([
        'ok' => false,
        'error' => 'Gagal menyimpan file ke direktori uploads server.',
    ], 500);
}

@chmod($destination, 0644);

jsonResponse([
    'ok' => true,
    'url' => '/uploads/' . $subdir . '/' . $filename,
    'fileName' => basename($originalName),
    'size' => $size,
    'mime' => $detectedMime,
]);
