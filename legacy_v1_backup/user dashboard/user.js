/* ============================================================
   USER DASHBOARD — user.js  (LIVE version)
   Polls every 30 seconds so changes made in the admin panel
   (status updates, notifications, interview schedules,
    question answers) are visible here without a refresh.
   ============================================================ */

// ── AUTH GUARD ───────────────────────────────────────────────
const userEmail = localStorage.getItem('loggedUser');
if (!userEmail) { window.location.replace('user-login.html'); }

// ── STATE ────────────────────────────────────────────────────
let dashData   = { applications: [], interviews: [], notifications: [], questions: [] };
let pollTimer  = null;
let lastLoaded = null;
const POLL_MS  = 30_000; // 30 seconds

// Internal navigation history (section names)
const navHistory = ['dashboard'];
let currentSection = 'dashboard';

// ── HELPERS ──────────────────────────────────────────────────
const $ = id => document.getElementById(id);

function fmtDate(d) {
    if (!d) return '—';
    const date = new Date(d);
    const dateStr = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    const timeStr = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    return `${dateStr} ${timeStr}`;
}
function fmtDateTime(d) {
    if (!d) return '—';
    return new Date(d).toLocaleString('en-GB', {
        day: 'numeric', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
    });
}
function timeAgo(d) {
    if (!d) return '';
    const s = Math.floor((Date.now() - new Date(d)) / 1000);
    if (s < 60)    return 'Just now';
    if (s < 3600)  return `${Math.floor(s/60)} min ago`;
    if (s < 86400) return `${Math.floor(s/3600)} hr${Math.floor(s/3600)>1?'s':''} ago`;
    const days = Math.floor(s/86400);
    return days === 1 ? 'Yesterday' : `${days} days ago`;
}
function getUserName() {
    const u = localStorage.getItem('userName') || userEmail.split('@')[0];
    return u.charAt(0).toUpperCase() + u.slice(1);
}
function initials(name) {
    if (!name) return '?';
    return name.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2);
}

function statusBadge(s) {
    const map = {
        'Pending':             'b-amber',
        'Under Review':        'b-amber',
        'Shortlisted':         'b-purple',
        'Interview Scheduled': 'b-blue',
        'Accepted':            'b-green',
        'Rejected':            'b-red',
    };
    return `<span class="badge ${map[s]||'b-gray'}">${s||'Unknown'}</span>`;
}

function notifIcon(type) {
    const map = {
        success:   { cls:'ni-s', icon:'' },
        error:     { cls:'ni-r', icon:'X' },
        info:      { cls:'ni-i', icon:'i' },
        warning:   { cls:'ni-w', icon:'!' },
        interview: { cls:'ni-i', icon:'' },
    };
    const t = map[type] || map.info;
    return `<div class="ni ${t.cls}">${t.icon}</div>`;
}

// ── SECTION SWITCHING ────────────────────────────────────────
const SECTION_TITLES = {
    dashboard:     'Dashboard',
    applications:  'My Applications',
    interviews:    'My Interviews',
    documents:     'Documents',
    notifications: 'Notifications',
    questions:     'Ask a Question',
    profile:       'My Profile',
};

function updateBackBtn() {
    const btn = $('back-btn');
    if (!btn) return;
    if (navHistory.length > 1) {
        btn.style.display = 'flex';
    } else {
        btn.style.display = 'none';
    }
}

function switchSection(target, addToHistory = true) {
    if (addToHistory && target !== currentSection) {
        navHistory.push(target);
    }
    currentSection = target;

    document.querySelectorAll('.nav-item[data-section]').forEach(el => {
        el.classList.toggle('active', el.dataset.section === target);
    });
    document.querySelectorAll('[id^="section-"]').forEach(el => {
        el.style.display = el.id === `section-${target}` ? '' : 'none';
    });
    if ($('topbar-title')) $('topbar-title').textContent = SECTION_TITLES[target] || 'Dashboard';

    updateBackBtn();
}

function goBack() {
    if (navHistory.length <= 1) return;
    navHistory.pop();                          // remove current
    const prev = navHistory[navHistory.length - 1]; // peek previous
    switchSection(prev, false);                // navigate without pushing again
}

// Wire up back button
$('back-btn')?.addEventListener('click', goBack);

document.querySelectorAll('.nav-item[data-section]').forEach(el => {
    el.addEventListener('click', () => switchSection(el.dataset.section));
});
$('notif-icon-btn')?.addEventListener('click', () => switchSection('notifications'));
$('sidebar-avatar')?.addEventListener('click', () => switchSection('profile'));
// edit-profile-btn removed - form is always visible
// cancel-edit-btn removed - no toggle needed
$('topbar-avatar')?.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleProfilePopup();
});

// Close popup when clicking outside
document.addEventListener('click', (e) => {
    const popup = $('profile-popup');
    if (popup && popup.style.display === 'flex' && !popup.contains(e.target) && e.target.id !== 'topbar-avatar') {
        closeProfilePopup();
    }
    
    // Close mobile sidebar when clicking outside (overlay)
    if (e.target.id === 'sidebar-overlay') {
        toggleMobileMenu(false);
    }
});

// ── MOBILE MENU ──────────────────────────────────────────────
function toggleMobileMenu(open) {
    const sidebar = document.querySelector('.sidebar');
    const overlay = $('sidebar-overlay');
    if (sidebar) sidebar.classList.toggle('mobile-open', open);
    if (overlay) overlay.classList.toggle('active', open);
}

$('mobile-menu-btn')?.addEventListener('click', () => toggleMobileMenu(true));

// Auto-close sidebar on mobile when navigating
document.querySelectorAll('.nav-item').forEach(el => {
    el.addEventListener('click', () => {
        if (window.innerWidth <= 768) toggleMobileMenu(false);
    });
});

function toggleProfilePopup() {
    const popup = $('profile-popup');
    if (!popup) return;
    const isVisible = popup.style.display === 'flex';
    popup.style.display = isVisible ? 'none' : 'flex';
}

function closeProfilePopup() {
    const popup = $('profile-popup');
    if (popup) popup.style.display = 'none';
}

// ── LOGOUT ───────────────────────────────────────────────────
$('logout-btn')?.addEventListener('click', () => {
    if (!confirm('Are you sure you want to sign out?')) return;
    clearInterval(pollTimer);
    fetch('../api/logout.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail })
    }).finally(() => {
        ['loggedUser','userEmail','isAdmin'].forEach(k => localStorage.removeItem(k));
        sessionStorage.clear();
        window.location.replace('user-login.html');
    });
});

// ── FETCH ─────────────────────────────────────────────────────
async function loadDashboard(silent = false) {
    try {
        const res = await fetch(`../api/get_dashboard.php?email=${encodeURIComponent(userEmail)}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const newData = await res.json();

        // Detect changes (new notifications / status changes) for toast
        if (lastLoaded) {
            const newNotifs = newData.notifications.filter(
                n => !dashData.notifications.some(o => o.id === n.id)
            );
            if (newNotifs.length) showToast(`${newNotifs.length} new notification${newNotifs.length>1?'s':''}!`);

            const statusChanged = newData.applications.filter(na => {
                const old = dashData.applications.find(a => a.id === na.id);
                return old && old.status !== na.status;
            });
            if (statusChanged.length) {
                showToast(`Application status updated: ${statusChanged.map(a=>a.status).join(', ')}`);
            }
        }

        // Filter out withdrawn applications so they don't show in the dashboard/application page
        if (newData.applications) {
            newData.applications = newData.applications.filter(a => a.status !== 'Withdrawn');
        }

        dashData   = newData;
        lastLoaded = new Date();
        
        // Ensure document statuses are loaded before rendering to avoid 0% compliance flicker
        await loadDocRequestStatuses();
        
        renderAll();
        updateLastRefreshed();
    } catch (err) {
        console.error('Dashboard load error:', err);
        if (!silent) $('topbar-sub').textContent = 'Could not load data. Retrying...';
    }
}

function updateLastRefreshed() {
    const el = $('last-refreshed');
    if (el && lastLoaded) el.textContent = `Last updated: ${lastLoaded.toLocaleTimeString('en-GB')}`;
}

// ── TOAST ─────────────────────────────────────────────────────
function showToast(msg) {
    let toast = document.getElementById('ud-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'ud-toast';
        toast.style.cssText = `
            position:fixed;bottom:28px;right:28px;background:#0F172A;color:#fff;
            font-size:13px;font-weight:500;padding:12px 20px;border-radius:10px;
            box-shadow:0 8px 24px rgba(0,0,0,.18);z-index:9999;
            transition:opacity .3s;opacity:0;`;
        document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.style.opacity = 1;
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => { toast.style.opacity = 0; }, 4000);
}

// ── RENDER ALL ────────────────────────────────────────────────
function renderAll() {
    const { user, applications: apps, interviews: ivs, notifications: notifs, questions } = dashData;

    const name = user?.name || getUserName();
    const storedAvatar = localStorage.getItem(`userAvatar_${userEmail}`);

    $('topbar-title')   && ($('topbar-title').textContent = `Welcome back, ${name}`);
    $('topbar-sub')     && ($('topbar-sub').textContent   = `${userEmail}  ·  ${apps.length} application${apps.length!==1?'s':''}`);
    $('sidebar-name')   && ($('sidebar-name').textContent  = name);
    $('profile-name-big') && ($('profile-name-big').textContent = name);

    const avHTML = storedAvatar 
        ? `<img src="${storedAvatar}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">`
        : initials(name);

    if ($('sidebar-avatar')) $('sidebar-avatar').innerHTML = avHTML;
    if ($('topbar-avatar')) $('topbar-avatar').innerHTML = avHTML;
    if ($('profile-avatar-big')) $('profile-avatar-big').innerHTML = avHTML;
    if ($('popup-avatar')) $('popup-avatar').innerHTML = avHTML;

    // Populate Popup Info
    if ($('popup-name')) $('popup-name').textContent = name;
    if ($('popup-email')) $('popup-email').textContent = userEmail;
    if ($('popup-phone')) {
        const phone = apps.length > 0 ? (apps[0].phone || '—') : '—';
        $('popup-phone').textContent = phone;
    }
    
    if ($('btn-clear-photo')) {
        $('btn-clear-photo').style.display = storedAvatar ? 'block' : 'none';
    }

    renderHeroStats(apps, ivs, notifs);
    renderRecruitmentChecklist(apps, ivs);
    renderDashNotifications(notifs);
    renderDashApplications(apps);
    renderDashInterview(ivs);
    renderAllApplications(apps);
    renderAllInterviews(ivs);
    renderAllNotifications(notifs);
    renderDocumentVault();
    renderJourney(apps, ivs);
    renderProfile(user, apps);
}

function renderHeroStats(apps, ivs, notifs) {
    const name = dashData.user?.name || getUserName();
    
    // Dynamic Greeting
    const hour = new Date().getHours();
    let greet = 'Good morning';
    if(hour >= 12) greet = 'Good afternoon';
    if(hour >= 17) greet = 'Good evening';
    if ($('hero-greeting')) $('hero-greeting').textContent = `${greet}, ${name.split(' ')[0]}!`;

    // Stats
    if ($('h-stat-apps')) $('h-stat-apps').textContent = apps.length;
    
    // Compliance Score
    const uploadedCount = docRequestsCache.filter(r => r.status === 'Uploaded').length;
    const totalRequired = REQUIRED_DOCS.length;
    const compliancePct = totalRequired > 0 ? Math.round((uploadedCount / totalRequired) * 100) : 0;
    
    if ($('h-stat-compliance')) $('h-stat-compliance').textContent = `${compliancePct}%`;
    if ($('compliance-pct')) $('compliance-pct').textContent = `${compliancePct}%`;
    if ($('compliance-bar-fill')) $('compliance-bar-fill').style.width = `${compliancePct}%`;
    
    const statusText = compliancePct === 100 ? 'Verified & Ready' : (compliancePct > 50 ? 'Almost there' : 'Incomplete');
    if ($('compliance-status-text')) $('compliance-status-text').textContent = statusText;
}

function renderRecruitmentChecklist(apps, ivs) {
    const list = $('hr-checklist');
    if (!list) return;

    let html = '';
    
    // 1. Missing Documents (High Priority)
    const missingDocs = REQUIRED_DOCS.filter(d => !docRequestsCache.some(r => r.doc_name === d && r.status === 'Uploaded'));
    if (missingDocs.length > 0) {
        html += `
        <div style="display:flex; align-items:center; gap:12px; padding:12px; background:var(--amber-bg); border-radius:var(--r-sm); border:1px solid #FDE68A;">
            <div style="font-size:14px; font-weight:700; color:var(--amber-txt);">!</div>
            <div style="flex:1;">
                <div style="font-size:13px; font-weight:700; color:var(--amber-txt);">Action: Upload Missing Documents</div>
                <div style="font-size:11px; color:var(--amber-txt); opacity:0.8;">You have ${missingDocs.length} compliance items pending.</div>
            </div>
            <button onclick="switchSection('documents')" style="background:var(--amber-txt); color:#fff; border:none; padding:6px 12px; border-radius:6px; font-size:11px; font-weight:600; cursor:pointer;">Fix Now</button>
        </div>`;
    }

    // 2. Upcoming Interviews
    const upcoming = ivs.filter(i => new Date(i.scheduled_date) > new Date());
    if (upcoming.length > 0) {
        const next = upcoming[0];
        html += `
        <div style="display:flex; align-items:center; gap:12px; padding:12px; background:var(--blue-bg); border-radius:var(--r-sm); border:1px solid #BFDBFE;">
            <div style="font-size:14px; font-weight:700; color:var(--blue-txt);">i</div>
            <div style="flex:1;">
                <div style="font-size:13px; font-weight:700; color:var(--blue-txt);">Upcoming Interview</div>
                <div style="font-size:11px; color:var(--blue-txt); opacity:0.8;">Round ${next.round_number || 1} on ${new Date(next.scheduled_date).toLocaleDateString()}.</div>
            </div>
            <button onclick="switchSection('interviews')" style="background:var(--blue-txt); color:#fff; border:none; padding:6px 12px; border-radius:6px; font-size:11px; font-weight:600; cursor:pointer;">Prepare</button>
        </div>`;
    }

    // 3. Next Steps (HR Feedback)
    if (apps.length > 0) {
        const latest = apps[0];
        if (latest.status === 'Pending') {
            html += `
            <div style="display:flex; align-items:center; gap:12px; padding:12px; background:var(--gray-bg); border-radius:var(--r-sm); border:1px solid var(--border);">
                <div style="font-size:14px; font-weight:700; color:var(--text-secondary);">?</div>
                <div style="flex:1;">
                    <div style="font-size:13px; font-weight:700; color:var(--text-primary);">Under HR Review</div>
                    <div style="font-size:11px; color:var(--text-secondary);">Your application for ${latest.role} is being screened.</div>
                </div>
            </div>`;
        }
    }

    if (!html) {
        html = `
        <div style="text-align:center; padding:30px 20px; color:var(--text-muted);">
            <div style="font-size:24px; margin-bottom:8px; font-weight:800; color:var(--brand);">NG</div>
            <div style="font-size:13px; font-weight:600; color:var(--text-primary);">Everything is in order!</div>
            <p style="font-size:11px; margin-top:4px;">Our HR team will reach out if further details are needed.</p>
        </div>`;
    }

    list.innerHTML = html;
}

function calculateCompliance(a) {
    if (!a) return 0;
    const fields = [
        'phone', 'nationality', 'address', 'degree', 'university', 
        'specialty', 'experience', 'nmc_pin', 'dbs_number', 'visa_type'
    ];
    let score = 0;
    fields.forEach(f => {
        if (a[f] && String(a[f]).trim() !== '' && String(a[f]).toLowerCase() !== 'n/a') {
            score += 10;
        }
    });
    return score;
}

// ── STATS CARDS ───────────────────────────────────────────────
function renderStats() { return; // Replaced by renderHeroStats 
    const active = apps.filter(a => !['Rejected'].includes(a.status)).length;
    $('stat-active').textContent = `${active} active`;

    // Current status — most recent non-rejected
    const current = apps.find(a => a.status !== 'Rejected') || apps[0];
    if (current) {
        $('stat-status').innerHTML = statusBadge(current.status);
        $('stat-role').textContent  = current.role || '';
    } else {
        $('stat-status').textContent = '—';
        $('stat-role').textContent   = 'No applications yet';
    }

    // Interviews
    const upcoming = ivs.filter(i => new Date(i.scheduled_date) > new Date())
                        .sort((a,b)=>new Date(a.scheduled_date)-new Date(b.scheduled_date));
    $('stat-interviews').textContent = upcoming.length;
    if (upcoming.length) {
        const days = Math.ceil((new Date(upcoming[0].scheduled_date)-new Date())/86400000);
        $('stat-interview-hint').textContent = days === 0 ? 'Today!' : `In ${days} day${days>1?'s':''}`;
        $('stat-interview-hint').className   = 'stat-hint sh-amber';
    } else {
        $('stat-interview-hint').textContent = 'None upcoming';
        $('stat-interview-hint').className   = 'stat-hint sh-gray';
    }

    // Notifications
    const unread = notifs.filter(n => !n.is_read).length;
    $('stat-notifs').textContent      = notifs.length;
    $('stat-notif-hint').textContent  = unread > 0 ? `${unread} unread` : 'All read';
    $('stat-notif-hint').className    = `stat-hint ${unread>0?'sh-blue':'sh-gray'}`;

    if (unread > 0) {
        $('notif-badge').textContent  = unread;
        $('notif-badge').style.display = '';
        $('notif-dot').style.display  = '';
    } else {
        $('notif-badge').style.display = 'none';
        $('notif-dot').style.display  = 'none';
    }

        // Compliance
    const score = calculateCompliance(current);
    const compEl = $('stat-compliance');
    if (compEl) {
        compEl.textContent = `${score}%`;
        const hint = $('stat-compliance-hint');
        
        // Expiry check for warning
        let expiryMsg = '';
        if (current && current.training_expiry) {
            const diff = Math.ceil((new Date(current.training_expiry) - new Date()) / 86400000);
            if (diff <= 0) expiryMsg = ' (Training Expired!)';
            else if (diff <= 30) expiryMsg = ` (${diff}d to expiry)`;
        }

        if (score === 100) {
            hint.textContent = 'Fully Compliant!' + expiryMsg;
            hint.className = 'stat-hint sh-green';
        } else if (score >= 70) {
            hint.textContent = 'Almost there' + expiryMsg;
            hint.className = 'stat-hint sh-blue';
        } else {
            hint.textContent = 'Action Required' + expiryMsg;
            hint.className = 'stat-hint sh-amber';
        }

        if (expiryMsg.includes('Expired')) hint.className = 'stat-hint sh-red';
        
        // Update progress bar fill
        const fill = $('stat-compliance-fill');
        if (fill) fill.style.width = `${score}%`;
    }
}

function renderJourney(apps, ivs) {
    const el = $('dash-journey-tl');
    if (!el) return;

    const current = apps.find(a => a.status !== 'Rejected') || apps[0];
    if (!current) {
        el.innerHTML = '<p style="font-size:12px; color:#94A3B8;">Start by applying for a role.</p>';
        return;
    }

    const stages = [
        { id: 'applied',   label: 'Application Submitted',  desc: 'Your application has been received.', date: current.applied_date || current.applied },
        { id: 'pending',   label: 'Initial Review',        desc: 'Our team is reviewing your profile.', active: current.status === 'Pending' },
        { id: 'interview', label: 'Interview Stage',        desc: 'Interviewing with our recruitment team.', active: current.status === 'Interview Scheduled' },
        { id: 'compliance',label: 'Compliance Check',       desc: 'Verifying your documents and background.', active: current.status === 'Compliance' },
        { id: 'accepted',  label: 'Ready for Placement',    desc: 'Welcome to the team!', active: current.status === 'Accepted' }
    ];

    // Determine current stage index
    let currentIdx = 0;
    if (current.status === 'Pending') currentIdx = 1;
    else if (current.status === 'Interview Scheduled') currentIdx = 2;
    else if (current.status === 'Accepted') currentIdx = 4;
    else if (current.status === 'Rejected') currentIdx = -1;
    else currentIdx = 3; // Default for other statuses like Compliance

    el.innerHTML = stages.map((s, i) => {
        const done = i < currentIdx;
        const active = i === currentIdx;
        const future = i > currentIdx;
        
        let color = '#94A3B8'; // gray
        if (done) color = '#10B981'; // green
        if (active) color = '#4F46E5'; // brand
        if (current.status === 'Rejected' && i === 1) color = '#EF4444'; // red if failed

        return `
        <div class="tl-row">
            <div class="tl-left">
                <div class="tl-dot" style="color:${color}; background:${done?'#10B981':'#fff'};"></div>
                ${i < stages.length - 1 ? `<div class="tl-line" style="background:${done?'#10B981':'#E2E8F0'}"></div>` : ''}
            </div>
            <div class="tl-content">
                <div class="tl-stage ${active?'tl-active':''}" style="color:${active?color:''}">
                    ${s.label} ${done ? '' : ''}
                </div>
                <div class="tl-meta">${s.desc}</div>
            </div>
        </div>`;
    }).join('');
}

// ── DASHBOARD NOTIFICATION PREVIEW ───────────────────────────
function renderDashNotifications(notifs) {
    const el = $('dash-notif-list');
    if (!notifs.length) {
        el.innerHTML = `<div style="color:#94A3B8;font-size:12px;padding:4px 0">No notifications yet.</div>`;
        return;
    }
    el.innerHTML = notifs.slice(0,5).map(n => `
        <div class="notif-row ${!n.is_read ? 'unread' : ''}" style="cursor:pointer" onclick="switchSection('notifications')">
            ${!n.is_read
                ? '<div class="notif-unread"></div>'
                : '<div style="width:7px;flex-shrink:0"></div>'}
            ${notifIcon(n.type)}
            <div>
                <div class="notif-title">${n.title||''}</div>
                <div class="notif-msg">${n.message||''}</div>
                <div class="notif-time">${timeAgo(n.created_at)}</div>
            </div>
        </div>`).join('');
}

// ── DASHBOARD APPLICATION PREVIEW ────────────────────────────
function renderDashApplications(apps) {
    const el = $('dash-app-list');
    if (!apps.length) {
        el.innerHTML = `<div style="color:#94A3B8;font-size:12px">No applications yet.
            <a href="../application.html" style="color:#2563EB;font-weight:600"> Apply now</a></div>`;
        return;
    }
    el.innerHTML = apps.slice(0,4).map(a => `
        <div class="app-row" style="cursor:pointer" onclick="switchSection('applications')">
            <div class="app-info">
                <div class="app-title">${a.role||'—'}</div>
                <div class="app-meta">${a.workplace||'—'} · Applied ${fmtDate(a.applied_date)}</div>
            </div>
            ${statusBadge(a.status)}
        </div>`).join('');
}

// ── DASHBOARD INTERVIEW PREVIEW ───────────────────────────────
function renderDashInterview(ivs) {
    const el = $('dash-interview-box');
    const upcoming = ivs
        .filter(i => new Date(i.scheduled_date) > new Date())
        .sort((a,b)=>new Date(a.scheduled_date)-new Date(b.scheduled_date));

    if (!upcoming.length) {
        el.innerHTML = `<div style="color:#94A3B8;font-size:12px;padding:8px 0">No upcoming interviews scheduled.</div>`;
        return;
    }
    const iv = upcoming[0];
    el.innerHTML = `
        <div class="interview-box">
            <div class="ib-date">${fmtDateTime(iv.scheduled_date)}</div>
            <div class="ib-meta">
                Round ${iv.round_number||1}
                ${iv.interviewer ? ' · Interviewer: <strong>'+iv.interviewer+'</strong>' : ''}
                ${iv.meeting_link
                    ? `<br><a href="${iv.meeting_link}" target="_blank" class="join-link">Join meeting link</a>`
                    : ''}
            </div>
        </div>
        <span class="badge b-blue" style="margin-top:8px;display:inline-block">${iv.status||'Scheduled'}</span>`;
}

// ── ALL APPLICATIONS ──────────────────────────────────────────
function renderAllApplications(apps) {
    const el = $('all-apps-list');
    if (!apps.length) {
        el.innerHTML = `<div style="color:#94A3B8;font-size:13px;padding:20px;text-align:center">
            You haven't submitted any applications yet.
            <br><br><a href="../application.html" style="color:#2563EB;font-weight:600">Apply now</a>
        </div>`;
        return;
    }

    const stages = ['Pending','Shortlisted','Interview Scheduled','Accepted'];
    el.innerHTML = apps.map(a => {
        const idx = stages.indexOf(a.status);
        const timeline = stages.map((s,i) => {
            const done   = idx >= i;
            const active = idx === i;
            const dotColor = done ? (active?'#2563EB':'#16A34A') : '#CBD5E1';
            return `<div class="tl-row">
                <div class="tl-left">
                    <div class="tl-dot" style="background:${dotColor};color:${dotColor}"></div>
                    ${i<stages.length-1?'<div class="tl-line"></div>':''}
                </div>
                <div class="tl-content">
                    <div class="tl-stage${active?' tl-active':''}" style="${!done?'color:#94A3B8':''}">
                        ${s}
                    </div>
                </div>
            </div>`;
        }).join('');

        return `
        <div style="border:1px solid #E2E8F0;border-radius:12px;padding:16px 18px;background:#FAFAFA">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px">
                <div>
                    <div style="font-size:15px;font-weight:700;color:#0F172A">${a.role||'—'}</div>
                    <div style="font-size:12px;color:#64748B;margin-top:2px">
                        ${a.workplace||'—'} · ID: <strong>${a.id}</strong> · Applied ${fmtDate(a.applied_date)}
                    </div>
                </div>
                ${statusBadge(a.status)}
            </div>
            <div class="tl">${timeline}</div>
            ${!['Withdrawn', 'Rejected', 'Accepted'].includes(a.status)
                ? `<button onclick="withdrawApplication(${a.id})" 
                           style="margin-top:12px; font-size:11px; color:#DC2626; background:none; border:1px solid #FECACA; border-radius:6px; padding:4px 10px; cursor:pointer; font-weight:600;">
                       Withdraw Application
                   </button>`
                : ''}
        </div>`;
    }).join('');
}

// ── ALL INTERVIEWS ────────────────────────────────────────────
function renderAllInterviews(ivs) {
    const el = $('all-interviews-list');
    if (!ivs.length) {
        el.innerHTML = `<div style="color:#94A3B8;font-size:13px;padding:20px;text-align:center">
            No interviews scheduled yet. The admin will notify you when one is booked.
        </div>`;
        return;
    }

    const sorted = [...ivs].sort((a,b)=>new Date(b.scheduled_date)-new Date(a.scheduled_date));
    el.innerHTML = sorted.map(iv => {
        const future = new Date(iv.scheduled_date) > new Date();
        return `
        <div style="border:1px solid ${future?'#BFDBFE':'#E2E8F0'};border-radius:10px;
                    padding:16px 18px;background:${future?'#EFF6FF':'#FAFAFA'}">
            <div style="display:flex;justify-content:space-between;align-items:flex-start">
                <div style="flex:1">
                    <div style="font-size:15px;font-weight:700;color:#0F172A">${fmtDateTime(iv.scheduled_date)}</div>
                    <div style="font-size:12px;color:#64748B;margin-top:4px">
                        Round ${iv.round_number||1}
                        ${iv.interviewer?' · Interviewer: <strong>'+iv.interviewer+'</strong>':''}
                    </div>
                    ${iv.meeting_link
                        ? `<a href="${iv.meeting_link}" target="_blank" class="join-link" style="margin-top:8px">
                               🔗 Join Meeting Link →
                           </a>`
                        : ''}
                    ${iv.notes
                        ? `<div style="margin-top:8px;font-size:12px;color:#64748B;background:#F1F5F9;
                                       padding:8px 10px;border-radius:6px">${iv.notes}</div>`
                        : ''}
                    ${iv.outcome
                        ? `<div style="margin-top:8px;font-size:12px;font-weight:700;
                                       color:${iv.outcome==='Passed'?'#16A34A':'#991B1B'}">
                               Outcome: ${iv.outcome}
                           </div>`
                        : ''}
                </div>
                <span class="badge ${future?'b-blue':'b-gray'}" style="margin-left:12px">${iv.status||'Scheduled'}</span>
            </div>
        </div>`;
    }).join('');
}

// ── NOTIFICATIONS ─────────────────────────────────────────────
function renderAllNotifications(notifs) {
    const el = $('all-notif-list');
    if (!notifs.length) {
        el.innerHTML = `<div style="color:#94A3B8;font-size:13px;padding:20px;text-align:center">
            No notifications yet. Updates from the admin team will appear here.
        </div>`;
        return;
    }

    el.innerHTML = notifs.map(n => `
        <div class="notif-row ${!n.is_read ? 'unread' : ''}" style="padding:12px 0;border-bottom:1px solid #F1F5F9;cursor:pointer;"
             id="notif-item-${n.id}"
             onclick="markRead(${n.id}, this)">
            ${!n.is_read
                ? '<div class="notif-unread"></div>'
                : '<div style="width:7px;flex-shrink:0"></div>'}
            ${notifIcon(n.type)}
            <div style="flex:1">
                <div class="notif-title">${n.title||''}</div>
                <div class="notif-msg">${n.message||''}</div>
                <div class="notif-time" style="margin-top:4px">${fmtDateTime(n.created_at)} · ${timeAgo(n.created_at)}</div>
                ${!n.is_read
                    ? '<div style="font-size:10px;color:#2563EB;font-weight:600;margin-top:3px">Click to mark as read</div>'
                    : ''}
                ${n.type === 'doc_request'
                    ? `<div id="doc-upload-area-${n.id}" style="margin-top:8px;">
                         <button onclick="event.stopPropagation(); triggerDocUpload(${n.id}, '${(n.message||'').replace(/'/g, "\\'")}')"
                                 style="padding:6px 14px;background:var(--brand);color:#fff;border:none;border-radius:6px;font-size:11px;font-weight:600;cursor:pointer;">
                             📎 Upload Document
                         </button>
                         <input type="file" id="doc-file-${n.id}" style="display:none;"
                                accept=".pdf"
                                onchange="handleDocUpload(${n.id}, this)">
                       </div>`
                    : ''}
            </div>
        </div>`).join('');

    // After rendering, load doc request statuses to update upload buttons
}

function markRead(id, el) {
    fetch('../api/mark_notification_read.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
    }).then(() => {
        // Optimistic UI update
        const dot = el.querySelector('.notif-unread');
        if (dot) { dot.style.background = 'transparent'; }
        const hint = el.querySelector('[style*="Click to mark"]');
        if (hint) hint.remove();
        el.classList.remove('unread');
        el.style.background = 'transparent';
        // Update badge
        dashData.notifications = dashData.notifications.map(n =>
            n.id === id ? { ...n, is_read: 1 } : n
        );
        const unread = dashData.notifications.filter(n => !n.is_read).length;
        $('notif-badge').textContent  = unread;
        $('notif-badge').style.display = unread ? '' : 'none';
        $('notif-dot').style.display  = unread ? '' : 'none';
        $('stat-notifs').textContent  = dashData.notifications.length;
        $('stat-notif-hint').textContent = unread > 0 ? `${unread} unread` : 'All read';
    });
}

// ── DOCUMENT REQUEST UPLOAD ───────────────────────────────────
let docRequestsCache = [];
const REQUIRED_DOCS = [
    'Recent Photograph (for ID)',
    'Passport or UK Birth Certificate',
    'NMC Pin Certificate',
    'Share Code (Right to Work)',
    'Driving Licence (if applicable)',
    'DBS Certificate (Update Service)',
    'Proof of Address (Last 3 Months)',
    'Bank Details (Statement/Letter)',
    'Training Certificates',
    'Certificate of Sponsorship (if applicable)',
    'University Term Letter (Students)',
    'University Holiday Letter (Students)'
];

function triggerDocUpload(notifId, message) {
    const fileInput = $(`doc-file-${notifId}`);
    if (fileInput) fileInput.click();
}

async function handleDocUpload(notifId, input) {
    const file = input.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
        alert('Only PDF files are allowed for compliance documents.');
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        alert('File too large. Max 2MB.');
        return;
    }

    const area = $(`doc-upload-area-${notifId}`);

    // Find matching doc request by notification message
    const notif = dashData.notifications.find(n => n.id === notifId);
    if (!notif) return;

    // Extract doc name from notification message: "Please upload: DBS Certificate"
    const match = (notif.message || '').match(/Please upload:\s*(.+)/i);
    const docName = match ? match[1].trim() : '';

    // Find the matching doc request
    const docReq = docRequestsCache.find(r =>
        r.doc_name === docName && r.status === 'Requested'
    );

    if (!docReq) {
        alert('Could not find a matching document request. It may have already been uploaded.');
        return;
    }

    // Show uploading state
    if (area) {
        area.innerHTML = `<div style="font-size:12px;color:var(--text-muted);">⏳ Uploading ${file.name}...</div>`;
    }

    const reader = new FileReader();
    reader.onload = async event => {
        const fileData = event.target.result;
        try {
            const res = await fetch('../api/user_upload_document.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ request_id: docReq.id, file_data: fileData, file_name: file.name })
            });
            if (res.ok) {
                showToast(`✓ ${docName} uploaded successfully!`);
                if (area) {
                    area.innerHTML = `<div style="font-size:12px;color:#16A34A;font-weight:600;">✓ ${file.name} — Uploaded</div>`;
                }
                loadDocRequestStatuses();
            } else {
                const errData = await res.json().catch(() => ({}));
                alert(`Upload failed: ${errData.error || 'Server error'}`);
                if (area) {
                    area.innerHTML = `<div style="font-size:12px;color:#DC2626;">Upload failed.</div>`;
                }
            }
        } catch (err) {
            console.error('Upload error:', err);
            alert('Network error during upload. Please check your connection.');
        }
    };
    reader.readAsDataURL(file);
}

async function handleManualUpload(input) {
    const files = input.files;
    if (!files || files.length === 0) return;

    // Allowed types
    const allowedTypes = ['application/pdf'];
    
    let docName = input.dataset.targetDoc;
    if (!docName) {
        docName = prompt('Enter a name for this document category (e.g. CV, Passport, Training Certs):', files[0].name.split('.')[0]);
    }
    if (!docName) return;

    showToast(`⏳ Uploading ${files.length} file(s)...`);

    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!allowedTypes.includes(file.type) && !file.name.toLowerCase().endsWith('.pdf')) {
            alert(`File "${file.name}" is not a supported format. Please upload PDF files only.`);
            continue;
        }

        if (file.size > 2 * 1024 * 1024) {
            alert(`File "${file.name}" exceeds the 2MB limit. Please compress it and try again.`);
            continue;
        }

        await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = async event => {
                const fileData = event.target.result;
                try {
                    const res = await fetch('../api/user_upload_manual.php', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ 
                            email: userEmail, 
                            doc_name: docName, 
                            file_data: fileData, 
                            file_name: file.name 
                        })
                    });
                    if (!res.ok) {
                        const errData = await res.json().catch(() => ({}));
                        alert(`Failed to upload "${file.name}": ${errData.error || 'Server error'}`);
                    }
                } catch (err) {
                    console.error(`Network error uploading ${file.name}`, err);
                    alert(`Network error uploading "${file.name}".`);
                }
                resolve();
            };
            reader.readAsDataURL(file);
        });
    }

    showToast(`✓ Upload complete!`);
    loadDocRequestStatuses(); // Refresh grid
    
    // Reset input
    input.value = '';
    delete input.dataset.targetDoc;
}

async function loadDocRequestStatuses() {
    try {
        const res = await fetch(`../api/user_get_doc_requests.php?email=${encodeURIComponent(userEmail)}`);
        if (!res.ok) return;
        docRequestsCache = await res.json();
        
        renderDocumentVault(); // Update the vault grid whenever statuses are loaded

        // Update any doc_request notification upload areas
        docRequestsCache.forEach(r => {
            if (r.status === 'Uploaded') {
                // Find the notification that matches this doc request
                const matchNotif = dashData.notifications.find(n =>
                    n.type === 'doc_request' && (n.message || '').includes(r.doc_name)
                );
                if (matchNotif) {
                    const area = $(`doc-upload-area-${matchNotif.id}`);
                    if (area && !area.innerHTML.includes('Uploaded')) {
                        area.innerHTML = `<div style="font-size:12px;color:#16A34A;font-weight:600;">${r.file_name || r.doc_name} — Uploaded</div>`;
                    }
                }
            }
        });
    } catch (e) {
        console.error('Failed to load doc request statuses:', e);
    }
}

function renderDocumentVault() {
    const grid = $('compliance-docs-grid');
    if (!grid) return;

    // Merge standard required docs with any specific requests from DB
    const allDocs = [...REQUIRED_DOCS];
    docRequestsCache.forEach(r => {
        if (!allDocs.includes(r.doc_name)) allDocs.push(r.doc_name);
    });

    if (allDocs.length === 0) {
        grid.innerHTML = `<div style="grid-column:1/-1; padding:40px; text-align:center; color:#94A3B8;">
            <div style="font-size:40px; margin-bottom:12px;"></div>
            <div style="font-size:14px; font-weight:600;">No document slots available</div>
        </div>`;
        return;
    }

    grid.innerHTML = allDocs.map(docName => {
        const matchingRecords = docRequestsCache.filter(r => r.doc_name === docName);
        const isUploaded = matchingRecords.some(r => r.status === 'Uploaded');
        const uploadedRecords = matchingRecords.filter(r => r.status === 'Uploaded');
        
        const statusColor = isUploaded ? '#16A34A' : '#D97706';
        const statusBg = isUploaded ? '#DCFCE7' : '#FEF3C7';
        const statusText = isUploaded ? 'Uploaded' : 'Missing';
        
        return `
        <div class="doc-card">
            <div class="doc-card-head">
                <div class="doc-icon" style="background:${isUploaded ? '#10B98122' : '#F59E0B11'}; color:${isUploaded ? '#10B981' : '#F59E0B'}">
                    ${isUploaded ? '' : ''}
                </div>
                <span class="badge" style="background:${statusBg}; color:${statusColor}">${statusText}</span>
            </div>
            <div class="doc-info">
                <div class="doc-title">${escapeHTML(docName)}</div>
                <div class="doc-status" style="color:${isUploaded ? '#64748B' : '#D97706'}">
                    ${isUploaded ? `${uploadedRecords.length} file(s) uploaded` : 'Action Required'}
                </div>
                
                ${isUploaded ? `
                <div style="margin-top:8px; display:flex; flex-direction:column; gap:6px;">
                    ${uploadedRecords.map(r => {
                        const isImg = r.file_data && (r.file_data.startsWith('data:image') || (r.file_name && /\.(jpg|jpeg|png)$/i.test(r.file_name)));
                        return `
                        <div style="background:var(--bg-muted); padding:6px; border-radius:6px; border:1px solid #E2E8F0;">
                            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:${isImg ? '6px' : '0'};">
                                <span style="font-size:10px; font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:140px;" title="${escapeHTML(r.file_name)}">
                                    ${escapeHTML(r.file_name)}
                                </span>
                                <a href="${r.file_data}" download="${r.file_name}" style="color:var(--brand); text-decoration:none; font-weight:700; font-size:10px;">Download</a>
                            </div>
                            ${isImg ? `
                                <div style="width:100%; height:60px; border-radius:4px; overflow:hidden; background:#eee;">
                                    <img src="${r.file_data}" style="width:100%; height:100%; object-fit:cover; cursor:pointer;" onclick="window.open('${r.file_data}')" title="Click to view full image">
                                </div>
                            ` : ''}
                        </div>`;
                    }).join('')}
                </div>
                ` : `
                <div style="font-size:10px; color:#94A3B8; margin-top:4px;">
                    Please upload this document
                </div>
                `}
            </div>
            <div class="doc-actions">
                <button onclick="triggerManualUpload('${escapeHTML(docName)}')" class="doc-btn doc-btn-upload">
                    ${isUploaded ? 'Add More' : 'Upload Now'}
                </button>
            </div>
        </div>`;
    }).join('');
}

function triggerManualUpload(docName) {
    const input = $('manual-doc-upload');
    if (!input) return;
    
    // Store the intended doc name in a temporary attribute
    input.dataset.targetDoc = docName;
    input.click();
}

function escapeHTML(str) {
    if (!str) return '';
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return str.replace(/[&<>"']/g, m => map[m]);
}

// ── QUESTIONS ─────────────────────────────────────────────────
function renderQuestions(questions) {
    const el = $('questions-list');
    if (!questions.length) {
        el.innerHTML = `<div style="color:#94A3B8;font-size:12px;padding:4px 0">No questions sent yet.</div>`;
        return;
    }
    el.innerHTML = questions.map(q => `
        <div class="qa-row">
            <div class="qa-q">${q.message||''}</div>
            <div style="font-size:10px;color:#94A3B8;margin-top:3px">${fmtDateTime(q.asked_at)}</div>
            ${q.answer
                ? `<div class="qa-a">
                       <strong style="font-size:10px;display:block;margin-bottom:2px">Admin replied:</strong>
                       ${q.answer}
                   </div>`
                : `<div class="qa-pending">⏳ Awaiting admin reply...</div>`
            }
        </div>`).join('');
}

// ── ASK QUESTION FORM ─────────────────────────────────────────
$('ask-form')?.addEventListener('submit', async e => {
    e.preventDefault();
    const msg      = $('ask-message').value.trim();
    const feedback = $('ask-msg');
    if (!msg) return;

    const btn = e.target.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Sending...';

    try {
        const res = await fetch('../api/submit_question.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: getUserName(), email: userEmail, message: msg })
        });
        if (res.ok) {
            feedback.textContent = 'Question sent! Admin will reply shortly.';
            feedback.style.color = '#16A34A';
            $('ask-message').value = '';
            // Immediately refresh questions
            const d = await (await fetch(`../api/get_dashboard.php?email=${encodeURIComponent(userEmail)}`)).json();
            dashData.questions = d.questions;
            renderQuestions(d.questions);
        } else {
            feedback.textContent = 'Failed to send. Please try again.';
            feedback.style.color = '#991B1B';
        }
    } catch {
        feedback.textContent = 'Network error.';
        feedback.style.color = '#991B1B';
    }

    btn.disabled = false;
    btn.textContent = 'Send Question';
    setTimeout(() => { feedback.textContent = ''; }, 5000);
});

// ── PROFILE ───────────────────────────────────────────────────
function renderProfile(user, apps) {
    const el = $('profile-content');
    const a  = apps[0]; // For current application status/role

    function c(v) {
        if (!v) return '';
        const s = String(v).trim();
        return (s.toLowerCase() === 'n/a' || s === '—' || s === '-') ? '' : s;
    }

    function pf(label, val, isStatus) {
        const cv = isStatus ? val : c(val);
        const isEmpty = !isStatus && !cv;
        return `<div style="background:${isEmpty ? '#FFFBEB' : '#F8FAFC'};border:1px solid ${isEmpty ? '#FDE68A' : '#E2E8F0'};border-radius:8px;padding:12px 14px">
            <div style="font-size:10px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px">${label}</div>
            <div style="font-size:14px;font-weight:500;color:${isEmpty ? '#D97706' : '#0F172A'}">${isStatus ? statusBadge(val) : (cv || '<em style="font-weight:400;font-size:12px">Not set</em>')}</div>
        </div>`;
    }
    function sectionHeader(icon, title) {
        return `<div style="grid-column:1/-1;margin-top:16px;margin-bottom:4px;padding-bottom:6px;border-bottom:1px solid #E2E8F0">
            <span style="font-size:13px;font-weight:700;color:#334155">${icon} ${title}</span>
        </div>`;
    }

    if (!user) {
        el.innerHTML = `<div style="color:#94A3B8;font-size:13px">Profile data not found. Please log in again.</div>`;
        return;
    }

    el.innerHTML = `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            ${sectionHeader('', 'Personal Information')}
            ${pf('Full Name', user.name)}
            ${pf('Email', user.email)}
            ${pf('Gender', user.gender)}
            ${pf('Date of Birth', user.dob)}
            ${pf('Age', user.dob ? calculateAge(user.dob) : null)}
            ${pf('Phone', user.phone)}
            ${pf('Nationality', user.nationality)}
            ${pf('Address', user.address)}
            ${pf('Country', user.country)}

            ${sectionHeader('', 'Current Application Status')}
            ${pf('Applied Role', a ? a.role : 'No active application')}
            ${pf('Current Status', a ? a.status : 'N/A', true)}

            ${sectionHeader('', 'Education & Qualifications')}
            ${pf('Degree', user.degree)}
            ${pf('University', user.university)}
            ${pf('Specialization', user.specialty)}

            ${sectionHeader('', 'Healthcare Compliance')}
            ${pf('NMC PIN', user.nmc_pin)}
            ${pf('DBS Number', user.dbs_number)}
            ${pf('Share Code', user.share_code)}
            ${pf('Visa Type', user.visa_type)}
            ${pf('Training Expiry', user.training_expiry)}
        </div>
        <div style="margin-top:14px;font-size:12px;color:#64748B">
            Click <strong>Edit Profile</strong> to update your information.
        </div>`;

    renderQuestions(dashData.questions);
}

// ── LAST REFRESHED INDICATOR ──────────────────────────────────
function injectLastRefreshed() {
    const topbar = document.querySelector('.topbar');
    if (!topbar) return;
    const span = document.createElement('span');
    span.id = 'last-refreshed';
    span.style.cssText = 'font-size:11px;color:#94A3B8;display:block;margin-top:4px';
    const sub = $('topbar-sub');
    if (sub) sub.insertAdjacentElement('afterend', span);
}

// ── POLLING ───────────────────────────────────────────────────
function startPolling() {
    if (pollTimer) return;
    pollTimer = setInterval(() => loadDashboard(true), POLL_MS);
}

// ── PHOTO UPLOAD LOGIC ──────────────────────────────────────
$('avatar-upload')?.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
        alert('Image too large. Please choose a file under 2MB.');
        return;
    }

    const reader = new FileReader();
    reader.onload = function(event) {
        const base64 = event.target.result;
        localStorage.setItem(`userAvatar_${userEmail}`, base64);
        renderAll(); // Refresh all avatars
        showToast('Profile photo updated!');
    };
    reader.readAsDataURL(file);
});

$('btn-clear-photo')?.addEventListener('click', () => {
    if (!confirm('Remove profile photo?')) return;
    localStorage.removeItem(`userAvatar_${userEmail}`);
    renderAll();
    showToast('Profile photo removed.');
});

// ── EDIT PROFILE LOGIC ──────────────────────────────────────
$('edit-profile-btn')?.addEventListener('click', toggleEditMode);
$('cancel-edit-btn')?.addEventListener('click', toggleEditMode);

function toggleEditMode() {
    const view = $('profile-content');
    const edit = $('profile-edit-form');
    const btn  = $('edit-profile-btn');
    const docs = $('profile-compliance-docs');
    
    if (edit.style.display !== 'none') {
        view.style.display = 'block';
        edit.style.display = 'none';
        btn.textContent = 'Edit Profile';
        if (docs) docs.style.display = 'block';
    } else {
        view.style.display = 'none';
        edit.style.display = 'block';
        btn.textContent = 'Cancel Edit';
        if (docs) docs.style.display = 'none';
        populateEditForm();
    }
}

function populateEditForm() {
    const u = dashData.user;
    if (!u) return;
    function c(v) {
        if (!v) return '';
        const s = String(v).trim();
        return (s.toLowerCase() === 'n/a' || s === '—' || s === '-') ? '' : s;
    }
    const form = $('edit-profile-form');
    form.phone.value       = c(u.phone);
    form.nationality.value = c(u.nationality);
    form.country.value     = c(u.country);
    form.address.value     = c(u.address);
    form.degree.value      = c(u.degree);
    form.university.value  = c(u.university);
    form.specialty.value   = c(u.specialty);
    form.experience.value  = c(u.experience);
    form.nmc_pin.value     = c(u.nmc_pin);
    form.dbs_number.value  = c(u.dbs_number);
    form.share_code.value  = c(u.share_code);
    form.visa_type.value   = c(u.visa_type);
    form.training_expiry.value = c(u.training_expiry);
    form.gender.value      = c(u.gender);
    form.dob.value         = c(u.dob);
    
    // Update age display immediately
    const age = u.dob ? calculateAge(u.dob) : "";
    const ageDisp = $('age-display');
    if (ageDisp) ageDisp.value = age ? `${age} years old` : "";
}

$('edit-profile-form')?.addEventListener('submit', async e => {
    e.preventDefault();
    const form = e.target;
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Saving...';

    const updates = {
        email: userEmail,
        phone: form.phone.value,
        nationality: form.nationality.value,
        country: form.country.value,
        address: form.address.value,
        degree: form.degree.value,
        university: form.university.value,
        specialty: form.specialty.value,
        experience: form.experience.value,
        nmc_pin: form.nmc_pin.value,
        dbs_number: form.dbs_number.value,
        share_code: form.share_code.value,
        visa_type: form.visa_type.value,
        training_expiry: form.training_expiry.value,
        gender: form.gender.value,
        dob: form.dob.value
    };

    try {
        const res = await fetch('../api/user_update_profile.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updates)
        });
        if (res.ok) {
            showToast('Profile updated successfully!');
            toggleEditMode();
            loadDashboard(true);
        } else {
            const errData = await res.json().catch(() => ({}));
            alert(`Failed to update profile: ${errData.error || 'Server error'} (Email: ${userEmail})`);
        }
    } catch (err) {
        console.error('Update error:', err);
        alert(`Network error while updating profile. (Error: ${err.message})`);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Save Changes';
    }
});

async function withdrawApplication(appId) {
    if (!confirm('Are you sure you want to withdraw this application? This action cannot be undone.')) return;

    try {
        const res = await fetch('../api/user_withdraw.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ application_id: appId, email: userEmail })
        });
        if (res.ok) {
            showToast('✓ Application withdrawn');
            loadDashboard(true);
        } else {
            const err = await res.json();
            alert(err.error || 'Failed to withdraw');
        }
    } catch {
        alert('Network error while withdrawing');
    }
}

function calculateAge(dobString) {
    if (!dobString) return "";
    const birthDate = new Date(dobString);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age >= 0 ? age : 0;
}

// DOB Change listener for age calculation
$('dob-input')?.addEventListener('input', e => {
    const age = calculateAge(e.target.value);
    const ageDisp = $('age-display');
    if (ageDisp) ageDisp.value = age ? `${age} years old` : "";
});

// ── INIT ──────────────────────────────────────────────────────
injectLastRefreshed();
loadDashboard();      // first load
startPolling();       // auto-refresh every 30s
