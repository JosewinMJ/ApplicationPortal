<?php
// api/user_get_doc_requests.php
require_once '../db.php';
require_once '../auth_helper.php';

$email = $_GET['email'] ?? null;
if (!$email) sendError('Email required', 400);

try {
    $stmt = $pdo->prepare("SELECT id, application_id, doc_name, status, file_name, requested_at, uploaded_at FROM DOC_REQUESTS WHERE LOWER(applicant_email) = LOWER(?) ORDER BY requested_at DESC");
    $stmt->execute([$email]);
    sendJSON($stmt->fetchAll());
} catch (Exception $e) {
    sendError($e->getMessage());
}
?>
