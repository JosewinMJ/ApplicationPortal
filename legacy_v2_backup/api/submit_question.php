<?php
// api/submit_question.php
require_once '../db.php';
require_once '../auth_helper.php';

$data = json_decode(file_get_contents('php://input'), true);
$name = trim($data['name'] ?? '');
$email = trim($data['email'] ?? '');
$message = trim($data['message'] ?? '');

if (!$name || !$email || !$message) {
    sendError('All fields are required', 400);
}

try {
    if (!isset($pdo)) {
        throw new Exception('Database connection failed');
    }
    
    $stmt = $pdo->prepare("INSERT INTO QUESTIONS (name, email, message, status, asked_at) VALUES (?, ?, ?, 'Pending', ?)");
    $stmt->execute([$name, $email, $message, date('c')]);

    // Send confirmation email (Optional, don't fail the whole request if email fails)
    try {
        require_once '../email_helper.php';
        sendEmail($email, "Question Received - Nurses Group", "Dear $name,\n\nThank you for contacting us. We have received your question and our team will get back to you shortly.\n\nBest regards,\nNurses Group Team");
    } catch (Exception $emailEx) {
        error_log("Confirmation email failed: " . $emailEx->getMessage());
    }

    sendJSON(['message' => 'Question submitted successfully']);
} catch (Exception $e) {
    error_log("Submission Error: " . $e->getMessage());
    sendError('Question submission error: ' . $e->getMessage());
}
?>
