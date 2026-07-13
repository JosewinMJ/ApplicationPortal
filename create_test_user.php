<?php
require_once 'db.php';
$email = 'test@applicant.com';
$password = password_hash('password123', PASSWORD_DEFAULT);

$stmt = $pdo->prepare("SELECT email FROM USERS WHERE email = ?");
$stmt->execute([$email]);
if (!$stmt->fetch()) {
    $stmt = $pdo->prepare("INSERT INTO USERS (email, password_hash, full_name, role) VALUES (?, ?, 'Test Applicant', 'applicant')");
    $stmt->execute([$email, $password]);

    $stmt = $pdo->prepare("INSERT INTO DOC_REQUESTS (applicant_email, doc_name, status, requested_at) VALUES (?, 'Proof of Address', 'Requested', ?)");
    $stmt->execute([$email, date('c')]);
    
    echo "Test user created.";
} else {
    echo "Test user already exists.";
}
?>
