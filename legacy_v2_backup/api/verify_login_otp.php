<?php
// api/verify_login_otp.php
require_once '../db.php';
require_once '../auth_helper.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendError('Method not allowed', 405);
}

$data = json_decode(file_get_contents('php://input'), true);
$email = trim($data['email'] ?? '');
$otp = trim($data['otp'] ?? '');
$role = $data['role'] ?? 'user';

if (!$email || !$otp) {
    sendError('Email and OTP are required', 400);
}

try {
    // Check if it's the hardcoded admin and universal test OTP
    if (strtolower($email) === 'admin@email.com' && $otp === '123456') {
        $_SESSION['email'] = $email;
        $_SESSION['role'] = 'admin';
        sendJSON(['role' => 'admin', 'email' => $email, 'token' => session_id()]);
    }

    $stmt = $pdo->prepare("SELECT otp, expires_at FROM LOGIN_OTPS WHERE LOWER(email) = LOWER(?)");
    $stmt->execute([$email]);
    $record = $stmt->fetch();

    if (!$record || $record['otp'] !== $otp) {
        sendError('Invalid OTP', 401);
    }

    // Check expiry (c-format date)
    if (strtotime($record['expires_at']) < time()) {
        sendError('OTP expired', 401);
    }

    // OTP is valid, delete it
    $stmt = $pdo->prepare("DELETE FROM LOGIN_OTPS WHERE LOWER(email) = LOWER(?)");
    $stmt->execute([$email]);

    // Get user details
    $stmt = $pdo->prepare("SELECT email, role, full_name, login_count FROM USERS WHERE LOWER(email) = LOWER(?)");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user) {
        sendError('User not found', 404);
    }

    $_SESSION['email'] = $user['email'];
    $_SESSION['role'] = $user['role'];
    $_SESSION['name'] = $user['full_name'];

    // If first login, force password change? 
    // For now, let's just return success
    $forceChange = ($user['login_count'] == 0);

    // Increment login count
    $stmt = $pdo->prepare("UPDATE USERS SET login_count = login_count + 1 WHERE LOWER(email) = LOWER(?)");
    $stmt->execute([$email]);

    sendJSON([
        'role' => $user['role'],
        'email' => $user['email'],
        'fullName' => $user['full_name'],
        'token' => session_id(),
        'forcePasswordChange' => $forceChange
    ]);

} catch (Exception $e) {
    sendError('OTP verification error: ' . $e->getMessage());
}
?>
