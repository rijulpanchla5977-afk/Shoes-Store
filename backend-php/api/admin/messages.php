<?php
// ============================================================
// JOD SHOES STORE — Admin: Customer Contact Messages
// GET    /api/admin/messages.php
// PUT    /api/admin/messages.php?id=N  (toggle is_read)
// DELETE /api/admin/messages.php?id=N
// ============================================================

require_once __DIR__ . '/../../config/helpers.php';

setCORSHeaders();
requireAdmin();

$db = getDB();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $db->query('SELECT * FROM messages ORDER BY created_at DESC');
    sendSuccess($stmt->fetchAll());
}

if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $id = (int)($_GET['id'] ?? 0);
    if (!$id) sendError('Message ID required.', 422);
    $body = getRequestBody();
    $isRead = isset($body['is_read']) ? (int)(bool)$body['is_read'] : 1;

    $stmt = $db->prepare('UPDATE messages SET is_read = ? WHERE id = ?');
    $stmt->execute([$isRead, $id]);
    sendSuccess(null, 'Message status updated.');
}

if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $id = (int)($_GET['id'] ?? 0);
    if (!$id) sendError('Message ID required.', 422);
    $stmt = $db->prepare('DELETE FROM messages WHERE id = ?');
    $stmt->execute([$id]);
    sendSuccess(null, 'Message deleted.');
}

sendError('Method not allowed.', 405);
