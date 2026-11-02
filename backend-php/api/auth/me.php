<?php
// ============================================================
// JOD SHOES STORE — Auth: Current User Profile
// GET /api/auth/me.php
// Header: Authorization: Bearer <token>
// ============================================================

require_once __DIR__ . '/../../config/helpers.php';

setCORSHeaders();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendError('Method not allowed.', 405);
}

$payload = requireAuth();
$userId  = (int)($payload['sub'] ?? 0);
$type    = $payload['type'] ?? 'user';

$db = getDB();

if ($type === 'admin') {
    $stmt = $db->prepare('SELECT id, name, email, role, is_active, created_at FROM admins WHERE id = ? LIMIT 1');
    $stmt->execute([$userId]);
    $admin = $stmt->fetch();

    if (!$admin) {
        sendError('Admin profile not found.', 404);
    }

    sendSuccess([
        'id'    => (int)$admin['id'],
        'name'  => $admin['name'],
        'email' => $admin['email'],
        'role'  => $admin['role'] ?? 'admin',
        'type'  => 'admin',
        'status'=> $admin['is_active'] ? 'active' : 'inactive',
    ]);
} else {
    $stmt = $db->prepare('SELECT id, name, email, phone, avatar, role, status, is_active, created_at FROM users WHERE id = ? LIMIT 1');
    $stmt->execute([$userId]);
    $user = $stmt->fetch();

    if (!$user) {
        sendError('User profile not found.', 404);
    }

    sendSuccess([
        'id'     => (int)$user['id'],
        'name'   => $user['name'],
        'email'  => $user['email'],
        'phone'  => $user['phone'],
        'avatar' => $user['avatar'],
        'role'   => $user['role'] ?? 'customer',
        'type'   => ($user['role'] ?? '') === 'admin' ? 'admin' : 'user',
        'status' => $user['status'] ?? ($user['is_active'] ? 'active' : 'inactive'),
    ]);
}
