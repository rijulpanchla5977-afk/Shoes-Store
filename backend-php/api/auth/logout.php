<?php
// ============================================================
// JOD SHOES STORE — Auth: Logout
// POST /api/auth/logout.php
// ============================================================

require_once __DIR__ . '/../../config/helpers.php';

setCORSHeaders();

sendSuccess(null, 'Logged out successfully.');
