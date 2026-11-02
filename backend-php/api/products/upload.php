<?php
// ============================================================
// JOD SHOES STORE — Admin: Upload Product Image
// POST /api/products/upload.php   (multipart/form-data, Admin only)
// Form field: image (file)
// ============================================================

require_once __DIR__ . '/../../config/helpers.php';

setCORSHeaders();
requireAdmin();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendError('Method not allowed.', 405);
}

if (empty($_FILES['image'])) {
    sendError('No image file uploaded.', 422);
}

$file      = $_FILES['image'];
$allowed   = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
$mimeType  = mime_content_type($file['tmp_name']);

if (!in_array($mimeType, $allowed, true)) {
    sendError('Only JPEG, PNG, and WebP images are allowed.', 415);
}

if ($file['size'] > MAX_FILE_SIZE) {
    sendError('Image must be smaller than 5 MB.', 413);
}

// Ensure upload directory exists
if (!is_dir(UPLOAD_DIR)) {
    mkdir(UPLOAD_DIR, 0755, true);
}

$ext      = pathinfo($file['name'], PATHINFO_EXTENSION);
$filename = uniqid('product_', true) . '.' . strtolower($ext ?: 'jpg');
$dest     = UPLOAD_DIR . $filename;

if (!move_uploaded_file($file['tmp_name'], $dest)) {
    sendError('Failed to save the uploaded file.', 500);
}

$url = UPLOAD_URL . $filename;

sendSuccess([
    'filename' => $filename,
    'url'      => $url,
], 'Image uploaded successfully.', 201);
