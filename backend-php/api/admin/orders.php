<?php
// ============================================================
// JOD SHOES STORE — Admin: Manage Orders
// GET  /api/admin/orders.php            — list all orders
// PUT  /api/admin/orders.php?id=N       — update order status
// ============================================================

require_once __DIR__ . '/../../config/helpers.php';

setCORSHeaders();
requireAdmin();

$db = getDB();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $pagination = getPaginationParams();
    $status     = sanitize($_GET['status'] ?? '');

    $where  = $status ? 'WHERE o.status = ?' : '';
    $params = $status ? [$status] : [];

    $countStmt = $db->prepare("SELECT COUNT(*) FROM orders o $where");
    $countStmt->execute($params);
    $total = (int)$countStmt->fetchColumn();

    $listParams = array_merge($params, [$pagination['limit'], $pagination['offset']]);
    $stmt = $db->prepare(
        "SELECT o.id, o.order_number, o.status, o.payment_method,
                o.payment_status, o.subtotal, o.shipping_amt, o.tax_amt, o.total, o.created_at,
                u.name AS customer_name, u.email AS customer_email,
                COALESCE(a.phone, u.phone) AS customer_phone,
                a.full_name AS delivery_name,
                a.phone AS delivery_phone,
                a.address_line1,
                a.address_line2,
                a.city,
                a.state,
                a.postal_code,
                a.country,
                a.label AS address_label,
                COUNT(oi.id) AS item_count
         FROM orders o
         JOIN users u ON o.user_id = u.id
         LEFT JOIN addresses a ON o.address_id = a.id
         LEFT JOIN order_items oi ON oi.order_id = o.id
         $where
         GROUP BY o.id
         ORDER BY o.created_at DESC
         LIMIT ? OFFSET ?"
    );
    $stmt->execute($listParams);
    $orders = $stmt->fetchAll();

    sendSuccess([
        'orders'     => $orders,
        'total'      => $total,
        'page'       => $pagination['page'],
        'totalPages' => (int)ceil($total / $pagination['limit']),
    ]);
}

if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $id   = isset($_GET['id']) ? (int)$_GET['id'] : 0;
    $body = getRequestBody();
    $newStatus = sanitize($body['status'] ?? '');

    $validStatuses = ['pending','confirmed','processing','shipped','delivered','cancelled'];
    if (!$id || !in_array($newStatus, $validStatuses, true)) {
        sendError('Valid order ID and status are required.', 422);
    }

    $extra = '';
    if ($newStatus === 'shipped') {
        $extra = ', shipped_at = NOW()';
    } elseif ($newStatus === 'delivered') {
        $extra = ', delivered_at = NOW(), payment_status = "paid"';
    }

    $db->prepare("UPDATE orders SET status = ? $extra WHERE id = ?")
       ->execute([$newStatus, $id]);

    sendSuccess(null, 'Order status updated to ' . $newStatus . '.');
}

sendError('Method not allowed.', 405);
