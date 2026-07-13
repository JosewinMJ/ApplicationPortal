document.addEventListener('DOMContentLoaded', function () {
    // 🔐 Prevent copy paste on passwords
    document.querySelectorAll('input[type="password"]').forEach(input => {
        ['copy', 'paste', 'cut', 'drop'].forEach(event => {
            input.addEventListener(event, e => e.preventDefault());
        });
    });

    const form = document.getElementById('reset-form');
    const newPasswordInput = document.getElementById('new-password');
    const confirmPasswordInput = document.getElementById('confirm-password');

    const newPasswordError = document.getElementById('new-password-error');
    const confirmPasswordError = document.getElementById('confirm-password-error');

    // Check if user came from OTP verification
    const verifiedEmail = sessionStorage.getItem('verifiedEmail');
    if (!verifiedEmail) {
        window.location.replace('email-verify.html');
    }

    function validateNewPassword() {
        const value = newPasswordInput.value;
        if (!value) {
            newPasswordError.textContent = 'New password is required.';
            return false;
        }
        if (value.length < 8) {
            newPasswordError.textContent = 'Password must be at least 8 characters long.';
            return false;
        }
        newPasswordError.textContent = '';
        return true;
    }

    function validateConfirmPassword() {
        const passwordValue = newPasswordInput.value;
        const confirmValue = confirmPasswordInput.value;
        if (!confirmValue) {
            confirmPasswordError.textContent = 'Please confirm your new password.';
            return false;
        }
        if (passwordValue !== confirmValue) {
            confirmPasswordError.textContent = 'Passwords do not match.';
            return false;
        }
        confirmPasswordError.textContent = '';
        return true;
    }

    newPasswordInput.addEventListener('input', function () {
        validateNewPassword();
        validateConfirmPassword();
    });
    confirmPasswordInput.addEventListener('input', validateConfirmPassword);

    form.addEventListener('submit', async function (event) {
        event.preventDefault();
        const isValid = validateNewPassword() && validateConfirmPassword();
        if (!isValid) {
            return;
        }

        const email = sessionStorage.getItem('verifiedEmail');
        const password = newPasswordInput.value;

        try {
            const res = await fetch('../api/reset_password.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();

            if (!res.ok) {
                alert(data.error || "Password reset failed");
                return;
            }

            alert('Password reset successful. You can now sign in.');
            window.location.replace('../login.html');
        } catch (err) {
            console.error(err);
            alert('An error occurred during password reset.');
        }
    });
});