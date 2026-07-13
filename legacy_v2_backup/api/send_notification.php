<?php
// api/send_notification.php
require_once '../db.php';
require_once '../auth_helper.php';

requireAdmin();

$data = json_decode(file_get_contents('php://input'), true);
$email = $data['email'] ?? null;
$title = $data['title'] ?? '';
$message = $data['message'] ?? '';
$type = $data['type'] ?? 'info';

if (!$email || !$title || !$message) {
    sendError('Email, Title, and Message are required', 400);
}

try {
    insertNotification($pdo, $email, $title, $message, $type);
    sendJSON(['message' => 'Notification sent']);
} catch (Exception $e) {
    sendError('Send notification error: ' . $e->getMessage());
}
?>
