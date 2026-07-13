import React, { useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { 
  LayoutDashboard, 
  FileText, 
  Calendar, 
  Bell, 
  MessageCircle, 
  User as UserIcon,
  Plus,
  LogOut,
  ArrowRight,
  Upload,
  Folder,
  Send,
  CheckCircle,
  Clock
} from 'lucide-react';
import '../../css/pages/user.css';

const REQUIRED_DOCS = [
  'Recent Photograph (for ID)',
  'Passport or UK Birth Certificate',
  'NMC Pin Certificate',
  'Share Code (Right to Work)',
  'Driving Licence (if applicable)',
  'DBS Certificate (Update Service)',
  'Proof of Address (Last 3 Months)',
  'Bank Details (Statement/Letter)',
  'Certificate of Sponsorship',
  'University Term & Holiday Letters',
  'Training Certificates'
];

export default function Dashboard({ userData, applications, interviews, questions, notifications, documents }: any) {
  const [activeSection, setActiveSection] = useState('dashboard');
  
  // Merge Required Docs with Uploaded Docs
  const mergedDocs = REQUIRED_DOCS.map(reqDoc => {
    const uploaded = documents.find((d: any) => d.doc_name === reqDoc);
    if (uploaded) return uploaded;
    return { id: `req-${reqDoc}`, doc_name: reqDoc, status: 'Requested', is_required: true };
  });
  
  documents.forEach((doc: any) => {
    if (!REQUIRED_DOCS.includes(doc.doc_name)) {
      mergedDocs.push(doc);
    }
  });

  const sections = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'applications', label: 'My Applications', icon: FileText },
    { id: 'documents', label: 'Document Vault', icon: Folder },
    { id: 'interviews', label: 'Interviews', icon: Calendar },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'questions', label: 'Ask a Question', icon: MessageCircle },
    { id: 'profile', label: 'My Profile', icon: UserIcon },
  ];

  return (
    <div className="admin-layout shell">
      <Head title="User Dashboard" />
      {/* Sidebar */}
      <aside className="sidebar">
        <Link href="/" className="sidebar-header logo-area" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="logo-icon">NG</div>
          <div className="logo-text">
            <div>Nurses Group</div>
            <div className="logo-sub">Portal</div>
          </div>
        </Link>
        
        <nav className="sidebar-nav">
          <div className="nav-label">Portal</div>
          {sections.map(s => (
            <button 
              key={s.id}
              className={`nav-link nav-item ${activeSection === s.id ? 'active' : ''}`}
              onClick={() => setActiveSection(s.id)}
            >
              <s.icon size={18} className="icon nav-icon" />
              <span>{s.label}</span>
            </button>
          ))}
          
          <Link href={route('apply')} className="nav-link nav-item" style={{ marginTop: 'auto', color: 'var(--brand)' }}>
            <Plus size={18} className="icon nav-icon" />
            <span>New Application</span>
          </Link>
        </nav>

        <div className="sidebar-footer">
          <div className="user-pill">
            <div className="avatar">
              {userData.name?.charAt(0) || '?'}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <div className="user-name">{userData.name}</div>
              <div className="user-role">Applicant</div>
            </div>
          </div>
          <Link 
            href={route('logout')} 
            method="post" 
            as="button" 
            className="logout-btn" 
            style={{ 
                background: '#fee2e2', 
                color: '#b91c1c', 
                border: 'none', 
                width: '100%', 
                marginTop: '10px', 
                padding: '10px', 
                borderRadius: '8px', 
                cursor: 'pointer', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                gap: '8px',
                fontWeight: 600
            }}
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </Link>
        </div>
      </aside>

      <main className="main-content main">
        {activeSection === 'dashboard' && (
          <DashboardSection 
            userData={userData} 
            applications={applications} 
            mergedDocs={mergedDocs} 
            interviews={interviews} 
            questions={questions} 
            notifications={notifications}
            setActiveSection={setActiveSection}
          />
        )}

        {activeSection === 'applications' && (
          <ApplicationsSection applications={applications} />
        )}

        {activeSection === 'documents' && (
          <DocumentsSection mergedDocs={mergedDocs} />
        )}

        {activeSection === 'interviews' && (
            <InterviewsSection interviews={interviews} />
        )}
        
        {activeSection === 'questions' && (
            <QuestionsSection questions={questions} userData={userData} />
        )}

        {activeSection === 'notifications' && (
            <NotificationsSection notifications={notifications} />
        )}

        {activeSection === 'profile' && (
            <ProfileSection userData={userData} />
        )}
      </main>
    </div>
  );
}

// Sub-components for clarity
const DashboardSection = ({ userData, applications, mergedDocs, interviews, questions, notifications, setActiveSection }: any) => (
  <>
    <header className="top-header topbar">
      <div>
        <h1 className="page-title">Welcome back, {userData.name?.split(' ')[0]}!</h1>
        <p className="page-sub">Track your applications and recruitment journey.</p>
      </div>
    </header>

    <div className="dashboard-hero">
      <div className="hero-content">
        <h2>Your Recruitment Journey</h2>
        <p>Stay updated with your latest activities and requirements.</p>
      </div>
      <div className="hero-stats">
        <div className="h-stat">
            <div className="h-stat-val">{applications.length}</div>
            <div className="h-stat-label">Apps</div>
        </div>
        <div className="h-stat">
            <div className="h-stat-val">{interviews.length}</div>
            <div className="h-stat-label">Interviews</div>
        </div>
      </div>
    </div>

    <div className="stats">
      <StatCard icon={<FileText size={24} />} value={applications.length} label="Applications" colorClass="sh-blue" />
      <StatCard icon={<Folder size={24} />} value={mergedDocs.filter((d: any) => d.status === 'Requested').length} label="Pending Docs" colorClass="sh-amber" />
      <StatCard icon={<Calendar size={24} />} value={interviews.length} label="Interviews" colorClass="sh-green" />
      <StatCard icon={<MessageCircle size={24} />} value={questions.length} label="Questions" colorClass="sh-gray" />
    </div>

    <div className="grid2">
      <div className="card">
        <div className="card-head">📋 Recent Applications</div>
        <div className="app-list">
          {applications.slice(0, 3).map((app: any) => (
            <div key={app.id} className="app-row">
              <div>
                <div className="app-title">{app.role}</div>
                <div className="app-meta">{app.workplace} - {app.applied_date}</div>
              </div>
              <span className={`badge ${app.status?.toLowerCase().replace(/\s+/g, '-') === 'approved' ? 'b-green' : 'b-amber'}`}>
                {app.status || 'Pending'}
              </span>
            </div>
          ))}
          {applications.length === 0 && <p className="text-muted">No applications yet.</p>}
        </div>
      </div>

      <div className="card">
        <div className="card-head">🔔 Notifications</div>
        <div className="notif-list">
          {notifications.slice(0, 3).map((n: any) => (
            <div key={n.id} className="notif-row">
              <div className="ni ni-i"><Bell size={14} /></div>
              <div>
                <div className="notif-title">{n.title}</div>
                <div className="notif-msg">{n.message}</div>
              </div>
            </div>
          ))}
          {notifications.length === 0 && <p className="text-muted">No new notifications.</p>}
        </div>
      </div>
    </div>

    <div style={{ marginTop: '32px', background: 'var(--brand)', borderRadius: '24px', padding: '32px', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div>
        <h3 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '8px' }}>Ready to proceed?</h3>
        <p style={{ opacity: 0.9 }}>Check your Document Vault to ensure all required compliance files are uploaded.</p>
      </div>
      <button onClick={() => setActiveSection('documents')} style={{ background: '#fff', color: 'var(--brand)', border: 'none', padding: '12px 24px', borderRadius: '12px', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
        Go to Document Vault <ArrowRight size={18} />
      </button>
    </div>
  </>
);

const StatCard = ({ icon, value, label, colorClass }: any) => (
  <div className="stat">
    <div className={`stat-label ${colorClass}`}>{label}</div>
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '8px' }}>
        <div style={{ color: 'var(--brand)' }}>{icon}</div>
        <div className="stat-val">{value}</div>
    </div>
  </div>
);

const ApplicationsSection = ({ applications }: any) => (
    <div className="p-4">
        <h2 className="page-title mb-6">My Applications</h2>
        <div className="app-list" style={{ marginTop: '20px' }}>
            {applications.map((app: any) => (
                <div key={app.id} className="card" style={{ marginBottom: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <h3 style={{ fontSize: '18px', fontWeight: '700' }}>{app.role}</h3>
                        <span className={`badge ${app.status?.toLowerCase().replace(/\s+/g, '-') === 'approved' ? 'b-green' : 'b-amber'}`}>
                            {app.status || 'Pending'}
                        </span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                        <div><strong>Location:</strong> {app.workplace}</div>
                        <div><strong>Applied On:</strong> {app.applied_date}</div>
                        <div><strong>Shift:</strong> {app.shift || 'Flexible'}</div>
                        <div><strong>Availability:</strong> {app.availability}</div>
                    </div>
                </div>
            ))}
        </div>
    </div>
);

const DocumentsSection = ({ mergedDocs }: any) => (
    <div className="p-4">
        <h2 className="page-title mb-6">Document Vault</h2>
        <div className="doc-list" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px', marginTop: '20px' }}>
            {mergedDocs.map((doc: any, idx: number) => {
                const isRequested = doc.status === 'Requested';
                return (
                    <div key={doc.id || idx} className="doc-card">
                        <div className="doc-card-head">
                            <div className="doc-icon">
                                {isRequested ? <Clock size={20} /> : <CheckCircle size={20} />}
                            </div>
                            <span className={`badge ${isRequested ? 'b-amber' : 'b-green'}`}>
                                {isRequested ? 'Action Required' : 'Verified'}
                            </span>
                        </div>
                        <div className="doc-info">
                            <div className="doc-title">{doc.doc_name}</div>
                            <div className="doc-status text-muted">
                                {isRequested ? 'Pending Upload' : `Uploaded on ${new Date(doc.uploaded_at).toLocaleDateString()}`}
                            </div>
                        </div>
                        {isRequested && (
                            <button className="doc-btn doc-btn-upload">
                                <Upload size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Upload
                            </button>
                        )}
                    </div>
                );
            })}
        </div>
    </div>
);

const InterviewsSection = ({ interviews }: any) => (
    <div className="p-4">
        <h2 className="page-title mb-6">My Interviews</h2>
        <div className="app-list" style={{ marginTop: '20px' }}>
            {interviews.map((inv: any) => (
                <div key={inv.id} className="card" style={{ marginBottom: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <h3 style={{ fontSize: '16px', fontWeight: '700' }}>Interview with {inv.interviewer}</h3>
                        <span className="badge b-blue">{inv.status || 'Scheduled'}</span>
                    </div>
                    <div className="ib-meta">
                        <strong>Date & Time:</strong> {new Date(inv.scheduled_date).toLocaleString()}
                        {inv.meeting_link && (
                            <div style={{ marginTop: '12px' }}>
                                <a href={inv.meeting_link} target="_blank" rel="noreferrer" className="join-link">Join Meeting <ArrowRight size={14} /></a>
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
    </div>
);

const QuestionsSection = ({ questions, userData }: any) => {
    const { data, setData, post, processing, reset } = useForm({
        name: userData.name,
        email: userData.email,
        message: ''
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('questions.store'), {
            onSuccess: () => reset('message'),
        });
    };

    return (
        <div className="p-4">
            <h2 className="page-title mb-6">Ask a Question</h2>
            <div className="card" style={{ marginBottom: '24px' }}>
                <form onSubmit={submit}>
                    <textarea 
                        value={data.message}
                        onChange={e => setData('message', e.target.value)}
                        placeholder="What do you need help with?"
                        style={{ width: '100%', minHeight: '100px', padding: '12px', borderRadius: '8px', border: '1px solid var(--border)', marginBottom: '12px', fontFamily: 'inherit' }}
                    />
                    <button 
                        type="submit"
                        disabled={processing}
                        style={{ background: 'var(--brand)', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}
                    >
                        {processing ? 'Sending...' : 'Submit Question'}
                    </button>
                </form>
            </div>
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>Previous Questions</h3>
            <div className="qa-list">
                {questions.map((q: any) => (
                    <div key={q.id} className="qa-row">
                        <div className="qa-q">Q: {q.message}</div>
                        {q.answer ? (
                            <div className="qa-a"><strong>A:</strong> {q.answer}</div>
                        ) : (
                            <div className="qa-pending">Pending response...</div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

const NotificationsSection = ({ notifications }: any) => (
    <div className="p-4">
        <h2 className="page-title mb-6">Notifications</h2>
        <div className="card">
            <div className="notif-list">
                {notifications.map((n: any) => (
                    <div key={n.id} className="notif-row" style={{ paddingBottom: '16px', borderBottom: '1px solid var(--border)', marginBottom: '16px' }}>
                        <div className="ni ni-i"><Bell size={18} /></div>
                        <div>
                            <div className="notif-title">{n.title}</div>
                            <div className="notif-msg">{n.message}</div>
                            <div className="notif-time">{new Date(n.created_at).toLocaleString()}</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    </div>
);

const ProfileSection = ({ userData }: any) => (
    <div className="p-4">
        <h2 className="page-title mb-6">My Profile</h2>
        <div className="grid2">
            <div className="card">
                <div className="card-head">Personal Details</div>
                <div style={{ display: 'grid', gap: '15px', marginTop: '10px' }}>
                    <DetailRow label="Full Name" value={userData.name} />
                    <DetailRow label="Email" value={userData.email} />
                    <DetailRow label="Phone" value={userData.user_profile?.phone} />
                    <DetailRow label="Address" value={userData.user_profile?.address} />
                </div>
            </div>
            <div className="card">
                <div className="card-head">Professional Details</div>
                <div style={{ display: 'grid', gap: '15px', marginTop: '10px' }}>
                    <DetailRow label="Role" value={userData.user_profile?.specialty} />
                    <DetailRow label="Experience" value={userData.user_profile?.experience} />
                    <DetailRow label="NMC PIN" value={userData.user_profile?.nmc_pin} />
                </div>
            </div>
        </div>
    </div>
);

const DetailRow = ({ label, value }: any) => (
    <div style={{ fontSize: '13px' }}>
        <div className="text-muted" style={{ textTransform: 'uppercase', fontSize: '10px', fontWeight: 700 }}>{label}</div>
        <div style={{ fontWeight: 600 }}>{value || 'Not provided'}</div>
    </div>
);

// Helper to provide route() function if not globally available
function route(name: string) {
    // This is a placeholder; Ziggy should handle this
    if (name === 'logout') return '/logout';
    if (name === 'apply') return '/apply';
    if (name === 'dashboard') return '/dashboard';
    if (name === 'questions.store') return '/api/submit-question';
    return `/${name.replace('.', '/')}`;
}
