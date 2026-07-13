document.addEventListener('DOMContentLoaded', function () {
    // 🔐 Prevent copy paste on passwords
    document.querySelectorAll('input[type="password"]').forEach(input => {
        ['copy', 'paste', 'cut', 'drop'].forEach(event => {
            input.addEventListener(event, e => e.preventDefault());
        });
    });

    const form = document.getElementById('login-form');
    const emailInput = document.getElementById('login-email');
    const passwordInput = document.getElementById('login-password');
    const captchaBox = document.getElementById('captcha-box');
    const refreshButton = document.getElementById('refresh-captcha');
    const captchaInput = document.getElementById('captcha-input');

    const emailError = document.getElementById('email-error');
    const passwordError = document.getElementById('password-error');
    const captchaError = document.getElementById('captcha-error');

    function generateCaptcha() {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
        const text = Array.from({ length: 6 }, () => chars.charAt(Math.floor(Math.random() * chars.length))).join('');
        captchaBox.textContent = text;
    }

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

    function validatePassword() {
        const value = passwordInput.value;
        if (!value) {
            passwordError.textContent = 'Password is required.';
            return false;
        }
        if (value.length < 8) {
            passwordError.textContent = 'Password must be at least 8 characters long.';
            return false;
        }
        passwordError.textContent = '';
        return true;
    }

    function validateCaptcha() {
        const entered = captchaInput.value.trim();
        const expected = captchaBox.textContent.trim();
        if (!entered) {
            captchaError.textContent = 'Captcha is required.';
            return false;
        }
        if (entered !== expected) {
            captchaError.textContent = 'Captcha does not match.';
            return false;
        }
        captchaError.textContent = '';
        return true;
    }

    refreshButton.addEventListener('click', function () {
        generateCaptcha();
        captchaInput.value = '';
        captchaError.textContent = '';
    });

    emailInput.addEventListener('input', validateEmail);
    passwordInput.addEventListener('input', validatePassword);
    captchaInput.addEventListener('input', validateCaptcha);

    form.addEventListener('submit', async function (event) {
        event.preventDefault();

        const isValid = validateEmail() && validatePassword() && validateCaptcha();
        if (!isValid) return;

        const email = emailInput.value.trim();
        const password = passwordInput.value;

        // Keep admin pw in session temporarily so OTP path can re-auth for server token
        sessionStorage.setItem('adminPw', password);

        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        const originalBtnText = submitBtn.textContent;
        submitBtn.textContent = 'Signing in...';

        try {
            const res = await fetch('../api/login.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();

            if (!res.ok) {
                alert(data.error || "Invalid email or password");
                submitBtn.disabled = false;
                submitBtn.textContent = originalBtnText;
                return;
            }

            if (data.requireOTP) {
                document.getElementById('login-form').style.display = 'none';
                document.getElementById('otp-form').style.display = 'block';
                const subtitle = document.querySelector('.sub-text');
                if (subtitle) subtitle.style.display = 'none';

                sessionStorage.setItem('pendingRole', data.role);
                sessionStorage.setItem('pendingEmail', email);
                if (data.fullName) sessionStorage.setItem('pendingFullName', data.fullName);
                return;
            }

            localStorage.setItem('userEmail', email);
            sessionStorage.setItem('verifiedEmail', email);
            if (data.fullName) localStorage.setItem('userName', data.fullName);

            if (data.role === 'admin') {
                // Token comes directly in the login response — no second call needed
                if (data.token) {
                    sessionStorage.setItem('adminToken', data.token);
                    sessionStorage.setItem('adminEmail', email);
                    sessionStorage.setItem('sessionStart', Date.now());
                }
                sessionStorage.removeItem('adminPw');
                localStorage.setItem('isAdmin', 'true');
                window.location.href = '../admin/admin.html';
            } else {
                localStorage.removeItem('isAdmin');
                localStorage.setItem('loggedUser', email);
                window.location.href = 'user.html';
            }
        } catch (err) {
            console.error(err);
            alert('An error occurred during login.');
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
        }
    });

    const otpForm = document.getElementById('otp-form');
    const otpInput = document.getElementById('login-otp');
    const loginOtpError = document.getElementById('login-otp-error');

    if (otpForm) {
        otpForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            const otpCode = otpInput.value.trim();
            const pendingEmail = sessionStorage.getItem('pendingEmail');
            const pendingRole = sessionStorage.getItem('pendingRole');

            if (!otpCode) {
                loginOtpError.textContent = "Code is required.";
                return;
            }
            
            try {
                const res = await fetch('../api/verify_login_otp.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: pendingEmail, otp: otpCode, role: pendingRole })
                });
                const data = await res.json();
                
                if (!res.ok) {
                    loginOtpError.textContent = data.error || "Invalid Code.";
                    return;
                }

                if (data.forcePasswordChange) {
                    otpForm.style.display = 'none';
                    document.getElementById('force-password-form').style.display = 'block';
                    return;
                }

                localStorage.setItem('userEmail', pendingEmail);
                sessionStorage.setItem('verifiedEmail', pendingEmail);

                const name = data.fullName || sessionStorage.getItem('pendingFullName') || '';
                if (name) localStorage.setItem('userName', name);

                if (pendingRole === 'admin') {
                    // Token comes directly from the OTP verify response
                    if (data.token) {
                        sessionStorage.setItem('adminToken', data.token);
                        sessionStorage.setItem('adminEmail', pendingEmail);
                        sessionStorage.setItem('sessionStart', Date.now());
                    }
                    sessionStorage.removeItem('adminPw');
                    localStorage.setItem('isAdmin', 'true');
                    window.location.href = '../admin/admin.html';
                } else {
                    localStorage.removeItem('isAdmin');
                    localStorage.setItem('loggedUser', pendingEmail);
                    window.location.href = 'user.html';
                }
            } catch (err) {
                loginOtpError.textContent = "Error verifying Code.";
            }
        });
    }

    const forceForm = document.getElementById('force-password-form');
    if (forceForm) {
        forceForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const newPassword = document.getElementById('force-new-password').value;
            const pendingEmail = sessionStorage.getItem('pendingEmail');
            const pendingRole = sessionStorage.getItem('pendingRole');

            if (!newPassword || newPassword.length < 8) {
                alert("Password must be at least 8 characters");
                return;
            }

            try {
                const res = await fetch('../api/force_password_change.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: pendingEmail, newPassword: newPassword, role: pendingRole })
                });
                const data = await res.json();
                
                if (!res.ok) {
                    alert(data.error);
                    return;
                }

                alert("Password updated successfully!");
                localStorage.setItem('userEmail', pendingEmail);
                sessionStorage.setItem('verifiedEmail', pendingEmail);

                const name2 = data.fullName || sessionStorage.getItem('pendingFullName') || '';
                if (name2) localStorage.setItem('userName', name2);

                if (pendingRole === 'admin') {
                    // Token comes directly from the force-change response
                    if (data.token) {
                        sessionStorage.setItem('adminToken', data.token);
                        sessionStorage.setItem('adminEmail', pendingEmail);
                        sessionStorage.setItem('sessionStart', Date.now());
                    }
                    sessionStorage.removeItem('adminPw');
                    localStorage.setItem('isAdmin', 'true');
                    window.location.href = '../admin/admin.html';
                } else {
                    localStorage.removeItem('isAdmin');
                    localStorage.setItem('loggedUser', pendingEmail);
                    window.location.href = 'user.html';
                }
            } catch (err) {
                alert("Update failed");
            }
        });
    }

    generateCaptcha();
});