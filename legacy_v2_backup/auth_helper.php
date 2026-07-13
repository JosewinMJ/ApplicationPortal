<?php
// auth_helper.php
session_start();

function sendJSON($data, $code = 200) {
    http_response_code($code);
    header('Content-Type: application/json');
    echo json_encode($data);
    exit;
}

function sendError($message, $code = 500) {
    sendJSON(['error' => $message], $code);
}

function requireAdmin() {
    if (!isset($_SESSION['role']) || $_SESSION['role'] !== 'admin') {
        sendError('Unauthorized. Admin access required.', 401);
    }
}

function requireUser() {
    if (!isset($_SESSION['email'])) {
        sendError('Unauthorized. Please log in.', 401);
    }
}

function logActivity($pdo, $email, $action) {
    try {
        $stmt = $pdo->prepare("INSERT INTO ACTIVITY_LOGS (email, action, timestamp) VALUES (?, ?, ?)");
        $stmt->execute([$email, $action, date('c')]);
    } catch (Exception $e) {
        // Silently fail activity log to not break main flow
    }
}

function insertNotification($pdo, $email, $title, $message, $type = 'info') {
    try {
        $stmt = $pdo->prepare("INSERT INTO NOTIFICATIONS (applicant_email, title, message, type, is_read, created_at) VALUES (?, ?, ?, ?, 0, ?)");
        $stmt->execute([$email, $title, $message, $type, date('c')]);
    } catch (Exception $e) {
        error_log("Failed to insert notification: " . $e->getMessage());
    }
}
?>
