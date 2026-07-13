<?php
// api/forgot_password_verify_otp.php
require_once '../db.php';
require_once '../auth_helper.php';

$data = json_decode(file_get_contents('php://input'), true);
$email = trim($data['email'] ?? '');
$otp = trim($data['otp'] ?? '');

if (!$email || !$otp) {
    sendError('Email and OTP are required', 400);
}

try {
    $stmt = $pdo->prepare("SELECT otp, expires_at FROM PASSWORD_RESETS WHERE LOWER(email) = LOWER(?)");
    $stmt->execute([$email]);
    $record = $stmt->fetch();

    if (!$record || $record['otp'] !== $otp) {
        sendError('Invalid OTP', 401);
    }

    if (strtotime($record['expires_at']) < time()) {
        sendError('OTP expired', 401);
    }

    // OTP is valid
    sendJSON(['message' => 'OTP verified']);
} catch (Exception $e) {
    sendError('OTP verification error: ' . $e->getMessage());
}
?>
