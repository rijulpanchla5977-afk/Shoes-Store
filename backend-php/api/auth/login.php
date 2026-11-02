<?php
// ============================================================
// JOD SHOES STORE — Auth: Unified Login (Customer + Admin)
// POST /api/auth/login.php
// Body: { email, password, type? }
// ============================================================

require_once __DIR__ . '/../../config/helpers.php';

setCORSHeaders();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendError('Method not allowed.', 405);
}

$body       = getRequestBody();
$identifier = trim($body['email'] ?? $body['identifier'] ?? $body['phone'] ?? '');
$password   = $body['password'] ?? '';
$type       = sanitize($body['type'] ?? 'auto');

if (strlen($identifier) < 1 || strlen($password) < 1) {
    sendError('Email address or phone number and password are required.', 422);
}

// Clean phone search variant (e.g. without spaces or +91 prefix)
$cleanPhone = preg_replace('/[^0-9]/', '', $identifier);
$cleanPhone10 = strlen($cleanPhone) > 10 ? substr($cleanPhone, -10) : $cleanPhone;

$db = getDB();

// 1. If explicit admin login requested, check admins table first
if ($type === 'admin') {
    $stmt = $db->prepare('SELECT id, name, email, password_hash, role, is_active FROM admins WHERE email = ? OR email LIKE ? LIMIT 1');
    $stmt->execute([strtolower($identifier), '%' . strtolower($identifier) . '%']);
    $admin = $stmt->fetch();

    if ($admin && password_verify($password, $admin['password_hash'])) {
        if (!$admin['is_active']) {
            sendError('Admin account is suspended or disabled.', 403);
        }

        $token = createJWT([
            'sub'   => (int)$admin['id'],
            'type'  => 'admin',
            'role'  => $admin['role'] ?? 'admin',
            'email' => $admin['email'],
        ]);

        sendSuccess([
            'id'    => (int)$admin['id'],
            'name'  => $admin['name'],
            'email' => $admin['email'],
            'role'  => $admin['role'] ?? 'admin',
            'type'  => 'admin',
            'token' => $token,
        ], 'Admin login successful. Welcome back!');
    }
}

// 2. Check users table by email OR phone number
$stmt = $db->prepare(
    'SELECT id, name, email, password_hash, phone, avatar, role, status, is_active 
     FROM users 
     WHERE email = ? OR phone = ? OR phone LIKE ? OR phone LIKE ? 
     LIMIT 1'
);
$stmt->execute([
    strtolower($identifier),
    $identifier,
    '%' . $identifier . '%',
    '%' . $cleanPhone10 . '%'
]);
$user = $stmt->fetch();

if ($user && password_verify($password, $user['password_hash'])) {
    if (!$user['is_active'] || ($user['status'] ?? 'active') === 'suspended' || ($user['status'] ?? 'active') === 'inactive') {
        sendError('Your account has been deactivated or suspended. Please contact support.', 403);
    }

    $isAdmin = ($user['role'] ?? '') === 'admin';
    $role    = $isAdmin ? 'admin' : 'customer';
    $accType = $isAdmin ? 'admin' : 'user';

    $token = createJWT([
        'sub'   => (int)$user['id'],
        'type'  => $accType,
        'role'  => $role,
        'email' => $user['email'],
    ]);

    sendSuccess([
        'id'     => (int)$user['id'],
        'name'   => $user['name'],
        'email'  => $user['email'],
        'phone'  => $user['phone'],
        'avatar' => $user['avatar'],
        'role'   => $role,
        'type'   => $accType,
        'status' => $user['status'] ?? 'active',
        'token'  => $token,
    ], 'Login successful. Welcome back!');
}

// 3. Fallback: check admins table if not already checked
if ($type !== 'admin') {
    $stmt = $db->prepare('SELECT id, name, email, password_hash, role, is_active FROM admins WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    $admin = $stmt->fetch();

    if ($admin && password_verify($password, $admin['password_hash'])) {
        if (!$admin['is_active']) {
            sendError('Admin account is suspended or disabled.', 403);
        }

        $token = createJWT([
            'sub'   => (int)$admin['id'],
            'type'  => 'admin',
            'role'  => $admin['role'] ?? 'admin',
            'email' => $admin['email'],
        ]);

        sendSuccess([
            'id'    => (int)$admin['id'],
            'name'  => $admin['name'],
            'email' => $admin['email'],
            'role'  => $admin['role'] ?? 'admin',
            'type'  => 'admin',
            'token' => $token,
        ], 'Admin login successful. Welcome back!');
    }
}

sendError('Invalid email or password. Please try again.', 401);
