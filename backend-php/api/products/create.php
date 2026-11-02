<?php
// ============================================================
// JOD SHOES STORE — Admin: Create Product
// POST /api/products/create.php   (Admin only)
// ============================================================

require_once __DIR__ . '/../../config/helpers.php';

setCORSHeaders();
requireAdmin();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendError('Method not allowed.', 405);
}

$body = getRequestBody();

// Required fields
$required = ['name','category_id','price'];
foreach ($required as $field) {
    if (empty($body[$field])) {
        sendError("Field '$field' is required.", 422);
    }
}

$db   = getDB();
$slug = strtolower(preg_replace('/[^a-z0-9]+/i', '-', sanitize($body['name'])));

// Ensure unique slug
$slugCheck = $db->prepare('SELECT id FROM products WHERE slug = ?');
$slugCheck->execute([$slug]);
if ($slugCheck->fetch()) {
    $slug .= '-' . time();
}

$stmt = $db->prepare("
    INSERT INTO products
      (category_id, brand_id, name, slug, description, specifications,
       price, discount_pct, stock_qty, sizes, colors, primary_image,
       is_featured, is_trending, is_new_arrival, is_best_seller, is_premium)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
");

$stmt->execute([
    (int)$body['category_id'],
    !empty($body['brand_id']) ? (int)$body['brand_id'] : null,
    sanitize($body['name']),
    $slug,
    sanitize($body['description'] ?? ''),
    json_encode($body['specifications'] ?? []),
    (float)$body['price'],
    (float)($body['discount_pct'] ?? 0),
    (int)($body['stock_qty'] ?? 0),
    json_encode($body['sizes']  ?? []),
    json_encode($body['colors'] ?? []),
    sanitize($body['primary_image'] ?? ''),
    isset($body['is_featured'])    ? 1 : 0,
    isset($body['is_trending'])    ? 1 : 0,
    isset($body['is_new_arrival']) ? 1 : 0,
    isset($body['is_best_seller']) ? 1 : 0,
    isset($body['is_premium'])     ? 1 : 0,
]);

$productId = (int)$db->lastInsertId();

// Insert gallery images if provided
if (!empty($body['gallery']) && is_array($body['gallery'])) {
    $imgStmt = $db->prepare(
        'INSERT INTO product_images (product_id, image_url, alt_text, sort_order) VALUES (?,?,?,?)'
    );
    foreach ($body['gallery'] as $i => $img) {
        $imgStmt->execute([
            $productId,
            sanitize($img['url'] ?? ''),
            sanitize($img['alt'] ?? ''),
            (int)($img['order'] ?? $i),
        ]);
    }
}

sendSuccess(['id' => $productId, 'slug' => $slug], 'Product created successfully.', 201);
