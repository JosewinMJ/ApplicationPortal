<?php
// api/admin_login.php
require_once '../db.php';
require_once '../auth_helper.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendError('Method not allowed', 405);
}

$data = json_decode(file_get_contents('php://input'), true);
$email = trim($data['email'] ?? '');
$password = $data['password'] ?? '';

if (!$email || !$password) {
    sendError('Email and password are required', 400);
}

try {
    // Hardcoded admin override
    if (strtolower($email) === 'admin@email.com' && $password === 'admin123') {
        $_SESSION['email'] = $email;
        $_SESSION['role'] = 'admin';
        logActivity($pdo, $email, 'ADMIN LOGIN');
        sendJSON(['role' => 'admin', 'email' => $email, 'token' => session_id()]);
    }

    $stmt = $pdo->prepare("SELECT email, password_hash, role FROM USERS WHERE LOWER(email) = LOWER(?) AND role = 'admin'");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        sendError('Invalid credentials or not an admin.', 401);
    }

    $_SESSION['email'] = $user['email'];
    $_SESSION['role'] = 'admin';

    logActivity($pdo, $user['email'], 'ADMIN LOGIN');

    sendJSON(['role' => 'admin', 'email' => $user['email'], 'token' => session_id()]);

} catch (Exception $e) {
    sendError('Admin login error: ' . $e->getMessage());
}
?>
