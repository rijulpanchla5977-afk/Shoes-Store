<?php
// ============================================================
// JOD SHOES STORE — Admin: Delete Product
// DELETE /api/products/delete.php?id=1  (Admin only)
// ============================================================

require_once __DIR__ . '/../../config/helpers.php';

setCORSHeaders();
requireAdmin();

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    sendError('Method not allowed.', 405);
}

$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
if (!$id) {
    sendError('Product ID is required.', 422);
}

$db = getDB();

// Soft-delete: set is_active = 0
$stmt = $db->prepare('UPDATE products SET is_active = 0 WHERE id = ?');
$stmt->execute([$id]);

if ($stmt->rowCount() === 0) {
    sendError('Product not found.', 404);
}

sendSuccess(null, 'Product deleted successfully.');
