<?php
// api/admin_check.php
require_once '../auth_helper.php';

if (isset($_SESSION['role']) && $_SESSION['role'] === 'admin') {
    sendJSON(['valid' => true]);
} else {
    sendError('Invalid session', 401);
}
?>
