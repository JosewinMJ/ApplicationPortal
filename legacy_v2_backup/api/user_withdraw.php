<?php
// api/user_withdraw.php
require_once '../db.php';
require_once '../auth_helper.php';

$data = json_decode(file_get_contents('php://input'), true);
$appId = $data['application_id'] ?? null;
$email = $data['email'] ?? null;

if (!$appId || !$email) sendError('Missing fields', 400);

try {
    $stmt = $pdo->prepare("SELECT status FROM APPLICATIONS WHERE id = ? AND email = ?");
    $stmt->execute([$appId, $email]);
    $row = $stmt->fetch();
    if (!$row) sendError('Application not found', 404);

    $oldStatus = $row['status'];

    $stmt = $pdo->prepare("UPDATE APPLICATIONS SET status = 'Withdrawn' WHERE id = ? AND email = ?");
    $stmt->execute([$appId, $email]);

    $stmt = $pdo->prepare("INSERT INTO STATUS_HISTORY (application_id, applicant_email, old_status, new_status, changed_by, changed_at) VALUES (?, ?, ?, 'Withdrawn', 'user', ?)");
    $stmt->execute([$appId, $email, $oldStatus, date('c')]);

    sendJSON(['message' => 'Application withdrawn successfully']);
} catch (Exception $e) {
    sendError($e->getMessage());
}
?>
