@extends('layouts.admin')

@section('title', 'Manage Applicants | Nurses Group')

@section('content')
<header class="top-header">
    <div class="header-main">
        <h1 class="page-title">Candidate Database</h1>
        <p class="subtitle">Search, filter, and manage recruitment workflows.</p>
    </div>
    <div class="header-actions">
        <div class="search-bar">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/></svg>
            <input type="text" id="main-search" placeholder="Search candidates..." />
        </div>
        <a href="{{ route('admin.export.applicants') }}" class="btn-primary" style="text-decoration: none">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
            <span>Export CSV</span>
        </a>
    </div>
</header>

<div class="stats-grid">
    <div class="stat-card total">
        <div class="stat-title">Total Applications</div>
        <div class="stat-value">{{ $applicants->count() }}</div>
        <div class="stat-sub">Across all roles</div>
    </div>
    <div class="stat-card pending">
        <div class="stat-title">Pending Review</div>
        <div class="stat-value">{{ $applicants->where('status', 'Pending')->count() }}</div>
        <div class="stat-sub">New submissions</div>
    </div>
    <div class="stat-card success">
        <div class="stat-title">Verification</div>
        <div class="stat-value">{{ $applicants->where('status', 'Passed Interview')->count() }}</div>
        <div class="stat-sub">Step 2 active</div>
    </div>
    <div class="stat-card interview">
        <div class="stat-title">Interviewed</div>
        <div class="stat-value">{{ $applicants->where('status', 'Interview Scheduled')->count() }}</div>
        <div class="stat-sub">In progress</div>
    </div>
</div>

<div class="table-container" style="margin-top: 32px">
    <div class="card-head" style="display: flex; gap: 12px; align-items: center; background: #f8fafc; padding: 16px 32px">
        <select id="filter-status" class="btn-ghost" style="background: white; border: 1px solid var(--border-color)">
            <option value="">Status: All</option>
            <option value="Pending">Pending</option>
            <option value="Interview Scheduled">Interview Scheduled</option>
            <option value="Passed Interview">Verification</option>
            <option value="Accepted">Accepted</option>
            <option value="Rejected">Rejected</option>
        </select>
        <select id="filter-role" class="btn-ghost" style="background: white; border: 1px solid var(--border-color)">
            <option value="">Role: All</option>
            <option value="Registered General Nurse">RGN</option>
            <option value="Healthcare Assistant">HCA</option>
            <option value="Support Worker">Support Worker</option>
        </select>
        <button class="btn-ghost" id="clear-filters" style="margin-left: auto">Clear All</button>
    </div>
    <div class="table-responsive">
        <table id="applicants-table">
            <thead>
                <tr>
                    <th>Applicant</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Compliance</th>
                    <th>Applied</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody>
                @foreach($applicants as $a)
                    <tr data-status="{{ $a->status ?: 'Pending' }}" data-role="{{ $a->role }}">
                        <td>
                            <div style="display: flex; align-items: center; gap: 12px">
                                <div class="avatar" style="width: 36px; height: 36px; font-size: 12px">{{ substr($a->name, 0, 1) }}</div>
                                <div>
                                    <div style="font-weight: 600; font-size: 0.95rem">{{ $a->name }}</div>
                                    <div style="font-size: 0.75rem; color: var(--text-secondary)">{{ $a->email }}</div>
                                </div>
                            </div>
                        </td>
                        <td style="font-size: 0.9rem; font-weight: 500">{{ $a->role }}</td>
                        <td>
                            <span class="status-badge {{ strtolower(str_replace(' ', '-', ($a->status === 'Passed Interview' ? 'verification' : ($a->status ?: 'pending')))) }}">
                                {{ $a->status === 'Passed Interview' ? 'Verification' : ($a->status ?: 'Pending') }}
                            </span>
                        </td>
                        <td>
                            <div style="display: flex; align-items: center; gap: 10px">
                                <div style="flex-grow: 1; height: 6px; background: #f1f5f9; border-radius: 3px; width: 60px; overflow: hidden">
                                    <div style="width: {{ $a->compliance_score }}%; height: 100%; background: {{ $a->compliance_score >= 100 ? 'var(--success)' : ($a->compliance_score >= 70 ? 'var(--brand)' : 'var(--warning)') }}"></div>
                                </div>
                                <span style="font-size: 0.75rem; font-weight: 700; color: var(--text-secondary)">{{ $a->compliance_score }}%</span>
                            </div>
                        </td>
                        <td style="font-size: 0.9rem; color: var(--text-secondary)">{{ $a->created_at->format('M d, Y') }}</td>
                        <td>
                            <button class="btn-primary-sm view-profile" data-id="{{ $a->id }}">Manage</button>
                        </td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    </div>
</div>

@section('styles')
<style>
/* Sleek Off-Canvas Candidate Drawer Styles */
.drawer-backdrop {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(15, 23, 42, 0.3);
    backdrop-filter: blur(3px);
    z-index: 1000;
    display: none;
}

.drawer {
    position: fixed;
    top: 0;
    right: 0;
    width: 850px;
    max-width: 95vw;
    height: 100%;
    background: white;
    box-shadow: -12px 0 45px rgba(15, 23, 42, 0.15);
    z-index: 1001;
    display: flex;
    flex-direction: column;
    transform: translateX(100%);
    transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
}

.drawer.open {
    transform: translateX(0);
}

.drawer-header {
    background: white;
    padding: 24px 36px;
    border-bottom: 1px solid var(--border-color);
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-shrink: 0;
}

.drawer-body {
    flex-grow: 1;
    overflow: hidden;
    background: #f8fafc;
    display: flex;
}

.drawer-content-left {
    flex: 1.35;
    padding: 32px 36px;
    display: flex;
    flex-direction: column;
    gap: 24px;
    overflow-y: auto;
    border-right: 1px solid var(--border-color);
}

.drawer-content-right {
    flex: 0.95;
    padding: 32px 36px;
    display: flex;
    flex-direction: column;
    gap: 24px;
    overflow-y: auto;
    background: white;
}

/* Arrow buttons for candidate navigation */
.nav-arrow-btn {
    background: transparent;
    border: none;
    cursor: pointer;
    width: 36px;
    height: 36px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--text-secondary);
    transition: var(--transition);
}

.nav-arrow-btn:hover {
    background: white;
    color: var(--brand);
    box-shadow: var(--shadow-sm);
}

.drawer-close {
    background: #f1f5f9;
    border: none;
    cursor: pointer;
    width: 36px;
    height: 36px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    color: var(--text-secondary);
    transition: var(--transition);
}

.drawer-close:hover {
    background: #e2e8f0;
    color: var(--text-primary);
}

/* Clickable table rows */
#applicants-table tbody tr {
    cursor: pointer;
    transition: var(--transition);
}

#applicants-table tbody tr:hover {
    background: #f8fafc;
}

#applicants-table tbody tr.active-row {
    background: var(--brand-light);
    border-left: 3px solid var(--brand);
}

/* Compact layout style classes */
.info-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
}

.info-item {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding-bottom: 10px;
    border-bottom: 1px solid #f1f5f9;
}

.info-label {
    font-size: 0.65rem;
    font-weight: 700;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.05em;
}

.info-value {
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--text-primary);
}

@media (max-width: 768px) {
    .drawer-body {
        flex-direction: column;
        overflow-y: auto;
    }
    .drawer-content-left {
        border-right: none;
        border-bottom: 1px solid var(--border-color);
        overflow-y: visible;
        flex: none;
    }
    .drawer-content-right {
        overflow-y: visible;
        flex: none;
    }
}
</style>
@endsection

<!-- Sleek Slide-Over Candidate Drawer -->
<div class="drawer-backdrop" id="applicant-drawer-backdrop" onclick="closeDrawer()"></div>
<div class="drawer" id="applicant-drawer">
    <!-- Header -->
    <div class="drawer-header">
        <div style="display: flex; align-items: center; gap: 16px">
            <div class="avatar" id="m-avatar" style="width: 44px; height: 44px; font-size: 18px; background: var(--brand); color: white; border-radius: 10px; font-family: 'Outfit', sans-serif">A</div>
            <div>
                <h2 id="m-name" style="font-size: 1.3rem; font-weight: 700; margin: 0; color: var(--text-primary); letter-spacing: -0.01em">Candidate Name</h2>
                <div style="display: flex; gap: 12px; align-items: center; margin-top: 4px">
                    <span id="m-status-badge" class="status-badge pending" style="font-size: 0.6rem; padding: 3px 10px; border-radius: 4px">Pending</span>
                    <span id="m-id-meta" style="font-size: 0.75rem; color: var(--text-secondary); font-weight: 600">Ref: #2605001</span>
                </div>
            </div>
        </div>
        <div style="display: flex; align-items: center; gap: 12px">
            <!-- Next & Previous candidate keys -->
            <div style="display: flex; align-items: center; gap: 2px; background: #f1f5f9; padding: 4px; border-radius: 8px; border: 1px solid var(--border-color)">
                <button id="nav-prev-btn" class="nav-arrow-btn" title="Previous Candidate">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
                </button>
                <button id="nav-next-btn" class="nav-arrow-btn" title="Next Candidate">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
                </button>
            </div>
            <a id="download-pdf" class="btn-ghost-sm" href="#" target="_blank" style="margin-right:8px">Download PDF</a>
            <button class="drawer-close" onclick="closeDrawer()" title="Close Drawer">&times;</button>
        </div>
    </div>

    <!-- Body Layout -->
    <div class="drawer-body">
        <!-- Scrollable details dossier (Left column) -->
        <div class="drawer-content-left">
            <!-- Section: Personal Info -->
            <div style="border-bottom: 1px solid #f1f5f9; padding-bottom: 20px">
                <h4 style="font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--brand); margin-bottom: 18px; font-weight: 800; display: flex; align-items: center; gap: 8px">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    Identity Profile
                </h4>
                <div class="info-grid" id="overview-info" style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px"></div>
                <div style="margin-top: 18px; padding: 16px; background: #f8fafc; border-radius: 10px; border: 1px solid var(--border-color)">
                    <div style="font-size: 0.6rem; color: var(--text-secondary); font-weight: 800; margin-bottom: 6px; text-transform: uppercase">Candidate Experience Statement</div>
                    <p id="m-message" style="line-height: 1.6; color: var(--text-primary); font-size: 0.85rem; margin: 0; font-weight: 500"></p>
                </div>
            </div>

            <!-- Section: Clinical Background -->
            <div style="border-bottom: 1px solid #f1f5f9; padding-bottom: 20px">
                <h4 style="font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--brand); margin-bottom: 18px; font-weight: 800; display: flex; align-items: center; gap: 8px">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
                    Credentials & Specialty
                </h4>
                <div class="info-grid" id="profile-info" style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px"></div>
            </div>

            <!-- Section: Documentation -->
            <div>
                <h4 style="font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--brand); margin-bottom: 18px; font-weight: 800; display: flex; align-items: center; gap: 8px">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
                    Compliance Vault
                </h4>
                <div id="cv-section" style="display: none; padding: 12px 18px; background: white; border-radius: 10px; border: 1px solid var(--border-color); align-items: center; justify-content: space-between; margin-bottom: 12px">
                    <div style="display: flex; align-items: center; gap: 12px">
                        <div style="background: var(--brand-light); color: var(--brand); width: 36px; height: 36px; border-radius: 8px; display: flex; align-items: center; justify-content: center">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
                        </div>
                        <div>
                            <div style="font-size: 0.6rem; color: var(--text-secondary); font-weight: 800; text-transform: uppercase">Master Resume</div>
                            <div id="cv-filename" style="font-weight: 700; font-size: 0.85rem; color: var(--text-primary)">Resume_Candidate.pdf</div>
                        </div>
                    </div>
                    <a id="cv-link" href="#" target="_blank" style="color: var(--brand); font-weight: 700; font-size: 0.75rem; text-decoration: none; border: 1px solid var(--brand); padding: 6px 12px; border-radius: 6px">VIEW CV</a>
                </div>
                <div id="m-doc-list" style="display: flex; flex-direction: column; gap: 10px"></div>
            </div>

            <!-- Section: Audit Trail -->
            <div style="border-top: 1px solid #f1f5f9; padding-top: 20px">
                <h4 style="font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--text-secondary); margin-bottom: 14px; font-weight: 800">Recruitment Audit Trail</h4>
                <div id="m-audit-trail" style="display: flex; flex-direction: column; gap: 10px"></div>
            </div>
        </div>

        <!-- Recruiter Tools & Actions Sidebar (Right column) -->
        <div class="drawer-content-right">
            <!-- Workflow Status -->
            <div>
                <h4 style="font-size: 0.65rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--text-secondary); margin-bottom: 14px; font-weight: 800">Workflow Decisions</h4>
                <div style="display: flex; flex-direction: column; gap: 8px">
                    <button class="btn-primary status-update-btn" data-status="Accepted" style="background: var(--success); height: 40px; font-weight: 700; font-size: 0.8rem; border-radius: 8px; justify-content: center; box-shadow: none">APPROVE HIRE</button>
                    <button class="btn-primary status-update-btn" data-status="Rejected" style="background: var(--danger); height: 40px; font-weight: 700; font-size: 0.8rem; border-radius: 8px; justify-content: center; box-shadow: none">REJECT CANDIDATE</button>
                    <div style="height: 1px; background: #f1f5f9; margin: 4px 0"></div>
                    <button class="btn-brand" id="schedule-toggle-btn" style="height: 40px; font-weight: 700; font-size: 0.8rem; border-radius: 8px; justify-content: center; box-shadow: none">SCHEDULE INTERVIEW</button>
                    <button class="btn-ghost status-update-btn" data-status="Passed Interview" style="height: 40px; border: 1.5px solid var(--brand); color: var(--brand); font-weight: 700; border-radius: 8px; background: white; display: flex; align-items: center; justify-content: center">MARK AS VERIFIED</button>
                </div>
            </div>

            <!-- Interview Workflow -->
            <div id="interview-workflow" style="display: none; padding: 18px; background: var(--brand-light); border-radius: 10px; border: 1px solid rgba(37, 99, 235, 0.1)">
                <h4 style="font-size: 0.6rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--brand); margin-bottom: 12px; font-weight: 800">New Interview Slot</h4>
                <div style="display: flex; flex-direction: column; gap: 12px">
                    <div style="position: relative">
                        <label style="font-size: 0.55rem; font-weight: 800; color: var(--brand); position: absolute; top: -8px; left: 10px; background: #eff6ff; padding: 0 4px; border-radius: 4px">DATE & TIME</label>
                        <input type="datetime-local" id="int-date" style="width: 100%; height: 38px; padding: 0 10px; border-radius: 6px; border: 1px solid rgba(37, 99, 235, 0.2); font-size: 0.8rem; background: white">
                    </div>
                    <div style="position: relative">
                        <label style="font-size: 0.55rem; font-weight: 800; color: var(--brand); position: absolute; top: -8px; left: 10px; background: #eff6ff; padding: 0 4px; border-radius: 4px">INTERVIEWER</label>
                        <input type="text" id="int-interviewer" placeholder="Name or Dept" style="width: 100%; height: 38px; padding: 0 10px; border-radius: 6px; border: 1px solid rgba(37, 99, 235, 0.2); font-size: 0.8rem; background: white">
                    </div>
                    <div style="position: relative">
                        <label style="font-size: 0.55rem; font-weight: 800; color: var(--brand); position: absolute; top: -8px; left: 10px; background: #eff6ff; padding: 0 4px; border-radius: 4px">MEETING LINK (OPTIONAL)</label>
                        <input type="url" id="int-link" placeholder="https://zoom.us/..." style="width: 100%; height: 38px; padding: 0 10px; border-radius: 6px; border: 1px solid rgba(37, 99, 235, 0.2); font-size: 0.8rem; background: white">
                    </div>
                    <div style="display: flex; gap: 6px">
                        <button class="btn-brand" id="schedule-interview" style="flex: 1; height: 38px; border-radius: 6px; font-size: 0.8rem; justify-content: center; box-shadow: none">Confirm Slot</button>
                        <button class="btn-ghost" id="schedule-cancel-btn" style="width: 38px; height: 38px; padding: 0; display: flex; align-items: center; justify-content: center; border-radius: 6px; background: white">&times;</button>
                    </div>
                </div>
            </div>

            <!-- Notes System -->
            <div>
                <h4 style="font-size: 0.65rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--text-secondary); margin-bottom: 12px; font-weight: 800">Recruiter Insights</h4>
                <textarea id="m-notes" placeholder="Add confidential recruiter notes..." style="width: 100%; height: 100px; padding: 12px; border-radius: 10px; border: 1px solid var(--border-color); background: #f8fafc; font-family: inherit; font-size: 0.8rem; resize: none; margin-bottom: 10px; line-height: 1.5"></textarea>
                <button class="btn-brand" id="save-notes" style="width: 100%; height: 38px; border-radius: 6px; font-size: 0.8rem; justify-content: center; box-shadow: none">Save Assessment</button>
            </div>

            <!-- Communication -->
            <div style="padding-top: 20px; border-top: 1px solid #f1f5f9">
                <h4 style="font-size: 0.65rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--text-secondary); margin-bottom: 12px; font-weight: 800">Quick Inquiry</h4>
                <div id="m-queries-list" style="max-height: 120px; overflow-y: auto; margin-bottom: 12px; display: flex; flex-direction: column; gap: 8px"></div>
                <div style="display: flex; flex-direction: column; gap: 8px">
                    <textarea id="query-text" placeholder="Type clarification request..." style="width: 100%; height: 60px; padding: 10px; border-radius: 8px; border: 1px solid var(--border-color); font-size: 0.8rem; resize: none"></textarea>
                    <button class="btn-brand" id="send-query" style="width: 100%; height: 36px; border-radius: 6px; font-size: 0.8rem; justify-content: center; box-shadow: none">Send Inquiry</button>
                </div>
            </div>
        </div>
    </div>
</div>
@endsection

@section('scripts')
<script>
$(document).ready(function() {
    // Hide or disable actions based on admin role
    const adminRole = (window.ADMIN_ROLE || '').toLowerCase();
    // Roles allowed to schedule interviews
    const canSchedule = ['recruiter','manager','admin','super-admin'].includes(adminRole);
    const canUpdateStatus = ['manager','admin','super-admin'].includes(adminRole);
    const canRequestDocs = ['recruiter','admin','manager','super-admin'].includes(adminRole);

    if (!canSchedule) {
        $('#schedule-toggle-btn').hide();
        $('#interview-workflow').hide();
    }
    if (!canUpdateStatus) {
        $('.status-update-btn').hide();
    }
    if (!canRequestDocs) {
        $('#m-doc-list').find('form, .request-doc-btn').hide();
    }
    const applicants = @json($applicants);
    let currentAppId = null;

    // View Candidate Details in Off-canvas Drawer
    window.viewCandidateDetails = function(id) {
        const app = applicants.find(a => a.id == id);
        if (!app) return;

        currentAppId = id;
        
        // Highlight the selected row
        $('#applicants-table tbody tr').removeClass('active-row');
        $(`#applicants-table tbody tr:has(button[data-id="${id}"])`).addClass('active-row');
        
        // Populate Header Info
        $('#m-name').text(app.name);
        $('#m-avatar').text(app.name.charAt(0));
        $('#m-status-badge').text(app.status || 'Pending')
            .attr('class', 'status-badge ' + (app.status ? app.status.toLowerCase().replace(' ', '-') : 'pending'));
        $('#m-id-meta').text('Ref: #' + app.id);
        
        // Populate Dossier Sections
        $('#m-message').text(app.experience || 'No statement provided by candidate.');
        
        const profile = app.user_profile || {};
        $('#overview-info').html(`
            <div class="info-item"><span class="info-label">Applied Position</span><span class="info-value">${app.role || '—'}</span></div>
            <div class="info-item"><span class="info-label">Email Address</span><span class="info-value">${app.email || '—'}</span></div>
            <div class="info-item"><span class="info-label">Current Address</span><span class="info-value">${profile.address || '—'}</span></div>
            <div class="info-item"><span class="info-label">Primary Phone</span><span class="info-value">${profile.phone || app.phone || '—'}</span></div>
            <div class="info-item"><span class="info-label">City/Region</span><span class="info-value">${app.workplace || '—'}</span></div>
            <div class="info-item"><span class="info-label">Registration Date</span><span class="info-value">${new Date(app.created_at).toLocaleDateString()}</span></div>
        `);

        $('#profile-info').html(`
            <div class="info-item"><span class="info-label">Nationality</span><span class="info-value">${profile.nationality || '—'}</span></div>
            <div class="info-item"><span class="info-label">Degree/Qualification</span><span class="info-value">${profile.degree || '—'}</span></div>
            <div class="info-item"><span class="info-label">University</span><span class="info-value">${profile.university || '—'}</span></div>
            <div class="info-item"><span class="info-label">Visa Status</span><span class="info-value">${profile.visa_type || '—'}</span></div>
            <div class="info-item"><span class="info-label">NMC PIN</span><span class="info-value">${profile.nmc_pin || '—'}</span></div>
            <div class="info-item"><span class="info-label">DBS Number</span><span class="info-value">${profile.dbs_number || '—'}</span></div>
        `);

        // CV Vault
        let docsJson = app.documents_json;
        if (typeof docsJson === 'string') {
            try { docsJson = JSON.parse(docsJson); } catch(e) { docsJson = null; }
        }
        if (docsJson && docsJson.cv) {
            $('#cv-section').css('display', 'flex');
            $('#cv-filename').text(docsJson.cv.name || 'Resume.pdf');
            $('#cv-link').attr('href', `/storage/${docsJson.cv.path}`);
        } else {
            $('#cv-section').hide();
        }

        // Status Audit History
        let auditHtml = '';
        if (app.status_history && app.status_history.length > 0) {
            app.status_history.forEach(h => {
                auditHtml += `
                    <div style="display: flex; gap: 12px; align-items: flex-start; padding: 10px; background: #f8fafc; border-radius: 10px; border: 1px solid var(--border-color)">
                        <div style="background: var(--brand); width: 6px; height: 6px; border-radius: 50%; margin-top: 5px; flex-shrink: 0"></div>
                        <div>
                            <div style="font-weight: 700; font-size: 0.8rem">${h.old_status || 'Initial'} ➔ ${h.new_status}</div>
                            <div style="font-size: 0.7rem; color: var(--text-secondary)">By ${h.changed_by} • ${new Date(h.created_at).toLocaleString()}</div>
                        </div>
                    </div>
                `;
            });
        } else {
            auditHtml = '<p style="color: var(--text-secondary); font-size: 0.8rem; font-style: italic">No status changes recorded yet.</p>';
        }
        $('#m-audit-trail').html(auditHtml);

        // Compliance Checklist
        let docHtml = '';
        const docs = app.doc_requests || [];
        if(docs.length === 0) {
            docHtml = '<div style="text-align: center; padding: 20px; color: var(--text-secondary); font-size: 0.8rem">No compliance documents uploaded.</div>';
        } else {
            docs.forEach(doc => {
                docHtml += `<div class="stat-card" style="display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; border: 1px solid var(--border-color); background: #fff; border-radius: 8px">
                    <div>
                        <div style="font-weight: 700; font-size: 0.85rem; color: var(--text-primary)">${doc.doc_name}</div>
                        <div style="font-size: 0.7rem; color: var(--text-secondary)">Status: ${doc.status}</div>
                    </div>
                    ${doc.file_data ? `<a href="/storage/${doc.file_data}" target="_blank" class="btn-ghost" style="padding: 6px 12px; font-size: 0.75rem; border-radius: 6px">View Vault</a>` : '<span style="font-size: 0.7rem; color: var(--danger); font-weight: 700">Missing</span>'}
                </div>`;
            });
        }
        $('#m-doc-list').html(docHtml);

        // Insert quick doc request UI (only visible to allowed roles)
        let docRequestUi = `
            <div style="margin-top:12px">
                <label style="display:block; font-size:0.75rem; font-weight:700; margin-bottom:6px">Request Documents (one per line)</label>
                <textarea id="doc-request-names" placeholder="e.g. DBS Certificate\nNMC Registration" style="width:100%; min-height:80px; padding:8px; border-radius:8px; border:1px solid var(--border-color)"></textarea>
                <button id="request-docs" class="btn-brand" style="margin-top:8px; width:100%">Send Document Requests</button>
            </div>
        `;
        if (canRequestDocs) {
            $('#m-doc-list').after(docRequestUi);
        }

        // Clarifications Inquiry Thread
        let queryHtml = '';
        if (app.admin_queries && app.admin_queries.length > 0) {
            app.admin_queries.forEach(q => {
                queryHtml += `
                    <div style="background: white; padding: 12px; border-radius: 10px; border: 1px solid var(--border-color)">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 6px">
                            <span style="font-weight: 700; font-size: 0.85rem; color: var(--text-primary)">Q: ${q.query_text}</span>
                            <span class="status-badge ${q.status.toLowerCase()}" style="font-size: 0.55rem; padding: 2px 8px">${q.status}</span>
                        </div>
                        <div style="padding: 8px; background: #f8fafc; border-radius: 6px; font-size: 0.75rem">
                            ${q.status === 'Answered' ? `<strong>A:</strong> ${q.response_text || 'Document Uploaded'}` : '<span style="color: var(--text-secondary); font-style: italic">Awaiting candidate response...</span>'}
                        </div>
                    </div>
                `;
            });
        } else {
            queryHtml = '<p style="color: var(--text-secondary); font-size: 0.75rem; text-align: center; padding: 12px; border: 1.5px dashed var(--border-color); border-radius: 8px">No inquiries sent yet.</p>';
        }
        $('#m-queries-list').html(queryHtml);

        // Recruiter assessment notes
        $('#m-notes').val(app.admin_notes && app.admin_notes.length ? app.admin_notes[0].notes : '');

        // Reset interview and scheduling views
        $('#interview-workflow').hide();
        $('#schedule-toggle-btn').show();
        $('#int-date').val('');
        $('#int-interviewer').val('');
        $('#int-link').val('');

        // Show the off-canvas drawer
        $('#applicant-drawer-backdrop').fadeIn(200);
        $('#applicant-drawer').addClass('open');
        // set download link
        $('#download-pdf').attr('href', '{{ url("/admin/export/applicant") }}/' + id);
    };

    window.closeDrawer = function() {
        $('#applicant-drawer').removeClass('open');
        $('#applicant-drawer-backdrop').fadeOut(200);
        $('#applicants-table tbody tr').removeClass('active-row');
    };

    // Trigger viewing details when row or Manage button is clicked
    $('#applicants-table tbody').on('click', 'tr', function(e) {
        if ($(e.target).is('button, a, input, select') || $(e.target).closest('button, a').length) {
            return;
        }
        const id = $(this).find('.view-profile').data('id');
        if (id) {
            viewCandidateDetails(id);
        }
    });

    $('.view-profile').click(function() {
        const id = $(this).data('id');
        viewCandidateDetails(id);
    });

    // Helper: get candidate IDs matching current search and status filters
    function getVisibleCandidateIds() {
        const ids = [];
        $('#applicants-table tbody tr:visible').each(function() {
            const id = $(this).find('.view-profile').data('id');
            if (id) ids.push(Number(id));
        });
        return ids;
    }

    // Carousel-like Navigation across candidates
    function navigateCandidate(direction) {
        const visibleIds = getVisibleCandidateIds();
        if (visibleIds.length === 0) return;
        
        const currentIndex = visibleIds.indexOf(Number(currentAppId));
        if (currentIndex === -1) return;
        
        let targetIndex = currentIndex + direction;
        if (targetIndex >= visibleIds.length) {
            targetIndex = 0; // wrap around to first
        } else if (targetIndex < 0) {
            targetIndex = visibleIds.length - 1; // wrap around to last
        }
        
        const targetId = visibleIds[targetIndex];
        if (targetId) {
            viewCandidateDetails(targetId);
        }
    }

    $('#nav-prev-btn').click(function() { navigateCandidate(-1); });
    $('#nav-next-btn').click(function() { navigateCandidate(1); });

    // Keyboard shortcuts (left/right arrows) for seamless candidate cycle
    $(document).keydown(function(e) {
        if (!$('#applicant-drawer').hasClass('open')) return;
        if ($(e.target).is('textarea, input')) return; // ignore when typing

        if (e.key === 'ArrowLeft') {
            navigateCandidate(-1);
        } else if (e.key === 'ArrowRight') {
            navigateCandidate(1);
        } else if (e.key === 'Escape') {
            closeDrawer();
        }
    });

    // Advanced search and filters
    function applyFilters() {
        const search = $('#main-search').val().toLowerCase();
        const status = $('#filter-status').val();
        const role = $('#filter-role').val();
        
        $('#applicants-table tbody tr').each(function() {
            const $row = $(this);
            const rName = $row.find('div[style*="font-weight: 600"]').text().toLowerCase();
            const rEmail = $row.find('div[style*="font-size: 0.75rem"]').text().toLowerCase();
            const rStatus = $row.data('status');
            const rRole = $row.data('role');

            let show = rName.includes(search) || rEmail.includes(search);
            if (status && rStatus !== status) show = false;
            if (role && rRole !== role) show = false;

            $row.toggle(show);
        });
        
        // If drawer is open and the active candidate is filtered out, close drawer or update
        if ($('#applicant-drawer').hasClass('open') && currentAppId) {
            const visibleIds = getVisibleCandidateIds();
            if (!visibleIds.includes(Number(currentAppId))) {
                closeDrawer();
            }
        }
    }

    $('#main-search, #filter-status, #filter-role').on('input change', applyFilters);

    $('#clear-filters').click(() => {
        $('#main-search').val('');
        $('#filter-status, #filter-role').val('');
        $('#applicants-table tbody tr').show();
    });

    // Assessment insights saving
    $('#save-notes').click(function() {
        $.post('{{ route("admin.applications.save-notes") }}', {
            _token: '{{ csrf_token() }}',
            application_id: currentAppId,
            notes: $('#m-notes').val()
        }).done(() => alert('Notes updated'));
    });

    // Status decisions
    $('.status-update-btn').click(function() {
        const status = $(this).data('status');
        if(!confirm(`Update status to ${status}?`)) return;
        $.post('{{ route("admin.applications.update-status") }}', {
            _token: '{{ csrf_token() }}',
            id: currentAppId,
            status: status
        }).done(() => location.reload());
    });

    // Interview toggles
    $('#schedule-toggle-btn').click(function() {
        $('#interview-workflow').slideDown(150);
        $(this).hide();
    });

    $('#schedule-cancel-btn').click(function() {
        $('#interview-workflow').slideUp(150);
        $('#schedule-toggle-btn').fadeIn(100);
    });

    $('#schedule-interview').click(function() {
        const date = $('#int-date').val();
        const interviewer = $('#int-interviewer').val();
        const link = $('#int-link').val();
        if(!date || !interviewer) return alert('Enter date and interviewer name');
        
        $.post('{{ route("admin.interviews.store") }}', {
            _token: '{{ csrf_token() }}',
            application_id: currentAppId,
            date: date,
            interviewer: interviewer,
            link: link
        }).done((res) => {
            alert(res.message || 'Interview scheduled');
            location.reload();
        }).fail((err) => {
            alert('Failed to schedule interview: ' + (err.responseJSON ? err.responseJSON.message : 'Unknown error'));
        });
    });

    // Document requests handler
    $(document).on('click', '#request-docs', function() {
        const names = $('#doc-request-names').val();
        if(!names || !currentAppId) return alert('Enter documents to request');

        $.post('{{ route("admin.doc-requests.store") }}', {
            _token: '{{ csrf_token() }}',
            application_id: currentAppId,
            doc_name: names
        }).done((res) => {
            alert(res.message || 'Document requests sent');
            location.reload();
        }).fail((err) => {
            alert('Failed to request documents: ' + (err.responseJSON ? err.responseJSON.message : 'Unknown error'));
        });
    });
});
</script>
@endsection
