@extends('layouts.admin')

@section('title', 'Admin Dashboard | Nurses Group')

@section('content')
<header class="top-header">
    <div>
        <h1 class="page-title">Command Center</h1>
        <p class="subtitle">Operational overview and candidate flow management.</p>
    </div>
    <div class="header-actions">
        <div class="search-bar">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/></svg>
            <input type="text" id="admin-search" placeholder="Search by name, email, or ID..." />
        </div>
    </div>
</header>

<div class="stats-grid">
    <div class="stat-card total">
        <div class="stat-title">Total Applications</div>
        <div class="stat-value">{{ number_format($stats['total_applications']) }}</div>
        <div class="stat-sub">Lifetime candidate pool</div>
    </div>
    <div class="stat-card pending">
        <div class="stat-title">Pending Review</div>
        <div class="stat-value">{{ $stats['pending_applications'] }}</div>
        <div class="stat-sub" style="color: var(--warning)">Requires attention</div>
    </div>
    <div class="stat-card success">
        <div class="stat-title">Verification Step</div>
        <div class="stat-value">{{ $stats['verification_applications'] }}</div>
        <div class="stat-sub" style="color: var(--success)">Post-interview stage</div>
    </div>
    <div class="stat-card interview">
        <div class="stat-title">Interviews Today</div>
        <div class="stat-value">{{ $stats['interviews_today'] }}</div>
        <div class="stat-sub" style="color: #8b5cf6">Scheduled sessions</div>
    </div>
    <div class="stat-card warning">
        <div class="stat-title">Unanswered Support</div>
        <div class="stat-value">{{ $stats['pending_questions'] }}</div>
        <div class="stat-sub" style="color: var(--danger)">Active queue</div>
    </div>
</div>

<div class="pipeline-section">
    <div class="pipeline-header">
        <h2>Recruitment Pipeline</h2>
    </div>
    <div class="pipeline-stages">
        <div class="pipeline-stage">
            <div class="ps-value">{{ $stats['total_applications'] }}</div>
            <div class="ps-label">Applied</div>
        </div>
        <div class="pipeline-arrow">→</div>
        <div class="pipeline-stage">
            <div class="ps-value">{{ $stats['pending_applications'] }}</div>
            <div class="ps-label">Screening</div>
        </div>
        <div class="pipeline-arrow">→</div>
        <div class="pipeline-stage">
            <div class="ps-value">{{ $stats['interviews_today'] }}</div>
            <div class="ps-label">Interview</div>
        </div>
        <div class="pipeline-arrow">→</div>
        <div class="pipeline-stage">
            <div class="ps-value">{{ $stats['verification_applications'] }}</div>
            <div class="ps-label">Verification</div>
        </div>
    </div>
</div>

<div class="grid2" style="grid-template-columns: 2fr 1fr; display: grid; gap: 32px">
    <div class="table-container">
        <div class="card-head" style="display: flex; justify-content: space-between; align-items: center">
            <h3 style="font-size: 1.1rem; font-weight: 700">Recent Applications</h3>
            <a href="{{ route('admin.applicants') }}" class="btn-ghost">View All</a>
        </div>
        <div class="table-responsive">
            <table>
                <thead>
                    <tr>
                        <th>Applicant</th>
                        <th>Job Role</th>
                        <th>Status</th>
                        <th>Date</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse($applicants as $a)
                        <tr>
                            <td>
                                <div style="display: flex; align-items: center; gap: 12px">
                                    <div class="avatar" style="width: 32px; height: 32px; font-size: 11px">{{ substr($a->name, 0, 1) }}</div>
                                    <div>
                                        <div style="font-weight: 600; font-size: 0.9rem">{{ $a->name }}</div>
                                        <div style="font-size: 0.75rem; color: var(--text-secondary)">{{ $a->email }}</div>
                                    </div>
                                </div>
                            </td>
                            <td style="font-size: 0.85rem; font-weight: 500">{{ $a->role }}</td>
                            <td>
                                <span class="status-badge {{ strtolower(str_replace(' ', '-', $a->status ?? 'Pending')) }}">
                                    {{ $a->status ?? 'Pending' }}
                                </span>
                            </td>
                            <td style="font-size: 0.85rem; color: var(--text-secondary)">{{ $a->created_at->format('M d, Y') }}</td>
                            <td>
                                <a href="{{ route('admin.applicants', ['search' => $a->id]) }}" class="btn-primary-sm">Manage</a>
                            </td>
                        </tr>
                    @empty
                        <tr><td colSpan="5" style="text-align: center; padding: 80px; color: var(--text-secondary)">No recent activity found.</td></tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>

    <div class="table-container">
        <div class="card-head" style="display: flex; justify-content: space-between; align-items: center">
            <h3 style="font-size: 1.1rem; font-weight: 700">Support Desk</h3>
            <a href="{{ route('admin.questions') }}" class="btn-ghost">Manage</a>
        </div>
        <div style="padding: 16px">
            @forelse($questions as $q)
                <div style="padding: 16px; border-radius: var(--radius-md); background: var(--bg-color); margin-bottom: 12px; border: 1px solid var(--border-color)">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px">
                        <span style="font-weight: 700; font-size: 0.85rem">{{ $q->name ?: 'Guest' }}</span>
                        <span style="font-size: 0.75rem; color: var(--text-secondary)">{{ $q->created_at->diffForHumans() }}</span>
                    </div>
                    <p style="font-size: 0.85rem; color: var(--text-secondary); line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden">
                        {{ $q->message }}
                    </p>
                </div>
            @empty
                <div style="padding: 60px; text-align: center; color: var(--text-secondary); font-size: 0.9rem">No active support tickets.</div>
            @endforelse
        </div>
        
        <div style="padding: 0 16px 24px">
            <div style="background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); padding: 24px; border-radius: var(--radius-lg); color: white; box-shadow: var(--shadow-lg)">
                <div style="font-size: 0.75rem; font-weight: 700; opacity: 0.8; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px">System Pulse</div>
                <div style="font-size: 1.1rem; font-weight: 700">Next Interview:</div>
                <div style="font-size: 0.9rem; margin-top: 4px; opacity: 0.9">{{ $stats['next_interview_time'] ?: 'No upcoming sessions' }}</div>
            </div>
        </div>
    </div>
</div>

<div class="quick-actions-grid" style="margin-top: 32px">
    <a href="{{ route('admin.export.applicants') }}" class="quick-action-card">
        <div class="qa-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
        </div>
        <div>
            <div class="qa-title">Data Export</div>
            <p class="qa-desc">Download the complete applicant database as CSV for offline analysis.</p>
        </div>
    </a>
    <a href="{{ route('admin.analytics') }}" class="quick-action-card">
        <div class="qa-icon" style="background: rgba(16, 185, 129, 0.1); color: #10b981">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/></svg>
        </div>
        <div>
            <div class="qa-title">Analytics Hub</div>
            <p class="qa-desc">Deep dive into recruitment KPIs, trends, and candidate demographics.</p>
        </div>
    </a>
    <a href="{{ route('admin.interviews') }}" class="quick-action-card">
        <div class="qa-icon" style="background: rgba(139, 92, 246, 0.1); color: #8b5cf6">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
        </div>
        <div>
            <div class="qa-title">Interview Ops</div>
            <p class="qa-desc">Manage scheduling and interview calendars for the entire HR team.</p>
        </div>
    </a>
    <a href="{{ route('home') }}" class="quick-action-card">
        <div class="qa-icon" style="background: rgba(100, 116, 139, 0.1); color: #64748b">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" x2="22" y1="12" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
        </div>
        <div>
            <div class="qa-title">Portal Preview</div>
            <p class="qa-desc">Switch to the public-facing application portal to see live job listings.</p>
        </div>
    </a>
</div>
@endsection
