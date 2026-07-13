<?php
// api/login.php
require_once '../db.php';
require_once '../auth_helper.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    error_log('Invalid method received: ' . $_SERVER['REQUEST_METHOD']);
    sendError('Method not allowed', 405);
}

$data = json_decode(file_get_contents('php://input'), true);
$email = trim($data['email'] ?? '');
$password = $data['password'] ?? '';

if (!$email || !$password) {
    sendError('Email and password are required', 400);
}

try {
    // Check for hardcoded admin (mirroring server.js logic)
    if (strtolower($email) === 'admin@email.com' && $password === 'admin123') {
        $_SESSION['email'] = $email;
        $_SESSION['role'] = 'admin';
        if (isset($pdo)) {
            logActivity($pdo, $email, 'ADMIN LOGIN');
        }
        sendJSON(['role' => 'admin', 'email' => $email, 'token' => session_id()]);
    }

    if (!isset($pdo)) {
        sendError('Database connection required for this user', 503);
    }

    $stmt = $pdo->prepare("SELECT email, password_hash, role, full_name FROM USERS WHERE LOWER(email) = LOWER(?)");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        sendError('Invalid email or password', 401);
    }

    // Generate OTP
    require_once '../email_helper.php';
    $otp = str_pad(rand(0, 999999), 6, '0', STR_PAD_LEFT);
    $expires = date('c', time() + 600); // 10 mins

    $stmt = $pdo->prepare("REPLACE INTO LOGIN_OTPS (email, otp, expires_at) VALUES (?, ?, ?)");
    $stmt->execute([$user['email'], $otp, $expires]);

    sendOTP($user['email'], $otp);
    logActivity($pdo, $user['email'], 'LOGIN OTP SENT');

    sendJSON([
        'requireOTP' => true,
        'email' => $user['email'],
        'role' => $user['role'],
        'fullName' => $user['full_name']
    ]);

} catch (Exception $e) {
    sendError('Login error: ' . $e->getMessage());
}
?>
