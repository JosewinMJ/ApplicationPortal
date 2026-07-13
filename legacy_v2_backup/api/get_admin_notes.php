<?php
// api/get_admin_notes.php
require_once '../db.php';
require_once '../auth_helper.php';

requireAdmin();

$appId = $_GET['appId'] ?? null;
if (!$appId) sendError('App ID required', 400);

try {
    $stmt = $pdo->prepare("SELECT notes, updated_at, updated_by FROM ADMIN_NOTES WHERE application_id = ?");
    $stmt->execute([$appId]);
    $res = $stmt->fetch();
    sendJSON($res ?: ['notes' => '', 'updated_at' => null]);
} catch (Exception $e) {
    sendError($e->getMessage());
}
?>
