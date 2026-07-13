<?php
// api/submit.php
require_once '../db.php';
require_once '../auth_helper.php';
require_once '../email_helper.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendError('Method not allowed', 405);
}

$data = json_decode(file_get_contents('php://input'), true);

try {
    $email = $data['email'];
    $name = $data['name'];
    $role = $data['role'];

    // 1. Check for active application for SAME role
    $stmt = $pdo->prepare("SELECT id FROM APPLICATIONS 
                           WHERE (LOWER(email) = LOWER(?) OR LOWER(name) = LOWER(?)) 
                           AND LOWER(role) = LOWER(?)
                           AND status NOT IN ('Rejected', 'Withdrawn')");
    $stmt->execute([$email, $name, $role]);
    if ($stmt->fetch()) {
        sendError("You already have an active application in progress for the $role position.", 400);
    }

    // 2. Check for rejection within 30 days
    $thirtyDaysAgo = date('c', strtotime('-30 days'));
    $stmt = $pdo->prepare("SELECT h.changed_at FROM STATUS_HISTORY h
                           JOIN APPLICATIONS a ON h.application_id = a.id
                           WHERE (LOWER(a.email) = LOWER(?) OR LOWER(a.name) = LOWER(?))
                           AND LOWER(a.role) = LOWER(?)
                           AND h.new_status = 'Rejected'
                           ORDER BY h.changed_at DESC LIMIT 1");
    $stmt->execute([$email, $name, $role]);
    $lastReject = $stmt->fetch();

    if ($lastReject) {
        if ($lastReject['changed_at'] > $thirtyDaysAgo) {
            $rejectTime = strtotime($lastReject['changed_at']);
            $nextAllowed = $rejectTime + (30 * 24 * 60 * 60);
            $daysLeft = ceil(($nextAllowed - time()) / (24 * 60 * 60));
            sendError("Your previous application for the $role position was recently rejected. You can re-apply in $daysLeft day(s).", 400);
        }
    }

    // Generate ID (YYMMNNNN)
    $yy = date('y');
    $mm = date('m');
    $prefix = $yy . $mm;
    $minId = (int)($prefix . "0000");
    $maxId = (int)($prefix . "9999");

    $stmt = $pdo->prepare("SELECT MAX(id) as max_id FROM APPLICATIONS WHERE id > ? AND id <= ?");
    $stmt->execute([$minId, $maxId]);
    $res = $stmt->fetch();
    $nextId = $res['max_id'] ? (int)$res['max_id'] + 1 : $minId + 1;

    $applied_date = date('c');
    $docsJSON = isset($data['documents']) ? json_encode($data['documents']) : null;

    $stmt = $pdo->prepare("INSERT INTO APPLICATIONS (id, name, role, phone, email, address, nationality, degree, university, country, experience, specialty, workplace, shift, availability, status, applied_date, documents_json)
                           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?, ?)");
    
    $stmt->execute([
        $nextId, $data['name'], $data['role'], $data['phone'], $data['email'], $data['address'], $data['nationality'],
        $data['degree'], $data['university'], $data['country'], $data['experience'], $data['specialty'],
        $data['workplace'], $data['shift'], $data['availability'], $applied_date, $docsJSON
    ]);

    // Send confirmation email
    sendApplicationConfirmation($data['email'], $data['name'], $nextId);

    sendJSON(['message' => 'Saved', 'id' => $nextId]);

} catch (Exception $e) {
    sendError('Submission error: ' . $e->getMessage());
}
?>
