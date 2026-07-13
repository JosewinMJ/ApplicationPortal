<?php
// api/reset_password.php
require_once '../db.php';
require_once '../auth_helper.php';

$data = json_decode(file_get_contents('php://input'), true);
$email = trim($data['email'] ?? '');
$password = $data['password'] ?? '';

if (!$email || !$password) {
    sendError('Email and new password are required', 400);
}

try {
    $hashed = password_hash($password, PASSWORD_DEFAULT);
    
    $stmt = $pdo->prepare("UPDATE USERS SET password_hash = ?, last_pwd_change = ? WHERE LOWER(email) = LOWER(?)");
    $stmt->execute([$hashed, date('c'), $email]);

    if ($stmt->rowCount() === 0) {
        sendError('User not found or password unchanged', 404);
    }

    // Clean up OTP if any
    $stmt = $pdo->prepare("DELETE FROM LOGIN_OTPS WHERE LOWER(email) = LOWER(?)");
    $stmt->execute([$email]);

    sendJSON(['message' => 'Password reset successful']);

} catch (Exception $e) {
    sendError('Password reset error: ' . $e->getMessage());
}
?>
