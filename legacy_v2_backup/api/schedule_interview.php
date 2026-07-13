<?php
// api/schedule_interview.php
require_once '../db.php';
require_once '../auth_helper.php';
require_once '../email_helper.php';

requireAdmin();

$data = json_decode(file_get_contents('php://input'), true);
$appId = $data['application_id'] ?? null;
$email = $data['email'] ?? null;
$name = $data['name'] ?? '';
$date = $data['date'] ?? null;
$round = $data['round'] ?? 1;
$interviewer = $data['interviewer'] ?? '';
$meetingLink = $data['meeting_link'] ?? '';

if (!$email || !$date) {
    sendError('Email and Date are required', 400);
}

try {
    $pdo->beginTransaction();

    $stmt = $pdo->prepare("INSERT INTO INTERVIEWS (application_id, applicant_email, applicant_name, scheduled_date, round_number, interviewer, meeting_link, status, created_at)
                           VALUES (?, ?, ?, ?, ?, ?, ?, 'Scheduled', ?)");
    $stmt->execute([$appId, $email, $name, $date, $round, $interviewer, $meetingLink, date('c')]);

    if ($appId) {
        $stmt = $pdo->prepare("UPDATE APPLICATIONS SET status = 'Interview Scheduled' WHERE id = ?");
        $stmt->execute([$appId]);
    }

    $pdo->commit();

    // Send email
    sendInterviewMail($email, $name, $date);

    // Send notification
    $title = "📅 Interview Scheduled — Round $round";
    $msg = "Dear $name, your Round $round interview has been scheduled for " . date('d/m/Y H:i', strtotime($date)) . ". " . ($meetingLink ? "Meeting link: $meetingLink" : "Please be available at the scheduled time.");
    insertNotification($pdo, $email, $title, $msg, 'interview');

    sendJSON(['message' => 'Interview scheduled and email sent.']);

} catch (Exception $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    sendError('Schedule interview error: ' . $e->getMessage());
}
?>
