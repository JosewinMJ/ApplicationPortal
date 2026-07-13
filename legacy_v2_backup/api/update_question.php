<?php
// api/update_question.php
require_once '../db.php';
require_once '../auth_helper.php';

requireAdmin();

$data = json_decode(file_get_contents('php://input'), true);
$id = $data['id'] ?? null;
$answer = $data['answer'] ?? '';
$status = $data['status'] ?? 'Answered';

if (!$id) {
    sendError('ID is required', 400);
}

try {
    // Get question details first for email notification
    $stmt = $pdo->prepare("SELECT name, email, message FROM QUESTIONS WHERE id = ?");
    $stmt->execute([$id]);
    $questionData = $stmt->fetch();

    $stmt = $pdo->prepare("UPDATE QUESTIONS SET answer = ?, status = ? WHERE id = ?");
    $stmt->execute([$answer, $status, $id]);
    
    if ($questionData) {
        require_once '../email_helper.php';
        sendQuestionReply($questionData['email'], $questionData['name'], $questionData['message'], $answer);
    }
    
    sendJSON(['message' => 'Question updated and email sent']);
} catch (Exception $e) {
    sendError('Update question error: ' . $e->getMessage());
}
?>
