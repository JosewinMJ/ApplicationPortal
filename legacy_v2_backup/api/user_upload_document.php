<?php
// api/user_upload_document.php
require_once '../db.php';
require_once '../auth_helper.php';

$data = json_decode(file_get_contents('php://input'), true);
$requestId = $data['request_id'] ?? null;
$fileData = $data['file_data'] ?? null;
$fileName = $data['file_name'] ?? null;

if (!$requestId || !$fileData || !$fileName) sendError('Missing fields', 400);

try {
    $stmt = $pdo->prepare("UPDATE DOC_REQUESTS SET file_data = ?, file_name = ?, status = 'Uploaded', uploaded_at = ? WHERE id = ?");
    $stmt->execute([$fileData, $fileName, date('c'), $requestId]);
    sendJSON(['success' => true, 'message' => 'Document uploaded']);
} catch (Exception $e) {
    sendError($e->getMessage());
}
?>
