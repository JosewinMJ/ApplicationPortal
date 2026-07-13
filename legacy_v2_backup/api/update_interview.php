<?php
// api/update_interview.php
require_once '../db.php';
require_once '../auth_helper.php';

requireAdmin();

$data = json_decode(file_get_contents('php://input'), true);
$id = $data['id'] ?? null;
$status = $data['status'] ?? 'Done';
$outcome = $data['outcome'] ?? null;
$email = $data['applicant_email'] ?? null;
$round = $data['round'] ?? 1;

if (!$id) {
    sendError('Interview ID is required', 400);
}

    $new_date = $data['scheduled_date'] ?? null;
    $applicant_name = $data['applicant_name'] ?? 'Applicant';

    if ($new_date) {
        $stmt = $pdo->prepare("UPDATE INTERVIEWS SET scheduled_date = ? WHERE id = ?");
        $stmt->execute([$new_date, $id]);

        if ($email) {
            require_once '../email_helper.php';
            sendInterviewMail($email, $applicant_name, $new_date);
            insertNotification($pdo, $email, "📅 Interview Rescheduled", "Your interview has been rescheduled to " . date('D, d M Y H:i', strtotime($new_date)), "info");
        }
    } else {
        $stmt = $pdo->prepare("UPDATE INTERVIEWS SET status = ?, outcome = ? WHERE id = ?");
        $stmt->execute([$status, $outcome, $id]);

        if ($email && $outcome) {
            $title = "📣 Interview Result — Round $round";
            $msg = "Your Round $round interview result: $outcome. Our team will update you on the next steps shortly.";
            insertNotification($pdo, $email, $title, $msg, $outcome === 'Passed' ? 'success' : 'error');
        }
    }

    sendJSON(['message' => 'Interview updated']);
} catch (Exception $e) {
    sendError('Update interview error: ' . $e->getMessage());
}
?>
