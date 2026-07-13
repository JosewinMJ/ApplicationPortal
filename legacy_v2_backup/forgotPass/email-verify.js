document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('otp-form');
    const emailInput = document.getElementById('forgot-email');
    const otpInput = document.getElementById('forgot-otp');
    const sendOtpBtn = document.getElementById('send-otp-btn');
    const verifyOtpBtn = document.getElementById('verify-otp-btn');
    const emailError = document.getElementById('forgot-email-error');
    const otpError = document.getElementById('forgot-otp-error');
    const otpGroup = document.getElementById('otp-group');

    function validateEmail() {
        const value = emailInput.value.trim();
        if (!value) {
            emailError.textContent = 'Email is required.';
            return false;
        }
        if (!emailInput.validity.valid) {
            emailError.textContent = 'Enter a valid email address.';
            return false;
        }
        emailError.textContent = '';
        return true;
    }
    function validateOtp() {
        const value = otpInput.value.trim();
        if (!value) {
            otpError.textContent = 'OTP is required.';
            return false;
        }
        if (value.length !== 6 || !/^\d{6}$/.test(value)) {
            otpError.textContent = 'Enter a valid 6-digit OTP.';
            return false;
        }
        otpError.textContent = '';
        return true;
    }
    sendOtpBtn.addEventListener('click', async function () {
        if (validateEmail()) {
            const email = emailInput.value.trim();
            sendOtpBtn.disabled = true;
            sendOtpBtn.textContent = 'Sending...';

            try {
                const res = await fetch('../api/forgot_password_send_otp.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email })
                });
                const data = await res.json();
                
                if (!res.ok) throw new Error(data.error || "Failed to send OTP. Is the email registered?");

                alert('A fresh 6-digit OTP has been sent securely to your email!');
                sessionStorage.setItem('userEmail', email);
                otpGroup.style.display = 'block';
                verifyOtpBtn.style.display = 'block';
                sendOtpBtn.style.display = 'none';
            } catch (err) {
                alert(err.message);
            } finally {
                sendOtpBtn.disabled = false;
                sendOtpBtn.textContent = 'Send OTP';
            }
        }
    });
    emailInput.addEventListener('input', validateEmail);
    otpInput.addEventListener('input', validateOtp);

    form.addEventListener('submit', async function (event) {
        event.preventDefault();
        if (validateEmail() && validateOtp()) {
            const email = emailInput.value.trim();
            const otp = otpInput.value.trim();
            verifyOtpBtn.disabled = true;
            verifyOtpBtn.textContent = 'Verifying...';

            try {
                const res = await fetch('../api/forgot_password_verify_otp.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, otp })
                });
                const data = await res.json();

                if (!res.ok) throw new Error(data.error || "Failed to verify OTP");

                sessionStorage.setItem('verifiedEmail', email);
                window.location.href = 'reset-password.html';
            } catch (err) {
                alert(err.message);
                verifyOtpBtn.disabled = false;
                verifyOtpBtn.textContent = 'Verify OTP';
            }
        }
    });
});