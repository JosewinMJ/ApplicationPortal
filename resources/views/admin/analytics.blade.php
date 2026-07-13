@extends('layouts.admin')

@section('title', 'HR Analytics Dashboard | Nurses Group')

@section('styles')
    <link rel="stylesheet" href="{{ asset('css/pages/analytics.css') }}">
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
@endsection

@section('content')
<div class="analytics-page">
    <header class="top-header">
        <div class="header-main">
            <h1 class="page-title">HR Analytics Dashboard</h1>
            <p class="subtitle">Application insights and trends</p>
        </div>
    </header>

    @php
        $total = $applications->count();
        $now = now();
        $sevenAgo = now()->subDays(7);
        $recent = $applications->where('created_at', '>=', $sevenAgo);
        $avg = number_format($recent->count() / 7, 1);

        $todayStr = $now->format('Y-m-d');
        $yestStr = now()->subDay()->format('Y-m-d');
        $todayN = $applications->filter(fn($a) => $a->created_at->format('Y-m-d') === $todayStr)->count();
        $yestN = $applications->filter(fn($a) => $a->created_at->format('Y-m-d') === $yestStr)->count();
        $trend = 0;
        if ($yestN > 0) $trend = (($todayN - $yestN) / $yestN) * 100;
        else if ($todayN > 0) $trend = 100;

        $workMap = $applications->groupBy('workplace')->map->count()->sortDesc();
        $roleMap = $applications->groupBy('role')->map->count()->sortDesc();
        $natMap = $applications->groupBy('nationality')->map->count()->sortDesc();
        $statusMap = $applications->groupBy(fn($a) => $a->status ?: 'Pending')->map->count()->sortDesc();

        $topWork = $workMap->keys()->first() ?: '—';
        $topRole = $roleMap->keys()->first() ?: '—';
    @endphp

    <div class="kpi-row">
        <div class="kpi-card">
            <div class="kpi-top">
                <span class="kpi-label">Total Applications</span>
                <div class="kpi-icon" style="color: #3b82f6">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                </div>
            </div>
            <div class="kpi-value">{{ number_format($total) }}</div>
            <div class="kpi-sub">All time applications</div>
        </div>
        <div class="kpi-card">
            <div class="kpi-top">
                <span class="kpi-label">Daily Average</span>
                <div class="kpi-icon" style="color: #10b981">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y1="10"/></svg>
                </div>
            </div>
            <div class="kpi-value">{{ $avg }}</div>
            <div class="kpi-sub">
                <span style="color: {{ $trend >= 0 ? '#10b981' : '#ef4444' }}">
                    {{ $trend >= 0 ? '+' : '' }}{{ number_format($trend, 1) }}% vs yesterday
                </span>
            </div>
        </div>
        <div class="kpi-card">
            <div class="kpi-top">
                <span class="kpi-label">Top Location</span>
                <div class="kpi-icon" style="color: #8b5cf6">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                </div>
            </div>
            <div class="kpi-value">{{ $topWork }}</div>
            <div class="kpi-sub">Most preferred location</div>
        </div>
        <div class="kpi-card">
            <div class="kpi-top">
                <span class="kpi-label">Top Position</span>
                <div class="kpi-icon" style="color: #f59e0b">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
                </div>
            </div>
            <div class="kpi-value" style="font-size: 18px">{{ $topRole }}</div>
            <div class="kpi-sub">Most applied position</div>
        </div>
    </div>

    <div class="charts-row">
        <div class="chart-card">
            <h3 style="color: #0f172a"><span style="color: #3b82f6"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg></span> Daily Applications</h3>
            <div style="height: 300px"><canvas id="dailyChart"></canvas></div>
        </div>
        <div class="chart-card">
            <h3 style="color: #0f172a"><span style="color: #10b981"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg></span> Applications by Location</h3>
            <div style="height: 300px"><canvas id="locationChart"></canvas></div>
        </div>
    </div>

    <div class="charts-row">
        <div class="chart-card">
            <h3 style="color: #0f172a"><span style="color: #8b5cf6"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z"/></svg></span> Recruitment Funnel</h3>
            <div style="height: 300px"><canvas id="statusChart"></canvas></div>
        </div>
        <div class="chart-card">
            <h3 style="color: #0f172a"><span style="color: #f59e0b"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg></span> Preferred Job Positions</h3>
            <div style="height: 300px"><canvas id="roleChart"></canvas></div>
        </div>
    </div>

    <div class="tables-row">
        <div class="table-card">
            <h3>Top Application Locations</h3>
            <table>
                <thead>
                    <tr><th>Location</th><th class="right">Applications</th><th class="right">Percentage</th></tr>
                </thead>
                <tbody>
                    @foreach($workMap->take(6) as $loc => $count)
                        <tr><td><strong>{{ $loc }}</strong></td><td class="right muted">{{ $count }}</td><td class="right muted">{{ number_format(($count/$total)*100, 1) }}%</td></tr>
                    @endforeach
                </tbody>
            </table>
        </div>
        <div class="table-card">
            <h3>Top Candidate Nationalities</h3>
            <table>
                <thead>
                    <tr><th>Nationality</th><th class="right">Candidates</th><th class="right">Percentage</th></tr>
                </thead>
                <tbody>
                    @foreach($natMap->take(6) as $nat => $count)
                        <tr><td><strong>{{ $nat }}</strong></td><td class="right muted">{{ $count }}</td><td class="right muted">{{ number_format(($count/$total)*100, 1) }}%</td></tr>
                    @endforeach
                </tbody>
            </table>
        </div>
    </div>
</div>
@endsection

@section('scripts')
<script>
$(document).ready(function() {
    Chart.defaults.font.family = "'Inter', system-ui, -apple-system, sans-serif";
    Chart.defaults.color = '#94a3b8';

    // Daily Volume Chart
    @php
        $labels = [];
        $counts = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = now()->subDays($i)->format('Y-m-d');
            $labels[] = now()->subDays($i)->format('M d');
            $counts[] = $applications->filter(fn($a) => $a->created_at->format('Y-m-d') === $date)->count();
        }
    @endphp

    const dailyCtx = document.getElementById('dailyChart').getContext('2d');
    new Chart(dailyCtx, {
        type: 'line',
        data: {
            labels: {!! json_encode($labels) !!},
            datasets: [{
                label: 'Applications',
                data: {!! json_encode($counts) !!},
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#3b82f6',
                pointRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { stepSize: 1 } },
                x: { grid: { display: false } }
            }
        }
    });

    const locationCtx = document.getElementById('locationChart').getContext('2d');
    new Chart(locationCtx, {
        type: 'bar',
        data: {
            labels: {!! json_encode($workMap->take(8)->keys()) !!},
            datasets: [{
                label: 'Applications',
                data: {!! json_encode($workMap->take(8)->values()) !!},
                backgroundColor: '#10b981',
                borderRadius: 8
            }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, grid: { color: '#f1f5f9' } }, x: { grid: { display: false } } } }
    });

    const statusCtx = document.getElementById('statusChart').getContext('2d');
    new Chart(statusCtx, {
        type: 'pie',
        data: {
            labels: {!! json_encode($statusMap->keys()) !!},
            datasets: [{
                data: {!! json_encode($statusMap->values()) !!},
                backgroundColor: ['#f59e0b', '#3b82f6', '#10b981', '#ef4444', '#8b5cf6', '#64748b'],
                borderWidth: 0
            }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: true, position: 'right', labels: { padding: 20, usePointStyle: true } } } }
    });

    const roleCtx = document.getElementById('roleChart').getContext('2d');
    new Chart(roleCtx, {
        type: 'bar',
        data: {
            labels: {!! json_encode($roleMap->take(6)->keys()) !!},
            datasets: [{
                label: 'Applications',
                data: {!! json_encode($roleMap->take(6)->values()) !!},
                backgroundColor: '#f59e0b',
                borderRadius: 6
            }]
        },
        options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true, grid: { color: '#f1f5f9' } }, y: { grid: { display: false } } } }
    });
});
</script>
@endsection
