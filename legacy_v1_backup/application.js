// ===========================
// AUTH GUARD
// ===========================
if (!localStorage.getItem('loggedUser')) {
    sessionStorage.setItem('redirectAfterLogin', 'application.html');
    window.location.href = 'login.html';
}

// ===========================
// PROFILE AUTO-FILL
// ===========================
const loggedEmail = localStorage.getItem('loggedUser');
async function autoFillProfile() {
    if (!loggedEmail) return;
    
    // Set email immediately
    const emailField = document.getElementById('email');
    if (emailField) {
        emailField.value = loggedEmail;
        emailField.readOnly = true;
    }

    try {
        const res = await fetch(`api/get_dashboard.php?email=${encodeURIComponent(loggedEmail)}`);
        if (!res.ok) return;
        const data = await res.json();
        const user = data.user;
        
        if (user) {
            if (user.full_name) document.getElementById('full-name').value = user.full_name;
            if (user.phone) document.getElementById('phone').value = user.phone;
            if (user.address) document.getElementById('address').value = user.address;
        }
    } catch (err) {
        console.error('Auto-fill error:', err);
    }
}
autoFillProfile();

// ===========================
// VALIDATION HELPERS
// ===========================
function setErr(errId, msg, fieldId) {
    const errEl = document.getElementById(errId);
    if (errEl) errEl.textContent = msg;
    if (fieldId) {
        const f = document.getElementById(fieldId);
        if (f) f.classList.add('input-error');
    }
}

function clearErr(errId, fieldId) {
    const errEl = document.getElementById(errId);
    if (errEl) errEl.textContent = '';
    if (fieldId) {
        const f = document.getElementById(fieldId);
        if (f) f.classList.remove('input-error');
    }
}

// ===========================
// CHARACTER COUNT
// ===========================
const messageArea = document.getElementById('message');
const charCount = document.getElementById('char-count');
if (messageArea && charCount) {
    messageArea.addEventListener('input', () => {
        const len = messageArea.value.length;
        charCount.textContent = `${len} / 500`;
        charCount.style.color = len >= 500 ? '#ef4444' : '#94a3b8';
    });
}

function validateForm() {
    let ok = true;
    const name = document.getElementById('full-name').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const location = document.getElementById('address').value.trim();
    const prefLocation = document.getElementById('pref-location').value;
    const role = document.getElementById('role').value;
    const message = document.getElementById('message').value.trim();

    // Name: Alphabets and spaces only
    if (!name) { 
        setErr('err-name', 'Name is required', 'full-name'); 
        ok = false; 
    } else if (!/^[A-Za-z\s]+$/.test(name)) {
        setErr('err-name', 'Name must contain only alphabets', 'full-name');
        ok = false;
    } else {
        clearErr('err-name', 'full-name');
    }

    if (!email || !/@/.test(email)) { setErr('err-email', 'Valid email is required', 'email'); ok = false; } else clearErr('err-email', 'email');
    if (!phone) { setErr('err-phone', 'Phone is required', 'phone'); ok = false; } else clearErr('err-phone', 'phone');
    if (!location) { setErr('err-address', 'Location is required', 'address'); ok = false; } else clearErr('err-address', 'address');
    if (!prefLocation) { setErr('err-location', 'Please select a preferred location', 'pref-location'); ok = false; } else clearErr('err-location', 'pref-location');
    if (!role) { setErr('err-role', 'Please select a category', 'role'); ok = false; } else clearErr('err-role', 'role');
    
    if (!message) { 
        setErr('err-message', 'Message is required', 'message'); 
        ok = false; 
    } else if (message.length > 500) {
        setErr('err-message', 'Message is too long (max 500 chars)', 'message');
        ok = false;
    } else {
        clearErr('err-message', 'message');
    }

    return ok;
}

// ===========================
// FORM SUBMIT
// ===========================
async function handleFormSubmit(e) {
    if (e) e.preventDefault();

    if (!validateForm()) return;

    const btnSubmit = document.getElementById('btn-submit');
    btnSubmit.disabled = true;
    btnSubmit.textContent = 'Submitting...';

    const cvFile = document.getElementById('cv-upload').files[0];
    let cvData = null;
    let cvName = null;

    if (cvFile) {
        if (cvFile.size > 2 * 1024 * 1024) {
            alert('File too large. Max 2MB.');
            btnSubmit.disabled = false;
            btnSubmit.textContent = 'Submit';
            return;
        }
        if (cvFile.type !== 'application/pdf') {
            alert('Only PDF files are allowed.');
            btnSubmit.disabled = false;
            btnSubmit.textContent = 'Submit';
            return;
        }
        cvName = cvFile.name;
        cvData = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.readAsDataURL(cvFile);
        });
    }

    const applicant = {
        name: document.getElementById('full-name').value.trim(),
        email: document.getElementById('email').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        address: document.getElementById('address').value.trim(),
        workplace: document.getElementById('pref-location').value,
        role: document.getElementById('role').value,
        experience: document.getElementById('message').value.trim(),
        
        // Default values for other required DB fields
        nationality: 'N/A',
        degree: 'N/A',
        university: 'N/A',
        country: 'N/A',
        specialty: 'N/A',
        shift: 'N/A',
        availability: 'N/A',
        status: 'Pending',
        documents: cvData ? { cv: { name: cvName, data: cvData } } : {}
    };

    try {
        const res = await fetch('api/submit.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(applicant)
        });

        if (!res.ok) {
            const errData = await res.json();
            throw new Error(errData.error || 'Submission failed');
        }

        // Hide form and show success message
        document.getElementById('app-form').style.display = 'none';
        document.querySelector('.form-title-area').style.display = 'none';
        document.getElementById('success-message').style.display = 'block';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
        console.error(err);
        alert(err.message || 'Error submitting application. Please try again.');
        btnSubmit.disabled = false;
        btnSubmit.textContent = 'Submit';
    }
}

document.getElementById('app-form')?.addEventListener('submit', handleFormSubmit);