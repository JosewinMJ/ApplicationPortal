import React, { useMemo } from 'react';
import AdminLayout from '../../Layouts/AdminLayout';
import { Head } from '@inertiajs/react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler,
} from 'chart.js';
import { Line, Bar, Pie } from 'react-chartjs-2';
import '../../../css/pages/analytics.css';

ChartJS.register(
    CategoryScale, LinearScale, PointElement, LineElement,
    BarElement, ArcElement, Title, Tooltip, Legend, Filler
);

ChartJS.defaults.font.family = "'Inter', system-ui, -apple-system, sans-serif";
ChartJS.defaults.color = '#94a3b8';

export default function Analytics({ applications }: { applications: any[] }) {
    const data = applications ?? [];
    const total = data.length;

    // ── KPI: Daily average (last 7 days) ────────────────────────
    const { avg, trend } = useMemo(() => {
        const now = new Date();
        const sevenAgo = new Date(); sevenAgo.setDate(now.getDate() - 7);
        const recent = data.filter(a => a.applied_date && new Date(a.applied_date) >= sevenAgo);
        const avg = (recent.length / 7).toFixed(1);

        const today    = now.toISOString().split('T')[0];
        const yest     = new Date(); yest.setDate(now.getDate() - 1);
        const yestStr  = yest.toISOString().split('T')[0];
        const todayN   = data.filter(a => a.applied_date?.startsWith(today)).length;
        const yestN    = data.filter(a => a.applied_date?.startsWith(yestStr)).length;
        let trend = 0;
        if (yestN > 0) trend = ((todayN - yestN) / yestN) * 100;
        else if (todayN > 0) trend = 100;
        return { avg, trend };
    }, [data]);

    // ── KPI: Top workplace / role ────────────────────────────────
    const workMap = useMemo(() => {
        const m: Record<string, number> = {};
        data.forEach(a => { 
            if (a.workplace) {
                const loc = a.workplace.trim();
                m[loc] = (m[loc] || 0) + 1; 
            }
        });
        return Object.entries(m).sort((a, b) => b[1] - a[1]);
    }, [data]);

    const roleMap = useMemo(() => {
        const m: Record<string, number> = {};
        data.forEach(a => { if (a.role) m[a.role] = (m[a.role] || 0) + 1; });
        return Object.entries(m).sort((a, b) => b[1] - a[1]);
    }, [data]);

    const topWork = workMap[0]?.[0] ?? '—';
    const topRole = roleMap[0]?.[0] ?? '—';

    // ── Chart A: Daily Line (last 7 days) ────────────────────────
    const dailyChartData = useMemo(() => {
        const daily: Record<string, number> = {};
        for (let i = 6; i >= 0; i--) {
            const d = new Date(); d.setDate(d.getDate() - i);
            daily[d.toISOString().split('T')[0]] = 0;
        }
        data.forEach(a => {
            const ds = a.applied_date ? String(a.applied_date).split('T')[0] : null;
            if (ds && daily[ds] !== undefined) daily[ds]++;
        });
        return {
            labels: Object.keys(daily).map(d => {
                const dt = new Date(d);
                return dt.toLocaleDateString('en-GB', { month: 'short', day: 'numeric' });
            }),
            datasets: [{
                label: 'Applications',
                data: Object.values(daily),
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59,130,246,0.1)',
                fill: true,
                tension: 0.4,
                pointRadius: 5,
                pointBackgroundColor: '#3b82f6',
                borderWidth: 3,
            }],
        };
    }, [data]);

    // ── Chart B: Applications by Location (Bar) ──────────────────
    const locationChartData = useMemo(() => {
        const top = workMap.slice(0, 8);
        return {
            labels: top.map(x => x[0]),
            datasets: [{
                label: 'Applications',
                data: top.map(x => x[1]),
                backgroundColor: '#10b981',
                borderRadius: 8,
            }],
        };
    }, [workMap]);

    // ── Chart C: Preferred Work Locations (Pie) ──────────────────
    const natMap = useMemo(() => {
        const m: Record<string, number> = {};
        data.forEach(a => { 
            if (a.nationality) {
                const nat = a.nationality.trim();
                m[nat] = (m[nat] || 0) + 1; 
            }
        });
        return Object.entries(m).sort((a, b) => b[1] - a[1]);
    }, [data]);

    const prefChartData = useMemo(() => {
        const top = natMap.slice(0, 5);
        return {
            labels: top.map(x => x[0]),
            datasets: [{
                data: top.map(x => x[1]),
                backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'],
                borderWidth: 0,
            }],
        };
    }, [natMap]);

    // ── Chart E: Status Breakdown (Pie) ──────────────────────────
    const statusMap = useMemo(() => {
        const m: Record<string, number> = {};
        data.forEach(a => {
            const s = a.status || 'Pending';
            m[s] = (m[s] || 0) + 1;
        });
        return Object.entries(m).sort((a, b) => b[1] - a[1]);
    }, [data]);

    const statusChartData = useMemo(() => {
        const top = statusMap;
        return {
            labels: top.map(x => x[0]),
            datasets: [{
                data: top.map(x => x[1]),
                backgroundColor: ['#f59e0b', '#3b82f6', '#10b981', '#ef4444', '#8b5cf6', '#64748b'],
                borderWidth: 0,
            }],
        };
    }, [statusMap]);

    // ── Chart D: Preferred Job Positions (Horizontal Bar) ────────
    const roleChartData = useMemo(() => {
        const top = roleMap.slice(0, 6);
        return {
            labels: top.map(x => x[0]),
            datasets: [{
                label: 'Applications',
                data: top.map(x => x[1]),
                backgroundColor: '#f59e0b',
                borderRadius: 6,
            }],
        };
    }, [roleMap]);

    const chartDefaults = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
    };

    return (
        <AdminLayout>
            <Head title="HR Analytics Dashboard" />

            <div className="analytics-page">
                {/* ── Header ── */}
                <header className="top-header">
                    <div className="header-main">
                        <h1 className="page-title">HR Analytics Dashboard</h1>
                        <p className="subtitle">Application insights and trends</p>
                    </div>
                </header>

                {/* ── KPI Row ── */}
                <div className="kpi-row">
                    <KpiCard
                        label="Total Applications"
                        value={total.toLocaleString()}
                        sub="All time applications"
                        color="#3b82f6"
                        icon={
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
                                <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                            </svg>
                        }
                    />
                    <KpiCard
                        label="Daily Average"
                        value={avg}
                        sub={
                            <span style={{ color: trend >= 0 ? '#10b981' : '#ef4444' }}>
                                {trend >= 0 ? '+' : ''}{trend.toFixed(1)}% vs yesterday
                            </span>
                        }
                        color="#10b981"
                        icon={
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                                <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
                                <line x1="3" y1="10" x2="21" y2="10"/>
                            </svg>
                        }
                    />
                    <KpiCard
                        label="Top Location"
                        value={topWork}
                        sub="Most preferred location"
                        color="#8b5cf6"
                        icon={
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                                <circle cx="12" cy="10" r="3"/>
                            </svg>
                        }
                    />
                    <KpiCard
                        label="Top Position"
                        value={topRole}
                        sub="Most applied position"
                        color="#f59e0b"
                        icon={
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/>
                                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
                            </svg>
                        }
                    />
                </div>

                {/* ── Charts Row 1 ── */}
                <div className="charts-row">
                    <ChartCard title="Daily Applications" titleColor="#3b82f6"
                        icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>}
                    >
                        <Line data={dailyChartData} options={{ ...chartDefaults, scales: { y: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { precision: 0 } as any }, x: { grid: { display: false } } } }} />
                    </ChartCard>

                    <ChartCard title="Applications by Location" titleColor="#10b981"
                        icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>}
                    >
                        <Bar data={locationChartData} options={{ ...chartDefaults, scales: { y: { beginAtZero: true, grid: { color: '#f1f5f9' } }, x: { grid: { display: false } } } }} />
                    </ChartCard>
                </div>

                {/* ── Charts Row 2 ── */}
                <div className="charts-row">
                    <ChartCard title="Recruitment Funnel" titleColor="#8b5cf6"
                        icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z"/></svg>}
                    >
                        <Pie data={statusChartData} options={{ ...chartDefaults, plugins: { legend: { display: true, position: 'right' as const, labels: { padding: 20, usePointStyle: true } } } }} />
                    </ChartCard>

                    <ChartCard title="Preferred Job Positions" titleColor="#f59e0b"
                        icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>}
                    >
                        <Bar data={roleChartData} options={{ ...chartDefaults, indexAxis: 'y' as const, scales: { x: { beginAtZero: true, grid: { color: '#f1f5f9' } }, y: { grid: { display: false } } } }} />
                    </ChartCard>
                </div>

                {/* ── Summary Tables ── */}
                <div className="tables-row">
                    <div className="table-card">
                        <h3>Top Application Locations</h3>
                        <table>
                            <thead>
                                <tr>
                                    <th>Location</th>
                                    <th className="right">Applications</th>
                                    <th className="right">Percentage</th>
                                </tr>
                            </thead>
                            <tbody>
                                {workMap.slice(0, 6).map(([loc, count]) => (
                                    <tr key={loc}>
                                        <td><strong>{loc}</strong></td>
                                        <td className="right muted">{count}</td>
                                        <td className="right muted">{total > 0 ? ((count / total) * 100).toFixed(1) : 0}%</td>
                                    </tr>
                                ))}
                                {workMap.length === 0 && (
                                    <tr><td colSpan={3} className="empty">No data yet.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="table-card">
                        <h3>Top Candidate Nationalities</h3>
                        <table>
                            <thead>
                                <tr>
                                    <th>Nationality</th>
                                    <th className="right">Candidates</th>
                                    <th className="right">Percentage</th>
                                </tr>
                            </thead>
                            <tbody>
                                {natMap.slice(0, 6).map(([nat, count]) => (
                                    <tr key={nat}>
                                        <td><strong>{nat}</strong></td>
                                        <td className="right muted">{count}</td>
                                        <td className="right muted">{total > 0 ? ((count / total) * 100).toFixed(1) : 0}%</td>
                                    </tr>
                                ))}
                                {natMap.length === 0 && (
                                    <tr><td colSpan={3} className="empty">No data yet.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}

// ── Sub-components ───────────────────────────────────────────────

function KpiCard({ label, value, sub, color, icon }: any) {
    return (
        <div className="kpi-card">
            <div className="kpi-top">
                <span className="kpi-label">{label}</span>
                <div className="kpi-icon" style={{ color }}>{icon}</div>
            </div>
            <div className="kpi-value">{value}</div>
            <div className="kpi-sub">{sub}</div>
        </div>
    );
}

function ChartCard({ title, titleColor, icon, children }: any) {
    return (
        <div className="chart-card">
            <h3 style={{ color: '#0f172a' }}>
                <span style={{ color: titleColor }}>{icon}</span>
                {title}
            </h3>
            <div style={{ height: '300px' }}>
                {children}
            </div>
        </div>
    );
}
