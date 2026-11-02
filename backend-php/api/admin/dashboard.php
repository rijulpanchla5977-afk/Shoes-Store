<?php
// ============================================================
// JOD SHOES STORE — Admin Dashboard Stats
// GET /api/admin/dashboard.php   (Admin only)
// ============================================================

require_once __DIR__ . '/../../config/helpers.php';

setCORSHeaders();
requireAdmin();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendError('Method not allowed.', 405);
}

$db = getDB();

// ── Counts ────────────────────────────────────────────────
$totalProducts = (int)$db->query('SELECT COUNT(*) FROM products WHERE is_active = 1')->fetchColumn();
$totalUsers    = (int)$db->query('SELECT COUNT(*) FROM users WHERE is_active = 1')->fetchColumn();
$totalOrders   = (int)$db->query('SELECT COUNT(*) FROM orders')->fetchColumn();
$pendingOrders = (int)$db->query("SELECT COUNT(*) FROM orders WHERE status = 'pending'")->fetchColumn();
$totalSales    = (float)$db->query("SELECT COALESCE(SUM(total),0) FROM orders WHERE status != 'cancelled'")->fetchColumn();
$lowStock      = (int)$db->query('SELECT COUNT(*) FROM products WHERE stock_qty <= 5 AND is_active = 1')->fetchColumn();

// ── Recent Orders ─────────────────────────────────────────
$recentOrders = $db->query(
    "SELECT o.id, o.order_number, o.status, o.total, o.created_at,
            u.name AS customer_name, u.email AS customer_email
     FROM orders o
     JOIN users u ON o.user_id = u.id
     ORDER BY o.created_at DESC
     LIMIT 10"
)->fetchAll();

// ── Sales by Month (last 6 months) ───────────────────────
$salesByMonth = $db->query(
    "SELECT DATE_FORMAT(created_at, '%Y-%m') AS month,
            SUM(total) AS revenue,
            COUNT(*) AS orders
     FROM orders
     WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
       AND status != 'cancelled'
     GROUP BY DATE_FORMAT(created_at, '%Y-%m')
     ORDER BY month ASC"
)->fetchAll();

// ── Top Products ──────────────────────────────────────────
$topProducts = $db->query(
    "SELECT p.id, p.name, p.primary_image, p.sold_count, p.stock_qty, p.price,
            c.name AS category, b.name AS brand
     FROM products p
     LEFT JOIN categories c ON p.category_id = c.id
     LEFT JOIN brands     b ON p.brand_id    = b.id
     WHERE p.is_active = 1
     ORDER BY p.sold_count DESC
     LIMIT 5"
)->fetchAll();

// ── Low Stock Products ────────────────────────────────────
$lowStockProducts = $db->query(
    "SELECT p.id, p.name, p.stock_qty, p.primary_image,
            c.name AS category, b.name AS brand
     FROM products p
     LEFT JOIN categories c ON p.category_id = c.id
     LEFT JOIN brands     b ON p.brand_id    = b.id
     WHERE p.stock_qty <= 5 AND p.is_active = 1
     ORDER BY p.stock_qty ASC
     LIMIT 10"
)->fetchAll();

// ── Orders by Status ─────────────────────────────────────
$ordersByStatus = $db->query(
    "SELECT status, COUNT(*) AS count FROM orders GROUP BY status"
)->fetchAll();

sendSuccess([
    'stats' => [
        'total_products' => $totalProducts,
        'total_users'    => $totalUsers,
        'total_orders'   => $totalOrders,
        'pending_orders' => $pendingOrders,
        'total_sales'    => round($totalSales, 2),
        'low_stock'      => $lowStock,
    ],
    'recent_orders'       => $recentOrders,
    'sales_by_month'      => $salesByMonth,
    'top_products'        => $topProducts,
    'low_stock_products'  => $lowStockProducts,
    'orders_by_status'    => $ordersByStatus,
]);
