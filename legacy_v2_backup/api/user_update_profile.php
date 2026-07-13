<?php
// api/user_update_profile.php
require_once '../db.php';
require_once '../auth_helper.php';

$data = json_decode(file_get_contents('php://input'), true);
$email = $data['email'] ?? null;
if (!$email) sendError('Email required', 400);

try {
    $sql = "INSERT INTO USER_PROFILES (
                email, phone, address, nationality, degree, university, 
                experience, specialty, country, nmc_pin, dbs_number, 
                training_expiry, share_code, visa_type, gender, dob, updated_at
            ) VALUES (
                :email, :phone, :address, :nationality, :degree, :university, 
                :experience, :specialty, :country, :nmc_pin, :dbs_number, 
                :training_expiry, :share_code, :visa_type, :gender, :dob, :updated_at
            ) ON DUPLICATE KEY UPDATE 
                phone = VALUES(phone), address = VALUES(address), nationality = VALUES(nationality),
                degree = VALUES(degree), university = VALUES(university), experience = VALUES(experience),
                specialty = VALUES(specialty), country = VALUES(country), nmc_pin = VALUES(nmc_pin),
                dbs_number = VALUES(dbs_number), training_expiry = VALUES(training_expiry),
                share_code = VALUES(share_code), visa_type = VALUES(visa_type),
                gender = VALUES(gender), dob = VALUES(dob), updated_at = VALUES(updated_at)";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        'email' => $email,
        'phone' => $data['phone'] ?? null,
        'address' => $data['address'] ?? null,
        'nationality' => $data['nationality'] ?? null,
        'degree' => $data['degree'] ?? null,
        'university' => $data['university'] ?? null,
        'experience' => $data['experience'] ?? null,
        'specialty' => $data['specialty'] ?? null,
        'country' => $data['country'] ?? null,
        'nmc_pin' => $data['nmc_pin'] ?? null,
        'dbs_number' => $data['dbs_number'] ?? null,
        'training_expiry' => $data['training_expiry'] ?? null,
        'share_code' => $data['share_code'] ?? null,
        'visa_type' => $data['visa_type'] ?? null,
        'gender' => $data['gender'] ?? null,
        'dob' => $data['dob'] ?? null,
        'updated_at' => date('c')
    ]);

    sendJSON(['message' => 'Profile updated successfully']);
} catch (Exception $e) {
    sendError($e->getMessage());
}
?>
