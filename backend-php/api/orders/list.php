<?php
// ============================================================
// JOD SHOES STORE — Orders: List user's orders
// GET /api/orders/list.php   (Auth required)
// ============================================================

require_once __DIR__ . '/../../config/helpers.php';

setCORSHeaders();
$auth   = requireAuth();
$userId = (int)$auth['sub'];

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendError('Method not allowed.', 405);
}

$db         = getDB();
$pagination = getPaginationParams();

$total = (int)$db->prepare('SELECT COUNT(*) FROM orders WHERE user_id = ?')
                 ->execute([$userId]) ? 0 : 0;

$countStmt = $db->prepare('SELECT COUNT(*) FROM orders WHERE user_id = ?');
$countStmt->execute([$userId]);
$total = (int)$countStmt->fetchColumn();

$stmt = $db->prepare(
    "SELECT o.id, o.order_number, o.status, o.payment_method,
            o.payment_status, o.subtotal, o.discount_amt,
            o.shipping_amt, o.tax_amt, o.total, o.created_at,
            COUNT(oi.id) AS item_count
     FROM orders o
     LEFT JOIN order_items oi ON oi.order_id = o.id
     WHERE o.user_id = ?
     GROUP BY o.id
     ORDER BY o.created_at DESC
     LIMIT ? OFFSET ?"
);
$stmt->execute([$userId, $pagination['limit'], $pagination['offset']]);
$orders = $stmt->fetchAll();

foreach ($orders as &$o) {
    $o['subtotal']     = (float)$o['subtotal'];
    $o['discount_amt'] = (float)$o['discount_amt'];
    $o['shipping_amt'] = (float)$o['shipping_amt'];
    $o['tax_amt']      = (float)$o['tax_amt'];
    $o['total']        = (float)$o['total'];
}
unset($o);

sendSuccess([
    'orders'     => $orders,
    'total'      => $total,
    'page'       => $pagination['page'],
    'totalPages' => (int)ceil($total / $pagination['limit']),
]);
