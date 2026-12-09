<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');

$configFile = __DIR__ . '/config.php';
if (!is_file($configFile)) {
    respond(503, ['ok' => false, 'message' => 'CMS is not configured. Copy api/config.example.php to api/config.php.']);
}
require $configFile;

const COLLECTIONS = ['news', 'home_testimonials', 'program_testimonials', 'team', 'podcasts', 'reports', 'stories', 'certificates', 'workspace_images', 'gallery', 'links', 'filters'];

function respond(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function request_body(): array
{
    $decoded = json_decode((string) file_get_contents('php://input'), true);
    return is_array($decoded) ? $decoded : [];
}

function clean_string($value, int $max = 20000): string
{
    $cleaned = trim(is_string($value) ? $value : '');
    return function_exists('mb_substr')
        ? mb_substr($cleaned, 0, $max)
        : substr($cleaned, 0, $max);
}

function bearer_token(): string
{
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    if (preg_match('/^Bearer\s+(.+)$/i', $header, $matches)) {
        return trim($matches[1]);
    }
    return '';
}

function signing_key(string $purpose): string
{
    // Bound to the admin password: changing the password or CMS_SECRET invalidates every issued token.
    $passwordMaterial = (defined('ADMIN_PASSWORD_HASH') ? ADMIN_PASSWORD_HASH : '')
        . '|' . (defined('ADMIN_PASSWORD_PBKDF2') ? ADMIN_PASSWORD_PBKDF2 : '');
    return hash_hmac('sha256', $purpose . '|' . $passwordMaterial, CMS_SECRET);
}

function token_for(string $username, int $expires): string
{
    $payload = base64_encode(json_encode(['user' => $username, 'exp' => $expires]));
    $signature = hash_hmac('sha256', $payload, signing_key('admin'));
    return $payload . '.' . $signature;
}

function client_ip(): string
{
    return (string) ($_SERVER['REMOTE_ADDR'] ?? 'unknown');
}

/* Simple file-based rate limiter, stored in the web-denied CMS storage folder. */
function rate_limit_file(string $bucket): ?string
{
    if (!defined('CMS_DATA_DIR')) return null;
    $folder = CMS_DATA_DIR . '/ratelimit';
    if (!is_dir($folder) && !@mkdir($folder, 0755, true) && !is_dir($folder)) return null;
    return $folder . '/' . hash('sha256', $bucket . '|' . client_ip()) . '.json';
}

function rate_limit_hits(string $bucket, int $window): array
{
    $file = rate_limit_file($bucket);
    if ($file === null || !is_file($file)) return [];
    $hits = json_decode((string) @file_get_contents($file), true);
    $now = time();
    return array_values(array_filter(is_array($hits) ? $hits : [], function ($t) use ($now, $window): bool {
        return is_int($t) && $t > $now - $window;
    }));
}

function rate_limit_check(string $bucket, int $max, int $window, string $message): void
{
    if (count(rate_limit_hits($bucket, $window)) >= $max) {
        header('Retry-After: ' . $window);
        respond(429, ['ok' => false, 'message' => $message]);
    }
}

function rate_limit_record(string $bucket, int $window): void
{
    $file = rate_limit_file($bucket);
    if ($file === null) return;
    $hits = rate_limit_hits($bucket, $window);
    $hits[] = time();
    @file_put_contents($file, json_encode($hits), LOCK_EX);
}

function rate_limit_clear(string $bucket): void
{
    $file = rate_limit_file($bucket);
    if ($file !== null && is_file($file)) @unlink($file);
}

const CERTIFICATE_LINK_TTL = 15 * 60;

function signed_certificate_url(string $id): string
{
    $expires = time() + CERTIFICATE_LINK_TTL;
    $signature = hash_hmac('sha256', $id . '|' . $expires, signing_key('certificate'));
    return '/api/cms.php?' . http_build_query(['action' => 'certificate_file', 'id' => $id, 'exp' => $expires, 'sig' => $signature]);
}

function is_local_upload(string $path): bool
{
    return strpos($path, rtrim(CMS_UPLOAD_URL, '/') . '/') === 0;
}

function certificate_file_url(array $item): string
{
    $mediaPath = (string) ($item['media_path'] ?? '');
    if ($mediaPath !== '' && is_local_upload($mediaPath)) return signed_certificate_url((string) ($item['id'] ?? ''));
    if ($mediaPath !== '') return clean_string($mediaPath, 2000);
    return clean_string((string) ($item['external_url'] ?? ''), 2000);
}

function serve_certificate_file(): void
{
    $id = clean_string($_GET['id'] ?? '', 100);
    $expires = (int) ($_GET['exp'] ?? 0);
    $signature = (string) ($_GET['sig'] ?? '');
    $expected = hash_hmac('sha256', $id . '|' . $expires, signing_key('certificate'));
    if ($id === '' || $expires < time() || !hash_equals($expected, $signature)) {
        respond(403, ['ok' => false, 'message' => 'This certificate link has expired. Please verify again.']);
    }
    $item = find_item('certificates', $id);
    $mediaPath = (string) ($item['media_path'] ?? '');
    if ($item === null || $mediaPath === '' || !is_local_upload($mediaPath)) {
        respond(404, ['ok' => false, 'message' => 'Certificate file not found.']);
    }
    $relative = rawurldecode(substr($mediaPath, strlen(rtrim(CMS_UPLOAD_URL, '/'))));
    $root = realpath(CMS_UPLOAD_DIR . '/document');
    $file = realpath(CMS_UPLOAD_DIR . $relative);
    if ($root === false || $file === false || strpos($file, $root . DIRECTORY_SEPARATOR) !== 0 || !is_file($file)) {
        respond(404, ['ok' => false, 'message' => 'Certificate file not found.']);
    }
    $name = preg_replace('/[^\w\-. ]+/u', '', (string) ($item['title_en'] ?: 'certificate')) ?: 'certificate';
    header('Content-Type: application/pdf');
    header('Content-Length: ' . filesize($file));
    header('Content-Disposition: inline; filename="' . $name . '.pdf"');
    header('Cache-Control: private, no-store');
    header('X-Robots-Tag: noindex');
    readfile($file);
    exit;
}

function require_admin(): void
{
    $parts = explode('.', bearer_token(), 2);
    if (count($parts) !== 2 || !hash_equals(hash_hmac('sha256', $parts[0], signing_key('admin')), $parts[1])) {
        respond(401, ['ok' => false, 'message' => 'Unauthorized. Please sign in again.']);
    }
    $payload = json_decode((string) base64_decode($parts[0], true), true);
    if (!is_array($payload) || ($payload['exp'] ?? 0) < time() || ($payload['user'] ?? '') !== ADMIN_USERNAME) {
        respond(401, ['ok' => false, 'message' => 'Unauthorized. Please sign in again.']);
    }
}

function collection_name($value): string
{
    $collection = is_string($value) ? $value : '';
    if (!in_array($collection, COLLECTIONS, true)) {
        respond(400, ['ok' => false, 'message' => 'Invalid content collection.']);
    }
    return $collection;
}

function table_prefix(): string
{
    return defined('CMS_DB_TABLE_PREFIX') ? preg_replace('/[^a-zA-Z0-9_]/', '', CMS_DB_TABLE_PREFIX) : '';
}

function legacy_table_name(): string
{
    return table_prefix() . 'cms_items';
}

function collection_table_name(string $collection): string
{
    collection_name($collection);
    return table_prefix() . 'cms_' . $collection;
}

function collection_columns(string $collection): array
{
    $common = ['id', 'published_at', 'published', 'sort_order', 'created_at', 'updated_at'];
    $columns = [
        'news' => ['title_en', 'title_ar', 'body_en', 'body_ar', 'image_path'],
        'home_testimonials' => ['title_en', 'title_ar', 'subtitle_en', 'subtitle_ar', 'body_en', 'body_ar', 'image_path'],
        'program_testimonials' => ['title_en', 'title_ar', 'body_en', 'body_ar', 'program'],
        'team' => ['title_en', 'title_ar', 'subtitle_en', 'subtitle_ar', 'image_path'],
        'podcasts' => ['title_en', 'title_ar', 'subtitle_en', 'subtitle_ar', 'external_url', 'shorts_json'],
        'reports' => ['title_en', 'title_ar', 'subtitle_en', 'subtitle_ar', 'body_en', 'body_ar', 'image_path', 'media_path', 'external_url', 'filter_id'],
        'stories' => ['title_en', 'title_ar', 'subtitle_en', 'subtitle_ar', 'body_en', 'body_ar', 'image_path', 'external_url', 'filter_id'],
        'certificates' => ['title_en', 'title_ar', 'certificate_type', 'birthdate', 'program', 'media_path', 'external_url'],
        'workspace_images' => ['title_en', 'title_ar', 'program', 'image_path'],
        'gallery' => ['title_en', 'title_ar', 'image_path'],
        'links' => ['title_en', 'title_ar', 'external_url', 'image_path', 'icon_key'],
        'filters' => ['title_en', 'title_ar', 'program'],
    ];
    return array_values(array_unique(array_merge($common, $columns[$collection] ?? [])));
}

function column_definition(string $column): string
{
    $definitions = [
        'id' => "`id` VARCHAR(100) NOT NULL",
        'title_en' => "`title_en` VARCHAR(500) NOT NULL DEFAULT ''",
        'title_ar' => "`title_ar` VARCHAR(500) NOT NULL DEFAULT ''",
        'body_en' => "`body_en` MEDIUMTEXT NULL",
        'body_ar' => "`body_ar` MEDIUMTEXT NULL",
        'subtitle_en' => "`subtitle_en` VARCHAR(1000) NOT NULL DEFAULT ''",
        'subtitle_ar' => "`subtitle_ar` VARCHAR(1000) NOT NULL DEFAULT ''",
        'image_path' => "`image_path` VARCHAR(2000) NOT NULL DEFAULT ''",
        'media_path' => "`media_path` VARCHAR(2000) NOT NULL DEFAULT ''",
        'external_url' => "`external_url` VARCHAR(2000) NOT NULL DEFAULT ''",
        'icon_key' => "`icon_key` VARCHAR(100) NOT NULL DEFAULT 'website'",
        'program' => "`program` VARCHAR(200) NOT NULL DEFAULT ''",
        'certificate_type' => "`certificate_type` VARCHAR(500) NOT NULL DEFAULT ''",
        'birthdate' => "`birthdate` VARCHAR(40) NOT NULL DEFAULT ''",
        'published_at' => "`published_at` VARCHAR(40) NOT NULL DEFAULT ''",
        'published' => "`published` TINYINT(1) NOT NULL DEFAULT 0",
        'sort_order' => "`sort_order` INT NOT NULL DEFAULT 0",
        'filter_id' => "`filter_id` VARCHAR(500) NOT NULL DEFAULT ''",
        'shorts_json' => "`shorts_json` MEDIUMTEXT NULL",
        'created_at' => "`created_at` VARCHAR(40) NOT NULL DEFAULT ''",
        'updated_at' => "`updated_at` VARCHAR(40) NOT NULL DEFAULT ''",
    ];
    return $definitions[$column];
}

function db_configured(): bool
{
    foreach (['CMS_DB_HOST', 'CMS_DB_NAME', 'CMS_DB_USER', 'CMS_DB_PASSWORD'] as $constant) {
        if (!defined($constant) || constant($constant) === '') return false;
    }
    return true;
}

function data_file(string $collection): string
{
    if (!defined('CMS_DATA_DIR')) {
        respond(503, ['ok' => false, 'message' => 'JSON storage is not configured.']);
    }
    if (!is_dir(CMS_DATA_DIR) && !mkdir(CMS_DATA_DIR, 0755, true) && !is_dir(CMS_DATA_DIR)) {
        respond(500, ['ok' => false, 'message' => 'Unable to create the CMS storage directory.']);
    }
    return CMS_DATA_DIR . '/' . $collection . '.json';
}

function read_json_items(string $collection): array
{
    $file = data_file($collection);
    if (!is_file($file)) return [];
    $decoded = json_decode((string) file_get_contents($file), true);
    return is_array($decoded) ? array_values($decoded) : [];
}

function write_json_items(string $collection, array $items): void
{
    $file = data_file($collection);
    $handle = fopen($file, 'c+');
    if ($handle === false || !flock($handle, LOCK_EX)) {
        respond(500, ['ok' => false, 'message' => 'Unable to lock the CMS data file.']);
    }
    ftruncate($handle, 0);
    rewind($handle);
    fwrite($handle, (string) json_encode(array_values($items), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    fflush($handle);
    flock($handle, LOCK_UN);
    fclose($handle);
}

function save_json_item(array $item): void
{
    $items = array_values(array_filter(read_json_items($item['collection']), function (array $candidate) use ($item): bool {
        return ($candidate['id'] ?? '') !== $item['id'];
    }));
    $items[] = $item;
    write_json_items($item['collection'], $items);
}

function delete_json_item(string $collection, string $id): void
{
    write_json_items($collection, array_values(array_filter(read_json_items($collection), function (array $item) use ($id): bool {
        return ($item['id'] ?? '') !== $id;
    })));
}

function reorder_json_items(string $collection, array $ids): void
{
    $positions = [];
    foreach ($ids as $position => $id) {
        if (is_string($id)) $positions[$id] = $position;
    }
    write_json_items($collection, array_map(function (array $item) use ($positions): array {
        $id = (string) ($item['id'] ?? '');
        if (array_key_exists($id, $positions)) {
            $item['sort_order'] = $positions[$id];
            $item['updated_at'] = gmdate('c');
        }
        return $item;
    }, read_json_items($collection)));
}

function pdo(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) return $pdo;
    if (!db_configured()) {
        respond(503, ['ok' => false, 'message' => 'MySQL is not configured. Add CMS_DB_* constants to api/config.php.']);
    }
    $charset = defined('CMS_DB_CHARSET') ? CMS_DB_CHARSET : 'utf8mb4';
    $dsn = 'mysql:host=' . CMS_DB_HOST . ';dbname=' . CMS_DB_NAME . ';charset=' . $charset;
    try {
        $pdo = new PDO($dsn, CMS_DB_USER, CMS_DB_PASSWORD, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
        init_schema($pdo);
        return $pdo;
    } catch (Throwable $error) {
        respond(500, ['ok' => false, 'message' => 'Database connection failed. Check the MySQL credentials in api/config.php.']);
    }
}

function storage_status(): array
{
    if (!db_configured()) {
        return [
            'storage' => 'json',
            'database_connected' => false,
            'message' => 'Using JSON storage. MySQL is not configured.',
        ];
    }

    $charset = defined('CMS_DB_CHARSET') ? CMS_DB_CHARSET : 'utf8mb4';
    $dsn = 'mysql:host=' . CMS_DB_HOST . ';dbname=' . CMS_DB_NAME . ';charset=' . $charset;
    try {
        $pdo = new PDO($dsn, CMS_DB_USER, CMS_DB_PASSWORD, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
        init_schema($pdo);
        return [
            'storage' => 'mysql',
            'database_connected' => true,
            'message' => 'MySQL connected and CMS tables are ready.',
        ];
    } catch (Throwable $error) {
        return [
            'storage' => 'mysql',
            'database_connected' => false,
            'message' => 'MySQL is configured but the CMS could not connect or prepare tables.',
        ];
    }
}

/*
 * Schema version: a fingerprint of every table definition. Bump SCHEMA_REVISION when a migration
 * step changes without the columns changing (for example a new backfill).
 */
const SCHEMA_REVISION = 2;

function schema_fingerprint(): string
{
    $definition = [];
    foreach (COLLECTIONS as $collection) {
        $definition[$collection] = array_map('column_definition', collection_columns($collection));
    }
    return SCHEMA_REVISION . '-' . md5((string) json_encode($definition));
}

function meta_table_name(): string
{
    return table_prefix() . 'cms_meta';
}

/* One small lookup; null when the meta table does not exist yet. */
function stored_schema_version(PDO $pdo): ?string
{
    try {
        $statement = $pdo->prepare('SELECT `meta_value` FROM `' . meta_table_name() . '` WHERE `meta_key` = :key');
        $statement->execute([':key' => 'schema_version']);
        $value = $statement->fetchColumn();
        return $value === false ? null : (string) $value;
    } catch (Throwable $error) {
        return null;
    }
}

function store_schema_version(PDO $pdo, string $version): void
{
    $table = meta_table_name();
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `$table` (
            `meta_key` VARCHAR(100) NOT NULL,
            `meta_value` VARCHAR(200) NOT NULL DEFAULT '',
            PRIMARY KEY (`meta_key`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    $statement = $pdo->prepare("INSERT INTO `$table` (`meta_key`, `meta_value`) VALUES ('schema_version', :value)
        ON DUPLICATE KEY UPDATE `meta_value` = VALUES(`meta_value`)");
    $statement->execute([':value' => $version]);
}

/*
 * Creates and migrates the CMS tables only when the schema definition changed since the last run.
 * Before this check, every request re-inspected all tables and ran ALTER statements.
 */
function init_schema(PDO $pdo): void
{
    static $done = false;
    if ($done) return;
    $version = schema_fingerprint();
    if (stored_schema_version($pdo) === $version) {
        $done = true;
        return;
    }
    foreach (COLLECTIONS as $collection) {
        create_collection_table($pdo, $collection);
        sync_collection_table($pdo, $collection);
    }
    backfill_report_links($pdo);
    store_schema_version($pdo, $version);
    $done = true;
}

function create_collection_table(PDO $pdo, string $collection): void
{
    $table = collection_table_name($collection);
    $columns = array_map('column_definition', collection_columns($collection));
    $indexes = [
        'PRIMARY KEY (`row_id`)',
        'UNIQUE KEY `uniq_id` (`id`)',
        'KEY `idx_order` (`published`, `sort_order`, `published_at`)',
    ];
    if ($collection === 'certificates') {
        $indexes[] = 'KEY `idx_certificate_lookup` (`program`, `birthdate`)';
    }
    $schema = implode(",\n            ", array_merge(["`row_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT"], $columns, $indexes));
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `$table` (
            $schema
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
}

function table_columns(PDO $pdo, string $table): array
{
    $columns = [];
    foreach ($pdo->query("SHOW COLUMNS FROM `$table`")->fetchAll() as $row) {
        $field = (string) ($row['Field'] ?? '');
        if ($field !== '') $columns[] = $field;
    }
    return $columns;
}

function table_indexes(PDO $pdo, string $table): array
{
    $indexes = [];
    foreach ($pdo->query("SHOW INDEX FROM `$table`")->fetchAll() as $row) {
        $key = (string) ($row['Key_name'] ?? '');
        if ($key !== '') $indexes[$key] = true;
    }
    return array_keys($indexes);
}

function sync_collection_table(PDO $pdo, string $collection): void
{
    $table = collection_table_name($collection);
    $allowed = array_merge(['row_id'], collection_columns($collection));
    $indexes = table_indexes($pdo, $table);
    foreach (['uniq_collection_id', 'idx_collection_order', 'idx_certificate_lookup'] as $index) {
        if (in_array($index, $indexes, true)) {
            $pdo->exec("ALTER TABLE `$table` DROP INDEX `$index`");
        }
    }

    $existing = table_columns($pdo, $table);
    foreach (collection_columns($collection) as $column) {
        if (!in_array($column, $existing, true)) {
            $pdo->exec("ALTER TABLE `$table` ADD COLUMN " . column_definition($column));
        }
    }
    if (in_array('filter_id', table_columns($pdo, $table), true)) {
        $pdo->exec("ALTER TABLE `$table` MODIFY COLUMN " . column_definition('filter_id'));
    }

    $indexes = table_indexes($pdo, $table);
    if (!in_array('uniq_id', $indexes, true)) {
        $pdo->exec("ALTER TABLE `$table` ADD UNIQUE KEY `uniq_id` (`id`)");
    }
    if (!in_array('idx_order', $indexes, true)) {
        $pdo->exec("ALTER TABLE `$table` ADD KEY `idx_order` (`published`, `sort_order`, `published_at`)");
    }
    if ($collection === 'certificates' && !in_array('idx_certificate_lookup', $indexes, true)) {
        $pdo->exec("ALTER TABLE `$table` ADD KEY `idx_certificate_lookup` (`program`, `birthdate`)");
    }
}

function backfill_report_links(PDO $pdo): void
{
    $table = collection_table_name('reports');
    $links = [
        'report-core-2025' => 'https://drive.google.com/file/d/1eZz_EfRrp96CKyt_wrvOMn26746ksAKj/view',
        'report-programming' => 'https://drive.google.com/file/d/1OYgh6yQ_L0XKDmxdq4ANmHFx7CFfrRCH/view',
    ];
    $statement = $pdo->prepare("UPDATE `$table` SET `external_url` = :external_url, `updated_at` = :updated_at WHERE `id` = :id AND (`external_url` = '' OR `external_url` IS NULL) AND (`media_path` = '' OR `media_path` IS NULL)");
    foreach ($links as $id => $externalUrl) {
        $statement->execute([
            ':id' => $id,
            ':external_url' => $externalUrl,
            ':updated_at' => gmdate('c'),
        ]);
    }
}

function normalize_certificate_code(string $value): string
{
    return strtolower((string) preg_replace('/[^a-zA-Z0-9]/', '', $value));
}

function normalize_lookup_name(string $value): string
{
    $value = preg_replace('/\s+/u', ' ', trim($value));
    return function_exists('mb_strtolower') ? mb_strtolower($value, 'UTF-8') : strtolower($value);
}

function public_certificate_payload(array $item): array
{
    return [
        'full_name' => clean_string($item['title_en'] ?? ($item['title_ar'] ?? ''), 500),
        'certificate_code' => clean_string($item['certificate_code'] ?? '', 200),
        'certificate_type' => clean_string($item['certificate_type'] ?? '', 500),
        'program' => clean_string($item['program'] ?? ($item['body_en'] ?? ''), 1000),
        'issued_at' => clean_string($item['published_at'] ?? '', 40),
        'file_url' => certificate_file_url($item),
    ];
}

function row_to_item(array $row, string $collection = ''): array
{
    $shorts = json_decode((string) ($row['shorts_json'] ?? '[]'), true);
    return [
        'id' => (string) ($row['id'] ?? ''),
        'collection' => $collection ?: (string) ($row['collection'] ?? ''),
        'title_en' => (string) ($row['title_en'] ?? ''),
        'title_ar' => (string) ($row['title_ar'] ?? ''),
        'body_en' => (string) ($row['body_en'] ?? ''),
        'body_ar' => (string) ($row['body_ar'] ?? ''),
        'subtitle_en' => (string) ($row['subtitle_en'] ?? ''),
        'subtitle_ar' => (string) ($row['subtitle_ar'] ?? ''),
        'image_path' => (string) ($row['image_path'] ?? ''),
        'media_path' => (string) ($row['media_path'] ?? ''),
        'external_url' => (string) ($row['external_url'] ?? ''),
        'icon_key' => (string) ($row['icon_key'] ?? 'website'),
        'program' => (string) ($row['program'] ?? ''),
        'certificate_code' => (string) ($row['certificate_code'] ?? ''),
        'certificate_type' => (string) ($row['certificate_type'] ?? ''),
        'first_name' => (string) ($row['first_name'] ?? ''),
        'birthdate' => (string) ($row['birthdate'] ?? ''),
        'published_at' => (string) ($row['published_at'] ?? ''),
        'published' => (bool) ($row['published'] ?? false),
        'featured' => (bool) ($row['featured'] ?? false),
        'sort_order' => (int) ($row['sort_order'] ?? 0),
        'filter_id' => (string) ($row['filter_id'] ?? ''),
        'shorts' => is_array($shorts) ? $shorts : [],
        'created_at' => (string) ($row['created_at'] ?? ''),
        'updated_at' => (string) ($row['updated_at'] ?? ''),
    ];
}

function normalize_item(array $input, string $collection, ?array $existing = null): array
{
    $now = gmdate('c');
    $shorts = [];
    foreach ((is_array($input['shorts'] ?? null) ? $input['shorts'] : []) as $short) {
        if (!is_array($short)) continue;
        $shorts[] = [
            'id' => clean_string($short['id'] ?? '') ?: bin2hex(random_bytes(6)),
            'title_en' => clean_string($short['title_en'] ?? '', 500),
            'title_ar' => clean_string($short['title_ar'] ?? '', 500),
            'youtube_url' => clean_string($short['youtube_url'] ?? '', 2000),
        ];
    }
    $externalUrl = clean_string($input['external_url'] ?? '', 2000);
    if ($collection === 'links') {
        $isRelative = substr($externalUrl, 0, 1) === '/' && substr($externalUrl, 0, 2) !== '//';
        $isAllowedScheme = (bool) preg_match('/^(https?:\/\/|mailto:|tel:)/i', $externalUrl);
        if ($externalUrl === '' || (!$isRelative && !$isAllowedScheme)) {
            respond(400, ['ok' => false, 'message' => 'Links must use https://, http://, mailto:, tel:, or an internal path beginning with /.']);
        }
    }
    return [
        'id' => clean_string($input['id'] ?? '') ?: bin2hex(random_bytes(8)),
        'collection' => $collection,
        'title_en' => clean_string($input['title_en'] ?? '', 500),
        'title_ar' => clean_string($input['title_ar'] ?? '', 500),
        'body_en' => clean_string($input['body_en'] ?? ''),
        'body_ar' => clean_string($input['body_ar'] ?? ''),
        'subtitle_en' => clean_string($input['subtitle_en'] ?? '', 1000),
        'subtitle_ar' => clean_string($input['subtitle_ar'] ?? '', 1000),
        'image_path' => clean_string($input['image_path'] ?? '', 2000),
        'media_path' => clean_string($input['media_path'] ?? '', 2000),
        'external_url' => $externalUrl,
        'icon_key' => clean_string($input['icon_key'] ?? 'website', 100),
        'program' => clean_string($input['program'] ?? '', 200),
        'certificate_code' => clean_string($input['certificate_code'] ?? '', 200),
        'certificate_type' => clean_string($input['certificate_type'] ?? '', 500),
        'first_name' => clean_string($input['first_name'] ?? '', 200),
        'birthdate' => clean_string($input['birthdate'] ?? '', 40),
        'published_at' => clean_string($input['published_at'] ?? date('Y-m-d'), 40),
        'published' => (bool) ($input['published'] ?? false),
        'featured' => (bool) ($input['featured'] ?? false),
        'sort_order' => (int) ($input['sort_order'] ?? 0),
        'filter_id' => clean_string($input['filter_id'] ?? '', 500),
        'shorts' => $shorts,
        'created_at' => $existing['created_at'] ?? $now,
        'updated_at' => $now,
    ];
}

function find_item(string $collection, string $id): ?array
{
    if (!db_configured()) {
        foreach (read_json_items($collection) as $item) {
            if (is_array($item) && ($item['id'] ?? '') === $id) return $item;
        }
        return null;
    }
    $table = collection_table_name($collection);
    $statement = pdo()->prepare("SELECT * FROM `$table` WHERE `id` = :id LIMIT 1");
    $statement->execute(['id' => $id]);
    $row = $statement->fetch();
    return is_array($row) ? row_to_item($row, $collection) : null;
}

function read_items(string $collection, bool $admin = false): array
{
    if (!$admin && $collection === 'certificates') return [];
    $items = read_items_raw($collection, $admin);
    if ($collection === 'certificates') {
        // Direct certificate URLs are blocked, so the dashboard gets short-lived signed links.
        $items = array_map(function (array $item): array {
            $item['file_url'] = certificate_file_url($item);
            return $item;
        }, $items);
    }
    return $items;
}

function read_items_raw(string $collection, bool $admin): array
{
    if (!db_configured()) {
        $items = read_json_items($collection);
        if (!$admin) {
            $items = array_values(array_filter($items, function (array $item): bool {
                return (bool) ($item['published'] ?? false);
            }));
        }
        usort($items, function (array $a, array $b): int {
            $order = ($a['sort_order'] ?? 0) <=> ($b['sort_order'] ?? 0);
            return $order !== 0 ? $order : strcmp((string) ($b['published_at'] ?? ''), (string) ($a['published_at'] ?? ''));
        });
        return $items;
    }
    $table = collection_table_name($collection);
    $sql = "SELECT * FROM `$table`";
    $params = [];
    if (!$admin) $sql .= " WHERE `published` = 1";
    $sql .= " ORDER BY `sort_order` ASC, `published_at` DESC";
    $statement = pdo()->prepare($sql);
    $statement->execute($params);
    return array_map(function (array $row) use ($collection): array {
        return row_to_item($row, $collection);
    }, $statement->fetchAll());
}

function save_item(array $item): array
{
    if (!db_configured()) {
        save_json_item($item);
        return $item;
    }
    $table = collection_table_name($item['collection']);
    $columns = collection_columns($item['collection']);
    $params = [];
    foreach ($columns as $column) {
        if ($column === 'published') {
            $params[$column] = $item['published'] ? 1 : 0;
        } elseif ($column === 'shorts_json') {
            $params[$column] = json_encode($item['shorts'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        } else {
            $params[$column] = $item[$column] ?? '';
        }
    }
    $columnSql = implode(', ', array_map(function (string $column): string {
        return "`$column`";
    }, $columns));
    $valueSql = implode(', ', array_map(function (string $column): string {
        return ":$column";
    }, $columns));
    $updateColumns = array_filter($columns, function (string $column): bool {
        return $column !== 'id' && $column !== 'created_at';
    });
    $updateSql = implode(', ', array_map(function (string $column): string {
        return "`$column` = VALUES(`$column`)";
    }, $updateColumns));
    $sql = "
        INSERT INTO `$table` ($columnSql)
        VALUES ($valueSql)
        ON DUPLICATE KEY UPDATE $updateSql
    ";
    pdo()->prepare($sql)->execute($params);
    save_json_item($item);
    return $item;
}

function delete_item(string $collection, string $id): void
{
    if (!db_configured()) {
        delete_json_item($collection, $id);
        return;
    }
    $table = collection_table_name($collection);
    $statement = pdo()->prepare("DELETE FROM `$table` WHERE `id` = :id");
    $statement->execute(['id' => $id]);
    delete_json_item($collection, $id);
}

function reorder_items(string $collection, array $ids): void
{
    if (!db_configured()) {
        reorder_json_items($collection, $ids);
        return;
    }
    $table = collection_table_name($collection);
    $statement = pdo()->prepare("UPDATE `$table` SET `sort_order` = :sort_order, `updated_at` = :updated_at WHERE `id` = :id");
    $now = gmdate('c');
    foreach ($ids as $position => $id) {
        if (!is_string($id)) continue;
        $statement->execute([
            'sort_order' => $position,
            'updated_at' => $now,
            'id' => $id,
        ]);
    }
    reorder_json_items($collection, $ids);
}

function table_exists(PDO $pdo, string $table): bool
{
    $statement = $pdo->prepare('SHOW TABLES LIKE :table');
    $statement->execute(['table' => $table]);
    return (bool) $statement->fetchColumn();
}

function migrate_legacy_table_storage(): array
{
    $pdo = pdo();
    $legacyTable = legacy_table_name();
    if (!table_exists($pdo, $legacyTable)) {
        return ['imported' => 0, 'collections' => []];
    }

    $imported = 0;
    $collections = [];
    foreach (COLLECTIONS as $collection) {
        $statement = $pdo->prepare("SELECT * FROM `$legacyTable` WHERE `collection` = :collection");
        $statement->execute(['collection' => $collection]);
        $rows = $statement->fetchAll();
        $count = 0;
        foreach ($rows as $row) {
            if (!is_array($row)) continue;
            $candidate = row_to_item($row);
            $existing = find_item($collection, clean_string($candidate['id'] ?? '', 100));
            save_item(normalize_item($candidate, $collection, $existing));
            $count++;
        }
        if ($count > 0) $collections[$collection] = $count;
        $imported += $count;
    }
    return ['imported' => $imported, 'collections' => $collections];
}

function migrate_json_storage(): array
{
    if (!db_configured()) {
        respond(400, ['ok' => false, 'message' => 'Configure MySQL first, then run migration.']);
    }
    $legacy = migrate_legacy_table_storage();
    if (!defined('CMS_DATA_DIR') || !is_dir(CMS_DATA_DIR)) {
        return ['imported' => $legacy['imported'], 'collections' => [], 'legacy_table' => $legacy];
    }
    $imported = 0;
    $collections = [];
    foreach (COLLECTIONS as $collection) {
        $file = CMS_DATA_DIR . '/' . $collection . '.json';
        if (!is_file($file)) continue;
        $decoded = json_decode((string) file_get_contents($file), true);
        if (!is_array($decoded)) continue;
        $count = 0;
        foreach ($decoded as $candidate) {
            if (!is_array($candidate)) continue;
            $existing = find_item($collection, clean_string($candidate['id'] ?? '', 100));
            save_item(normalize_item($candidate, $collection, $existing));
            $count++;
        }
        $collections[$collection] = $count;
        $imported += $count;
    }
    return ['imported' => $imported + $legacy['imported'], 'collections' => $collections, 'legacy_table' => $legacy];
}

function image_to_webp(string $source, string $destination, string $mime): bool
{
    if (!function_exists('imagewebp')) return false;
    $image = false;
    if ($mime === 'image/jpeg') {
        $image = @imagecreatefromjpeg($source);
    } elseif ($mime === 'image/png') {
        $image = @imagecreatefrompng($source);
    } elseif ($mime === 'image/webp') {
        $image = @imagecreatefromwebp($source);
    }
    if (!$image) return false;

    $width = imagesx($image);
    $height = imagesy($image);
    $max = 1920;
    $scale = min(1, $max / max($width, $height));
    $newWidth = max(1, (int) round($width * $scale));
    $newHeight = max(1, (int) round($height * $scale));
    $canvas = imagecreatetruecolor($newWidth, $newHeight);
    imagealphablending($canvas, false);
    imagesavealpha($canvas, true);
    imagecopyresampled($canvas, $image, 0, 0, 0, 0, $newWidth, $newHeight, $width, $height);
    $saved = imagewebp($canvas, $destination, 82);
    imagedestroy($canvas);
    imagedestroy($image);
    return $saved;
}

function uploaded_file_is_pdf(string $path, string $mime): bool
{
    if (in_array($mime, ['application/pdf', 'application/x-pdf', 'application/acrobat', 'application/octet-stream'], true)) {
        $handle = @fopen($path, 'rb');
        if ($handle === false) return false;
        $header = fread($handle, 4);
        fclose($handle);
        return $header === '%PDF';
    }
    return false;
}

function upload_file(): void
{
    $kind = $_POST['kind'] ?? '';
    $allowed = [
        'image' => ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'],
        'document' => ['application/pdf' => 'pdf'],
        'certificate' => ['application/pdf' => 'pdf'],
        'video' => ['video/mp4' => 'mp4', 'video/webm' => 'webm'],
    ];
    $limits = ['image' => 12 * 1024 * 1024, 'document' => 40 * 1024 * 1024, 'certificate' => 40 * 1024 * 1024, 'video' => 250 * 1024 * 1024];
    if (!isset($allowed[$kind], $_FILES['file']) || !is_uploaded_file($_FILES['file']['tmp_name'])) {
        respond(400, ['ok' => false, 'message' => 'A valid upload is required.']);
    }
    if ($_FILES['file']['error'] !== UPLOAD_ERR_OK || $_FILES['file']['size'] > $limits[$kind]) {
        respond(413, ['ok' => false, 'message' => 'The uploaded file is too large or incomplete.']);
    }
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($_FILES['file']['tmp_name']);
    if (($kind === 'document' || $kind === 'certificate') && uploaded_file_is_pdf($_FILES['file']['tmp_name'], $mime)) {
        $mime = 'application/pdf';
    }
    if (!isset($allowed[$kind][$mime])) {
        respond(415, ['ok' => false, 'message' => 'This file format is not allowed.']);
    }

    $subfolder = $kind === 'certificate' ? 'document/certificates' : $kind;
    $folder = CMS_UPLOAD_DIR . '/' . $subfolder;
    if (!is_dir($folder) && !mkdir($folder, 0755, true) && !is_dir($folder)) {
        respond(500, ['ok' => false, 'message' => 'Unable to create the upload directory.']);
    }
    $base = date('Ymd-His') . '-' . bin2hex(random_bytes(5));
    $extension = $allowed[$kind][$mime];
    $destination = $folder . '/' . $base . '.' . $extension;

    if ($kind === 'image') {
        if ($mime === 'image/webp') {
            if (!move_uploaded_file($_FILES['file']['tmp_name'], $folder . '/' . $base . '.webp')) {
                respond(500, ['ok' => false, 'message' => 'Unable to store the uploaded image.']);
            }
        } elseif (!image_to_webp($_FILES['file']['tmp_name'], $folder . '/' . $base . '.webp', $mime)) {
            respond(500, ['ok' => false, 'message' => 'WebP conversion is unavailable. Enable PHP GD with WebP support in cPanel.']);
        }
        $extension = 'webp';
    } elseif (!move_uploaded_file($_FILES['file']['tmp_name'], $destination)) {
        respond(500, ['ok' => false, 'message' => 'Unable to store the uploaded file.']);
    }
    respond(200, ['ok' => true, 'path' => CMS_UPLOAD_URL . '/' . $subfolder . '/' . $base . '.' . $extension]);
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET' && ($_GET['action'] ?? '') === 'certificate_file') serve_certificate_file();

if ($method === 'GET') {
    $collection = collection_name($_GET['collection'] ?? '');
    $admin = ($_GET['admin'] ?? '') === '1';
    if ($admin) require_admin();
    respond(200, ['ok' => true, 'items' => read_items($collection, $admin)]);
}

if ($method !== 'POST') respond(405, ['ok' => false, 'message' => 'Method not allowed.']);

$contentType = $_SERVER['CONTENT_TYPE'] ?? '';
$body = strpos($contentType, 'multipart/form-data') === 0 ? $_POST : request_body();
$action = $body['action'] ?? '';

if ($action === 'login') {
    rate_limit_check('login', 5, 15 * 60, 'Too many failed sign-in attempts. Try again in 15 minutes.');
    $username = clean_string($body['username'] ?? '', 200);
    $password = is_string($body['password'] ?? null) ? $body['password'] : '';
    $passwordMatches = defined('ADMIN_PASSWORD_HASH')
        && ADMIN_PASSWORD_HASH !== ''
        && password_verify($password, ADMIN_PASSWORD_HASH);
    if (!$passwordMatches && defined('ADMIN_PASSWORD_PBKDF2') && defined('ADMIN_PASSWORD_SALT')) {
        $iterations = defined('ADMIN_PASSWORD_ITERATIONS') ? ADMIN_PASSWORD_ITERATIONS : 210000;
        $candidate = hash_pbkdf2('sha256', $password, ADMIN_PASSWORD_SALT, $iterations, 64);
        $passwordMatches = hash_equals(ADMIN_PASSWORD_PBKDF2, $candidate);
    }
    if (!hash_equals(ADMIN_USERNAME, $username) || !$passwordMatches) {
        rate_limit_record('login', 15 * 60);
        usleep(500000);
        respond(401, ['ok' => false, 'message' => 'Incorrect username or password.']);
    }
    rate_limit_clear('login');
    if (db_configured()) pdo();
    respond(200, ['ok' => true, 'token' => token_for($username, time() + 8 * 60 * 60)]);
}

if ($action === 'verify_certificate') {
    rate_limit_check('verify', 20, 10 * 60, 'Too many verification attempts. Please wait 10 minutes and try again.');
    rate_limit_record('verify', 10 * 60);
    $program = clean_string($body['program'] ?? '', 500);
    $fullName = normalize_lookup_name(clean_string($body['full_name'] ?? '', 500));
    $birthdate = clean_string($body['birthdate'] ?? '', 40);
    if ($program === '' || $fullName === '' || $birthdate === '') {
        respond(400, ['ok' => false, 'message' => 'Program, full name, and birthdate are required.']);
    }
    $items = [];
    if (db_configured()) {
        $table = collection_table_name('certificates');
        $statement = pdo()->prepare("SELECT * FROM `$table` WHERE `published` = 1 AND `program` = :program AND `birthdate` = :birthdate");
        $statement->execute(['program' => $program, 'birthdate' => $birthdate]);
        $items = array_map(function (array $row): array {
            return row_to_item($row, 'certificates');
        }, $statement->fetchAll());
    } else {
        $items = array_values(array_filter(read_json_items('certificates'), function (array $item) use ($program, $birthdate): bool {
            return (bool) ($item['published'] ?? false)
                && clean_string($item['program'] ?? '', 500) === $program
                && clean_string($item['birthdate'] ?? '', 40) === $birthdate;
        }));
    }
    foreach ($items as $item) {
        if (normalize_lookup_name($item['title_en'] ?: $item['title_ar']) === $fullName) {
            respond(200, ['ok' => true, 'item' => public_certificate_payload($item)]);
        }
    }
    usleep(300000);
    respond(404, ['ok' => false, 'message' => 'No certificate matched those details.']);
}

if ($action === 'certificate_programs') {
    if (db_configured()) {
        $table = collection_table_name('certificates');
        $statement = pdo()->query("SELECT `program`, `certificate_type` FROM `$table` WHERE `published` = 1 AND `program` <> '' ORDER BY `certificate_type` ASC, `program` ASC");
        $programs = [];
        foreach ($statement->fetchAll() as $row) {
            $value = clean_string($row['program'] ?? '', 500);
            if ($value === '' || isset($programs[$value])) continue;
            $label = clean_string($row['certificate_type'] ?? '', 500) ?: $value;
            $programs[$value] = ['value' => $value, 'label' => $label];
        }
        $programs = array_values($programs);
    } else {
        $programs = [];
        foreach (read_json_items('certificates') as $item) {
            if ((bool) ($item['published'] ?? false) && clean_string($item['program'] ?? '', 500) !== '') {
                $value = clean_string($item['program'] ?? '', 500);
                if (isset($programs[$value])) continue;
                $label = clean_string($item['certificate_type'] ?? '', 500) ?: $value;
                $programs[$value] = ['value' => $value, 'label' => $label];
            }
        }
        $programs = array_values($programs);
        usort($programs, function (array $a, array $b): int {
            return strcasecmp((string) ($a['label'] ?? ''), (string) ($b['label'] ?? ''));
        });
    }
    respond(200, ['ok' => true, 'items' => $programs]);
}

require_admin();
if ($action === 'status') respond(200, ['ok' => true, 'status' => storage_status()]);
if ($action === 'upload') upload_file();
if ($action === 'migrate_json') respond(200, ['ok' => true, 'migration' => migrate_json_storage()]);

$collection = collection_name($body['collection'] ?? ($body['item']['collection'] ?? ''));

if ($action === 'reorder') {
    $ids = is_array($body['ids'] ?? null) ? array_values($body['ids']) : [];
    reorder_items($collection, $ids);
    respond(200, ['ok' => true]);
}

if ($action === 'save') {
    $input = is_array($body['item'] ?? null) ? $body['item'] : [];
    $existing = find_item($collection, clean_string($input['id'] ?? '', 100));
    $item = save_item(normalize_item($input, $collection, $existing));
    respond(200, ['ok' => true, 'item' => $item]);
}

if ($action === 'delete') {
    delete_item($collection, clean_string($body['id'] ?? '', 100));
    respond(200, ['ok' => true]);
}

respond(400, ['ok' => false, 'message' => 'Unknown CMS action.']);
