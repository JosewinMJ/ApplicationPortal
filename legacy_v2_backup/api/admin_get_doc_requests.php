<?php
// api/admin_get_doc_requests.php
require_once '../db.php';
require_once '../auth_helper.php';

requireAdmin();

$email = $_GET['email'] ?? null;
if (!$email) sendError('Email required', 400);

try {
    $stmt = $pdo->prepare("SELECT id, application_id, doc_name, status, file_data, file_name, requested_at, uploaded_at FROM DOC_REQUESTS WHERE applicant_email = ? ORDER BY requested_at DESC");
    $stmt->execute([$email]);
    $rows = $stmt->fetchAll();

    // Check APPLICATIONS for initial CV
    $stmt = $pdo->prepare("SELECT id, documents_json, applied_date FROM APPLICATIONS WHERE email = ? AND documents_json IS NOT NULL");
    $stmt->execute([$email]);
    $initialRes = $stmt->fetchAll();

    foreach ($initialRes as $appRow) {
        $docs = json_decode($appRow['documents_json'], true);
        if ($docs && isset($docs['cv'])) {
            array_unshift($rows, [
                'id' => 'init-' . $appRow['id'],
                'application_id' => $appRow['id'],
                'doc_name' => 'Resume (Initial)',
                'status' => 'Uploaded',
                'file_data' => $docs['cv']['data'],
                'file_name' => $docs['cv']['name'],
                'requested_at' => $appRow['applied_date'],
                'uploaded_at' => $appRow['applied_date']
            ]);
        }
    }

    sendJSON($rows);
} catch (Exception $e) {
    sendError($e->getMessage());
}
?>
