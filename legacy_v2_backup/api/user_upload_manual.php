<?php
// api/user_upload_manual.php
require_once '../db.php';
require_once '../auth_helper.php';

$data = json_decode(file_get_contents('php://input'), true);
$email = $data['email'] ?? null;
$docName = $data['doc_name'] ?? null;
$fileData = $data['file_data'] ?? null;
$fileName = $data['file_name'] ?? null;

if (!$email || !$docName || !$fileData) sendError('Missing fields', 400);

try {
    // Check for application
    $stmt = $pdo->prepare("SELECT id FROM APPLICATIONS WHERE email = ? ORDER BY id DESC LIMIT 1");
    $stmt->execute([$email]);
    $app = $stmt->fetch();
    $appId = $app ? $app['id'] : null;

    $now = date('c');
    $stmt = $pdo->prepare("INSERT INTO DOC_REQUESTS (application_id, applicant_email, doc_name, status, file_data, file_name, requested_at, uploaded_at) VALUES (?, ?, ?, 'Uploaded', ?, ?, ?, ?)");
    $stmt->execute([$appId, $email, $docName, $fileData, $fileName, $now, $now]);

    sendJSON(['success' => true, 'message' => 'Document uploaded successfully']);
} catch (Exception $e) {
    sendError($e->getMessage());
}
?>
