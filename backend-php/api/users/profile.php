<?php
// ============================================================
// JOD SHOES STORE — Users: Profile (GET / PUT)
// GET  /api/users/profile.php  — fetch profile
// PUT  /api/users/profile.php  — update name/phone/avatar
// POST /api/users/profile.php?action=change_password
// ============================================================

require_once __DIR__ . '/../../config/helpers.php';

setCORSHeaders();
$auth   = requireAuth();
$userId = (int)$auth['sub'];
$db     = getDB();

// ── GET ────────────────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $db->prepare(
        'SELECT id, name, email, phone, avatar, created_at FROM users WHERE id = ? LIMIT 1'
    );
    $stmt->execute([$userId]);
    $user = $stmt->fetch();

    if (!$user) {
        sendError('User not found.', 404);
    }

    // Addresses
    $addrStmt = $db->prepare(
        'SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC'
    );
    $addrStmt->execute([$userId]);
    $user['addresses'] = $addrStmt->fetchAll();

    sendSuccess($user);
}

// ── PUT (update profile) ───────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $body   = getRequestBody();
    $action = sanitize($_GET['action'] ?? '');

    if ($action === 'change_password') {
        $currentPwd = $body['current_password'] ?? '';
        $newPwd     = $body['new_password']     ?? '';

        if (strlen($newPwd) < 6) {
            sendError('New password must be at least 6 characters.', 422);
        }

        $hashRow = $db->prepare('SELECT password_hash FROM users WHERE id = ?');
        $hashRow->execute([$userId]);
        $row = $hashRow->fetch();

        if (!$row || !password_verify($currentPwd, $row['password_hash'])) {
            sendError('Current password is incorrect.', 401);
        }

        $newHash = password_hash($newPwd, PASSWORD_BCRYPT, ['cost' => 12]);
        $db->prepare('UPDATE users SET password_hash = ? WHERE id = ?')->execute([$newHash, $userId]);

        sendSuccess(null, 'Password changed successfully.');
    }

    // Update profile fields
    $setClauses = [];
    $params     = [];

    if (!empty($body['name'])) {
        $setClauses[] = 'name = ?';
        $params[]     = sanitize($body['name']);
    }
    if (!empty($body['phone'])) {
        $setClauses[] = 'phone = ?';
        $params[]     = sanitize($body['phone']);
    }
    if (isset($body['avatar'])) {
        $setClauses[] = 'avatar = ?';
        $params[]     = sanitize($body['avatar']);
    }

    if (empty($setClauses)) {
        sendError('Nothing to update.', 422);
    }

    $params[] = $userId;
    $db->prepare('UPDATE users SET ' . implode(', ', $setClauses) . ' WHERE id = ?')
       ->execute($params);

    sendSuccess(null, 'Profile updated successfully.');
}

sendError('Method not allowed.', 405);
