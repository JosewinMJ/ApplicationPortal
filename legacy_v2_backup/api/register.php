<?php
// api/register.php
require_once '../db.php';
require_once '../auth_helper.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendError('Method not allowed', 405);
}

$data = json_decode(file_get_contents('php://input'), true);
$email = trim($data['email'] ?? '');
$password = $data['password'] ?? '';
$name = trim($data['name'] ?? '');

if (!$email || !$password) {
    sendError('Email and password are required', 400);
}

try {
    // Check if user exists
    $stmt = $pdo->prepare("SELECT email FROM USERS WHERE LOWER(email) = LOWER(?)");
    $stmt->execute([$email]);
    if ($stmt->fetch()) {
        sendError('User already exists with this email', 400);
    }

    $hashed = password_hash($password, PASSWORD_DEFAULT);
    $fullName = $name ?: explode('@', $email)[0];

    $pdo->beginTransaction();

    // Insert user
    $stmt = $pdo->prepare("INSERT INTO USERS (email, password_hash, full_name, login_count, last_pwd_change) VALUES (?, ?, ?, 0, ?)");
    $stmt->execute([$email, $hashed, $fullName, date('c')]);

    // Initialize profile
    $stmt = $pdo->prepare("INSERT INTO USER_PROFILES (email, updated_at) VALUES (?, ?)");
    $stmt->execute([$email, date('c')]);

    $pdo->commit();

    sendJSON(['message' => 'Registration successful']);

} catch (Exception $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    sendError('Registration error: ' . $e->getMessage());
}
?>
