<?php
// api/get_interviews.php
require_once '../db.php';
require_once '../auth_helper.php';

requireAdmin();

try {
    if (!isset($pdo)) {
        throw new Exception('Database connection failed');
    }
    $stmt = $pdo->query("
        SELECT i.*, a.status as application_status 
        FROM INTERVIEWS i 
        JOIN APPLICATIONS a ON i.application_id = a.id 
        ORDER BY i.scheduled_date ASC
    ");
    $interviews = $stmt->fetchAll();
    sendJSON($interviews);
} catch (Exception $e) {
    sendError('Error fetching interviews: ' . $e->getMessage());
}
?>
