<?php
// api/delete_applicant.php
require_once '../db.php';
require_once '../auth_helper.php';

requireAdmin();

$data = json_decode(file_get_contents('php://input'), true);
$id = $data['id'] ?? null;

if (!$id) {
    sendError('ID is required', 400);
}

try {
    $stmt = $pdo->prepare("DELETE FROM APPLICATIONS WHERE id = ?");
    $stmt->execute([$id]);
    sendJSON(['message' => 'Deleted']);
} catch (Exception $e) {
    sendError('Delete error: ' . $e->getMessage());
}
?>
