<?php
// api/get_questions.php
require_once '../db.php';
require_once '../auth_helper.php';

requireAdmin();

try {
    if (!isset($pdo)) {
        throw new Exception('Database connection failed');
    }
    $stmt = $pdo->query("SELECT * FROM QUESTIONS ORDER BY asked_at DESC");
    $questions = $stmt->fetchAll();
    sendJSON($questions);
} catch (Exception $e) {
    sendError('Error fetching questions: ' . $e->getMessage());
}
?>
