<?php
// ============================================================
// JOD SHOES STORE — Admin: Manage Categories
// GET    /api/admin/categories.php
// POST   /api/admin/categories.php
// PUT    /api/admin/categories.php?id=N
// DELETE /api/admin/categories.php?id=N
// ============================================================

require_once __DIR__ . '/../../config/helpers.php';

setCORSHeaders();
requireAdmin();

$db = getDB();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $db->query("
        SELECT c.*, COUNT(p.id) AS product_count 
        FROM categories c 
        LEFT JOIN products p ON p.category_id = c.id AND p.is_active = 1
        GROUP BY c.id 
        ORDER BY c.sort_order ASC, c.name ASC
    ");
    sendSuccess($stmt->fetchAll());
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $body = getRequestBody();
    $name = sanitize($body['name'] ?? '');
    if (strlen($name) < 2) {
        sendError('Category name is required.', 422);
    }
    $slug = sanitize($body['slug'] ?? strtolower(preg_replace('/[^a-z0-9]+/i', '-', $name)));
    $desc = sanitize($body['description'] ?? '');
    $img  = sanitize($body['image_url'] ?? '');
    $sort = (int)($body['sort_order'] ?? 0);

    $stmt = $db->prepare('INSERT INTO categories (name, slug, description, image_url, sort_order) VALUES (?, ?, ?, ?, ?)');
    $stmt->execute([$name, $slug, $desc, $img, $sort]);
    sendSuccess(['id' => (int)$db->lastInsertId()], 'Category created successfully.', 201);
}

if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $id = (int)($_GET['id'] ?? 0);
    if (!$id) sendError('Category ID required.', 422);
    $body = getRequestBody();
    $name = sanitize($body['name'] ?? '');
    $desc = sanitize($body['description'] ?? '');
    $img  = sanitize($body['image_url'] ?? '');

    $stmt = $db->prepare('UPDATE categories SET name = ?, description = ?, image_url = ? WHERE id = ?');
    $stmt->execute([$name, $desc, $img, $id]);
    sendSuccess(null, 'Category updated successfully.');
}

if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $id = (int)($_GET['id'] ?? 0);
    if (!$id) sendError('Category ID required.', 422);
    $stmt = $db->prepare('DELETE FROM categories WHERE id = ?');
    $stmt->execute([$id]);
    sendSuccess(null, 'Category deleted successfully.');
}

sendError('Method not allowed.', 405);
