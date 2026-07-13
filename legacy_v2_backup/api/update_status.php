<?php
// api/update_status.php
require_once '../db.php';
require_once '../auth_helper.php';
require_once '../email_helper.php';

requireAdmin();

$data = json_decode(file_get_contents('php://input'), true);
$id = $data['id'] ?? null;
$status = $data['status'] ?? null;

if (!$id || !$status) {
    sendError('ID and Status are required', 400);
}

try {
    $pdo->beginTransaction();

    // Get old status and applicant details
    $stmt = $pdo->prepare("SELECT status, email, name FROM APPLICATIONS WHERE id = ?");
    $stmt->execute([$id]);
    $app = $stmt->fetch();

    if (!$app) {
        sendError('Application not found', 404);
    }

    $oldStatus = $app['status'] ?: 'Pending';

    // Update status
    $stmt = $pdo->prepare("UPDATE APPLICATIONS SET status = ? WHERE id = ?");
    $stmt->execute([$status, $id]);

    // Log history
    $stmt = $pdo->prepare("INSERT INTO STATUS_HISTORY (application_id, applicant_email, old_status, new_status, changed_by, changed_at) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->execute([$id, $app['email'], $oldStatus, $status, 'admin', date('c')]);

    $pdo->commit();

    // Notifications
    $statusMessages = [
        'Accepted' => ['title' => '🎉 Application Accepted', 'msg' => "Congratulations {$app['name']}! Your application has been accepted. Our team will be in touch regarding next steps.", 'type' => 'success'],
        'Rejected' => ['title' => '❌ Application Update', 'msg' => "Dear {$app['name']}, after careful review, we regret to inform you that your application was not successful at this time.", 'type' => 'error'],
        'Pending' => ['title' => '📋 Application Under Review', 'msg' => "Dear {$app['name']}, your application is currently under review.", 'type' => 'info'],
    ];

    if (isset($statusMessages[$status])) {
        $notif = $statusMessages[$status];
        insertNotification($pdo, $app['email'], $notif['title'], $notif['msg'], $notif['type']);
        sendStatusUpdate($app['email'], $app['name'], $status);
    }

    sendJSON(['message' => 'Updated']);

} catch (Exception $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    sendError('Update status error: ' . $e->getMessage());
}
?>
