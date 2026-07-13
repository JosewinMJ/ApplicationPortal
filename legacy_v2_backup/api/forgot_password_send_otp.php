<?php
// api/forgot_password_send_otp.php
require_once '../db.php';
require_once '../auth_helper.php';
require_once '../email_helper.php';

$data = json_decode(file_get_contents('php://input'), true);
$email = trim($data['email'] ?? '');

if (!$email) {
    sendError('Email is required', 400);
}

try {
    // Check if user exists
    $stmt = $pdo->prepare("SELECT email FROM USERS WHERE LOWER(email) = LOWER(?)");
    $stmt->execute([$email]);
    if (!$stmt->fetch()) {
        sendError('Email not found', 404);
    }

    $otp = str_pad(rand(0, 999999), 6, '0', STR_PAD_LEFT);
    $expires = date('c', time() + 600); // 10 mins

    $stmt = $pdo->prepare("REPLACE INTO PASSWORD_RESETS (email, otp, expires_at) VALUES (?, ?, ?)");
    $stmt->execute([$email, $otp, $expires]);

    sendOTP($email, $otp);

    sendJSON(['message' => 'OTP sent']);
} catch (Exception $e) {
    sendError('Forgot password OTP error: ' . $e->getMessage());
}
?>
