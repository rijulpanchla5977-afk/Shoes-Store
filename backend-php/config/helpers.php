<?php
// ============================================================
// JOD SHOES STORE — Core Helpers (CORS, response, JWT, auth)
// File: backend-php/config/helpers.php
// ============================================================

require_once __DIR__ . '/database.php';

// ── CORS ────────────────────────────────────────────────────
function setCORSHeaders(): void {
    $allowed = [
        'http://localhost:5173',
        'http://localhost:3000',
        'http://127.0.0.1:5173',
    ];

    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if (in_array($origin, $allowed, true)) {
        header("Access-Control-Allow-Origin: $origin");
    } else {
        header('Access-Control-Allow-Origin: http://localhost:5173');
    }

    header('Access-Control-Allow-Credentials: true');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS, PATCH');
    header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
    header('Content-Type: application/json; charset=UTF-8');

    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

// ── JSON Response ────────────────────────────────────────────
function sendJSON(array $data, int $code = 200): never {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function sendSuccess($data = null, string $message = 'Success', int $code = 200): never {
    sendJSON(['success' => true, 'message' => $message, 'data' => $data], $code);
}

function sendError(string $message = 'An error occurred', int $code = 400, array $errors = []): never {
    $body = ['success' => false, 'message' => $message];
    if (!empty($errors)) {
        $body['errors'] = $errors;
    }
    sendJSON($body, $code);
}

// ── Request Body ─────────────────────────────────────────────
function getRequestBody(): array {
    $raw  = file_get_contents('php://input');
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

// ── JWT (pure PHP, no library) ────────────────────────────────
function jwtBase64UrlEncode(string $data): string {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function jwtBase64UrlDecode(string $data): string {
    $pad  = strlen($data) % 4;
    if ($pad) {
        $data .= str_repeat('=', 4 - $pad);
    }
    return base64_decode(strtr($data, '-_', '+/'));
}

function createJWT(array $payload): string {
    $header    = jwtBase64UrlEncode(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
    $payload['iat'] = time();
    $payload['exp'] = time() + JWT_EXPIRE;
    $body      = jwtBase64UrlEncode(json_encode($payload));
    $signature = jwtBase64UrlEncode(hash_hmac('sha256', "$header.$body", JWT_SECRET, true));
    return "$header.$body.$signature";
}

function verifyJWT(string $token): ?array {
    $parts = explode('.', $token);
    if (count($parts) !== 3) {
        return null;
    }

    [$headerB64, $payloadB64, $sigB64] = $parts;
    $expectedSig = jwtBase64UrlEncode(hash_hmac('sha256', "$headerB64.$payloadB64", JWT_SECRET, true));

    if (!hash_equals($expectedSig, $sigB64)) {
        return null;
    }

    $payload = json_decode(jwtBase64UrlDecode($payloadB64), true);
    if (!is_array($payload)) {
        return null;
    }

    if (isset($payload['exp']) && $payload['exp'] < time()) {
        return null; // expired
    }

    return $payload;
}

// ── Auth Middleware ───────────────────────────────────────────
function getAuthHeader(): string {
    if (!empty($_SERVER['HTTP_AUTHORIZATION'])) {
        return $_SERVER['HTTP_AUTHORIZATION'];
    }
    if (!empty($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
        return $_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
    }
    if (function_exists('apache_request_headers')) {
        $headers = apache_request_headers();
        foreach ($headers as $key => $val) {
            if (strtolower($key) === 'authorization') {
                return $val;
            }
        }
    }
    if (function_exists('getallheaders')) {
        $headers = getallheaders();
        foreach ($headers as $key => $val) {
            if (strtolower($key) === 'authorization') {
                return $val;
            }
        }
    }
    return '';
}

function requireAuth(): array {
    $authHeader = getAuthHeader();
    if (!str_starts_with($authHeader, 'Bearer ')) {
        sendError('Unauthorized. Please login.', 401);
    }
    $token   = substr($authHeader, 7);
    $payload = verifyJWT($token);

    if (!$payload) {
        sendError('Invalid or expired token. Please login again.', 401);
    }

    return $payload;
}

function requireAdmin(): array {
    $payload = requireAuth();
    $isAdmin = ($payload['type'] ?? '') === 'admin' ||
               ($payload['role'] ?? '') === 'admin' ||
               ($payload['role'] ?? '') === 'super_admin';
    if (!$isAdmin) {
        sendError('Admin access required.', 403);
    }
    return $payload;
}

// ── Input Sanitisation ────────────────────────────────────────
function sanitize(mixed $value): string {
    return htmlspecialchars(strip_tags(trim((string)$value)), ENT_QUOTES, 'UTF-8');
}

function validateEmail(string $email): bool {
    return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
}

// ── Pagination ────────────────────────────────────────────────
function getPaginationParams(): array {
    $page  = max(1, (int)($_GET['page']  ?? 1));
    $limit = min(100, max(1, (int)($_GET['limit'] ?? 12)));
    return ['page' => $page, 'limit' => $limit, 'offset' => ($page - 1) * $limit];
}
