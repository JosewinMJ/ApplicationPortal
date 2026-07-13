<?php
// api/force_password_change.php
require_once '../db.php';
require_once '../auth_helper.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendError('Method not allowed', 405);
}

$data = json_decode(file_get_contents('php://input'), true);
$email = trim($data['email'] ?? '');
$newPassword = $data['newPassword'] ?? '';

if (!$email || !$newPassword) {
    sendError('Email and new password are required', 400);
}

try {
    $hashed = password_hash($newPassword, PASSWORD_DEFAULT);
    
    $stmt = $pdo->prepare("UPDATE USERS SET password_hash = ?, last_pwd_change = ? WHERE LOWER(email) = LOWER(?)");
    $stmt->execute([$hashed, date('c'), $email]);

    if ($stmt->rowCount() === 0) {
        sendError('User not found or password unchanged', 404);
    }

    // Get full name for response
    $stmt = $pdo->prepare("SELECT full_name FROM USERS WHERE LOWER(email) = LOWER(?)");
    $stmt->execute([$email]);
    $u = $stmt->fetch();

    sendJSON([
        'message' => 'Password updated successfully', 
        'token' => session_id(),
        'fullName' => $u['full_name'] ?? ''
    ]);

} catch (Exception $e) {
    sendError('Password change error: ' . $e->getMessage());
}
?>
