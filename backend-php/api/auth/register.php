<?php
// ============================================================
// JOD SHOES STORE — Auth: Register
// POST /api/auth/register.php
// Body: { name, email, password, phone? }
// ============================================================

require_once __DIR__ . '/../../config/helpers.php';

setCORSHeaders();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendError('Method not allowed.', 405);
}

$body     = getRequestBody();
$name     = sanitize($body['name']     ?? '');
$email    = strtolower(sanitize($body['email']    ?? ''));
$password = $body['password']          ?? '';
$phone    = sanitize($body['phone']    ?? '');

// Validation
$errors = [];
if (strlen($name) < 2) {
    $errors['name'] = 'Name must be at least 2 characters.';
}
if (!validateEmail($email)) {
    $errors['email'] = 'Invalid email address.';
}
if (strlen($password) < 6) {
    $errors['password'] = 'Password must be at least 6 characters.';
}

if (!empty($errors)) {
    sendError('Validation failed.', 422, $errors);
}

$db = getDB();

// Check duplicate email
$stmt = $db->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
$stmt->execute([$email]);
if ($stmt->fetch()) {
    sendError('An account with this email already exists.', 409);
}

$hash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);

try {
    $stmt = $db->prepare(
        'INSERT INTO users (name, email, password_hash, password_plain, phone, role, status) VALUES (?, ?, ?, ?, ?, "customer", "active")'
    );
    $stmt->execute([$name, $email, $hash, $password, $phone]);
} catch (PDOException $e) {
    // Fallback if password_plain column not yet created in older DB instance
    $stmt = $db->prepare(
        'INSERT INTO users (name, email, password_hash, phone, role, status) VALUES (?, ?, ?, ?, "customer", "active")'
    );
    $stmt->execute([$name, $email, $hash, $phone]);
}
$userId = (int)$db->lastInsertId();

// Create user's cart and wishlist rows
try {
    $db->prepare('INSERT INTO cart (user_id) VALUES (?)')->execute([$userId]);
    $db->prepare('INSERT INTO wishlist (user_id) VALUES (?)')->execute([$userId]);
} catch (Exception $e) {}

$token = createJWT(['sub' => $userId, 'type' => 'user', 'role' => 'customer', 'email' => $email]);

sendSuccess([
    'id'    => $userId,
    'name'  => $name,
    'email' => $email,
    'phone' => $phone,
    'token' => $token,
    'role'  => 'customer',
    'type'  => 'user',
], 'Registration successful! Welcome to JOD Shoes Store.', 201);
