<?php
// ============================================================
// JOD SHOES STORE — Products: Details by ID or slug
// GET /api/products/details.php?id=1  OR  ?slug=nike-air-max
// ============================================================

require_once __DIR__ . '/../../config/helpers.php';

setCORSHeaders();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendError('Method not allowed.', 405);
}

$db    = getDB();
$id    = isset($_GET['id'])   ? (int)$_GET['id']          : null;
$slug  = isset($_GET['slug']) ? sanitize($_GET['slug'])    : null;

if (!$id && !$slug) {
    sendError('Product ID or slug is required.', 422);
}

$where  = $id ? 'p.id = ?' : 'p.slug = ?';
$param  = $id ?: $slug;

$stmt = $db->prepare(
    "SELECT
        p.*,
        c.name  AS category_name, c.slug AS category_slug,
        b.name  AS brand_name,    b.slug AS brand_slug
     FROM products p
     LEFT JOIN categories c ON p.category_id = c.id
     LEFT JOIN brands     b ON p.brand_id    = b.id
     WHERE $where AND p.is_active = 1
     LIMIT 1"
);
$stmt->execute([$param]);
$product = $stmt->fetch();

if (!$product) {
    sendError('Product not found.', 404);
}

// Decode JSON columns
$product['sizes']          = json_decode($product['sizes']          ?? '[]',  true);
$product['colors']         = json_decode($product['colors']         ?? '[]',  true);
$product['specifications'] = json_decode($product['specifications'] ?? '{}',  true);
$product['price']          = (float)$product['price'];
$product['discount_pct']   = (float)$product['discount_pct'];
$product['avg_rating']     = (float)$product['avg_rating'];
$product['discounted_price'] = $product['discount_pct'] > 0
    ? round($product['price'] * (1 - $product['discount_pct'] / 100), 2)
    : $product['price'];

// Gallery images
$imgStmt = $db->prepare(
    'SELECT image_url, alt_text, sort_order FROM product_images WHERE product_id = ? ORDER BY sort_order ASC'
);
$imgStmt->execute([$product['id']]);
$product['gallery'] = $imgStmt->fetchAll();

// Reviews (latest 10)
$revStmt = $db->prepare(
    "SELECT r.id, r.rating, r.title, r.body, r.created_at,
            u.name AS reviewer_name, u.avatar AS reviewer_avatar
     FROM reviews r
     JOIN users u ON r.user_id = u.id
     WHERE r.product_id = ? AND r.is_approved = 1
     ORDER BY r.created_at DESC
     LIMIT 10"
);
$revStmt->execute([$product['id']]);
$product['reviews'] = $revStmt->fetchAll();

// Related products (same category, different product)
$relStmt = $db->prepare(
    "SELECT p.id, p.name, p.slug, p.price, p.discount_pct,
            p.primary_image, p.avg_rating, p.is_premium,
            b.name AS brand_name
     FROM products p
     LEFT JOIN brands b ON p.brand_id = b.id
     WHERE p.category_id = ? AND p.id != ? AND p.is_active = 1
     ORDER BY p.sold_count DESC
     LIMIT 6"
);
$relStmt->execute([$product['category_id'], $product['id']]);
$related = $relStmt->fetchAll();
foreach ($related as &$r) {
    $r['price']          = (float)$r['price'];
    $r['discount_pct']   = (float)$r['discount_pct'];
    $r['discounted_price'] = $r['discount_pct'] > 0
        ? round($r['price'] * (1 - $r['discount_pct'] / 100), 2)
        : $r['price'];
}
unset($r);
$product['related_products'] = $related;

sendSuccess($product);
