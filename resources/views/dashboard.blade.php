@extends('layouts.app')

@section('title', 'Dashboard | Nurses Group')

@section('styles')
    <link rel="stylesheet" href="{{ asset('css/pages/user.css') }}">
@endsection

@section('content')
<div class="admin-layout shell">
    <!-- Mobile Header -->
    <div class="mobile-header">
        <div style="display: flex; align-items: center; gap: 10px">
            <img src="{{ asset('/NSG-LogoFace.png') }}" alt="Logo" style="height: 32px" />
            <span style="font-weight: 700; font-size: 14px; color: var(--brand)">Nurses Group</span>
        </div>
        <button id="mobile-sidebar-toggle" class="mobile-menu-toggle">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-menu"><line x1="3" x2="21" y1="12" y2="12"/><line x1="3" x2="21" y1="6" y2="6"/><line x1="3" x2="21" y1="18" y2="18"/></svg>
        </button>
    </div>

    <!-- Sidebar Overlay -->
    <div class="sidebar-overlay" id="sidebar-overlay"></div>

    <!-- Sidebar -->
    <aside class="sidebar" id="sidebar">
        <a href="{{ route('home') }}" class="sidebar-header logo-area" style="text-decoration: none; color: inherit; border-bottom: none">
            <img src="{{ asset('/NSG-Logo.png') }}" alt="Nurses Group" style="width: 150px; display: block" />
        </a>
        
        <nav class="sidebar-nav">
            <div class="nav-label">Main Menu</div>
            <button class="nav-link nav-item active" data-section="dashboard">
                <div style="display: flex; align-items: center; gap: 12px">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon nav-icon"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>
                    <span>Dashboard</span>
                </div>
            </button>
            <button class="nav-link nav-item" data-section="applications">
                <div style="display: flex; align-items: center; gap: 12px">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon nav-icon"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
                    <span>My Applications</span>
                </div>
            </button>
            <button class="nav-link nav-item" data-section="information">
                <div style="display: flex; align-items: center; gap: 12px">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon nav-icon"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="16" y2="12"/><line x1="12" x2="12.01" y1="8" y2="8"/></svg>
                    <span>Information</span>
                </div>
            </button>
            <button class="nav-link nav-item" data-section="notifications">
                <div style="display: flex; align-items: center; gap: 12px">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon nav-icon"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
                    <span>Notifications</span>
                    @if($notifications->count() > 0)
                        <div style="width: 8px; height: 8px; background: var(--brand); border-radius: 50%"></div>
                    @endif
                </div>
            </button>
            <button class="nav-link nav-item" data-section="interviews">
                <div style="display: flex; align-items: center; gap: 12px">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon nav-icon"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
                    <span>Interviews</span>
                </div>
            </button>
            <button class="nav-link nav-item" data-section="questions">
                <div style="display: flex; align-items: center; gap: 12px">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon nav-icon"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                    <span>Ask a Question</span>
                </div>
            </button>
            
            <a href="{{ route('apply') }}" class="nav-link nav-item" style="margin-top: 16px; border-top: 1px solid rgba(0,0,0,0.05); padding-top: 16px; color: var(--brand); text-decoration: none">
                <div style="display: flex; align-items: center; gap: 12px">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon nav-icon"><line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="12"/></svg>
                    <span style="font-weight: 700">Job Portal / Apply</span>
                </div>
            </a>
        </nav>

        <div class="sidebar-footer">
            <div style="padding: 0 10px 15px">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px">
                    <span style="font-size: 10px; font-weight: 700; color: var(--text-secondary); text-transform: uppercase">Profile Completion</span>
                    <span style="font-size: 10px; font-weight: 700; color: var(--brand)">
                        @php
                            $profile = $userData->userProfile;
                            $totalFields = 10;
                            $filledFields = 0;
                            if($profile) {
                                if($profile->phone) $filledFields++;
                                if($profile->address) $filledFields++;
                                if($profile->nationality) $filledFields++;
                                if($profile->degree) $filledFields++;
                                if($profile->university) $filledFields++;
                                if($profile->specialty) $filledFields++;
                                if($profile->experience) $filledFields++;
                                if($profile->nmc_pin) $filledFields++;
                            }
                            $percent = round(($filledFields / $totalFields) * 100);
                        @endphp
                        {{ $percent }}%
                    </span>
                </div>
                <div style="height: 4px; background: rgba(0,0,0,0.05); border-radius: 2px; overflow: hidden">
                    <div style="height: 100%; background: var(--brand); width: {{ $percent }}%; transition: width 0.5s ease"></div>
                </div>
            </div>

            <div class="user-pill">
                <div class="avatar">
                    {{ substr($userData->name, 0, 1) }}
                </div>
                <div style="overflow: hidden">
                    <div class="user-name">{{ $userData->name }}</div>
                    <div class="user-role">Applicant</div>
                </div>
            </div>
            
            <form action="{{ route('logout') }}" method="POST" style="width: 100%">
                @csrf
                <button type="submit" class="logout-btn" style="background: #fee2e2; color: #b91c1c; border: none; width: 100%; margin-top: 10px; padding: 10px; border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; font-weight: 600">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-log-out"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
                    <span>Sign Out</span>
                </button>
            </form>
        </div>
    </aside>

    <!-- Main Content -->
    <main class="main-content main">
        <!-- DASHBOARD OVERVIEW -->
        <div id="section-dashboard" class="dashboard-section">
            <header class="topbar">
                <div>
                    <h1 class="page-title">Welcome back, {{ explode(' ', $userData->name)[0] }}!</h1>
                    <p class="page-sub">Track your applications and recruitment journey.</p>
                </div>
            </header>

            <div class="stats" style="margin-top: 24px">
                <div class="stat">
                    <div class="stat-label sh-blue">Applications</div>
                    <div style="display: flex; align-items: center; gap: 12px; margin-top: 8px">
                        <div style="color: var(--brand)"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg></div>
                        <div class="stat-val">{{ $applications->count() }}</div>
                    </div>
                </div>
                <div class="stat">
                    <div class="stat-label sh-amber">Pending Docs</div>
                    <div style="display: flex; align-items: center; gap: 12px; margin-top: 8px">
                        <div style="color: var(--brand)"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg></div>
                        <div class="stat-val">{{ $documents->where('status', 'Requested')->count() }}</div>
                    </div>
                </div>
                <div class="stat">
                    <div class="stat-label sh-green">Interviews</div>
                    <div style="display: flex; align-items: center; gap: 12px; margin-top: 8px">
                        <div style="color: var(--brand)"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg></div>
                        <div class="stat-val">{{ $interviews->count() }}</div>
                    </div>
                </div>
                <div class="stat">
                    <div class="stat-label sh-gray">Notifications</div>
                    <div style="display: flex; align-items: center; gap: 12px; margin-top: 8px">
                        <div style="color: var(--brand)"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg></div>
                        <div class="stat-val">{{ $notifications->count() }}</div>
                    </div>
                </div>
            </div>

            <div class="grid2" style="margin-top: 24px">
                <div class="card span2">
                    <div class="card-head" style="display: flex; justify-content: space-between; align-items: center">
                        <span>📋 Recent Applications</span>
                        <button class="btn-ghost-sm show-section" data-section="applications">View All</button>
                    </div>
                    <div class="table-responsive">
                        <table class="modern-table">
                            <thead>
                                <tr>
                                    <th>Role</th>
                                    <th>Location</th>
                                    <th>Applied Date</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                @forelse($applications->take(5) as $app)
                                    <tr>
                                        <td data-label="Role" style="font-weight: 600">{{ $app->role }}</td>
                                        <td data-label="Location">{{ $app->workplace }}</td>
                                        <td data-label="Date">{{ $app->applied_date }}</td>
                                        <td data-label="Status">
                                            <span class="status-badge {{ strtolower(str_replace(' ', '-', $app->status ?? 'Pending')) }}">
                                                {{ $app->status ?? 'Pending' }}
                                            </span>
                                        </td>
                                    </tr>
                                @empty
                                    <tr><td colSpan="4" style="text-align: center; padding: 40px; color: var(--text-muted)">No applications yet.</td></tr>
                                @endforelse
                            </tbody>
                        </table>
                    </div>
                </div>

                <div class="card">
                    <div class="card-head" style="display: flex; align-items: center; gap: 8px">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--brand)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg> Recent Notifications
                    </div>
                    <div class="notif-list">
                        @forelse($notifications->take(4) as $n)
                            <div class="notif-row">
                                <div class="ni ni-i"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg></div>
                                <div>
                                    <div class="notif-title">{{ $n->title }}</div>
                                    <div class="notif-msg">{{ $n->message }}</div>
                                </div>
                            </div>
                        @empty
                            <p class="text-muted" style="padding: 20px; text-align: center">No new notifications.</p>
                        @endforelse
                    </div>
                </div>

                <div class="card">
                   <div class="card-head" style="display: flex; align-items: center; gap: 8px">
                     <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--brand)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg> Support Status
                   </div>
                   <div style="padding: 20px">
                        @if($questions->count() > 0)
                            <div style="display: flex; flex-direction: column; gap: 12px">
                                @foreach($questions->take(2) as $q)
                                    <div style="padding: 12px; background: #f8fafc; border-radius: 12px; border-left: 3px solid var(--brand)">
                                        <div style="font-size: 11px; font-weight: 600">{{ Str::limit($q->message, 40) }}</div>
                                        <div style="font-size: 10px; color: {{ $q->answer ? 'var(--green-txt)' : 'var(--amber-txt)' }}; margin-top: 4px">
                                            {{ $q->answer ? '✓ Answered' : '○ Waiting for reply' }}
                                        </div>
                                    </div>
                                @endforeach
                            </div>
                        @else
                            <p class="text-muted">No questions asked yet.</p>
                        @endif
                        <button class="btn-brand show-section" data-section="questions" style="width: 100%; margin-top: 16px">Ask a Question</button>
                   </div>
                </div>
            </div>
        </div>

        <!-- MY APPLICATIONS -->
        <div id="section-applications" class="dashboard-section" style="display: none">
            <h2 class="page-title">My Applications</h2>
            <p class="page-sub">Review and track all your job applications with full details.</p>
            
            @forelse($applications as $app)
                <div class="card" style="margin-top: 24px; padding: 24px">
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px">
                        <div>
                            <div style="font-size: 12px; color: var(--text-muted); font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px">Application ID</div>
                            <div style="font-size: 20px; font-weight: 700; color: var(--brand)">#{{ $app->id }}</div>
                        </div>
                        <div>
                            <div style="font-size: 12px; color: var(--text-muted); font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px">Status</div>
                            <span class="status-badge {{ strtolower(str_replace(' ', '-', $app->status ?? 'Pending')) }}" style="font-size: 14px; padding: 8px 16px">
                                {{ $app->status ?? 'Pending' }}
                            </span>
                        </div>
                    </div>

                    @php
                        $flowSteps = ['Pending', 'Interview Scheduled', 'Passed Interview', 'Accepted'];
                        if (in_array($app->status, ['Rejected', 'Withdrawn'])) {
                            $flowSteps[] = $app->status;
                        }

                        $statusDescriptions = [
                            'Pending' => 'Your application is submitted and waiting for review.',
                            'Interview Scheduled' => 'Your interview has been booked and you will receive confirmation details.',
                            'Passed Interview' => 'You have passed the interview and your documents are under review.',
                            'Accepted' => 'Your application has been accepted. Please check the next steps in your dashboard.',
                            'Rejected' => 'Unfortunately your application was not successful. Review the dashboard for feedback.',
                            'Withdrawn' => 'You withdrew this application. Contact us if you wish to reapply.',
                        ];
                    @endphp

                    <div style="border-top: 1px solid rgba(0,0,0,0.05); padding-top: 24px">
                        <h3 style="margin: 0 0 20px 0; font-size: 16px">Application Progress</h3>
                        <div class="tl" style="padding: 0 0 16px 0">
                            @foreach($flowSteps as $step)
                                <div class="tl-row">
                                    <div class="tl-left">
                                        <span class="tl-dot {{ $step === ($app->status ?? 'Pending') ? 'tl-active' : '' }}" style="color: {{ $step === ($app->status ?? 'Pending') ? 'var(--brand)' : '#cbd5e0' }}"></span>
                                        @if(! $loop->last)
                                            <span class="tl-line"></span>
                                        @endif
                                    </div>
                                    <div class="tl-content">
                                        <div class="tl-stage {{ $step === ($app->status ?? 'Pending') ? 'tl-active' : '' }}">{{ $step }}</div>
                                        <div class="tl-meta">{{ $statusDescriptions[$step] ?? '' }}</div>
                                    </div>
                                </div>
                            @endforeach
                        </div>

                        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; margin-bottom: 24px">
                            <div>
                                <div style="font-size: 11px; color: var(--text-muted); font-weight: 700">Job Role</div>
                                <div style="margin-top: 8px; font-weight: 600">{{ $app->role }}</div>
                            </div>
                            <div>
                                <div style="font-size: 11px; color: var(--text-muted); font-weight: 700">Workplace</div>
                                <div style="margin-top: 8px; font-weight: 600">{{ $app->workplace }}</div>
                            </div>
                            <div>
                                <div style="font-size: 11px; color: var(--text-muted); font-weight: 700">Applied Date</div>
                                <div style="margin-top: 8px; font-weight: 600">{{ $app->applied_date }}</div>
                            </div>
                        </div>
                    </div>

                    <div style="border-top: 1px solid rgba(0,0,0,0.05); padding-top: 24px">
                        <h3 style="margin: 0 0 20px 0; font-size: 16px">Personal Information</h3>
                        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; margin-bottom: 24px">
                            <div>
                                <div style="font-size: 11px; color: var(--text-muted); font-weight: 700">Full Name</div>
                                <div style="margin-top: 8px; font-weight: 600">{{ $app->name }}</div>
                            </div>
                            <div>
                                <div style="font-size: 11px; color: var(--text-muted); font-weight: 700">Email</div>
                                <div style="margin-top: 8px; font-weight: 600">{{ $app->email }}</div>
                            </div>
                            <div>
                                <div style="font-size: 11px; color: var(--text-muted); font-weight: 700">Phone</div>
                                <div style="margin-top: 8px; font-weight: 600">{{ $app->phone }}</div>
                            </div>
                        </div>

                        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px">
                            <div>
                                <div style="font-size: 11px; color: var(--text-muted); font-weight: 700">Address</div>
                                <div style="margin-top: 8px; font-weight: 600">{{ $app->address }}</div>
                            </div>
                            <div>
                                <div style="font-size: 11px; color: var(--text-muted); font-weight: 700">Nationality</div>
                                <div style="margin-top: 8px; font-weight: 600">{{ $app->nationality }}</div>
                            </div>
                            <div>
                                <div style="font-size: 11px; color: var(--text-muted); font-weight: 700">Experience</div>
                                <div style="margin-top: 8px; font-weight: 600">{{ $app->experience ?? '—' }}</div>
                            </div>
                        </div>
                    </div>

                    <div style="border-top: 1px solid rgba(0,0,0,0.05); padding-top: 24px">
                        <h3 style="margin: 0 0 20px 0; font-size: 16px">Professional Details</h3>
                        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px">
                            <div>
                                <div style="font-size: 11px; color: var(--text-muted); font-weight: 700">Degree</div>
                                <div style="margin-top: 8px; font-weight: 600">{{ $app->degree ?? '—' }}</div>
                            </div>
                            <div>
                                <div style="font-size: 11px; color: var(--text-muted); font-weight: 700">University</div>
                                <div style="margin-top: 8px; font-weight: 600">{{ $app->university ?? '—' }}</div>
                            </div>
                            <div>
                                <div style="font-size: 11px; color: var(--text-muted); font-weight: 700">Specialty</div>
                                <div style="margin-top: 8px; font-weight: 600">{{ $app->specialty ?? '—' }}</div>
                            </div>
                        </div>
                        <div style="margin-top: 20px">
                            <div style="font-size: 11px; color: var(--text-muted); font-weight: 700">NMC Pin</div>
                            <div style="margin-top: 8px; font-weight: 600">{{ $app->nmc_pin ?? '—' }}</div>
                        </div>
                    </div>

                    @if(!in_array($app->status, ['Accepted', 'Rejected', 'Withdrawn']))
                        <div style="margin-top: 24px; display: flex; gap: 12px">
                            <form action="{{ route('applications.withdraw') }}" method="POST">
                                @csrf
                                <input type="hidden" name="id" value="{{ $app->id }}">
                                <button type="submit" class="btn-ghost" style="color: #ef4444; border-color: #ef4444">Withdraw Application</button>
                            </form>
                        </div>
                    @endif
                </div>
            @empty
                <div class="card" style="margin-top: 24px; text-align: center; padding: 60px">
                    <p style="color: var(--text-muted)">No applications yet. <a href="{{ route('apply') }}" style="color: var(--brand); font-weight: 600">Start applying now</a></p>
                </div>
            @endforelse
        </div>

        <!-- INFORMATION - Combined Documents & Profile -->
        <div id="section-information" class="dashboard-section" style="display: none">
            <h2 class="page-title">Information</h2>
            <p class="page-sub">Manage your profile details and compliance documents.</p>

            <!-- PROFILE SECTION -->
            <div class="card" style="margin-top: 24px; padding: 24px">
                <h3 style="margin: 0 0 24px 0; font-size: 16px; display: flex; align-items: center; gap: 12px">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    Edit Profile
                </h3>

                <form action="{{ route('user-profile.update') }}" method="POST" enctype="multipart/form-data" style="display: grid; gap: 24px">
                    @csrf
                    <div style="display: grid; grid-template-columns: 1fr 1.5fr; gap: 20px; align-items: start">
                        <div style="display: grid; gap: 16px;">
                            <div style="width: 100%; max-width: 220px; background: #f8fafc; border-radius: 18px; padding: 18px; display: grid; gap: 14px; align-items: center; justify-items: center; text-align: center;">
                                @if($userData->userProfile?->profile_image)
                                    <img src="{{ asset('storage/' . $userData->userProfile->profile_image) }}" alt="Profile photo" style="width: 100%; height: 100%; max-height: 220px; object-fit: cover; border-radius: 18px;" />
                                @else
                                    <div style="width: 100%; height: 100px; display: flex; align-items: center; justify-content: center; font-size: 32px; font-weight: 700; color: var(--brand);">{{ strtoupper(substr($userData->name, 0, 1)) }}</div>
                                @endif
                                <label class="btn-brand-sm avatar-edit-label" style="display: inline-flex; align-items: center; gap: 8px; padding: 10px 14px; border-radius: 12px; cursor: pointer;">
                                    Upload Photo
                                    <input type="file" name="profile_image" accept="image/jpeg,image/png" style="display: none" />
                                </label>
                                <p style="font-size: 12px; color: var(--text-muted);">Upload a clear profile photo so recruiters can recognise your application.</p>
                            </div>
                        </div>

                        <div style="display: grid; gap: 16px;">
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                                <div>
                                    <label style="display: block; font-size: 11px; color: var(--text-muted); font-weight: 700; margin-bottom: 8px">Full Name</label>
                                    <input type="text" value="{{ $userData->name }}" disabled style="width: 100%; padding: 12px; border: 1px solid #e2e8f0; border-radius: 12px; background: #f8fafc" />
                                </div>
                                <div>
                                    <label style="display: block; font-size: 11px; color: var(--text-muted); font-weight: 700; margin-bottom: 8px">Email</label>
                                    <input type="email" value="{{ $userData->email }}" disabled style="width: 100%; padding: 12px; border: 1px solid #e2e8f0; border-radius: 12px; background: #f8fafc" />
                                </div>
                            </div>
                            <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px;">
                                <div>
                                    <label style="font-size: 11px; color: var(--text-muted); font-weight: 700; margin-bottom: 8px; display: block">Phone</label>
                                    <input type="text" name="phone" value="{{ old('phone', $userData->userProfile->phone ?? '') }}" placeholder="Phone number" style="width: 100%; padding: 12px; border: 1px solid #e2e8f0; border-radius: 12px" />
                                </div>
                                <div>
                                    <label style="font-size: 11px; color: var(--text-muted); font-weight: 700; margin-bottom: 8px; display: block">Nationality</label>
                                    <input type="text" name="nationality" value="{{ old('nationality', $userData->userProfile->nationality ?? '') }}" placeholder="Nationality" style="width: 100%; padding: 12px; border: 1px solid #e2e8f0; border-radius: 12px" />
                                </div>
                                <div>
                                    <label style="font-size: 11px; color: var(--text-muted); font-weight: 700; margin-bottom: 8px; display: block">Address</label>
                                    <input type="text" name="address" value="{{ old('address', $userData->userProfile->address ?? '') }}" placeholder="Address" style="width: 100%; padding: 12px; border: 1px solid #e2e8f0; border-radius: 12px" />
                                </div>
                            </div>
                            <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px;">
                                <div>
                                    <label style="font-size: 11px; color: var(--text-muted); font-weight: 700; margin-bottom: 8px; display: block">Degree</label>
                                    <input type="text" name="degree" value="{{ old('degree', $userData->userProfile->degree ?? '') }}" placeholder="Degree" style="width: 100%; padding: 12px; border: 1px solid #e2e8f0; border-radius: 12px" />
                                </div>
                                <div>
                                    <label style="font-size: 11px; color: var(--text-muted); font-weight: 700; margin-bottom: 8px; display: block">University</label>
                                    <input type="text" name="university" value="{{ old('university', $userData->userProfile->university ?? '') }}" placeholder="University" style="width: 100%; padding: 12px; border: 1px solid #e2e8f0; border-radius: 12px" />
                                </div>
                                <div>
                                    <label style="font-size: 11px; color: var(--text-muted); font-weight: 700; margin-bottom: 8px; display: block">Specialty</label>
                                    <input type="text" name="specialty" value="{{ old('specialty', $userData->userProfile->specialty ?? '') }}" placeholder="Specialty" style="width: 100%; padding: 12px; border: 1px solid #e2e8f0; border-radius: 12px" />
                                </div>
                            </div>
                            <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px;">
                                <div>
                                    <label style="font-size: 11px; color: var(--text-muted); font-weight: 700; margin-bottom: 8px; display: block">Experience</label>
                                    <input type="text" name="experience" value="{{ old('experience', $userData->userProfile->experience ?? '') }}" placeholder="Years of experience" style="width: 100%; padding: 12px; border: 1px solid #e2e8f0; border-radius: 12px" />
                                </div>
                                <div>
                                    <label style="font-size: 11px; color: var(--text-muted); font-weight: 700; margin-bottom: 8px; display: block">NMC Pin</label>
                                    <input type="text" name="nmc_pin" value="{{ old('nmc_pin', $userData->userProfile->nmc_pin ?? '') }}" placeholder="NMC Pin" style="width: 100%; padding: 12px; border: 1px solid #e2e8f0; border-radius: 12px" />
                                </div>
                                <div>
                                    <label style="font-size: 11px; color: var(--text-muted); font-weight: 700; margin-bottom: 8px; display: block">Date of Birth</label>
                                    <input type="date" name="dob" value="{{ old('dob', $userData->userProfile->dob ?? '') }}" style="width: 100%; padding: 12px; border: 1px solid #e2e8f0; border-radius: 12px" />
                                </div>
                            </div>
                            <div style="display: flex; justify-content: flex-end; gap: 12px; align-items: center; margin-top: 6px">
                                <button type="submit" class="btn-brand" style="padding: 12px 24px">Save Profile</button>
                            </div>
                        </form>
                                            <label style="font-size: 11px; color: var(--text-muted); font-weight: 700; margin-bottom: 8px; display: block">Degree</label>
                                    <input type="text" name="degree" value="{{ old('degree', $userData->userProfile->degree ?? '') }}" placeholder="Degree" style="width: 100%; padding: 12px; border: 1px solid #e2e8f0; border-radius: 12px" />
                                </div>
                                <div>
                                    <label style="font-size: 11px; color: var(--text-muted); font-weight: 700; margin-bottom: 8px; display: block">University</label>
                                    <input type="text" name="university" value="{{ old('university', $userData->userProfile->university ?? '') }}" placeholder="University" style="width: 100%; padding: 12px; border: 1px solid #e2e8f0; border-radius: 12px" />
                                </div>
                                <div>
                                    <label style="font-size: 11px; color: var(--text-muted); font-weight: 700; margin-bottom: 8px; display: block">Specialty</label>
                                    <input type="text" name="specialty" value="{{ old('specialty', $userData->userProfile->specialty ?? '') }}" placeholder="Specialty" style="width: 100%; padding: 12px; border: 1px solid #e2e8f0; border-radius: 12px" />
                                </div>
                            </div>
                            <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px;">
                                <div>
                                    <label style="font-size: 11px; color: var(--text-muted); font-weight: 700; margin-bottom: 8px; display: block">Experience</label>
                                    <input type="text" name="experience" value="{{ old('experience', $userData->userProfile->experience ?? '') }}" placeholder="Years of experience" style="width: 100%; padding: 12px; border: 1px solid #e2e8f0; border-radius: 12px" />
                                </div>
                                <div>
                                    <label style="font-size: 11px; color: var(--text-muted); font-weight: 700; margin-bottom: 8px; display: block">NMC Pin</label>
                                    <input type="text" name="nmc_pin" value="{{ old('nmc_pin', $userData->userProfile->nmc_pin ?? '') }}" placeholder="NMC Pin" style="width: 100%; padding: 12px; border: 1px solid #e2e8f0; border-radius: 12px" />
                                </div>
                                <div>
                                    <label style="font-size: 11px; color: var(--text-muted); font-weight: 700; margin-bottom: 8px; display: block">Date of Birth</label>
                                    <input type="date" name="dob" value="{{ old('dob', $userData->userProfile->dob ?? '') }}" style="width: 100%; padding: 12px; border: 1px solid #e2e8f0; border-radius: 12px" />
                                </div>
                            </div>
                            <div style="display: flex; justify-content: flex-end; gap: 12px; align-items: center; margin-top: 6px">
                                <button type="submit" class="btn-brand" style="padding: 12px 24px">Save Profile</button>
                            </div>
                        </form>
                    </div>

            <!-- DOCUMENT VAULT SECTION -->
            <div class="card" style="margin-top: 24px; padding: 24px">
                <h3 style="margin: 0 0 24px 0; font-size: 16px; display: flex; align-items: center; gap: 12px">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>
                    Document Vault
                </h3>

                <div style="display: grid; grid-template-columns: 1fr; gap: 16px">
                    @forelse($documents as $doc)
                        <div style="padding: 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; display: flex; justify-content: space-between; align-items: center">
                            <div>
                                <div style="font-weight: 600; margin-bottom: 4px">{{ $doc->doc_name }}</div>
                                <div style="font-size: 12px; color: var(--text-muted)">
                                    <span class="status-badge {{ strtolower(str_replace(' ', '-', $doc->status)) }}" style="font-size: 11px; padding: 4px 12px">
                                        {{ $doc->status }}
                                    </span>
                                    @if($doc->uploaded_at)
                                        <span style="margin-left: 12px">Updated: {{ $doc->uploaded_at }}</span>
                                    @endif
                                </div>
                            </div>
                            <form action="{{ route('documents.upload') }}" method="POST" enctype="multipart/form-data" class="upload-form" style="display: flex; gap: 8px">
                                @csrf
                                <input type="hidden" name="doc_name" value="{{ $doc->doc_name }}">
                                <label class="btn-brand-sm" style="cursor: pointer; margin: 0">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
                                    Upload
                                    <input type="file" name="file[]" multiple style="display: none" accept=".pdf,.jpg,.jpeg,.png" onchange="this.form.submit()">
                                </label>
                            </form>
                        </div>
                    @empty
                        <div style="padding: 40px; text-align: center; color: var(--text-muted)">
                            No documents to upload at this time.
                        </div>
                    @endforelse
                </div>

                <h4 style="margin: 24px 0 16px 0; font-size: 14px">Add New Document</h4>
                <form action="{{ route('documents.upload') }}" method="POST" enctype="multipart/form-data" style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: flex-end">
                    @csrf
                    <div>
                        <label style="display: block; font-size: 12px; font-weight: 700; margin-bottom: 8px">Document Name</label>
                        <input type="text" name="doc_name" placeholder="e.g., DBS Certificate" style="width: 100%; padding: 10px; border: 1px solid #e2e8f0; border-radius: 8px" required />
                    </div>
                    <div>
                        <label style="display: block; font-size: 12px; font-weight: 700; margin-bottom: 8px">Upload File</label>
                        <input type="file" name="file[]" multiple accept=".pdf,.jpg,.jpeg,.png" style="width: 100%; padding: 10px; border: 1px solid #e2e8f0; border-radius: 8px" required />
                    </div>
                    <button type="submit" class="btn-brand" style="grid-column: 1 / -1">Add Document</button>
                </form>
            </div>

            <!-- ADMIN QUERIES SECTION -->
            @if($adminQueries->count() > 0)
                <div class="card" style="margin-top: 24px; padding: 24px">
                    <h3 style="margin: 0 0 24px 0; font-size: 16px; display: flex; align-items: center; gap: 12px">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                        HR Requests
                    </h3>

                    <div style="display: grid; grid-template-columns: 1fr; gap: 16px">
                        @foreach($adminQueries as $query)
                            <div style="padding: 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px">
                                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 12px">
                                    <div>
                                        <div style="font-weight: 600; margin-bottom: 4px">{{ Str::limit($query->query_text, 60) }}</div>
                                        <span class="status-badge {{ strtolower($query->status) }}" style="font-size: 11px; padding: 4px 12px">{{ $query->status }}</span>
                                    </div>
                                </div>

                                @if($query->status === 'Pending' || $query->status === 'Open')
                                    <form action="{{ route('queries.respond') }}" method="POST" enctype="multipart/form-data" style="margin-top: 12px">
                                        @csrf
                                        <input type="hidden" name="query_id" value="{{ $query->id }}">
                                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px">
                                            <textarea name="response_text" placeholder="Your response..." style="padding: 10px; border: 1px solid #e2e8f0; border-radius: 8px; min-height: 80px"></textarea>
                                            <div>
                                                <label style="display: block; font-size: 12px; font-weight: 700; margin-bottom: 8px">Attach File (Optional)</label>
                                                <input type="file" name="file[]" multiple accept=".pdf,.jpg,.jpeg,.png" style="width: 100%; padding: 10px; border: 1px solid #e2e8f0; border-radius: 8px" />
                                            </div>
                                        </div>
                                        <button type="submit" class="btn-brand" style="margin-top: 12px; width: 100%">Submit Response</button>
                                    </form>
                                @else
                                    <div style="margin-top: 12px; padding: 12px; background: white; border-radius: 8px">
                                        <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 8px"><strong>Your Response:</strong></div>
                                        <div>{{ $query->response_text }}</div>
                                        @if($query->response_file)
                                            <a href="{{ asset('storage/' . $query->response_file) }}" target="_blank" class="btn-ghost-sm" style="margin-top: 8px">View Attachment</a>
                                        @endif
                                    </div>
                                @endif
                            </div>
                        @endforeach
                    </div>
                </div>
            @endif
        </div>

        <!-- NOTIFICATIONS -->
        <div id="section-notifications" class="dashboard-section" style="display: none">
            <h2 class="page-title">Notifications</h2>
            <div class="notif-list" style="margin-top: 24px">
                @foreach($notifications as $n)
                    <div class="card" style="padding: 20px; margin-bottom: 12px">
                        <h3 style="margin: 0; font-size: 16px">{{ $n->title }}</h3>
                        <p style="margin: 8px 0; color: var(--text-secondary)">{{ $n->message }}</p>
                        <span style="font-size: 12px; color: var(--text-muted)">{{ $n->created_at->diffForHumans() }}</span>
                    </div>
                @endforeach
            </div>
        </div>

        <!-- INTERVIEWS -->
        <div id="section-interviews" class="dashboard-section" style="display: none">
            <h2 class="page-title">Interviews</h2>
            <div class="card" style="margin-top: 24px; padding: 0; overflow: hidden">
                <div class="table-responsive">
                    <table class="modern-table">
                        <thead>
                            <tr>
                                <th>Interviewer</th>
                                <th>Date & Time</th>
                                <th>Status</th>
                                <th>Meeting Link</th>
                            </tr>
                        </thead>
                        <tbody>
                            @foreach($interviews as $inv)
                                <tr>
                                    <td style="font-weight: 600">{{ $inv->interviewer }}</td>
                                    <td>{{ $inv->scheduled_date }}</td>
                                    <td>{{ $inv->status }}</td>
                                    <td>
                                        @if($inv->meeting_link)
                                            <a href="{{ $inv->meeting_link }}" target="_blank" class="btn-brand-sm">Join</a>
                                        @else
                                            —
                                        @endif
                                    </td>
                                </tr>
                            @endforeach
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        <!-- ASK A QUESTION -->
        <div id="section-questions" class="dashboard-section" style="display: none">
            <h2 class="page-title">Ask a Question</h2>
            <div class="grid2" style="margin-top: 24px">
                <div class="card">
                    <form action="{{ route('questions.store') }}" method="POST" style="padding: 20px">
                        @csrf
                        <textarea name="message" class="form-control" style="width: 100%; min-height: 150px; padding: 12px; border-radius: 12px" placeholder="Type your question..."></textarea>
                        <button type="submit" class="btn-brand" style="margin-top: 16px; width: 100%">Send Message</button>
                    </form>
                </div>
            </div>
        </div>
    </main>
</div>
@endsection

@section('scripts')
<script>
$(document).ready(function() {
    // Section Switching
    $('.nav-link, .show-section').click(function() {
        const section = $(this).data('section');
        $('.dashboard-section').hide();
        $(`#section-${section}`).fadeIn();
        
        $('.nav-link').removeClass('active');
        $(`.nav-link[data-section="${section}"]`).addClass('active');
        
        $('#sidebar').removeClass('mobile-open');
        $('#sidebar-overlay').removeClass('active');
    });

    // Mobile Sidebar Toggle
    $('#mobile-sidebar-toggle').click(function() {
        $('#sidebar').toggleClass('mobile-open');
        $('#sidebar-overlay').toggleClass('active');
    });

    $('#sidebar-overlay').click(function() {
        $('#sidebar').removeClass('mobile-open');
        $(this).removeClass('active');
    });
});
</script>
@endsection
