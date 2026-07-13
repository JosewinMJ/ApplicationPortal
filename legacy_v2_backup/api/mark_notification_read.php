<?php
// api/mark_notification_read.php
require_once '../db.php';
require_once '../auth_helper.php';

$data = json_decode(file_get_contents('php://input'), true);
$id = $data['id'] ?? null;

if (!$id) {
    sendError('ID is required', 400);
}

try {
    $stmt = $pdo->prepare("UPDATE NOTIFICATIONS SET is_read = 1 WHERE id = ?");
    $stmt->execute([$id]);
    sendJSON(['message' => 'Marked as read']);
} catch (Exception $e) {
    sendError('Mark read error: ' . $e->getMessage());
}
?>
