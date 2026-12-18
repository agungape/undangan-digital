<?php
declare(strict_types=1);

header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache, must-revalidate, max-age=0');
header('X-LiteSpeed-Cache-Control: no-cache');

function escHtml(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_HTML5, 'UTF-8');
}

function cleanSingleLine(string $value, int $maxLength = 120): string
{
    $normalized = trim((string) preg_replace('/[\r\n\t]+/', ' ', $value));
    if ($normalized === '') {
        return '';
    }
    if (function_exists('mb_substr')) {
        return mb_substr($normalized, 0, $maxLength, 'UTF-8');
    }
    return substr($normalized, 0, $maxLength);
}

function loadServerInvitationSettings(): ?array
{
    $configPath = __DIR__ . '/api/config.php';
    if (!is_file($configPath)) {
        $serverName = strtolower((string) ($_SERVER['SERVER_NAME'] ?? $_SERVER['HTTP_HOST'] ?? ''));
        $serverHost = explode(':', $serverName)[0];
        $isLocalhost =
            in_array($serverHost, ['127.0.0.1', 'localhost', '::1'], true) ||
            substr($serverHost, -5) === '.test' ||
            substr($serverHost, -6) === '.local';

        if ($isLocalhost) {
            $rootCandidate = dirname(__DIR__) . '/config.local.php';
            if (is_file($rootCandidate)) {
                $configPath = $rootCandidate;
            }
        }
    }

    if (!is_file($configPath)) {
        return null;
    }

    $config = @require $configPath;
    if (!is_array($config) || empty($config['db_name']) || empty($config['db_user'])) {
        return null;
    }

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
        $stmt = $pdo->query('SELECT settings_json FROM invitation_config WHERE id = 1 LIMIT 1');
        if (!$stmt) {
            return null;
        }
        $row = $stmt->fetch();
        if (!$row || empty($row['settings_json'])) {
            return null;
        }
        $decoded = json_decode((string) $row['settings_json'], true);
        return is_array($decoded) ? $decoded : null;
    } catch (Throwable $e) {
        return null;
    }
}

function replaceTitleTag(string $html, string $title): string
{
    $safe = escHtml($title);
    return (string) preg_replace_callback(
        '/<title>.*?<\/title>/is',
        static function () use ($safe): string {
            return '<title>' . $safe . '</title>';
        },
        $html,
        1
    );
}

function replaceMetaByAttr(string $html, string $attrName, string $attrVal, string $content): string
{
    $safeVal = escHtml($content);
    $pattern = '/<meta\b[^>]*\b' . preg_quote($attrName, '/') . '\s*=\s*["\']' . preg_quote($attrVal, '/') . '["\'][^>]*>/is';
    return (string) preg_replace_callback(
        $pattern,
        static function () use ($attrName, $attrVal, $safeVal): string {
            return '<meta ' . $attrName . '="' . $attrVal . '" content="' . $safeVal . '" />';
        },
        $html,
        1
    );
}

$htmlPath = __DIR__ . '/index.html';
if (!is_file($htmlPath)) {
    $devHtmlPath = dirname(__DIR__) . '/index.html';
    if (is_file($devHtmlPath)) {
        $htmlPath = $devHtmlPath;
    }
}

if (!is_file($htmlPath)) {
    http_response_code(500);
    echo 'File index.html tidak ditemukan.';
    exit;
}

$html = (string) file_get_contents($htmlPath);
$data = loadServerInvitationSettings();

$fullName = '';
$nickname = '';
$childOrder = '';
$fatherName = '';
$motherName = '';
$eventTitle = 'Walimatul Aqiqah';
$dateDisplay = '';
$venueName = '';
$photoUrl = '';
$themeId = 'rose';

if (is_array($data)) {
    $fullName = cleanSingleLine((string) ($data['baby']['fullName'] ?? ''), 120);
    $nickname = cleanSingleLine((string) ($data['baby']['nickname'] ?? ''), 60);
    $childOrder = cleanSingleLine((string) ($data['baby']['childOrder'] ?? ''), 80);
    $fatherName = cleanSingleLine((string) ($data['parents']['fatherName'] ?? ''), 100);
    $motherName = cleanSingleLine((string) ($data['parents']['motherName'] ?? ''), 100);
    $rawEventTitle = cleanSingleLine((string) ($data['event']['title'] ?? ''), 100);
    if ($rawEventTitle !== '') {
        $eventTitle = $rawEventTitle;
    }
    $dateDisplay = cleanSingleLine((string) ($data['event']['dateDisplay'] ?? ''), 100);
    $venueName = cleanSingleLine((string) ($data['event']['venueName'] ?? ''), 120);
    $photoUrl = trim((string) ($data['baby']['photoUrl'] ?? ''));
    $rawTheme = strtolower(trim((string) ($data['appearance']['themeId'] ?? '')));
    if (in_array($rawTheme, ['ivory', 'rose', 'blue', 'sage', 'terracotta'], true)) {
        $themeId = $rawTheme;
    }
}

$queryTheme = strtolower(trim((string) ($_GET['tema'] ?? $_GET['theme'] ?? '')));
if (in_array($queryTheme, ['ivory', 'rose', 'blue', 'sage', 'terracotta'], true)) {
    $themeId = $queryTheme;
}

$guestName = cleanSingleLine((string) ($_GET['to'] ?? $_GET['kepada'] ?? $_GET['untuk'] ?? $_GET['tamu'] ?? ''), 100);
$requestUri = (string) ($_SERVER['REQUEST_URI'] ?? '/');
$requestPath = strtolower(rtrim((string) parse_url($requestUri, PHP_URL_PATH), '/'));
$queryMode = strtolower(trim((string) ($_GET['mode'] ?? '')));
$isAdminPath = ($requestPath === '/admin' || $queryMode === 'admin' || isset($_GET['admin']));
$isCatalogPath = ($requestPath === '/katalog' || $requestPath === '/tema' || $queryMode === 'katalog' || isset($_GET['katalog']) || isset($_GET['catalog']));
$isGuestGeneratorPath = ($requestPath === '/tamu' || $requestPath === '/kirim' || $requestPath === '/generator-tamu' || in_array($queryMode, ['tamu', 'kirim', 'generator'], true));

$scheme = 'http';
if (
    (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ||
    strtolower((string) ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '')) === 'https'
) {
    $scheme = 'https';
}
$rawHost = preg_replace('/[^A-Za-z0-9.\-:]/', '', (string) ($_SERVER['HTTP_HOST'] ?? ''));
$origin = $rawHost !== '' ? ($scheme . '://' . $rawHost) : '';
$safeRequestUri = '/' . ltrim((string) preg_replace('/[\r\n"<>]/', '', $requestUri), '/');
$pageUrl = $origin !== '' ? ($origin . $safeRequestUri) : $safeRequestUri;

$themeBgMap = [
    'ivory' => '#FFFFFF',
    'rose' => '#1E0B12',
    'blue' => '#0B1424',
    'sage' => '#0A1B14',
    'terracotta' => '#1D120C',
];

$isLightSurface = $isAdminPath || $isCatalogPath || $isGuestGeneratorPath || $themeId === 'ivory';
$colorScheme = $isLightSurface ? 'only light' : 'only dark';
$themeColor = ($isAdminPath || $isGuestGeneratorPath)
    ? '#F8FAFC'
    : ($isCatalogPath ? '#FAF7F2' : ($themeBgMap[$themeId] ?? '#1E0B12'));

$childLabel = preg_match('/\bputra\b/i', $childOrder)
    ? 'Putra'
    : (preg_match('/\bputri\b/i', $childOrder) ? 'Putri' : 'Buah Hati');
$parentsPhrase = ($fatherName !== '' && $motherName !== '')
    ? " ({$childLabel} Bapak {$fatherName} & Ibu {$motherName})"
    : '';
$datePhrase = $dateDisplay !== '' ? " pada {$dateDisplay}" : '';
$venuePhrase = $venueName !== '' ? " di {$venueName}" : '';
$guestPrefix = $guestName !== '' ? "Kepada Yth. {$guestName}. " : '';

$babyDisplayName = $fullName !== '' ? $fullName : $nickname;

if ($isAdminPath) {
    $pageTitle = $babyDisplayName !== '' ? "Admin Undangan — {$babyDisplayName}" : 'Admin Undangan Digital Aqiqah';
    $pageDescription = $babyDisplayName !== ''
        ? "Halaman pengaturan pemilik acara undangan digital aqiqah {$babyDisplayName}."
        : 'Halaman pengaturan pemilik acara undangan digital aqiqah.';
} elseif ($isGuestGeneratorPath) {
    $pageTitle = $babyDisplayName !== ''
        ? "Generator Link Tamu — {$babyDisplayName}"
        : 'Generator Link Tamu & Template Pesan';
    $pageDescription = $babyDisplayName !== ''
        ? "Atur nama tamu umum, template pesan WhatsApp, dan tautan khusus tamu untuk undangan Aqiqah {$babyDisplayName}."
        : 'Atur nama tamu umum, template pesan WhatsApp, dan buat link khusus tamu undangan.';
} elseif ($isCatalogPath) {
    $shortName = $nickname !== '' ? $nickname : $babyDisplayName;
    $pageTitle = $shortName !== ''
        ? "Katalog Tema Undangan Aqiqah — {$shortName}"
        : 'Katalog Tema Undangan Aqiqah';
    $pageDescription = $babyDisplayName !== ''
        ? "Pilih dan pratinjau langsung tema eksklusif undangan digital Tasyakuran Aqiqah {$babyDisplayName}."
        : 'Pilih dan pratinjau langsung koleksi tema undangan digital Tasyakuran Aqiqah.';
} else {
    if ($babyDisplayName !== '') {
        $pageTitle = $guestName !== ''
            ? "Undangan Tasyakuran Aqiqah {$babyDisplayName} — Kepada Yth. {$guestName}"
            : "Undangan Tasyakuran Aqiqah — {$babyDisplayName}";
        $pageDescription = "{$guestPrefix}Dengan memohon rahmat & ridho Allah SWT, kami mengundang Anda pada acara {$eventTitle} {$babyDisplayName}{$parentsPhrase}{$datePhrase}{$venuePhrase}.";
    } else {
        $pageTitle = $guestName !== ''
            ? "Undangan Tasyakuran Aqiqah — Kepada Yth. {$guestName}"
            : 'Undangan Tasyakuran Aqiqah';
        $pageDescription = "{$guestPrefix}Undangan digital tasyakuran aqiqah dan pemberian nama buah hati tercinta.";
    }
}

$isBoyIllustration = preg_match('/\bputra\b/i', $childOrder) === 1 || $themeId === 'blue';
$fallbackImagePath = $isBoyIllustration ? '/images/baby-boy-illustration.jpg' : '/images/baby-girl-illustration.jpg';
$imagePath = $fallbackImagePath;
if (
    $photoUrl !== '' &&
    substr($photoUrl, 0, 5) !== 'data:' &&
    !preg_match('/\.svg(\?|$)/i', $photoUrl)
) {
    $imagePath = $photoUrl;
}

if (substr($imagePath, 0, 7) === 'http://' || substr($imagePath, 0, 8) === 'https://') {
    $ogImage = $imagePath;
} else {
    $normalizedPath = '/' . ltrim($imagePath, '/');
    $ogImage = $origin !== '' ? ($origin . $normalizedPath) : $normalizedPath;
}

$ogImageType = 'image/jpeg';
$ogImageWidth = '720';
$ogImageHeight = '960';
$imageUrlPath = (string) parse_url($imagePath, PHP_URL_PATH);
if ($imageUrlPath !== '') {
    $localImageCandidate = __DIR__ . '/' . ltrim($imageUrlPath, '/');
    if (is_file($localImageCandidate) && function_exists('getimagesize')) {
        $imgInfo = @getimagesize($localImageCandidate);
        if (is_array($imgInfo) && !empty($imgInfo[0]) && !empty($imgInfo[1])) {
            $ogImageWidth = (string) (int) $imgInfo[0];
            $ogImageHeight = (string) (int) $imgInfo[1];
            if (!empty($imgInfo['mime']) && is_string($imgInfo['mime'])) {
                $ogImageType = $imgInfo['mime'];
            }
        }
    }
}

$html = replaceTitleTag($html, $pageTitle);
$html = replaceMetaByAttr($html, 'name', 'color-scheme', $colorScheme);
$html = replaceMetaByAttr($html, 'name', 'theme-color', $themeColor);
$html = replaceMetaByAttr($html, 'name', 'description', $pageDescription);
$html = replaceMetaByAttr($html, 'property', 'og:title', $pageTitle);
$html = replaceMetaByAttr($html, 'property', 'og:description', $pageDescription);
$html = replaceMetaByAttr($html, 'property', 'og:image', $ogImage);
$html = replaceMetaByAttr($html, 'property', 'og:image:secure_url', $ogImage);
$html = replaceMetaByAttr($html, 'property', 'og:image:type', $ogImageType);
$html = replaceMetaByAttr($html, 'property', 'og:image:width', $ogImageWidth);
$html = replaceMetaByAttr($html, 'property', 'og:image:height', $ogImageHeight);
$html = replaceMetaByAttr($html, 'property', 'og:url', $pageUrl);
$html = replaceMetaByAttr($html, 'name', 'twitter:title', $pageTitle);
$html = replaceMetaByAttr($html, 'name', 'twitter:description', $pageDescription);
$html = replaceMetaByAttr($html, 'name', 'twitter:image', $ogImage);

echo $html;
