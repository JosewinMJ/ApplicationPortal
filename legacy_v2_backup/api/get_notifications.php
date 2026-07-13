<?php
// api/get_notifications.php
require_once '../db.php';
require_once '../auth_helper.php';

$email = $_GET['email'] ?? null;
if (!$email) {
    sendError('Email is required', 400);
}

try {
    $stmt = $pdo->prepare("SELECT * FROM NOTIFICATIONS WHERE LOWER(applicant_email) = LOWER(?) ORDER BY created_at DESC");
    $stmt->execute([$email]);
    $notifications = $stmt->fetchAll();
    sendJSON($notifications);
} catch (Exception $e) {
    sendError('Notifications error: ' . $e->getMessage());
}
?>
