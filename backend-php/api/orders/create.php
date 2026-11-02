<?php
// ============================================================
// JOD SHOES STORE — Orders: Create
// POST /api/orders/create.php   (Auth required)
// ============================================================

require_once __DIR__ . '/../../config/helpers.php';

setCORSHeaders();
$auth   = requireAuth();
$userId = (int)$auth['sub'];

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendError('Method not allowed.', 405);
}

$db   = getDB();
$body = getRequestBody();

// ---- Validate items ----
$items = $body['items'] ?? [];
if (empty($items) || !is_array($items)) {
    sendError('Order must contain at least one item.', 422);
}

// ---- Address: create inline or use existing ----
$addressId = null;
if (!empty($body['address_id'])) {
    $addressId = (int)$body['address_id'];
} elseif (!empty($body['address'])) {
    $a = $body['address'];
    $errors = [];
    if (empty($a['full_name']))     $errors[] = 'full_name required';
    if (empty($a['phone']))         $errors[] = 'phone required';
    if (empty($a['address_line1'])) $errors[] = 'address_line1 required';
    if (empty($a['city']))          $errors[] = 'city required';
    if (empty($a['state']))         $errors[] = 'state required';
    if (empty($a['postal_code']))   $errors[] = 'postal_code required';
    if (!empty($errors)) {
        sendError('Address validation failed.', 422, $errors);
    }

    $addrStmt = $db->prepare(
        "INSERT INTO addresses (user_id, label, full_name, phone, address_line1,
          address_line2, city, state, postal_code, country)
         VALUES (?,?,?,?,?,?,?,?,?,?)"
    );
    $addrStmt->execute([
        $userId,
        sanitize($a['label'] ?? 'Home'),
        sanitize($a['full_name']),
        sanitize($a['phone']),
        sanitize($a['address_line1']),
        sanitize($a['address_line2'] ?? ''),
        sanitize($a['city']),
        sanitize($a['state']),
        sanitize($a['postal_code']),
        sanitize($a['country'] ?? 'India'),
    ]);
    $addressId = (int)$db->lastInsertId();
}

// ---- Calculate totals ----
$subtotal = 0;
$lineItems = [];

foreach ($items as $item) {
    $productId = (int)($item['product_id'] ?? 0);
    if (!$productId) continue;

    $prodRow = $db->prepare(
        'SELECT id, name, primary_image, price, discount_pct, stock_qty FROM products WHERE id = ? AND is_active = 1'
    );
    $prodRow->execute([$productId]);
    $prod = $prodRow->fetch();

    if (!$prod) continue;

    $qty   = max(1, (int)($item['quantity'] ?? 1));
    $disc  = (float)$prod['discount_pct'];
    $price = (float)$prod['price'];
    $effPrice = $disc > 0 ? round($price * (1 - $disc / 100), 2) : $price;
    $lineTotal = round($effPrice * $qty, 2);
    $subtotal += $lineTotal;

    $lineItems[] = [
        'product_id'   => $productId,
        'product_name' => $prod['name'],
        'image_url'    => $prod['primary_image'],
        'size'         => sanitize($item['size'] ?? 'OS'),
        'color'        => sanitize($item['color'] ?? ''),
        'quantity'     => $qty,
        'unit_price'   => $price,
        'discount_pct' => $disc,
        'total_price'  => $lineTotal,
    ];
}

if (empty($lineItems)) {
    sendError('No valid products in order.', 422);
}

// Apply coupon
$couponCode   = sanitize($body['coupon_code'] ?? '');
$discountAmt  = 0;
if ($couponCode) {
    $cpnStmt = $db->prepare(
        "SELECT * FROM coupons WHERE code = ? AND is_active = 1
         AND (expires_at IS NULL OR expires_at >= CURDATE())
         AND (usage_limit IS NULL OR used_count < usage_limit)
         LIMIT 1"
    );
    $cpnStmt->execute([$couponCode]);
    $coupon = $cpnStmt->fetch();

    if ($coupon && $subtotal >= (float)$coupon['min_order_amt']) {
        if ($coupon['discount_type'] === 'percent') {
            $discountAmt = round($subtotal * $coupon['discount_value'] / 100, 2);
            if ($coupon['max_discount']) {
                $discountAmt = min($discountAmt, (float)$coupon['max_discount']);
            }
        } else {
            $discountAmt = min((float)$coupon['discount_value'], $subtotal);
        }
        // Increment usage
        $db->prepare('UPDATE coupons SET used_count = used_count + 1 WHERE id = ?')
           ->execute([$coupon['id']]);
    }
}

$shippingAmt = ($subtotal - $discountAmt) >= 999 ? 0 : 99;
$taxAmt      = round(($subtotal - $discountAmt) * 0.05, 2); // 5% GST
$total       = round($subtotal - $discountAmt + $shippingAmt + $taxAmt, 2);

$orderNumber = 'JOD-' . strtoupper(uniqid());

// ---- Insert order ----
$db->beginTransaction();
try {
    $ordStmt = $db->prepare(
        "INSERT INTO orders (order_number, user_id, address_id, payment_method,
          subtotal, discount_amt, shipping_amt, tax_amt, total, coupon_code, notes)
         VALUES (?,?,?,?,?,?,?,?,?,?,?)"
    );
    $ordStmt->execute([
        $orderNumber,
        $userId,
        $addressId,
        sanitize($body['payment_method'] ?? 'cod'),
        $subtotal,
        $discountAmt,
        $shippingAmt,
        $taxAmt,
        $total,
        $couponCode ?: null,
        sanitize($body['notes'] ?? ''),
    ]);
    $orderId = (int)$db->lastInsertId();

    $itemStmt = $db->prepare(
        "INSERT INTO order_items (order_id, product_id, product_name, image_url,
          size, color, quantity, unit_price, discount_pct, total_price)
         VALUES (?,?,?,?,?,?,?,?,?,?)"
    );
    foreach ($lineItems as $li) {
        $itemStmt->execute([
            $orderId, $li['product_id'], $li['product_name'], $li['image_url'],
            $li['size'], $li['color'], $li['quantity'],
            $li['unit_price'], $li['discount_pct'], $li['total_price'],
        ]);
        // Decrease stock
        $db->prepare('UPDATE products SET stock_qty = stock_qty - ?, sold_count = sold_count + ? WHERE id = ?')
           ->execute([$li['quantity'], $li['quantity'], $li['product_id']]);
    }

    // Clear user's cart after placing order
    $cartIdRow = $db->prepare('SELECT id FROM cart WHERE user_id = ?');
    $cartIdRow->execute([$userId]);
    $cartRow = $cartIdRow->fetch();
    if ($cartRow) {
        $db->prepare('DELETE FROM cart_items WHERE cart_id = ?')->execute([$cartRow['id']]);
    }

    $db->commit();
} catch (Exception $e) {
    $db->rollBack();
    sendError('Failed to place order. Please try again.', 500);
}

sendSuccess([
    'order_id'     => $orderId,
    'order_number' => $orderNumber,
    'total'        => $total,
    'status'       => 'pending',
], 'Order placed successfully! Your order number is ' . $orderNumber, 201);
