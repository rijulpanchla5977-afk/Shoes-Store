<?php
// ============================================================
// JOD SHOES STORE — Admin: Update Product
// PUT /api/products/update.php?id=1  (Admin only)
// ============================================================

require_once __DIR__ . '/../../config/helpers.php';

setCORSHeaders();
requireAdmin();

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
    sendError('Method not allowed.', 405);
}

$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
if (!$id) {
    sendError('Product ID is required.', 422);
}

$db   = getDB();
$body = getRequestBody();

// Check product exists
$check = $db->prepare('SELECT id FROM products WHERE id = ? LIMIT 1');
$check->execute([$id]);
if (!$check->fetch()) {
    sendError('Product not found.', 404);
}

$fieldsMap = [
    'name'          => fn($v) => sanitize($v),
    'category_id'   => fn($v) => (int)$v,
    'brand_id'      => fn($v) => (int)$v,
    'description'   => fn($v) => sanitize($v),
    'specifications'=> fn($v) => json_encode($v),
    'price'         => fn($v) => (float)$v,
    'discount_pct'  => fn($v) => (float)$v,
    'stock_qty'     => fn($v) => (int)$v,
    'sizes'         => fn($v) => json_encode($v),
    'colors'        => fn($v) => json_encode($v),
    'primary_image' => fn($v) => sanitize($v),
    'is_featured'   => fn($v) => (int)(bool)$v,
    'is_trending'   => fn($v) => (int)(bool)$v,
    'is_new_arrival'=> fn($v) => (int)(bool)$v,
    'is_best_seller'=> fn($v) => (int)(bool)$v,
    'is_premium'    => fn($v) => (int)(bool)$v,
    'is_active'     => fn($v) => (int)(bool)$v,
];

$setClauses = [];
$params     = [];

foreach ($fieldsMap as $field => $transform) {
    if (array_key_exists($field, $body)) {
        $setClauses[] = "$field = ?";
        $params[]     = $transform($body[$field]);
    }
}

if (empty($setClauses)) {
    sendError('No fields to update.', 422);
}

$params[] = $id;
$db->prepare('UPDATE products SET ' . implode(', ', $setClauses) . ' WHERE id = ?')
   ->execute($params);

sendSuccess(['id' => $id], 'Product updated successfully.');
