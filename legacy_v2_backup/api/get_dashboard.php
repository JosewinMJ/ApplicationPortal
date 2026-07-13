<?php
// api/get_dashboard.php
require_once '../db.php';
require_once '../auth_helper.php';

$email = $_GET['email'] ?? null;
if (!$email) {
    sendError('Email is required', 400);
}

try {
    // 1. Applications
    $stmt = $pdo->prepare("SELECT * FROM APPLICATIONS WHERE LOWER(email) = LOWER(?) ORDER BY applied_date DESC, id DESC");
    $stmt->execute([$email]);
    $applications = $stmt->fetchAll();
    foreach ($applications as &$app) {
        if ($app['documents_json']) {
            $app['documents'] = json_decode($app['documents_json'], true);
        }
    }

    // 2. Interviews
    $stmt = $pdo->prepare("SELECT * FROM INTERVIEWS WHERE LOWER(applicant_email) = LOWER(?) ORDER BY scheduled_date ASC");
    $stmt->execute([$email]);
    $interviews = $stmt->fetchAll();

    // 3. Questions
    $stmt = $pdo->prepare("SELECT * FROM QUESTIONS WHERE LOWER(email) = LOWER(?) ORDER BY asked_at DESC");
    $stmt->execute([$email]);
    $questions = $stmt->fetchAll();

    // 4. Notifications
    $stmt = $pdo->prepare("SELECT * FROM NOTIFICATIONS WHERE LOWER(applicant_email) = LOWER(?) ORDER BY created_at DESC LIMIT 10");
    $stmt->execute([$email]);
    $notifications = $stmt->fetchAll();

    // 5. User Profile
    $stmt = $pdo->prepare("SELECT u.email, u.full_name, u.role, u.login_count,
                                  p.phone, p.address, p.nationality, p.country, p.degree, p.university,
                                  p.specialty, p.experience, p.nmc_pin, p.dbs_number, p.training_expiry,
                                  p.share_code, p.visa_type, p.gender, p.dob
                           FROM USERS u
                           LEFT JOIN USER_PROFILES p ON LOWER(u.email) = LOWER(p.email)
                           WHERE LOWER(u.email) = LOWER(?)");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if ($user) {
        // Base fields
        $user['name'] = $user['full_name'];
        $user['loginCount'] = $user['login_count'] ?? 0;

        // Merge from applications if profile is empty
        if (count($applications) > 0) {
            $latestApp = $applications[0];
            $fields = ['phone', 'address', 'nationality', 'country', 'degree', 'university', 'specialty', 'nmc_pin', 'dbs_number', 'training_expiry', 'share_code', 'visa_type', 'gender', 'dob'];
            foreach ($fields as $f) {
                if (empty($user[$f]) && !empty($latestApp[$f])) {
                    $user[$f] = $latestApp[$f];
                }
            }
        }
    }

    sendJSON([
        'user' => $user,
        'applications' => $applications,
        'interviews' => $interviews,
        'questions' => $questions,
        'notifications' => $notifications
    ]);

} catch (Exception $e) {
    sendError('Dashboard error: ' . $e->getMessage());
}
?>
