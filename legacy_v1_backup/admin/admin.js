/* ============================================================
   ADMIN.JS — Full rewrite with server-side auth + all features
   ============================================================ */

const ADMIN_TOKEN_KEY = 'adminToken';
let applicants = [];
let filteredApplicants = [];
let selectedIds = new Set();
let currentApplicantIndex = null;
let activeTab = 'All';
let currentDocRequests = []; // Track current applicant's doc requests

/* ============================================================
   AUTH — Verify server-side session on every page load
   ============================================================ */
async function initAdminSession() {
    const token = sessionStorage.getItem(ADMIN_TOKEN_KEY);
    if (!token) {
        window.location.replace('../user dashboard/user-login.html');
        return false;
    }
    try {
        const res = await fetch('../api/admin_check.php', {
            headers: { 'x-admin-token': token }
        });
        if (!res.ok) {
            sessionStorage.removeItem(ADMIN_TOKEN_KEY);
            window.location.replace('../user dashboard/user-login.html');
            return false;
        }
        document.documentElement.style.visibility = 'visible';
        return true;
    } catch {
        window.location.replace('../user dashboard/user-login.html');
        return false;
    }
}

function authHeader() {
    return { 'x-admin-token': sessionStorage.getItem(ADMIN_TOKEN_KEY) || '' };
}

/* ============================================================
   INIT
   ============================================================ */
(async () => {
    const valid = await initAdminSession();
    if (!valid) return;

    // Show admin email in badge
    const email = sessionStorage.getItem('adminEmail');
    const badge = document.getElementById('admin-badge');
    if (badge && email) badge.textContent = email.split('@')[0];

    loadData();
    bindEvents();
    startSessionTimer();
})();

function startSessionTimer() {
    const sessionDuration = 8 * 60 * 60 * 1000; // 8 hours
    const warnBefore = 10 * 60 * 1000; // 10 minutes

    setInterval(() => {
        const start = sessionStorage.getItem('sessionStart');
        if (!start) return;

        const elapsed = Date.now() - parseInt(start);
        const remaining = sessionDuration - elapsed;

        if (remaining <= 0) {
            alert('Your session has expired. Please log in again.');
            window.location.replace('../user dashboard/user-login.html');
        } else if (remaining <= warnBefore) {
            const mins = Math.ceil(remaining / 60000);
            showSessionWarning(`Your session will expire in ${mins} minute${mins > 1 ? 's' : ''}. Please save your work.`);
        }
    }, 60000); // Check every minute
}

function showSessionWarning(msg) {
    // Check if warning already exists
    if (document.getElementById('session-warning')) return;

    const div = document.createElement('div');
    div.id = 'session-warning';
    div.style.cssText = `
        position: fixed; bottom: 20px; right: 20px; 
        background: #fff7ed; color: #9a3412; border: 1px solid #fed7aa;
        padding: 12px 20px; border-radius: 8px; font-size: 13px; font-weight: 600;
        box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); z-index: 9999;
        display: flex; align-items: center; gap: 10px;
        animation: slideIn 0.3s ease-out;
    `;
    div.innerHTML = `
        <span style="font-size: 18px; color: #c2410c;">!</span>
        <span>${msg}</span>
        <button onclick="this.parentElement.remove()" style="background:none; border:none; color:#c2410c; cursor:pointer; font-size:16px;">&times;</button>
    `;
    document.body.appendChild(div);
}


/* ============================================================
   HELPERS
   ============================================================ */
function formatDate(str) {
    if (!str) return '—';
    const d = new Date(str);
    return isNaN(d.getTime()) ? str : `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
}
function escapeHTML(str) {
    if (!str) return '';
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;'
    };
    return String(str).replace(/[&<>'"]/g, m => map[m]);
}

function extra(a) {
    // Extract the _extra JSON blob saved by application.js
    try {
        if (a.documents && a.documents._extra) return JSON.parse(a.documents._extra);
    } catch { }
    return {};
}

/* ============================================================
   DATA LOADING
   ============================================================ */
async function loadData() {
    try {
        const res = await fetch('../api/get_applicants.php', { headers: authHeader() });
        if (res.status === 401) { window.location.replace('../user dashboard/user-login.html'); return; }
        applicants = await res.json();
        
        // Also load interviews for stats
        const iRes = await fetch('../api/get_interviews.php', { headers: authHeader() });
        const interviews = await iRes.json();
        
        // Also load questions for stats
        const qRes = await fetch('../api/get_questions.php', { headers: authHeader() });
        const questions = await qRes.json();

        applyFilters();
        updateStats(interviews, questions);
    } catch (err) {
        console.error('Error loading data:', err);
    }
}

/* ============================================================
   STATS
   ============================================================ */
function updateStats(interviews = [], questions = []) {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    const stat = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    const sub = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };

    stat('stat-pending', applicants.filter(a => (a.status || 'Pending') === 'Pending').length);
    
    // Interviews today
    const todayInterviews = interviews.filter(i => i.scheduled_date.startsWith(todayStr) && i.status !== 'Cancelled');
    stat('stat-interview-today', todayInterviews.length);
    if (todayInterviews.length > 0) {
        todayInterviews.sort((a,b) => a.scheduled_date.localeCompare(b.scheduled_date));
        const next = new Date(todayInterviews[0].scheduled_date);
        sub('stat-interview-next', `Next: ${next.getHours()}:${String(next.getMinutes()).padStart(2,'0')}`);
    } else {
        sub('stat-interview-next', 'No more for today');
    }



    // Pending questions
    const pendingQuestions = questions.filter(q => (q.status || 'Pending') === 'Pending');
    stat('stat-questions', pendingQuestions.length);

    stat('stat-month', applicants.filter(a => {
        const d = a.applied_date || a.applied || '';
        return d.startsWith(thisMonth);
    }).length);
}

function calculateCompliance(a) {
    const fields = ['phone', 'nationality', 'address', 'degree', 'university', 'specialty', 'experience', 'nmc_pin', 'dbs_number', 'visa_type'];
    let score = 0;
    fields.forEach(f => { if (a[f] && String(a[f]).trim() !== '' && String(a[f]).toLowerCase() !== 'n/a') score += 10; });
    return score;
}

/* ============================================================
   FILTERING
   ============================================================ */
function applyFilters() {
    const search = (document.getElementById('search-input')?.value || '').toLowerCase();
    const status = document.getElementById('filter-status')?.value || '';
    const role = document.getElementById('filter-role')?.value || '';
    const loc = document.getElementById('filter-location')?.value || '';
    const compliance = document.getElementById('filter-compliance')?.value || '';
    const from = document.getElementById('filter-date-from')?.value || '';
    const to = document.getElementById('filter-date-to')?.value || '';

    filteredApplicants = applicants.filter(a => {
        const score = calculateCompliance(a);
        const ex = extra(a);
        const matchSearch = !search ||
            (a.name || '').toLowerCase().includes(search) ||
            String(a.id || '').includes(search);
        const matchStatus = !status || (a.status || 'Pending') === status;
        const matchRole = !role || (a.role || '') === role;
        const matchLoc = !loc || (ex.pref_location || a.workplace || '') === loc;
        
        let matchCompliance = true;
        if (compliance === '100') matchCompliance = score === 100;
        else if (compliance === '70') matchCompliance = score >= 70;
        else if (compliance === '40') matchCompliance = score >= 40;
        else if (compliance === 'low') matchCompliance = score < 40;

        const appDate = a.applied_date || a.applied || '';
        const matchFrom = !from || appDate >= from;
        const matchTo = !to || appDate <= to + 'T23:59:59';
        return matchSearch && matchStatus && matchRole && matchLoc && matchCompliance && matchFrom && matchTo;
    });

    // Sort: strictly newest first (by ID)
    filteredApplicants.sort((a, b) => (b.id || 0) - (a.id || 0));

    renderTable();
}

/* ============================================================
   TABLE RENDER
   ============================================================ */
/* ============================================================
   TABLE RENDER (MODIFIED FOR SECTIONS)
   ============================================================ */
function renderTable() {
    const tbody = document.getElementById('tbody-candidates');
    const titleEl = document.getElementById('candidates-title');
    if (!tbody) return;

    // Update title based on active tab
    if (titleEl) {
        titleEl.textContent = activeTab === 'All' ? 'All Applicants' :
            activeTab === 'Interview Scheduled' ? 'Interviews Scheduled' :
                `${activeTab} Candidates`;
    }

    const listToRender = activeTab === 'All' ? filteredApplicants :
        filteredApplicants.filter(a => (a.status || 'Pending') === activeTab);

    if (!listToRender.length) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:24px; color:#94a3b8; font-size: 0.85rem;">No candidates found in this category</td></tr>`;
        return;
    }

    tbody.innerHTML = listToRender.map((a) => {
        const statusCls = (a.status || 'Pending').toLowerCase().replace(/\s+/g, '-');
        const globalIdx = filteredApplicants.findIndex(fa => fa.id === a.id);

        // Calculate compliance
        const score = calculateCompliance(a);

        let compColor = '#EF4444'; // red
        if (score >= 100) compColor = '#10B981'; // green
        else if (score >= 70) compColor = '#3B82F6'; // blue
        else if (score >= 40) compColor = '#F59E0B'; // amber

        // Expiry check
        let expiryWarning = '';
        if (a.training_expiry) {
            const expDate = new Date(a.training_expiry);
            const now = new Date();
            const diffDays = Math.ceil((expDate - now) / (1000 * 60 * 60 * 24));
            if (diffDays <= 0) expiryWarning = `<span title="Training EXPIRED" style="color:#EF4444; cursor:help; font-weight:bold;">[Expired]</span>`;
            else if (diffDays <= 30) expiryWarning = `<span title="Training expires in ${diffDays} days" style="color:#F59E0B; cursor:help; font-weight:bold;">[Soon]</span>`;
        }

        return `
        <tr data-id="${a.id}">
            <td><strong>${escapeHTML(a.id || '')}</strong></td>
            <td><strong>${escapeHTML(a.name || '')}</strong> ${expiryWarning}</td>
            <td>${escapeHTML(a.role || '')}</td>
            <td><span class="status-badge ${escapeHTML(statusCls)}">${escapeHTML(a.status || 'Pending')}</span></td>
            <td>${formatDate(a.applied_date || a.applied)}</td>
            <td>
                <div class="comp-bar-outer">
                    <div class="comp-bar-inner" style="width:${score}%; background:${compColor};"></div>
                    <span style="position:absolute; right:4px; top:-12px; font-size:10px; font-weight:700; color:${compColor}">${score}%</span>
                </div>
            </td>
            <td>
                <div class="action-group">
                    <button class="btn-primary-sm" onclick="viewDetails(${globalIdx})">View</button>
                    <button class="btn-danger-sm" onclick="deleteApplicant(${globalIdx})">Delete</button>
                </div>
            </td>
        </tr>`;
    }).join('');
}

/* ============================================================
   SELECTION & BULK
   ============================================================ */
function updateBulkBar() {
    const bar = document.getElementById('bulk-bar');
    const count = document.getElementById('bulk-count');
    if (!bar || !count) return;
    bar.classList.toggle('hidden', selectedIds.size === 0);
    count.textContent = `${selectedIds.size} selected`;
}

/* ============================================================
   STATUS UPDATE
   ============================================================ */
async function updateStatus(index, status) {
    const applicant = filteredApplicants[index];
    try {
        const res = await fetch('../api/update_status.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...authHeader() },
            body: JSON.stringify({ id: applicant.id, status })
        });
        if (res.status === 401) { window.location.replace('../user dashboard/user-login.html'); return; }
        applicant.status = status;
        // Sync back to the main array
        const mainIdx = applicants.findIndex(a => a.id === applicant.id);
        if (mainIdx !== -1) applicants[mainIdx].status = status;
        applyFilters();
        updateStats();
    } catch (err) {
        console.error('Status update failed:', err);
    }
}

/* ============================================================
   DELETE
   ============================================================ */
async function deleteApplicant(index) {
    if (!confirm('Delete this applicant? This cannot be undone.')) return;
    const id = filteredApplicants[index].id;
    try {
        await fetch('../api/delete_applicant.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...authHeader() },
            body: JSON.stringify({ id })
        });
        applicants = applicants.filter(a => a.id !== id);
        applyFilters();
        updateStats();
    } catch (err) {
        console.error('Delete failed:', err);
    }
}

/* ============================================================
   VIEW DETAILS
   ============================================================ */
function viewDetails(index) {
    const a = filteredApplicants[index];
    if (!a) return;
    currentApplicantIndex = index;
    const ex = extra(a);

    // Header
    const nameSpan = document.getElementById('modal-title-name');
    if (nameSpan) nameSpan.textContent = a.name || 'Unknown';

    // TAB: OVERVIEW
    const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val || '—';
    };

    setVal('detail-id', a.id);
    setVal('detail-name', a.name);
    setVal('detail-email', a.email);
    setVal('detail-phone', a.phone);
    setVal('detail-applied', formatDate(a.applied_date || a.applied));
    setVal('detail-role', a.role);
    setVal('detail-workplace', a.workplace);
    setVal('detail-address', a.address);
    setVal('detail-experience', a.experience);

    // Profile Extras (Gender, DOB, Age)
    setVal('detail-gender', a.gender);
    setVal('detail-dob', a.dob ? formatDate(a.dob) : '—');
    
    if (a.dob) {
        const birthDate = new Date(a.dob);
        const age = Math.floor((new Date() - birthDate) / (1000 * 60 * 60 * 24 * 365.25));
        setVal('detail-age', isNaN(age) ? '—' : `${age} years`);
    } else {
        setVal('detail-age', '—');
    }

    // Calculate and show compliance in modal
    const fields = ['phone', 'nationality', 'address', 'degree', 'university', 'specialty', 'experience', 'nmc_pin', 'dbs_number', 'visa_type'];
    let score = 0;
    fields.forEach(f => { if (a[f] && String(a[f]).trim() !== '' && String(a[f]).toLowerCase() !== 'n/a') score += 10; });
    const compEl = document.getElementById('detail-compliance');
    if (compEl) {
        let compColor = '#EF4444';
        if (score >= 100) compColor = '#10B981';
        else if (score >= 70) compColor = '#3B82F6';
        else if (score >= 40) compColor = '#F59E0B';
        compEl.textContent = `${score}%`;
        compEl.style.color = compColor;
    }

    const statusBadge = document.getElementById('detail-status-badge');
    if (statusBadge) {
        const statusCls = (a.status || 'Pending').toLowerCase().replace(/\s+/g, '-');
        statusBadge.innerHTML = `<span class="status-badge ${statusCls}">${a.status || 'Pending'}</span>`;
    }

    // TAB: PROFILE & DOCUMENTS
    setVal('detail-nationality', a.nationality);
    setVal('detail-degree', a.degree);
    setVal('detail-university', a.university);
    setVal('detail-specialty', a.specialty);
    setVal('detail-nmc-pin', a.nmc_pin || ex.nmc_pin);
    setVal('detail-dbs-number', a.dbs_number || ex.dbs_number);
    setVal('detail-share-code', a.share_code || ex.share_code);
    setVal('detail-visa-type', a.visa_type || ex.visa_type);
    setVal('detail-training-expiry', a.training_expiry || ex.training_expiry);

    // Load document requests for this applicant
    loadDocRequests(a.email, a.id);

    // Accept/Reject visibility
    const acceptBtn = document.getElementById('modal-accept-btn');
    const rejectBtn = document.getElementById('modal-reject-btn');
    if (acceptBtn) {
        acceptBtn.style.display = (a.status === 'Accepted' || a.status === 'Withdrawn') ? 'none' : '';
    }
    if (rejectBtn) {
        rejectBtn.style.display = (a.status === 'Rejected' || a.status === 'Withdrawn') ? 'none' : '';
    }
    // Reset tabs to first
    switchTab('tab-overview');

    // Load admin notes, interview history, and status audit trail
    loadAdminNotes(a.id);
    loadInterviewHistory(a.id, a.email);
    loadStatusHistory(a.id);

    document.getElementById('detail-modal').classList.remove('hidden');
}

/* ============================================================
   MODAL TABS
   ============================================================ */
function switchTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.modal-tab').forEach(t => t.classList.remove('active'));
    const el = document.getElementById(tabId);
    if (el) el.classList.add('active');
    const btn = document.querySelector(`[data-tab="${tabId}"]`);
    if (btn) btn.classList.add('active');
}

/* ============================================================
   ADMIN NOTES
   ============================================================ */
async function loadAdminNotes(appId) {
    const textarea = document.getElementById('admin-notes-text');
    if (!textarea) return;
    try {
        const res = await fetch(`../api/get_admin_notes.php?appId=${appId}`, { headers: authHeader() });
        const data = await res.json();
        textarea.value = data.notes || '';
    } catch { }
}

async function saveAdminNotes(appId) {
    const notes = document.getElementById('admin-notes-text')?.value || '';
    const msgEl = document.getElementById('notes-saved-msg');
    try {
        await fetch('../api/save_admin_notes.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...authHeader() },
            body: JSON.stringify({ application_id: appId, notes })
        });
        if (msgEl) { msgEl.textContent = 'Saved!'; setTimeout(() => { msgEl.textContent = ''; }, 2000); }
    } catch { if (msgEl) msgEl.textContent = 'Error saving.'; }
}

/* ============================================================
   INTERVIEW HISTORY
   ============================================================ */
async function loadInterviewHistory(appId, email) {
    const container = document.getElementById('interview-history-list');
    if (!container) return;
    try {
        const res = await fetch('../api/get_interviews.php', { headers: authHeader() });
        const all = await res.json();
        const mine = all.filter(i => (String(i.application_id) === String(appId)) || i.applicant_email === email);
        if (!mine.length) { container.innerHTML = '<p class="empty-msg">No interviews scheduled yet.</p>'; return; }
        container.innerHTML = mine.map(i => `
            <div class="interview-history-item">
                <span class="round-badge">Round ${i.round_number}</span>
                <div><strong>${new Date(i.scheduled_date).toLocaleString('en-GB')}</strong></div>
                <div style="font-size:0.8rem; color:#6b7280">Status: ${i.status} ${i.outcome ? '| Outcome: ' + i.outcome : ''}</div>
                ${i.meeting_link ? `<div><a href="${i.meeting_link}" target="_blank" style="font-size:0.8rem">${i.meeting_link}</a></div>` : ''}
                <div class="interview-outcome-btns">
                    <button onclick="recordOutcome(${i.id}, 'Passed', '${i.applicant_email}', ${i.round_number})" class="btn-success" style="padding:4px 10px; font-size:0.78rem;">Passed</button>
                    <button onclick="recordOutcome(${i.id}, 'Failed', '${i.applicant_email}', ${i.round_number})" class="btn-danger" style="padding:4px 10px; font-size:0.78rem;">Failed</button>
                    <button onclick="recordOutcome(${i.id}, 'Cancelled', '${i.applicant_email}', ${i.round_number})" class="btn-ghost" style="padding:4px 10px; font-size:0.78rem;">Cancel</button>
                </div>
            </div>`).join('');
    } catch (err) { console.error(err); }
}

async function recordOutcome(interviewId, outcome, email, round) {
    try {
        await fetch('../api/update_interview.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...authHeader() },
            body: JSON.stringify({ id: interviewId, status: 'Done', outcome, applicant_email: email, round })
        });
        alert(`Outcome "${outcome}" recorded.`);
        if (currentApplicantIndex !== null) {
            const a = filteredApplicants[currentApplicantIndex];
            loadInterviewHistory(a.id, a.email);
        }
    } catch { alert('Error recording outcome.'); }
}

/* ============================================================
   BIND ALL EVENTS
   ============================================================ */
function bindEvents() {

    // Close modal
    document.getElementById('modal-close')?.addEventListener('click', () => {
        document.getElementById('detail-modal').classList.add('hidden');
    });

    // Modal Tabs
    document.querySelectorAll('.modal-tab').forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Accept / Reject
    document.getElementById('modal-accept-btn')?.addEventListener('click', async () => {
        if (currentApplicantIndex === null) return;
        await updateStatus(currentApplicantIndex, 'Accepted');
        const a = filteredApplicants[currentApplicantIndex];
        document.getElementById('detail-status').textContent = 'Accepted';
        document.getElementById('modal-accept-btn').style.display = 'none';
        document.getElementById('modal-reject-btn').style.display = '';
    });

    document.getElementById('modal-reject-btn')?.addEventListener('click', async () => {
        if (currentApplicantIndex === null) return;
        await updateStatus(currentApplicantIndex, 'Rejected');
        const a = filteredApplicants[currentApplicantIndex];
        document.getElementById('detail-status').textContent = 'Rejected';
        document.getElementById('modal-reject-btn').style.display = 'none';
        document.getElementById('modal-accept-btn').style.display = '';
    });

    // Save Notes
    document.getElementById('save-notes-btn')?.addEventListener('click', () => {
        if (currentApplicantIndex === null) return;
        saveAdminNotes(filteredApplicants[currentApplicantIndex].id);
    });

    // Schedule Interview
    document.getElementById('schedule-interview-btn')?.addEventListener('click', async () => {
        if (currentApplicantIndex === null) return;
        const a = filteredApplicants[currentApplicantIndex];
        const date = document.getElementById('interview-date')?.value;
        const round = '1'; // Default to 1 if no round field exists
        const interviewer = document.getElementById('interviewer-name')?.value || '';
        const link = document.getElementById('meeting-link')?.value || '';
        if (!date) { alert('Please select a date and time.'); return; }
        const btn = document.getElementById('schedule-interview-btn');
        btn.disabled = true; btn.textContent = 'Scheduling…';
        try {
            const res = await fetch('../api/schedule_interview.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', ...authHeader() },
                body: JSON.stringify({ application_id: a.id, email: a.email, name: a.name, date, round: parseInt(round), interviewer, meeting_link: link })
            });
            const data = await res.json();
            if (res.ok) {
                alert('Interview scheduled and notification sent!');
                loadInterviewHistory(a.id, a.email);
                loadData();
            } else { alert(data.error || 'Failed to schedule interview.'); }
        } catch { alert('Error scheduling interview.'); }
        finally { btn.disabled = false; btn.textContent = 'Schedule & Notify'; }
    });

    // Send Custom Notification
    document.getElementById('send-notif-btn')?.addEventListener('click', async () => {
        if (currentApplicantIndex === null) return;
        const a = filteredApplicants[currentApplicantIndex];
        const title = document.getElementById('notif-title')?.value.trim();
        const message = document.getElementById('notif-message')?.value.trim();
        const type = document.getElementById('notif-type')?.value || 'info';
        if (!title || !message) { alert('Please enter a title and message.'); return; }
        try {
            await fetch('../api/send_notification.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', ...authHeader() },
                body: JSON.stringify({ email: a.email, title, message, type })
            });
            alert('Notification sent!');
            document.getElementById('notif-title').value = '';
            document.getElementById('notif-message').value = '';
        } catch { alert('Error sending notification.'); }
    });

    // Search
    document.getElementById('search-input')?.addEventListener('input', applyFilters);

    // Filters
    ['filter-status', 'filter-role', 'filter-location', 'filter-compliance', 'filter-date-from', 'filter-date-to'].forEach(id => {
        document.getElementById(id)?.addEventListener('change', applyFilters);
    });

    // Clear filters
    document.getElementById('clear-filters')?.addEventListener('click', () => {
        ['filter-status', 'filter-role', 'filter-location', 'filter-date-from', 'filter-date-to'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
        document.getElementById('search-input').value = '';
        applyFilters();
    });

    // Select All
    document.getElementById('select-all')?.addEventListener('change', function () {
        selectedIds.clear();
        if (this.checked) filteredApplicants.forEach(a => selectedIds.add(a.id));
        renderTable();
        updateBulkBar();
    });

    // Bulk Reject
    document.getElementById('bulk-reject')?.addEventListener('click', async () => {
        if (!selectedIds.size || !confirm(`Reject ${selectedIds.size} applicant(s)?`)) return;
        for (const id of selectedIds) {
            const idx = filteredApplicants.findIndex(a => a.id === id);
            if (idx !== -1) await updateStatus(idx, 'Rejected');
        }
        selectedIds.clear();
        updateBulkBar();
    });

    // Bulk Export
    document.getElementById('bulk-export')?.addEventListener('click', () => {
        const rows = filteredApplicants.filter(a => selectedIds.has(a.id));
        exportCSV(rows);
    });

    // Bulk Message
    document.getElementById('bulk-message')?.addEventListener('click', () => {
        document.getElementById('bulk-message-modal')?.classList.remove('hidden');
    });
    document.getElementById('bulk-modal-close')?.addEventListener('click', () => {
        document.getElementById('bulk-message-modal')?.classList.add('hidden');
    });
    document.getElementById('bulk-send-notif-btn')?.addEventListener('click', async () => {
        const title = document.getElementById('bulk-notif-title')?.value.trim();
        const message = document.getElementById('bulk-notif-message')?.value.trim();
        if (!title || !message) { alert('Please enter a title and message.'); return; }
        const targets = filteredApplicants.filter(a => selectedIds.has(a.id));
        for (const a of targets) {
            await fetch('../api/send_notification.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', ...authHeader() },
                body: JSON.stringify({ email: a.email, title, message, type: 'info' })
            });
        }
        alert(`Message sent to ${targets.length} applicant(s).`);
        document.getElementById('bulk-message-modal')?.classList.add('hidden');
    });

    // Bulk Clear
    document.getElementById('bulk-clear')?.addEventListener('click', () => {
        selectedIds.clear();
        renderTable();
        updateBulkBar();
    });

    // Export All CSV
    document.getElementById('export-button')?.addEventListener('click', () => exportCSV(applicants));

    // Admin Tabs
    document.querySelectorAll('.admin-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.admin-tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeTab = btn.dataset.status;
            renderTable();
        });
    });

    // Link Stats Cards to Tabs
    const statCards = {
        'stat-pending': 'Pending',
        'stat-accepted': 'Accepted',
        'stat-rejected': 'Rejected',
        'stat-interview': 'Interview Scheduled',
        'stat-month': 'All'
    };

    Object.keys(statCards).forEach(id => {
        const card = document.getElementById(id)?.closest('.stat-card');
        if (card) {
            card.style.cursor = 'pointer';
            card.addEventListener('click', () => {
                if (id === 'stat-questions') {
                    window.location.href = 'questions.html';
                    return;
                }
                if (id === 'stat-interview-today') {
                    window.location.href = 'interviews.html';
                    return;
                }
                const status = statCards[id];
                const tab = document.querySelector(`.admin-tab-btn[data-status="${status}"]`);
                if (tab) tab.click();
            });
        }
    });

    // Logout
    document.getElementById('logout-btn')?.addEventListener('click', async () => {
        await fetch('../api/logout.php', { method: 'POST', headers: authHeader() });
        sessionStorage.removeItem(ADMIN_TOKEN_KEY);
        sessionStorage.removeItem('adminEmail');
        localStorage.removeItem('isAdmin');
        window.location.replace('../login.html');
    });
}

async function updateApplicantStatus(status) {
    if (currentApplicantIndex === null) return;
    const a = filteredApplicants[currentApplicantIndex];
    if (!confirm(`Are you sure you want to change status to ${status}?`)) return;

    try {
        const res = await fetch('../api/update_status.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...authHeader() },
            body: JSON.stringify({ application_id: a.id, status })
        });
        if (res.ok) {
            alert(`Status updated to ${status}`);
            // Update local data
            a.status = status;
            // Refresh modal view if open
            viewDetails(currentApplicantIndex);
            // Reload all data to refresh tables
            loadData();
            // Refresh status history
            loadStatusHistory(a.id);
        } else {
            const err = await res.json();
            alert(err.error || 'Failed to update status');
        }
    } catch {
        alert('Network error while updating status');
    }
}

async function loadStatusHistory(appId) {
    const list = document.getElementById('status-history-list');
    if (!list) return;

    try {
        const res = await fetch(`../api/get_status_history.php?appId=${appId}`, { headers: authHeader() });
        const history = await res.json();

        if (!history || history.length === 0) {
            list.innerHTML = '<p class="empty-msg">No status changes recorded yet.</p>';
            return;
        }

        list.innerHTML = history.map(h => `
            <div style="background: #f8fafc; padding: 10px; border-radius: 8px; border-left: 4px solid #4a7cff; font-size: 13px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                    <span style="font-weight: 600; color: #1e293b;">${h.old_status} ➔ ${h.new_status}</span>
                    <span style="color: #64748b; font-size: 11px;">${new Date(h.changed_at).toLocaleString('en-GB')}</span>
                </div>
                <div style="color: #64748b; font-size: 12px;">Changed by: ${h.changed_by}</div>
            </div>
        `).join('');
    } catch (err) {
        console.error('Error loading status history:', err);
        list.innerHTML = '<p class="empty-msg">Error loading history.</p>';
    }
}

/* ============================================================
   CSV EXPORT
   ============================================================ */
function exportCSV(rows) {
    const header = 'ID,Name,Role,Status,Email,Phone,Applied Date';
    const csv = rows.map(a =>
        `${a.id},"${a.name || ''}","${a.role || ''}","${a.status || ''}","${a.email || ''}","${a.phone || ''}","${formatDate(a.applied_date || a.applied)}"`
    ).join('\n');
    const blob = new Blob([`${header}\n${csv}`], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = `applicants_${Date.now()}.csv`; link.click();
}

/* ============================================================
   DOCUMENT REQUEST SYSTEM
   ============================================================ */

// Toggle custom name input when "Other" is selected
document.getElementById('doc-request-select')?.addEventListener('change', function () {
    const custom = document.getElementById('doc-request-custom');
    if (custom) custom.style.display = this.value === 'Other' ? '' : 'none';
});

// Send document request
document.getElementById('send-doc-request-btn')?.addEventListener('click', async () => {
    const select = document.getElementById('doc-request-select');
    const custom = document.getElementById('doc-request-custom');
    const msgEl = document.getElementById('doc-request-msg');
    let docName = select.value;
    if (docName === 'Other') docName = custom.value.trim();
    if (!docName) {
        if (msgEl) { msgEl.textContent = 'Please select a document type.'; msgEl.style.color = '#D97706'; }
        return;
    }

    const a = filteredApplicants[currentApplicantIndex];
    if (!a) return;

    const existing = currentDocRequests.find(r => r.doc_name.toLowerCase() === docName.toLowerCase());
    let isUpdate = false;
    if (existing) {
        const msg = existing.status === 'Uploaded' 
            ? `Applicant has already uploaded "${docName}". Request an updated one?`
            : `"${docName}" has already been requested (Status: ${existing.status}). Request again?`;
        if (!confirm(msg)) return;
        isUpdate = true;
    }

    try {
        const res = await fetch('../api/admin_request_document.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...authHeader() },
            body: JSON.stringify({ email: a.email, application_id: a.id, doc_name: docName, is_update: isUpdate })
        });
        const data = await res.json();
        if (res.ok) {
            if (msgEl) { msgEl.textContent = `"${docName}" requested successfully!`; msgEl.style.color = '#16A34A'; }
            select.value = '';
            if (custom) { custom.value = ''; custom.style.display = 'none'; }
            loadDocRequests(a.email, a.id);
        } else {
            if (msgEl) { msgEl.textContent = data.error || 'Failed to send request.'; msgEl.style.color = '#DC2626'; }
        }
    } catch {
        if (msgEl) { msgEl.textContent = 'Network error.'; msgEl.style.color = '#DC2626'; }
    }
});

// Load and render document requests for an applicant
async function loadDocRequests(email, appId) {
    const container = document.getElementById('doc-requests-list');
    if (!container) return;
    try {
        console.log(`Loading doc requests for: ${email}`);
        const res = await fetch(`../api/admin_get_doc_requests.php?email=${encodeURIComponent(email)}`, { headers: authHeader() });
        const requests = await res.json();
        currentDocRequests = requests; // Save for duplicate checking
        console.log(`Found ${requests.length} requests`);

        if (!requests.length) {
            container.innerHTML = '<p class="empty-msg" style="grid-column:1/-1;">No documents requested yet.</p>';
            return;
        }

        container.innerHTML = requests.map(r => {
            const isUploaded = r.status === 'Uploaded';
            const statusColor = isUploaded ? '#16A34A' : '#D97706';
            const statusBg = isUploaded ? '#DCFCE7' : '#FEF3C7';
            const statusIcon = '';

            const isImg = r.file_data && (r.file_data.startsWith('data:image') || (r.file_name && /\.(jpg|jpeg|png)$/i.test(r.file_name)));
            let actions = '';
            if (isUploaded && r.file_data) {
                actions = `
                    <div style="display:flex; gap:6px; margin-top:8px;">
                        <a href="${r.file_data}" target="_blank" class="btn-primary-sm" style="font-size:10px; flex:1; text-align:center; text-decoration:none;">View File</a>
                        <a href="${r.file_data}" download="${r.file_name || r.doc_name}" class="btn-ghost-sm" style="font-size:10px; flex:1; text-align:center; text-decoration:none;">Download</a>
                    </div>`;
            }

            return `
            <div style="padding:12px; border:1px solid var(--border-color,#e2e8f0); border-radius:10px; background:#fff;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                    <div style="font-size:12px; font-weight:700; color:var(--text-secondary,#475569); text-transform:uppercase;">${escapeHTML(r.doc_name)}</div>
                    <span style="font-size:10px; font-weight:600; padding:2px 8px; border-radius:99px; background:${statusBg}; color:${statusColor};">${r.status}</span>
                </div>
                ${isUploaded ? `<div style="font-size:11px; color:#6b7280;">File: ${escapeHTML(r.file_name || 'file')}</div>` : ''}
                <div style="font-size:10px; color:#94a3b8; margin-top:4px;">Requested: ${r.requested_at ? new Date(r.requested_at).toLocaleDateString('en-GB') : '—'}</div>
                ${isUploaded ? `<div style="font-size:10px; color:#16A34A;">Uploaded: ${r.uploaded_at ? new Date(r.uploaded_at).toLocaleDateString('en-GB') : '—'}</div>` : ''}
                ${actions}
            </div>`;
        }).join('');
    } catch (err) {
        console.error('Error loading doc requests:', err);
        container.innerHTML = '<p class="empty-msg" style="grid-column:1/-1;">Error loading requests.</p>';
    }
}