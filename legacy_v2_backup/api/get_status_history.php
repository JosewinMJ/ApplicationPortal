<?php
// api/get_status_history.php
require_once '../db.php';
require_once '../auth_helper.php';

requireAdmin();

$appId = $_GET['appId'] ?? null;
if (!$appId) sendError('App ID required', 400);

try {
    $stmt = $pdo->prepare("SELECT * FROM STATUS_HISTORY WHERE application_id = ? ORDER BY changed_at DESC");
    $stmt->execute([$appId]);
    sendJSON($stmt->fetchAll());
} catch (Exception $e) {
    sendError($e->getMessage());
}
?>
