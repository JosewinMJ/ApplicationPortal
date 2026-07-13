<?php
// api/get_applicants.php
require_once '../db.php';
require_once '../auth_helper.php';

requireAdmin();

try {
    $sql = "SELECT 
                a.id, a.name, a.role, a.status, a.applied_date, a.documents_json, 
                a.workplace, a.shift, a.availability,
                COALESCE(p.phone, a.phone) as phone,
                COALESCE(p.email, a.email) as email,
                COALESCE(p.address, a.address) as address,
                COALESCE(p.nationality, a.nationality) as nationality,
                COALESCE(p.degree, a.degree) as degree,
                COALESCE(p.university, a.university) as university,
                COALESCE(p.specialty, a.specialty) as specialty,
                COALESCE(p.experience, a.experience) as experience,
                COALESCE(p.country, a.country) as country,
                p.nmc_pin, p.dbs_number, p.training_expiry, p.share_code, p.visa_type, 
                p.gender, p.dob 
            FROM APPLICATIONS a
            LEFT JOIN USER_PROFILES p ON LOWER(a.email) = LOWER(p.email)
            ORDER BY a.applied_date DESC";
            
    $stmt = $pdo->query($sql);
    $applicants = $stmt->fetchAll();

    foreach ($applicants as &$app) {
        if ($app['documents_json']) {
            $app['documents'] = json_decode($app['documents_json'], true);
        } else {
            $app['documents'] = (object)[];
        }
    }

    sendJSON($applicants);
} catch (Exception $e) {
    sendError('Error fetching applicants: ' . $e->getMessage());
}
?>
