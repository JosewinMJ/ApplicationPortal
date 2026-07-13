<?php
// email_helper.php - Wrapper for sending emails using PHPMailer
require_once __DIR__ . '/vendor/autoload.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;
use Dotenv\Dotenv;

// Load .env
$dotenv = Dotenv::createImmutable(__DIR__);
$dotenv->safeLoad();

/**
 * Sends an email using PHPMailer and Gmail SMTP
 */
function sendEmail($to, $subject, $message) {
    $mail = new PHPMailer(true);

    try {
        // Log locally first (always useful for debugging)
        $logDir = __DIR__ . '/logs';
        if (!is_dir($logDir)) mkdir($logDir, 0777, true);
        $logFile = $logDir . '/mails.log';
        $logContent = "--- " . date('Y-m-d H:i:s') . " ---\nTo: $to\nSubject: $subject\nMessage: $message\n--------------------------\n\n";
        file_put_contents($logFile, $logContent, FILE_APPEND);

        // Server settings
        $mail->isSMTP();
        $mail->Host       = 'smtp.gmail.com';
        $mail->SMTPAuth   = true;
        $mail->Username   = $_ENV['EMAIL_USER'] ?? 'applicationportal50@gmail.com';
        $mail->Password   = $_ENV['EMAIL_PASS'] ?? ''; // App Password from .env
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
        $mail->Port       = 587;

        // Recipients
        $mail->setFrom($mail->Username, 'CarePortal');
        $mail->addAddress($to);

        // Embed logo
        $logoPath = __DIR__ . '/NSG-Logo.png';
        if (file_exists($logoPath)) {
            $mail->addEmbeddedImage($logoPath, 'logo_img');
        }

        // Content
        $mail->isHTML(true);
        $mail->Subject = $subject;
        
        // Wrap message in a professional HTML template
        $htmlBody = "
        <div style='font-family: \"Segoe UI\", Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; color: #1e293b;'>
            <div style='background: #ffffff; padding: 30px; text-align: center; border-bottom: 1px solid #e2e8f0;'>
                <img src='cid:logo_img' alt='Nurses Group' style='height: 50px;'>
            </div>
            <div style='padding: 40px; line-height: 1.6;'>
                " . nl2br($message) . "
            </div>
            <div style='background: #ffffff; padding: 20px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0;'>
                &copy; " . date('Y') . " Nurses Group UK. All rights reserved.<br>
                This is an automated message, please do not reply.
            </div>
        </div>";
        
        $mail->Body = $htmlBody;
        $mail->AltBody = strip_tags($message);

        $mail->send();
        return true;
    } catch (Exception $e) {
        // Fallback to local logging if SMTP fails
        error_log("PHPMailer Error: " . $mail->ErrorInfo);
        return false;
    }
}

function sendOTP($to, $otp) {
    $subject = "Your Verification Code";
    
    // Split OTP into individual digits for better styling
    $digits = str_split($otp);
    $digitHtml = "";
    foreach($digits as $d) {
        $digitHtml .= "<div style='display: inline-block; width: 45px; height: 55px; line-height: 55px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; margin: 0 4px; font-size: 28px; font-weight: 800; color: #2563eb; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.05);'>$d</div>";
    }

    $msg = "<h2 style='color: #2563eb; margin-top: 0;'>Verification Required</h2>
    <p>Hello,</p>
    <p>Please use the following 6-digit code to complete your request. This code is valid for 10 minutes.</p>
    <div style='background: #f1f5f9; padding: 30px 10px; text-align: center; border-radius: 16px; margin: 32px 0;'>
        <div style='display: block; margin: 0 auto;'>
            $digitHtml
        </div>
    </div>
    <p style='color: #64748b; font-size: 13px;'>If you did not request this code, please ignore this email or contact support if you have security concerns.</p>
    <p style='margin-top: 32px;'>Best regards,<br><strong>Nurses Group Team</strong></p>";
    return sendEmail($to, $subject, $msg);
}

function sendInterviewMail($to, $name, $date) {
    $formattedDate = date('D, d M Y H:i', strtotime($date));
    $subject = "Nurses Group - Interview Scheduled";
    $msg = "Dear " . ($name ?: 'Applicant') . ",\n\nCongratulations! Your application has been accepted.\n\nYou have been selected for an interview on: $formattedDate.\n\nPlease be prepared and available at the scheduled time.\n\nBest regards,\nAdmin, Nurses Group portal";
    return sendEmail($to, $subject, $msg);
}

function sendApplicationConfirmation($to, $name, $appId) {
    $subject = "Nurses Group - Application Received";
    $msg = "Dear " . ($name ?: 'Applicant') . ",\n\nWe have received your application. Your Application ID is: $appId.\n\nThe updates regarding your application will be shown through your user dashboard.\n\nBest regards,\nNurses Group Recruitment Team";
    return sendEmail($to, $subject, $msg);
}

function sendStatusUpdate($to, $name, $status) {
    $subject = "Nurses Group - Application Status Update";
    $msg = "Dear " . ($name ?: 'Applicant') . ",\n\nYour application status has been updated to: $status.\n\nPlease log in to your dashboard to see any further instructions.\n\nBest regards,\nNurses Group Recruitment Team";
    return sendEmail($to, $subject, $msg);
}

function sendQuestionReply($to, $name, $question, $answer) {
    $subject = "Nurses Group - Reply to your inquiry";
    $msg = "<h2 style='color: #2563eb; margin-top: 0;'>Hello " . ($name ?: 'Applicant') . ",</h2>
    <p>Our recruitment team has reviewed and responded to your inquiry.</p>
    <div style='background: #f8fafc; padding: 20px; border-radius: 12px; border: 1px solid #e2e8f0; margin: 24px 0;'>
        <div style='margin-bottom: 15px;'>
            <strong style='color: #64748b; font-size: 12px; text-transform: uppercase;'>Your Question:</strong>
            <p style='margin: 5px 0; color: #1e293b; font-weight: 500;'>$question</p>
        </div>
        <div style='padding-top: 15px; border-top: 1px solid #e2e8f0;'>
            <strong style='color: #2563eb; font-size: 12px; text-transform: uppercase;'>Our Response:</strong>
            <p style='margin: 5px 0; color: #1e293b; font-weight: 600; font-size: 16px;'>$answer</p>
        </div>
    </div>
    <p>You can view your full inquiry history and track your application status by logging into your dashboard.</p>
    <div style='text-align: center; margin-top: 30px;'>
        <a href='http://localhost:5173/dashboard' style='background: #2563eb; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;'>View Dashboard</a>
    </div>
    <p style='margin-top: 30px;'>Best regards,<br><strong>Nurses Group Team</strong></p>";
    return sendEmail($to, $subject, $msg);
}
?>
