<?php
// ============================================================
// JOD SHOES STORE — Products: List with Filters & Pagination
// GET /api/products/list.php
// Query params: category, brand, search, featured, trending,
//               new_arrival, best_seller, premium, min_price,
//               max_price, sort, page, limit
// ============================================================

require_once __DIR__ . '/../../config/helpers.php';

setCORSHeaders();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendError('Method not allowed.', 405);
}

$db         = getDB();
$pagination = getPaginationParams();

// Build dynamic WHERE
$conditions = ['p.is_active = 1'];
$params     = [];

if (!empty($_GET['category'])) {
    $conditions[] = 'c.slug = ?';
    $params[]     = sanitize($_GET['category']);
}

if (!empty($_GET['brand'])) {
    $conditions[] = 'b.slug = ?';
    $params[]     = sanitize($_GET['brand']);
}

if (!empty($_GET['search'])) {
    $search       = '%' . sanitize($_GET['search']) . '%';
    $conditions[] = '(p.name LIKE ? OR p.description LIKE ? OR b.name LIKE ? OR c.name LIKE ?)';
    $params       = array_merge($params, [$search, $search, $search, $search]);
}

if (!empty($_GET['featured']))    { $conditions[] = 'p.is_featured = 1'; }
if (!empty($_GET['trending']))    { $conditions[] = 'p.is_trending = 1'; }
if (!empty($_GET['new_arrival'])) { $conditions[] = 'p.is_new_arrival = 1'; }
if (!empty($_GET['best_seller'])) { $conditions[] = 'p.is_best_seller = 1'; }
if (!empty($_GET['premium']))     { $conditions[] = 'p.is_premium = 1'; }

if (!empty($_GET['min_price'])) {
    $conditions[] = 'p.price >= ?';
    $params[]     = (float)$_GET['min_price'];
}
if (!empty($_GET['max_price'])) {
    $conditions[] = 'p.price <= ?';
    $params[]     = (float)$_GET['max_price'];
}
if (!empty($_GET['rating'])) {
    $conditions[] = 'p.avg_rating >= ?';
    $params[]     = (float)$_GET['rating'];
}

$where = implode(' AND ', $conditions);

// Sort
$sortMap = [
    'price_asc'    => 'p.price ASC',
    'price_desc'   => 'p.price DESC',
    'rating'       => 'p.avg_rating DESC',
    'newest'       => 'p.created_at DESC',
    'popular'      => 'p.sold_count DESC',
    'discount'     => 'p.discount_pct DESC',
];
$sortKey  = sanitize($_GET['sort'] ?? 'newest');
$orderBy  = $sortMap[$sortKey] ?? 'p.created_at DESC';

// Count total
$countStmt = $db->prepare(
    "SELECT COUNT(*) FROM products p
     LEFT JOIN categories c ON p.category_id = c.id
     LEFT JOIN brands     b ON p.brand_id    = b.id
     WHERE $where"
);
$countStmt->execute($params);
$total = (int)$countStmt->fetchColumn();

// Fetch products
$listParams   = array_merge($params, [$pagination['limit'], $pagination['offset']]);
$listStmt = $db->prepare(
    "SELECT
        p.id, p.name, p.slug, p.price, p.discount_pct,
        p.stock_qty, p.sizes, p.colors, p.primary_image,
        p.is_featured, p.is_trending, p.is_new_arrival,
        p.is_best_seller, p.is_premium,
        p.avg_rating, p.review_count, p.sold_count,
        p.created_at,
        c.name  AS category_name, c.slug AS category_slug,
        b.name  AS brand_name,    b.slug AS brand_slug
     FROM products p
     LEFT JOIN categories c ON p.category_id = c.id
     LEFT JOIN brands     b ON p.brand_id    = b.id
     WHERE $where
     ORDER BY $orderBy
     LIMIT ? OFFSET ?"
);
$listStmt->execute($listParams);
$products = $listStmt->fetchAll();

// Decode JSON fields
foreach ($products as &$p) {
    $p['sizes']  = json_decode($p['sizes']  ?? '[]', true);
    $p['colors'] = json_decode($p['colors'] ?? '[]', true);
    $p['price']           = (float)$p['price'];
    $p['discount_pct']    = (float)$p['discount_pct'];
    $p['avg_rating']      = (float)$p['avg_rating'];
    $p['discounted_price'] = $p['discount_pct'] > 0
        ? round($p['price'] * (1 - $p['discount_pct'] / 100), 2)
        : $p['price'];
}
unset($p);

sendSuccess([
    'products'   => $products,
    'total'      => $total,
    'page'       => $pagination['page'],
    'limit'      => $pagination['limit'],
    'totalPages' => (int)ceil($total / $pagination['limit']),
]);
