<?php
// ============================================================
// JOD SHOES STORE — Admin: Users Management
// GET  /api/admin/users.php      — list all users
// PUT  /api/admin/users.php?id=N — toggle active/inactive
// ============================================================

require_once __DIR__ . '/../../config/helpers.php';

setCORSHeaders();
requireAdmin();

$db = getDB();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $pagination = getPaginationParams();
    $search     = sanitize($_GET['search'] ?? '');

    $where  = 'WHERE 1=1';
    $params = [];
    if ($search) {
        $s      = '%' . $search . '%';
        $where .= ' AND (u.name LIKE ? OR u.email LIKE ? OR u.phone LIKE ?)';
        $params = [$s, $s, $s];
    }

    $countStmt = $db->prepare("SELECT COUNT(*) FROM users u $where");
    $countStmt->execute($params);
    $total = (int)$countStmt->fetchColumn();

    $listParams = array_merge($params, [$pagination['limit'], $pagination['offset']]);
    
    // Check if password_plain exists in users table schema
    $hasPlainCol = true;
    try {
        $testStmt = $db->query("SHOW COLUMNS FROM users LIKE 'password_plain'");
        $hasPlainCol = $testStmt && $testStmt->rowCount() > 0;
    } catch (Exception $e) {
        $hasPlainCol = false;
    }

    $plainField = $hasPlainCol ? "u.password_plain," : "NULL AS password_plain,";

    $stmt = $db->prepare(
        "SELECT u.id, u.name, u.email, u.phone, u.role, u.status, u.is_active, u.created_at,
                $plainField
                u.password_hash,
                COUNT(DISTINCT o.id) AS order_count,
                COALESCE(SUM(o.total), 0) AS total_spent
         FROM users u
         LEFT JOIN orders o ON o.user_id = u.id AND o.status != 'cancelled'
         $where
         GROUP BY u.id
         ORDER BY u.created_at DESC
         LIMIT ? OFFSET ?"
    );
    $stmt->execute($listParams);
    $users = $stmt->fetchAll();

    // Attach addresses to each user
    foreach ($users as &$user) {
        try {
            $addrStmt = $db->prepare("SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC LIMIT 5");
            $addrStmt->execute([$user['id']]);
            $user['addresses'] = $addrStmt->fetchAll();
        } catch (Exception $e) {
            $user['addresses'] = [];
        }
    }
    unset($user);

    sendSuccess([
        'users'      => $users,
        'total'      => $total,
        'totalPages' => (int)ceil($total / $pagination['limit']),
    ]);
}

if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $id   = isset($_GET['id']) ? (int)$_GET['id'] : 0;
    $body = getRequestBody();

    if (!$id) {
        sendError('User ID required.', 422);
    }

    if (isset($body['is_active'])) {
        $db->prepare('UPDATE users SET is_active = ? WHERE id = ?')
           ->execute([(int)(bool)$body['is_active'], $id]);
        sendSuccess(null, 'User active status updated.');
    }

    if (isset($body['password']) && strlen($body['password']) >= 4) {
        $newPass = $body['password'];
        $hash = password_hash($newPass, PASSWORD_BCRYPT, ['cost' => 12]);
        try {
            $db->prepare('UPDATE users SET password_hash = ?, password_plain = ? WHERE id = ?')
               ->execute([$hash, $newPass, $id]);
        } catch (Exception $e) {
            $db->prepare('UPDATE users SET password_hash = ? WHERE id = ?')
               ->execute([$hash, $id]);
        }
        sendSuccess(null, 'User password updated successfully.');
    }

    sendError('Nothing to update.', 422);
}

sendError('Method not allowed.', 405);
