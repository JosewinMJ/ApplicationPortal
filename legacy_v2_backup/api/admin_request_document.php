<?php
// api/admin_request_document.php
require_once '../db.php';
require_once '../auth_helper.php';

requireAdmin();

$data = json_decode(file_get_contents('php://input'), true);
$email = $data['email'] ?? null;
$appId = $data['application_id'] ?? null;
$docName = $data['doc_name'] ?? null;
$isUpdate = $data['is_update'] ?? false;

if (!$email || !$docName) sendError('Email and document name required', 400);

try {
    $stmt = $pdo->prepare("INSERT INTO DOC_REQUESTS (application_id, applicant_email, doc_name, status, requested_at) VALUES (?, ?, ?, 'Requested', ?)");
    $stmt->execute([$appId, $email, $docName, date('c')]);

    // Insert notification using helper
    $title = $isUpdate ? 'Update Required' : 'Document Required';
    $message = $isUpdate ? "Please upload an updated version of: $docName" : "Please upload: $docName";
    
    insertNotification($pdo, $email, $title, $message, 'doc_request');

    sendJSON(['message' => "Document \"$docName\" requested successfully"]);
} catch (Exception $e) {
    sendError($e->getMessage());
}
?>
