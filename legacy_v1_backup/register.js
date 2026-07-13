document.addEventListener('DOMContentLoaded', function () {
    // 🔐 Prevent copy paste on passwords
    document.querySelectorAll('input[type="password"]').forEach(input => {
        ['copy', 'paste', 'cut', 'drop'].forEach(event => {
            input.addEventListener(event, e => e.preventDefault());
        });
    });

    const form         = document.getElementById('register-form');
    const nameInput    = document.getElementById('register-name');
    const emailInput   = document.getElementById('register-email');
    const passwordInput = document.getElementById('register-password');
    const confirmInput = document.getElementById('register-confirm-password');

    const nameError    = document.getElementById('register-name-error');
    const emailError   = document.getElementById('register-email-error');
    const passwordError = document.getElementById('register-password-error');
    const confirmError = document.getElementById('register-confirm-password-error');

    function validateName() {
        const value = nameInput.value.trim();
        if (!value) {
            nameError.textContent = 'Full name is required.';
            return false;
        }
        if (value.length < 2) {
            nameError.textContent = 'Name must be at least 2 characters.';
            return false;
        }
        nameError.textContent = '';
        return true;
    }

    function validateEmail() {
        const value = emailInput.value.trim();
        if (!value) {
            emailError.textContent = 'Email is required.';
            return false;
        }
        if (!value.includes('@')) {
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

    function validateConfirmPassword() {
        const passwordValue = passwordInput.value;
        const confirmValue  = confirmInput.value;
        if (!confirmValue) {
            confirmError.textContent = 'Please confirm your password.';
            return false;
        }
        if (passwordValue !== confirmValue) {
            confirmError.textContent = 'Passwords do not match.';
            return false;
        }
        confirmError.textContent = '';
        return true;
    }

    nameInput.addEventListener('input', validateName);
    emailInput.addEventListener('input', validateEmail);
    passwordInput.addEventListener('input', function () {
        validatePassword();
        validateConfirmPassword();
    });
    confirmInput.addEventListener('input', validateConfirmPassword);

    form.addEventListener('submit', async function (event) {
        event.preventDefault();

        const isValid = validateName() && validateEmail() && validatePassword() && validateConfirmPassword();
        if (!isValid) return;

        const name     = nameInput.value.trim();
        const email    = emailInput.value.trim();
        const password = passwordInput.value;

        try {
            const res = await fetch('api/register.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password })
            });
            const data = await res.json();

            if (!res.ok) {
                alert(data.error || "Registration failed");
                return;
            }

            alert('Registration successful! Please login.');
            window.location.href = 'login.html';
        } catch (err) {
            console.error(err);
            alert('An error occurred during registration.');
        }
    });
});