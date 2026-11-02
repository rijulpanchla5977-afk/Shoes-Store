<?php
// ============================================================
// JOD SHOES STORE — Database Configuration
// File: backend-php/config/database.php
// ============================================================

define('DB_HOST',     getenv('DB_HOST')     ?: 'localhost');
define('DB_PORT',     getenv('DB_PORT')     ?: '3306');
define('DB_NAME',     getenv('DB_NAME')     ?: 'jod_shoes_store');
define('DB_USER',     getenv('DB_USER')     ?: 'root');
define('DB_PASS',     getenv('DB_PASS')     ?: '');
define('DB_CHARSET',  'utf8mb4');

// JWT
define('JWT_SECRET',  getenv('JWT_SECRET')  ?: 'JOD_SHOES_SUPER_SECRET_JWT_KEY_2026_DO_NOT_EXPOSE');
define('JWT_EXPIRE',  (int)(getenv('JWT_EXPIRE') ?: 86400 * 7)); // 7 days in seconds

// App
define('APP_ENV',     getenv('APP_ENV')     ?: 'development');
define('UPLOAD_DIR',  __DIR__ . '/../uploads/products/');
define('UPLOAD_URL',  '/backend-php/uploads/products/');
define('MAX_FILE_SIZE', 5 * 1024 * 1024); // 5 MB

/**
 * Return a PDO connection (singleton pattern).
 */
function getDB(): PDO {
    static $pdo = null;

    if ($pdo !== null) {
        return $pdo;
    }

    $dsn = sprintf(
        'mysql:host=%s;port=%s;dbname=%s;charset=%s',
        DB_HOST, DB_PORT, DB_NAME, DB_CHARSET
    );

    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
        PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci",
    ];

    try {
        $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
    } catch (PDOException $e) {
        http_response_code(503);
        echo json_encode([
            'success' => false,
            'message' => 'Database connection failed.',
            'error'   => APP_ENV === 'development' ? $e->getMessage() : 'Service unavailable.',
        ]);
        exit;
    }

    return $pdo;
}
