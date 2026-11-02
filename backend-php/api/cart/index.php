<?php
// ============================================================
// JOD SHOES STORE — Cart API (GET / POST / PUT / DELETE)
// /api/cart/index.php   (Auth required)
//
// GET    → get user's cart items
// POST   → add item  { product_id, size, color?, quantity? }
// PUT    → update qty { product_id, size, color?, quantity }
// DELETE → remove item { product_id, size, color? }
// ============================================================

require_once __DIR__ . '/../../config/helpers.php';

setCORSHeaders();
$auth   = requireAuth();
$userId = (int)$auth['sub'];
$db     = getDB();

// Ensure cart row exists
$cartRow = $db->prepare('SELECT id FROM cart WHERE user_id = ?');
$cartRow->execute([$userId]);
$cart = $cartRow->fetch();
if (!$cart) {
    $db->prepare('INSERT INTO cart (user_id) VALUES (?)')->execute([$userId]);
    $cartRow->execute([$userId]);
    $cart = $cartRow->fetch();
}
$cartId = (int)$cart['id'];

// ── GET ────────────────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $db->prepare(
        "SELECT ci.id, ci.quantity, ci.size, ci.color,
                p.id AS product_id, p.name, p.slug, p.price,
                p.discount_pct, p.primary_image, p.stock_qty,
                b.name AS brand_name
         FROM cart_items ci
         JOIN products p ON ci.product_id = p.id
         LEFT JOIN brands b ON p.brand_id = b.id
         WHERE ci.cart_id = ?
         ORDER BY ci.created_at DESC"
    );
    $stmt->execute([$cartId]);
    $items = $stmt->fetchAll();

    $subtotal = 0;
    foreach ($items as &$item) {
        $item['price']          = (float)$item['price'];
        $item['discount_pct']   = (float)$item['discount_pct'];
        $item['discounted_price'] = $item['discount_pct'] > 0
            ? round($item['price'] * (1 - $item['discount_pct'] / 100), 2)
            : $item['price'];
        $subtotal += $item['discounted_price'] * (int)$item['quantity'];
    }
    unset($item);

    sendSuccess([
        'items'    => $items,
        'count'    => count($items),
        'subtotal' => round($subtotal, 2),
    ]);
}

// ── POST (add) ─────────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $body       = getRequestBody();
    $productId  = (int)($body['product_id'] ?? 0);
    $size       = sanitize($body['size']     ?? '');
    $color      = sanitize($body['color']    ?? '');
    $qty        = max(1, (int)($body['quantity'] ?? 1));

    if (!$productId || !$size) {
        sendError('product_id and size are required.', 422);
    }

    // Verify product exists and has stock
    $prodCheck = $db->prepare('SELECT id, stock_qty FROM products WHERE id = ? AND is_active = 1');
    $prodCheck->execute([$productId]);
    $prod = $prodCheck->fetch();
    if (!$prod) {
        sendError('Product not found.', 404);
    }
    if ($prod['stock_qty'] < 1) {
        sendError('Product is out of stock.', 409);
    }

    // Upsert
    $upsert = $db->prepare(
        "INSERT INTO cart_items (cart_id, product_id, size, color, quantity)
         VALUES (?,?,?,?,?)
         ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)"
    );
    $upsert->execute([$cartId, $productId, $size, $color, $qty]);

    sendSuccess(null, 'Item added to cart.', 201);
}

// ── PUT (update qty) ───────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $body      = getRequestBody();
    $productId = (int)($body['product_id'] ?? 0);
    $size      = sanitize($body['size']    ?? '');
    $color     = sanitize($body['color']   ?? '');
    $qty       = (int)($body['quantity']   ?? 0);

    if (!$productId || !$size) {
        sendError('product_id and size are required.', 422);
    }

    if ($qty <= 0) {
        // Remove
        $db->prepare(
            'DELETE FROM cart_items WHERE cart_id = ? AND product_id = ? AND size = ?'
        )->execute([$cartId, $productId, $size]);
        sendSuccess(null, 'Item removed from cart.');
    }

    $db->prepare(
        'UPDATE cart_items SET quantity = ? WHERE cart_id = ? AND product_id = ? AND size = ?'
    )->execute([$qty, $cartId, $productId, $size]);

    sendSuccess(null, 'Cart updated.');
}

// ── DELETE (remove) ────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $body      = getRequestBody();
    $productId = (int)($body['product_id'] ?? 0);
    $size      = sanitize($body['size']    ?? '');

    if (!$productId || !$size) {
        sendError('product_id and size are required.', 422);
    }

    $db->prepare(
        'DELETE FROM cart_items WHERE cart_id = ? AND product_id = ? AND size = ?'
    )->execute([$cartId, $productId, $size]);

    sendSuccess(null, 'Item removed from cart.');
}

sendError('Method not allowed.', 405);
