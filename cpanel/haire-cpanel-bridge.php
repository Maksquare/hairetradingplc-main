<?php
/**
 * Haire Trading PLC — cPanel Remote Storage Bridge
 *
 * Upload this single file to your cPanel web root, e.g.:
 *   /home/USER/public_html/haire-cpanel-bridge.php
 * Access URL:
 *   https://iconfurnituree.com/haire-cpanel-bridge.php
 *
 * IMPORTANT: Replace $BRIDGE_SECRET below with the exact value of
 * CPANEL_REMOTE_API_SECRET from your Next.js .env file.
 */

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

// =============================================================================
// CONFIGURATION — Set the shared secret matching CPANEL_REMOTE_API_SECRET
// =============================================================================
$BRIDGE_SECRET = 'REPLACE_WITH_CPANEL_REMOTE_API_SECRET';
$UPLOAD_SUBDIR = 'assets/uploads'; // Relative to this script's directory (public_html/assets/uploads)

function respondJson(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES);
    exit;
}

function getProvidedSecret(): string
{
    if (!empty($_SERVER['HTTP_X_HAIRE_BRIDGE_SECRET'])) {
        return trim((string) $_SERVER['HTTP_X_HAIRE_BRIDGE_SECRET']);
    }

    $authHeader = $_SERVER['HTTP_AUTHORIZATION']
        ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION']
        ?? '';

    if (preg_match('/^\s*Bearer\s+(.+)\s*$/i', (string) $authHeader, $matches)) {
        return trim($matches[1]);
    }

    return '';
}

if ($BRIDGE_SECRET === '' || $BRIDGE_SECRET === 'REPLACE_WITH_CPANEL_REMOTE_API_SECRET') {
    respondJson(500, [
        'error' => 'Bridge secret is not configured in haire-cpanel-bridge.php.',
    ]);
}

$providedSecret = getProvidedSecret();
if ($providedSecret === '' || !hash_equals($BRIDGE_SECRET, $providedSecret)) {
    respondJson(401, ['error' => 'Unauthorized: Invalid cPanel storage bridge credentials.']);
}

$uploadRoot = __DIR__ . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $UPLOAD_SUBDIR);

function ensureUploadRootHardened(string $rootDir): void
{
    if (!is_dir($rootDir)) {
        if (!mkdir($rootDir, 0755, true) && !is_dir($rootDir)) {
            respondJson(500, ['error' => 'Failed to create upload root directory on cPanel.']);
        }
    }

    $htaccessPath = $rootDir . DIRECTORY_SEPARATOR . '.htaccess';
    if (!file_exists($htaccessPath)) {
        $rules = implode("\n", [
            '# Disable script execution inside uploaded asset folders',
            '<FilesMatch "\.(php|phtml|phar|pl|py|cgi|sh)$">',
            '  <IfModule mod_authz_core.c>',
            '    Require all denied',
            '  </IfModule>',
            '  <IfModule !mod_authz_core.c>',
            '    Order allow,deny',
            '    Deny from all',
            '  </IfModule>',
            '</FilesMatch>',
        ]) . "\n";
        @file_put_contents($htaccessPath, $rules);
    }

    // Prevent directory listing safely without Apache "Options -Indexes" (which can 500 on strict AllowOverride hosts)
    $indexPath = $rootDir . DIRECTORY_SEPARATOR . 'index.html';
    if (!file_exists($indexPath)) {
        @file_put_contents($indexPath, '');
    }
}

function buildPublicBaseUrl(string $subdir): string
{
    $isHttps =
        (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ||
        (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https') ||
        ((int) ($_SERVER['SERVER_PORT'] ?? 80) === 443);

    $scheme = $isHttps ? 'https' : 'http';
    $host = $_SERVER['HTTP_HOST'] ?? 'iconfurnituree.com';

    $scriptDir = trim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/')), '/');
    $prefix = $scriptDir !== '' ? '/' . $scriptDir : '';

    return $scheme . '://' . $host . $prefix . '/' . trim($subdir, '/');
}

// =============================================================================
// GET ?health=1 — Verify authenticated cPanel connectivity & write permissions
// =============================================================================
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'GET') {
    ensureUploadRootHardened($uploadRoot);
    respondJson(200, [
        'ok' => true,
        'phpVersion' => PHP_VERSION,
        'uploadRoot' => $uploadRoot,
        'writable' => is_writable($uploadRoot),
        'publicBaseUrl' => buildPublicBaseUrl($UPLOAD_SUBDIR),
    ]);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    respondJson(405, ['error' => 'Method Not Allowed']);
}

// =============================================================================
// POST JSON { action: "delete", path: "products/..." }
// =============================================================================
$contentType = $_SERVER['CONTENT_TYPE'] ?? '';
if (stripos($contentType, 'application/json') !== false) {
    $rawBody = file_get_contents('php://input');
    $json = json_decode($rawBody ?: '{}', true);

    if (!is_array($json) || ($json['action'] ?? '') !== 'delete') {
        respondJson(400, ['error' => 'Invalid JSON action payload.']);
    }

    $rawPath = trim((string) ($json['path'] ?? ''));
    $rawPath = str_replace('\\', '/', $rawPath);
    $rawPath = preg_replace('#^/?assets/uploads/#', '', $rawPath) ?? '';

    if (
        $rawPath === '' ||
        strpos($rawPath, '..') !== false ||
        !preg_match('#^(products|categories|company|documents)/[a-zA-Z0-9._-]+$#', $rawPath)
    ) {
        respondJson(400, ['error' => 'Invalid file path for deletion.']);
    }

    $targetFile = $uploadRoot . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $rawPath);
    $resolvedRoot = realpath($uploadRoot);
    $resolvedTarget = realpath($targetFile);

    if ($resolvedRoot && $resolvedTarget && strpos($resolvedTarget, $resolvedRoot) === 0 && is_file($resolvedTarget)) {
        $deleted = @unlink($resolvedTarget);
        respondJson(200, ['success' => $deleted, 'deleted' => $deleted, 'path' => $rawPath]);
    }

    respondJson(200, ['success' => true, 'deleted' => false, 'path' => $rawPath]);
}

// =============================================================================
// POST multipart/form-data — Validate & store uploaded asset on cPanel disk
// =============================================================================
$allowedCategories = ['products', 'categories', 'company', 'documents'];
$category = trim((string) ($_POST['category'] ?? 'products'));

if (!in_array($category, $allowedCategories, true)) {
    respondJson(400, ['error' => 'Invalid upload category.']);
}

if (!isset($_FILES['file']) || !is_array($_FILES['file'])) {
    respondJson(400, ['error' => 'No file uploaded.']);
}

$file = $_FILES['file'];
if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
    respondJson(400, ['error' => 'Upload transfer failed with PHP error code: ' . ($file['error'] ?? -1)]);
}

$tmpPath = (string) ($file['tmp_name'] ?? '');
$origName = basename((string) ($file['name'] ?? 'upload'));
$sizeBytes = (int) ($file['size'] ?? 0);

$isDoc = ($category === 'documents');
$maxSize = $isDoc ? (15 * 1024 * 1024) : (5 * 1024 * 1024);

if ($sizeBytes <= 0 || $sizeBytes > $maxSize) {
    respondJson(400, ['error' => 'File exceeds allowed size limit.']);
}

if (preg_match('/\.(php|phtml|phar|sh|exe|js|htaccess)/i', $origName)) {
    respondJson(400, ['error' => 'Forbidden file name or executable extension detected.']);
}

$allowedImageMimes = [
    'image/webp' => '.webp',
    'image/jpeg' => '.jpg',
    'image/png' => '.png',
    'image/avif' => '.avif',
    'image/svg+xml' => '.svg',
];
$allowedDocMimes = [
    'application/pdf' => '.pdf',
];
$allowedMimes = $isDoc ? $allowedDocMimes : $allowedImageMimes;

// Inspect real file MIME bytes via fileinfo when available
$detectedMime = (string) ($file['type'] ?? '');
if (function_exists('finfo_open')) {
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    if ($finfo) {
        $realMime = finfo_file($finfo, $tmpPath);
        finfo_close($finfo);
        if (is_string($realMime) && $realMime !== '') {
            // SVG files often report as text/plain or text/xml on shared PHP hosts
            if (
                !$isDoc &&
                strtolower(pathinfo($origName, PATHINFO_EXTENSION)) === 'svg' &&
                in_array($realMime, ['image/svg+xml', 'text/plain', 'text/xml', 'application/xml'], true)
            ) {
                $svgSample = @file_get_contents($tmpPath, false, null, 0, 1024) ?: '';
                if (stripos($svgSample, '<svg') !== false && stripos($svgSample, '<script') === false) {
                    $detectedMime = 'image/svg+xml';
                }
            } else {
                $detectedMime = $realMime;
            }
        }
    }
}

if (!isset($allowedMimes[$detectedMime])) {
    respondJson(400, ['error' => 'Unsupported file MIME type: ' . $detectedMime]);
}

$extension = $allowedMimes[$detectedMime];
$safeBase = preg_replace('/\.[^.]+$/', '', $origName) ?? 'asset';
$safeBase = strtolower($safeBase);
$safeBase = preg_replace('/[^a-z0-9_-]/', '-', $safeBase) ?? 'asset';
$safeBase = trim(substr($safeBase, 0, 30), '-_');
if ($safeBase === '') {
    $safeBase = 'product-image';
}

$randomHex = bin2hex(random_bytes(8));
$cleanFilename = $safeBase . '-' . time() . '-' . $randomHex . $extension;

ensureUploadRootHardened($uploadRoot);

$targetDir = $uploadRoot . DIRECTORY_SEPARATOR . $category;
if (!is_dir($targetDir)) {
    if (!mkdir($targetDir, 0755, true) && !is_dir($targetDir)) {
        respondJson(500, ['error' => 'Failed to create category upload folder on cPanel.']);
    }
}

$destPath = $targetDir . DIRECTORY_SEPARATOR . $cleanFilename;
if (!move_uploaded_file($tmpPath, $destPath)) {
    respondJson(500, ['error' => 'Failed to save uploaded file onto cPanel disk.']);
}

@chmod($destPath, 0644);

$relativePath = trim($UPLOAD_SUBDIR, '/') . '/' . $category . '/' . $cleanFilename;
$publicUrl = buildPublicBaseUrl($UPLOAD_SUBDIR) . '/' . $category . '/' . $cleanFilename;

respondJson(200, [
    'success' => true,
    'fileName' => $cleanFilename,
    'relativePath' => $relativePath,
    'publicUrl' => $publicUrl,
    'sizeBytes' => $sizeBytes,
    'mimeType' => $detectedMime,
]);
