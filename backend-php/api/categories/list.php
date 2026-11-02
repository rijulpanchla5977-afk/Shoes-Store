<?php
// ============================================================
// JOD SHOES STORE — Categories: List
// GET /api/categories/list.php
// ============================================================

require_once __DIR__ . '/../../config/helpers.php';

setCORSHeaders();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendError('Method not allowed.', 405);
}

$db   = getDB();
$stmt = $db->query(
    "SELECT c.id, c.name, c.slug, c.description, c.image_url,
            COUNT(p.id) AS product_count
     FROM categories c
     LEFT JOIN products p ON p.category_id = c.id AND p.is_active = 1
     WHERE c.is_active = 1
     GROUP BY c.id
     ORDER BY c.sort_order ASC, c.name ASC"
);

sendSuccess($stmt->fetchAll());
