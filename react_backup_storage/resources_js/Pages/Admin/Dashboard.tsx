import React, { useState } from 'react';
import AdminLayout from '../../Layouts/AdminLayout';
import { Head, Link } from '@inertiajs/react';
import {
  Search,
  Download,
  Clock,
  Calendar,
  MessageSquare,
  Users,
  X,
  User,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Globe,
  GraduationCap,
  FileText,
  Clock3,
  CheckCircle,
  Activity,
  Settings,
  PieChart
} from 'lucide-react';
import '../../../css/pages/admin.css';
import { router } from '@inertiajs/react';

export default function AdminDashboard({ stats, applicants = [], questions = [] }: any) {
  const [search, setSearch] = useState('');

  const recentApplicants = applicants.slice(0, 8);

  return (
    <AdminLayout>
      <Head title="Nurses Group | Admin" />

      <header className="top-header">
        <div>
          <h1 className="page-title">HR Admin Command Center</h1>
          <p className="subtitle">Real-time overview of recruitment operations and candidate flow.</p>
        </div>
        <div className="header-actions">
          <div className="search-bar">
            <Search size={18} color="var(--text-secondary)" />
            <input
              type="text"
              placeholder="Search candidates, emails, or IDs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </header>

      <div className="stats-grid">
        <StatCard title="Total Applicants" value={stats?.total_applications || 0} sub="Candidates in system" colorClass="total" icon={<Users size={20} />} />
        <StatCard title="Pending Review" value={stats?.pending_applications || 0} sub="Requires immediate action" colorClass="pending" icon={<Clock size={20} />} />
        <StatCard title="Step 2: Verification" value={stats?.verification_applications || 0} sub="Passed Interview stage" colorClass="success" icon={<CheckCircle size={20} />} />
        <StatCard title="Interviews Today" value={stats?.interviews_today || 0} sub="Scheduled sessions" colorClass="interview" icon={<Calendar size={20} />} />
        <StatCard title="Unanswered Questions" value={stats?.pending_questions || 0} sub="Support tickets" colorClass="warning" icon={<MessageSquare size={20} />} />
      </div>

      <div className="grid2" style={{ gap: '24px', alignItems: 'start' }}>
        <div className="table-container span2">
          <div className="card-head" style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 700, fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Activity size={18} color="var(--brand)" /> Recent Applicant Activity
            </span>
            <Link href={route('admin.applicants')} className="btn-ghost">View Full Database</Link>
          </div>
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Job Role</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Date Applied</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentApplicants.map((a: any) => (
                  <tr key={a.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div className="avatar" style={{ width: '32px', height: '32px', fontSize: '12px' }}>{a.name?.charAt(0)}</div>
                        <div>
                          <div style={{ fontWeight: 600 }}>{a.name}</div>
                          <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{a.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>{a.role}</td>
                    <td>{a.workplace}</td>
                    <td>
                      <span className={`status-badge ${(a.status || 'Pending').toLowerCase().replace(' ', '-')}`}>
                        {a.status || 'Pending'}
                      </span>
                    </td>
                    <td>{new Date(a.created_at).toLocaleDateString()}</td>
                    <td>
                      <Link href={route('admin.applicants', { search: a.id })} className="btn-primary-sm">Manage</Link>
                    </td>
                  </tr>
                ))}
                {recentApplicants.length === 0 && (
                  <tr><td colSpan={6} style={{ textAlign: 'center', padding: '60px' }}>No recent activity.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="table-container">
          <div className="card-head" style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 700, fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MessageSquare size={18} color="var(--brand)" /> Support Desk Queue
            </span>
            <Link href={route('admin.questions')} className="btn-ghost">View All</Link>
          </div>
          <div style={{ padding: '10px' }}>
            {questions.slice(0, 5).map((q: any) => (
              <div key={q.id} style={{ padding: '12px', borderBottom: '1px solid var(--border-color)', display: 'flex', gap: '12px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: q.status === 'Pending' ? '#ef4444' : '#10b981', marginTop: '4px', flexShrink: 0 }}></div>
                <div style={{ overflow: 'hidden' }}>
                    <div style={{ fontSize: '12px', fontWeight: 700 }}>{q.name || q.email}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{q.message}</div>
                </div>
              </div>
            ))}
            {questions.length === 0 && (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '13px' }}>No pending inquiries.</div>
            )}
          </div>
          <div style={{ padding: '10px 20px 20px' }}>
            <div style={{ background: 'var(--brand-light)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--brand)' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--brand)', textTransform: 'uppercase', marginBottom: '4px' }}>System Status</div>
              <div style={{ fontSize: '13px', fontWeight: 600 }}>Next Interview: {stats?.next_interview_time || 'None today'}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid2" style={{ marginTop: '24px' }}>
          <div className="card span2">
              <div className="card-head" style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-color)' }}>
                  <span style={{ fontWeight: 700, fontSize: '15px' }}>⚡ Quick Operations</span>
              </div>
              <div style={{ padding: '20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
                  <button 
                    onClick={() => window.location.href = route('admin.export.applicants')}
                    className="btn-ghost" 
                    style={{ border: '1px solid var(--border-color)', height: '100px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
                  >
                      <Download size={24} color="var(--brand)" />
                      <div style={{ fontWeight: 600 }}>Export CSV Report</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Full applicant database</div>
                  </button>
                  <Link 
                    href={route('admin.analytics')}
                    className="btn-ghost" 
                    style={{ border: '1px solid var(--border-color)', height: '100px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '10px', textDecoration: 'none', color: 'inherit' }}
                  >
                      <PieChart size={24} color="var(--brand)" />
                      <div style={{ fontWeight: 600 }}>Analytics Hub</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>KPIs and trends</div>
                  </Link>
                  <Link 
                    href={route('admin.interviews')}
                    className="btn-ghost" 
                    style={{ border: '1px solid var(--border-color)', height: '100px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '10px', textDecoration: 'none', color: 'inherit' }}
                  >
                      <Calendar size={24} color="var(--brand)" />
                      <div style={{ fontWeight: 600 }}>Interview Calendar</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Schedule overview</div>
                  </Link>
                  <Link 
                    href={route('home')}
                    className="btn-ghost" 
                    style={{ border: '1px solid var(--border-color)', height: '100px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '10px', textDecoration: 'none', color: 'inherit' }}
                  >
                      <Globe size={24} color="var(--brand)" />
                      <div style={{ fontWeight: 600 }}>Public Portal</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>View live site</div>
                  </Link>
              </div>
          </div>
      </div>
    </AdminLayout>
  );
}

const StatCard = ({ title, value, sub, colorClass, icon }: any) => (
  <div className={`stat-card ${colorClass}`}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <div className="stat-title">{title}</div>
        <div className="stat-value">{value}</div>
        <div className="stat-sub">{sub}</div>
      </div>
      <div style={{ opacity: 0.2 }}>{icon}</div>
    </div>
  </div>
);
