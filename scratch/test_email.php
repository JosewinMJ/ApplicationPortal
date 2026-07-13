<?php
require_once 'email_helper.php';

$to = 'josewinjoshi37@gmail.com';
$otp = '999999';

echo "Attempting to send test OTP to $to...\n";
if (sendOTP($to, $otp)) {
    echo "SUCCESS: OTP sent to $to\n";
} else {
    echo "FAILED: Check PHP error logs or logs/mails.log\n";
}
?>
