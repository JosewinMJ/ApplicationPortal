<?php
// api/save_admin_notes.php
require_once '../db.php';
require_once '../auth_helper.php';

requireAdmin();

$data = json_decode(file_get_contents('php://input'), true);
$appId = $data['application_id'] ?? null;
$notes = $data['notes'] ?? '';

if (!$appId) sendError('App ID required', 400);

try {
    $stmt = $pdo->prepare("SELECT id FROM ADMIN_NOTES WHERE application_id = ?");
    $stmt->execute([$appId]);
    if ($stmt->fetch()) {
        $stmt = $pdo->prepare("UPDATE ADMIN_NOTES SET notes = ?, updated_at = ?, updated_by = ? WHERE application_id = ?");
        $stmt->execute([$notes, date('c'), $_SESSION['email'], $appId]);
    } else {
        $stmt = $pdo->prepare("INSERT INTO ADMIN_NOTES (application_id, notes, updated_at, updated_by) VALUES (?, ?, ?, ?)");
        $stmt->execute([$appId, $notes, date('c'), $_SESSION['email']]);
    }
    sendJSON(['message' => 'Notes saved.']);
} catch (Exception $e) {
    sendError($e->getMessage());
}
?>
