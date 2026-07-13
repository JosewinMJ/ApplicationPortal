import React, { useState, useEffect } from 'react';
import { Head, Link, useForm, usePage, router } from '@inertiajs/react';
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
  Clock,
  Menu,
  X,
  Camera,
  ChevronRight,
  Eye,
  Info,
  Activity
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

export default function Dashboard({ userData, applications, interviews, questions, notifications, documents, adminQueries }: any) {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    let timeout: any;
    
    const resetTimer = () => {
      if (timeout) clearTimeout(timeout);
      // Set timeout for 30 minutes
      timeout = setTimeout(() => {
        alert("Session Expired: You have been inactive for 30 minutes and will be signed out for security.");
        router.post(route('logout'));
      }, 30 * 60 * 1000);
    };

    const events = ['mousemove', 'keydown', 'click', 'scroll'];
    events.forEach(e => window.addEventListener(e, resetTimer));
    
    resetTimer();

    return () => {
      events.forEach(e => window.removeEventListener(e, resetTimer));
      if (timeout) clearTimeout(timeout);
    };
  }, []);

  const { app_url }: any = usePage().props;
  const asset = (path: string) => {
    const cleanPath = path.startsWith('/') ? path.substring(1) : path;
    return app_url ? `${app_url}/${cleanPath}` : `/${cleanPath}`;
  };

  const apps = applications ?? [];
  const ivs = interviews ?? [];
  const qs = questions ?? [];
  const notifs = notifications ?? [];
  const docs = documents ?? [];
  const queries = adminQueries ?? [];

  // Merge Required Docs with Uploaded Docs
  const mergedDocs = REQUIRED_DOCS.map(reqDoc => {
    const uploaded = docs.find((d: any) => d.doc_name === reqDoc);
    if (uploaded) return uploaded;
    return { id: `req-${reqDoc}`, doc_name: reqDoc, status: 'Requested', is_required: true };
  });
  
  docs.forEach((doc: any) => {
    if (!REQUIRED_DOCS.includes(doc.doc_name)) {
      mergedDocs.push(doc);
    }
  });

  const sections = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'applications', label: 'My Applications', icon: FileText },
    { id: 'documents', label: 'Document Vault', icon: Folder },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'interviews', label: 'Interviews', icon: Calendar },
    { id: 'questions', label: 'Ask a Question', icon: MessageCircle },
    { id: 'profile', label: 'My Profile', icon: UserIcon },
  ];

  const toggleSidebar = () => setSidebarOpen(!isSidebarOpen);

  return (
    <div className="admin-layout shell">
      <Head title="Dashboard" />
      
      {/* Mobile Header */}
      <div className="mobile-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <img src={asset('/NSG-LogoFace.png')} alt="Logo" style={{ height: '32px' }} />
          <span style={{ fontWeight: 700, fontSize: '14px', color: 'var(--brand)' }}>Nurses Group</span>
        </div>
        <button onClick={toggleSidebar} className="mobile-menu-toggle">
          {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar Overlay */}
      {isSidebarOpen && <div className="sidebar-overlay active" onClick={toggleSidebar}></div>}

      {/* Sidebar */}
      <aside className={`sidebar ${isSidebarOpen ? 'mobile-open' : ''}`}>
        <Link href={route('home')} className="sidebar-header logo-area" style={{ textDecoration: 'none', color: 'inherit', borderBottom: 'none' }}>
          <img src={asset('/NSG-Logo.png')} alt="Nurses Group" style={{ width: '150px', display: 'block' }} />
        </Link>
        
        <nav className="sidebar-nav">
          <div className="nav-label">Main Menu</div>
          {sections.map(s => {
            const isNotifications = s.id === 'notifications';
            const pendingQueriesCount = queries.filter((q: any) => q.status === 'Pending').length;
            const hasNotifs = isNotifications && (notifs.length > 0 || pendingQueriesCount > 0);
            const badgeCount = isNotifications ? pendingQueriesCount : 0;

            return (
              <button 
                key={s.id}
                className={`nav-link nav-item ${activeSection === s.id ? 'active' : ''}`}
                onClick={() => {
                  setActiveSection(s.id);
                  setSidebarOpen(false);
                }}
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <s.icon size={18} className="icon nav-icon" />
                  <span>{s.label}</span>
                </div>
                {badgeCount > 0 && (
                  <span style={{ 
                    background: 'var(--brand)', 
                    color: '#fff', 
                    fontSize: '10px', 
                    fontWeight: 700, 
                    padding: '2px 6px', 
                    borderRadius: '10px',
                    minWidth: '18px',
                    textAlign: 'center'
                  }}>
                    {badgeCount}
                  </span>
                )}
                {isNotifications && notifs.length > 0 && badgeCount === 0 && (
                  <div style={{ width: '8px', height: '8px', background: 'var(--brand)', borderRadius: '50%' }}></div>
                )}
              </button>
            );
          })}
          <Link href={route('apply', { source: 'dashboard' })} className="nav-link nav-item" style={{ marginTop: '16px', borderTop: '1px solid rgba(0,0,0,0.05)', paddingTop: '16px', color: 'var(--brand)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Plus size={18} className="icon nav-icon" />
              <span style={{ fontWeight: 700 }}>Job Portal / Apply</span>
            </div>
          </Link>
        </nav>


        <div className="sidebar-footer">
          {/* Profile Completion Progress */}
          <div style={{ padding: '0 10px 15px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Profile Completion</span>
                <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--brand)' }}>
                    {Math.round((Object.values(userData.user_profile || {}).filter(v => v !== null && v !== '').length / 15) * 100)}%
                </span>
            </div>
            <div style={{ height: '4px', background: 'rgba(0,0,0,0.05)', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{ 
                    height: '100%', 
                    background: 'var(--brand)', 
                    width: `${Math.min(100, (Object.values(userData.user_profile || {}).filter(v => v !== null && v !== '').length / 15) * 100)}%`,
                    transition: 'width 0.5s ease'
                }}></div>
            </div>
          </div>

          <div className="user-pill">
            <div className="avatar">
              {userData.user_profile?.profile_image ? (
                <img src={userData.user_profile.profile_image} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
              ) : (
                userData.name?.charAt(0) || '?'
              )}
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
            applications={apps} 
            mergedDocs={mergedDocs} 
            interviews={ivs} 
            questions={qs} 
            notifications={notifs}
            setActiveSection={setActiveSection}
            asset={asset}
          />
        )}

        {activeSection === 'applications' && (
          <ApplicationsSection applications={apps} userData={userData} />
        )}

        {activeSection === 'documents' && (
          <DocumentsSection mergedDocs={mergedDocs} asset={asset} />
        )}

        {activeSection === 'interviews' && (
            <InterviewsSection interviews={ivs} asset={asset} />
        )}
        
        {activeSection === 'questions' && (
            <QuestionsSection questions={qs} userData={userData} />
        )}

        {activeSection === 'notifications' && (
            <NotificationsSection notifications={notifs} queries={queries} asset={asset} />
        )}

        {activeSection === 'profile' && (
            <ProfileSection userData={userData} asset={asset} />
        )}
      </main>
    </div>
  );
}

// ── DASHBOARD SECTION ──────────────────────────────────────────
const DashboardSection = ({ userData, applications, mergedDocs, interviews, questions, notifications, setActiveSection, asset }: any) => {

  return (
    <>
      <header className="topbar">
        <div>
          <h1 className="page-title">Welcome back, {userData.name?.split(' ')[0]}!</h1>
          <p className="page-sub">Track your applications and recruitment journey.</p>
        </div>
      </header>

      <div className="stats" style={{ marginTop: '24px' }}>
        <StatCard icon={<FileText size={24} />} value={applications.length} label="Applications" colorClass="sh-blue" />
        <StatCard icon={<Folder size={24} />} value={mergedDocs.filter((d: any) => d.status === 'Requested').length} label="Pending Docs" colorClass="sh-amber" />
        <StatCard icon={<Calendar size={24} />} value={interviews.length} label="Interviews" colorClass="sh-green" />
        <StatCard icon={<Bell size={24} />} value={notifications.length} label="Notifications" colorClass="sh-gray" />
      </div>
      <div className="grid2" style={{ marginTop: '24px' }}>
        <div className="card span2">
          <div className="card-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>📋 Recent Applications</span>
            <button onClick={() => setActiveSection('applications')} className="btn-ghost-sm">View All</button>
          </div>
          <div className="table-responsive">
              <table className="modern-table">
                  <thead>
                      <tr>
                          <th>Role</th>
                          <th>Location</th>
                          <th>Applied Date</th>
                          <th>Status</th>
                      </tr>
                  </thead>
                  <tbody>
                      {applications.slice(0, 5).map((app: any) => (
                          <tr key={app.id}>
                              <td data-label="Role" style={{ fontWeight: 600 }}>{app.role}</td>
                              <td data-label="Location">{app.workplace}</td>
                              <td data-label="Date">{app.applied_date}</td>
                              <td data-label="Status">
                                  <span className={`status-badge ${(app.status || 'Pending').toLowerCase().replace(' ', '-')}`}>
                                      {app.status || 'Pending'}
                                  </span>
                              </td>
                          </tr>
                      ))}
                      {applications.length === 0 && (
                          <tr><td colSpan={4} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>No applications yet.</td></tr>
                      )}
                  </tbody>
              </table>
          </div>
        </div>

        <div className="card">
          <div className="card-head" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Bell size={18} color="var(--brand)" /> Recent Notifications
          </div>
          <div className="notif-list">
            {notifications.slice(0, 4).map((n: any) => (
              <div key={n.id} className="notif-row">
                <div className="ni ni-i"><Bell size={14} /></div>
                <div>
                  <div className="notif-title">{n.title}</div>
                  <div className="notif-msg">{n.message}</div>
                </div>
              </div>
            ))}
            {notifications.length === 0 && <p className="text-muted" style={{ padding: '20px', textAlign: 'center' }}>No new notifications.</p>}
          </div>
        </div>

        <div className="card">
           <div className="card-head" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
             <MessageCircle size={18} color="var(--brand)" /> Support Status
           </div>
           <div style={{ padding: '20px' }}>
                {questions.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {questions.slice(0, 2).map((q: any) => (
                            <div key={q.id} style={{ padding: '12px', background: '#f8fafc', borderRadius: '12px', borderLeft: '3px solid var(--brand)' }}>
                                <div style={{ fontSize: '11px', fontWeight: 600 }}>{q.message.substring(0, 40)}...</div>
                                <div style={{ fontSize: '10px', color: q.answer ? 'var(--green-txt)' : 'var(--amber-txt)', marginTop: '4px' }}>
                                    {q.answer ? '✓ Answered' : '○ Waiting for reply'}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-muted">No questions asked yet.</p>
                )}
                <button onClick={() => setActiveSection('questions')} className="btn-brand" style={{ width: '100%', marginTop: '16px' }}>Ask a Question</button>
           </div>
        </div>
      </div>
    </>
  );
};

const StatCard = ({ icon, value, label, colorClass }: any) => (
  <div className="stat">
    <div className={`stat-label ${colorClass}`}>{label}</div>
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '8px' }}>
        <div style={{ color: 'var(--brand)' }}>{icon}</div>
        <div className="stat-val">{value}</div>
    </div>
  </div>
);

// ── APPLICATIONS SECTION ──────────────────────────────────────────
const ApplicationsSection = ({ applications, userData }: any) => {
    const [selectedApp, setSelectedApp] = useState<any>(null);

    return (
        <div className="p-4">
            <h2 className="page-title">My Applications</h2>
            <p className="page-sub">Review and track all your job applications.</p>
            
            <div className="card" style={{ marginTop: '24px', padding: '0', overflow: 'hidden' }}>
                <div className="table-responsive">
                    <table className="modern-table">
                        <thead>
                            <tr>
                                <th>Application ID</th>
                                <th>Job Role</th>
                                <th>Location</th>
                                <th>Applied Date</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {applications.length > 0 ? (
                                applications.map((app: any) => (
                                    <tr key={app.id}>
                                        <td data-label="ID"><strong>#{app.id}</strong></td>
                                        <td data-label="Role" style={{ fontWeight: 600 }}>{app.role}</td>
                                        <td data-label="Location">{app.workplace}</td>
                                        <td data-label="Date">{new Date(app.applied_date).toLocaleDateString()}</td>
                                        <td data-label="Status">
                                            <span className={`status-badge ${(app.status || 'Pending').toLowerCase().replace(' ', '-')}`}>
                                                {app.status || 'Pending'}
                                            </span>
                                        </td>
                                        <td data-label="Action">
                                            <button onClick={() => setSelectedApp(app)} className="btn-ghost-sm"><Eye size={14} /> Details</button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: 'center', padding: '60px' }}>
                                        <EmptyState icon={<FileText size={48} />} title="No Applications" message="You haven't applied for any positions yet." />
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Application Detail Modal */}
            {selectedApp && (
                <div className="sidebar-overlay active" style={{ zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div className="card" style={{ width: '90%', maxWidth: '500px', padding: '24px', position: 'relative' }}>
                        <button onClick={() => setSelectedApp(null)} style={{ position: 'absolute', top: '15px', right: '15px', border: 'none', background: 'none', cursor: 'pointer' }}><X size={20} /></button>
                        <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '20px' }}>Application Details</h3>
                        
                        <div style={{ marginBottom: '32px', background: '#f8fafc', padding: '20px', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                            <ApplicationStepper 
                                status={selectedApp.status || 'Pending'} 
                                complianceScore={Math.round((Object.values(userData.user_profile || {}).filter(v => v !== null && v !== '').length / 15) * 100)}
                                hasDocs={selectedApp.doc_requests?.length > 0 || false}
                            />
                        </div>

                        <div style={{ display: 'grid', gap: '16px' }}>
                            <DetailRow label="Application ID" value={`#${selectedApp.id}`} />
                            <DetailRow label="Role Applied" value={selectedApp.role} />
                            <DetailRow label="Preferred Workplace" value={selectedApp.workplace} />
                            <DetailRow label="Status" value={selectedApp.status} />
                            <DetailRow label="Applied On" value={new Date(selectedApp.applied_date).toLocaleString()} />
                            <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '8px 0' }} />
                            <DetailRow label="Full Name" value={selectedApp.name} />
                            <DetailRow label="Email" value={selectedApp.email} />
                            <DetailRow label="Phone" value={selectedApp.phone} />
                        </div>
                        
                        <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                            <button onClick={() => setSelectedApp(null)} className="btn-brand" style={{ flex: 1 }}>Close</button>
                            
                            {!['Accepted', 'Rejected', 'Withdrawn'].includes(selectedApp.status) && (
                                <button 
                                    onClick={() => {
                                        if (confirm('Are you sure you want to withdraw this application? This action cannot be undone.')) {
                                            router.post(route('applications.withdraw'), { id: selectedApp.id }, {
                                                onSuccess: () => setSelectedApp(null)
                                            });
                                        }
                                    }} 
                                    style={{ 
                                        flex: 1, 
                                        background: '#fee2e2', 
                                        color: '#b91c1c', 
                                        border: '1px solid #fca5a5',
                                        borderRadius: '12px',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        padding: '12px'
                                    }}
                                >
                                    Withdraw App
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// ── DOCUMENTS SECTION ──────────────────────────────────────────
const DocumentsSection = ({ mergedDocs, asset }: any) => {
    const handleUpload = (docName: string, file: File) => {
        try {
            router.post(route('documents.upload'), {
                doc_name: docName,
                file: file
            }, {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => alert(`${docName} uploaded successfully!`),
                onError: (err) => {
                    console.error('Upload Error:', err);
                    alert('Upload failed. Please try again.');
                }
            });
        } catch (e) {
            console.error('Manual Catch:', e);
        }
    };

    return (
        <div className="p-4">
            <h2 className="page-title">Document Vault</h2>
            <p className="page-sub">Organize and manage your compliance documents for placement.</p>
            
            <div className="card" style={{ marginTop: '24px', padding: '0', overflow: 'hidden' }}>
                <div className="table-responsive">
                    <table className="modern-table">
                        <thead>
                            <tr>
                                <th>Document Name</th>
                                <th>Status</th>
                                <th>Last Updated</th>
                                <th style={{ textAlign: 'right' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {mergedDocs.length > 0 ? (
                                mergedDocs.map((doc: any, idx: number) => {
                                    const status = doc.status || 'Requested';
                                    const isRequested = status === 'Requested';
                                    const isPending = status === 'Pending Review';
                                    const isRejected = status === 'Rejected';
                                    const rowKey = doc.id ? `doc-${doc.id}` : `req-${idx}`;

                                    return (
                                        <tr key={rowKey}>
                                            <td data-label="Document">
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                    <div className={`doc-icon-sm ${isRequested ? 'requested' : isPending ? 'pending' : isRejected ? 'rejected' : 'verified'}`}>
                                                        {isRequested ? <Clock size={14} /> : isPending ? <Activity size={14} /> : isRejected ? <X size={14} /> : <CheckCircle size={14} />}
                                                    </div>
                                                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{doc.doc_name}</span>
                                                </div>
                                            </td>
                                            <td data-label="Status">
                                                <span className={`status-badge ${isRequested ? 'pending' : isPending ? 'warning' : isRejected ? 'rejected' : 'active'}`}>
                                                    {isRequested ? 'Action Required' : isPending ? 'Pending Review' : isRejected ? 'Rejected' : 'Verified'}
                                                </span>
                                            </td>
                                            <td data-label="Updated">
                                                {(doc.uploaded_at || doc.created_at) 
                                                    ? new Date(doc.uploaded_at || doc.created_at).toLocaleDateString() 
                                                    : '—'}
                                            </td>
                                            <td data-label="Action" style={{ textAlign: 'right' }}>
                                                {(isRequested || isRejected) ? (
                                                    <div style={{ display: 'inline-block' }}>
                                                        <label className="btn-brand-sm" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', background: isRejected ? '#ef4444' : undefined }}>
                                                            <Upload size={14} /> {isRejected ? 'Re-upload' : 'Upload'}
                                                            <input 
                                                                type="file" 
                                                                style={{ display: 'none' }} 
                                                                onChange={(e) => {
                                                                    const file = e.target.files?.[0];
                                                                    if (file) handleUpload(doc.doc_name, file);
                                                                }}
                                                            />
                                                        </label>
                                                    </div>
                                                ) : (
                                                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                                                        <a 
                                                            href={doc.file_data?.startsWith('documents/') ? asset('/storage/' + doc.file_data) : '#'} 
                                                            target="_blank" 
                                                            className="btn-ghost-sm"
                                                        >
                                                            <Eye size={14} /> View
                                                        </a>
                                                        <label className="btn-ghost-sm" style={{ cursor: 'pointer' }}>
                                                            <Upload size={14} /> Update
                                                            <input 
                                                                type="file" 
                                                                style={{ display: 'none' }} 
                                                                onChange={(e) => {
                                                                    const file = e.target.files?.[0];
                                                                    if (file) handleUpload(doc.doc_name, file);
                                                                }}
                                                            />
                                                        </label>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan={4} style={{ textAlign: 'center', padding: '60px' }}>
                                        <EmptyState icon={<Folder size={48} />} title="No Documents" message="Your document list is currently empty." />
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

// ── INTERVIEWS SECTION ────────────────────────────────────────────
const InterviewsSection = ({ interviews, asset }: any) => (
    <div className="p-4">
        <h2 className="page-title">My Interviews</h2>
        <p className="page-sub">View and join your upcoming interview sessions.</p>
        
        <div className="card" style={{ marginTop: '24px', padding: '0', overflow: 'hidden' }}>
            <div className="table-responsive">
                <table className="modern-table">
                    <thead>
                        <tr>
                            <th>Interviewer</th>
                            <th>Date & Time</th>
                            <th>Status</th>
                            <th>Meeting Link</th>
                        </tr>
                    </thead>
                    <tbody>
                        {interviews.length > 0 ? (
                            interviews.map((inv: any) => {
                                const isPast = new Date(inv.scheduled_date) < new Date();
                                return (
                                    <tr key={inv.id}>
                                        <td style={{ fontWeight: 600 }}>{inv.interviewer}</td>
                                        <td>{new Date(inv.scheduled_date).toLocaleString()}</td>
                                        <td>
                                            <span className={`badge ${isPast ? 'b-gray' : 'b-blue'}`}>
                                                {isPast ? 'Session Ended' : (inv.status || 'Scheduled')}
                                            </span>
                                        </td>
                                        <td>
                                            {!isPast && inv.meeting_link ? (
                                                <a href={inv.meeting_link} target="_blank" rel="noreferrer" className="join-link" style={{ padding: '4px 12px', fontSize: '12px' }}>
                                                    Join Now <ArrowRight size={12} />
                                                </a>
                                            ) : isPast ? 'N/A' : 'Link not provided'}
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td colSpan={4} style={{ textAlign: 'center', padding: '60px' }}>
                                    <EmptyState icon={<Calendar size={48} />} title="No Interviews" message="You don't have any interviews scheduled." />
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    </div>
);

// ── QUESTIONS SECTION ────────────────────────────────────────────
const QuestionsSection = ({ questions, userData }: any) => {
    const { data, setData, post, processing, reset } = useForm({
        message: ''
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('questions.store'), {
            onSuccess: () => reset('message')
        });
    };

    return (
        <div className="p-4">
            <h2 className="page-title">Support & Questions</h2>
            <p className="page-sub">Send inquiries directly to the administrative team.</p>
            
            <div className="grid2" style={{ marginTop: '24px' }}>
                <div className="card">
                    <div className="card-head">Ask a Question</div>
                    <form onSubmit={submit} style={{ padding: '20px' }}>
                        <textarea 
                            className="form-control" 
                            placeholder="Type your question for the admin team..."
                            value={data.message}
                            onChange={e => setData('message', e.target.value)}
                            required
                            style={{ width: '100%', minHeight: '150px', padding: '12px', borderRadius: '12px', border: '1px solid var(--border)', fontFamily: 'inherit' }}
                        />
                        <button type="submit" className="btn-brand" disabled={processing} style={{ marginTop: '16px', width: '100%' }}>
                            {processing ? 'Sending...' : 'Send Message'}
                        </button>
                    </form>
                </div>

                <div className="card">
                    <div className="card-head">Recent Inquiries</div>
                    <div style={{ padding: '20px' }}>
                        {questions.length > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                {questions.map((q: any) => (
                                    <div key={q.id} className="notif-row" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>
                                        <div className="ni ni-i"><MessageCircle size={14} /></div>
                                        <div>
                                            <div style={{ fontSize: '13px', fontWeight: 600 }}>{q.message}</div>
                                            {q.answer && (
                                                <div style={{ marginTop: '8px', padding: '10px', background: 'var(--bg-muted)', borderRadius: '8px', fontSize: '12px' }}>
                                                    <strong>Reply:</strong> {q.answer}
                                                </div>
                                            )}
                                            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>{new Date(q.created_at).toLocaleDateString()}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-muted">No past questions found.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

// ── NOTIFICATIONS SECTION ──────────────────────────────────────────
const NotificationsSection = ({ notifications, queries, asset }: any) => {
    const [respondingTo, setRespondingTo] = useState<any>(null);
    const [responseText, setResponseText] = useState('');
    const [responseFile, setResponseFile] = useState<File | null>(null);

    const submitResponse = (e: React.FormEvent) => {
        e.preventDefault();
        router.post(route('queries.respond'), {
            query_id: respondingTo.id,
            response_text: responseText,
            file: responseFile
        }, {
            forceFormData: true,
            onSuccess: () => {
                setRespondingTo(null);
                setResponseText('');
                setResponseFile(null);
                alert('Response submitted successfully! Your file has been added to the Document Vault.');
            }
        });
    };

    // Merge notifications and queries into a single sorted list
    const merged = [
        ...notifications.map((n: any) => ({ ...n, type: 'notification', date: new Date(n.created_at) })),
        ...queries.map((q: any) => ({ ...q, type: 'query', date: new Date(q.created_at) }))
    ].sort((a, b) => b.date.getTime() - a.date.getTime());

    return (
        <div className="p-4">
            <h2 className="page-title">Notifications & Inquiries</h2>
            <p className="page-sub">Stay updated with system alerts and direct messages from the HR team.</p>
            
            <div className="notif-list" style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {merged.length > 0 ? (
                    merged.map((item: any) => {
                        if (item.type === 'notification') {
                            return (
                                <div key={`notif-${item.id}`} className="card" style={{ display: 'flex', gap: '16px', padding: '20px' }}>
                                    <div className="ni ni-i" style={{ flexShrink: 0, background: '#f1f5f9', color: '#64748b' }}><Bell size={20} /></div>
                                    <div>
                                        <div style={{ fontWeight: '700', fontSize: '16px', color: 'var(--text-primary)' }}>{item.title}</div>
                                        <div style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: '14px' }}>{item.message}</div>
                                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>{item.date.toLocaleString()}</div>
                                    </div>
                                </div>
                            );
                        } else {
                            // Query type
                            const isPending = item.status === 'Pending';
                            return (
                                <div key={`query-${item.id}`} className="card" style={{ 
                                    padding: '24px',
                                    background: isPending ? '#f0f7ff' : '#fff',
                                    borderLeft: isPending ? '4px solid var(--brand)' : '1px solid var(--border)',
                                    boxShadow: isPending ? '0 4px 15px rgba(79, 70, 229, 0.1)' : 'var(--shadow-sm)'
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                                                <div className="ni ni-i" style={{ width: '32px', height: '32px', background: isPending ? 'var(--brand)' : '#f1f5f9', color: isPending ? '#fff' : '#64748b' }}>
                                                    <MessageCircle size={16} />
                                                </div>
                                                <div className={`badge ${isPending ? 'b-amber' : 'b-green'}`} style={{ fontSize: '10px' }}>
                                                    {isPending ? 'ACTION REQUIRED' : 'RESPONDED'}
                                                </div>
                                                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{item.date.toLocaleDateString()}</span>
                                            </div>
                                            <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>{item.query_text}</h3>
                                            
                                            {isPending ? (
                                                <div style={{ marginTop: '16px' }}>
                                                    <button onClick={() => setRespondingTo(item)} className="btn-brand-sm">
                                                        Respond to Inquiry
                                                    </button>
                                                </div>
                                            ) : (
                                                <div style={{ marginTop: '20px', padding: '16px', background: '#f8fafc', borderRadius: '12px', borderLeft: '3px solid #cbd5e1' }}>
                                                    <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}>Your Response</p>
                                                    {item.response_text && <p style={{ fontSize: '14px', color: 'var(--text-primary)' }}>{item.response_text}</p>}
                                                    {item.response_file && (
                                                        <div style={{ marginTop: '12px' }}>
                                                            <a href={asset('/storage/' + item.response_file)} target="_blank" className="btn-ghost-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                                                <Eye size={14} /> View File in Vault
                                                            </a>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        }
                    })
                ) : (
                    <EmptyState icon={<Bell size={48} />} title="All Clear" message="You have no new notifications or inquiries." />
                )}
            </div>

            {/* Response Modal */}
            {respondingTo && (
                <div className="sidebar-overlay active" style={{ zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div className="card" style={{ width: '95%', maxWidth: '500px', padding: '24px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                            <h3 style={{ fontSize: '18px', fontWeight: 800 }}>Submit Response</h3>
                            <button onClick={() => setRespondingTo(null)} className="btn-ghost-sm" style={{ padding: '4px' }}><X size={20} /></button>
                        </div>
                        
                        <div style={{ background: '#f1f5f9', padding: '16px', borderRadius: '12px', marginBottom: '24px' }}>
                            <p style={{ fontSize: '12px', fontWeight: 700, color: '#64748b', marginBottom: '4px' }}>ADMIN INQUIRY:</p>
                            <p style={{ fontSize: '14px', fontWeight: 600 }}>{respondingTo.query_text}</p>
                        </div>

                        <form onSubmit={submitResponse}>
                            {(respondingTo.response_type === 'text' || respondingTo.response_type === 'both') && (
                                <div style={{ marginBottom: '20px' }}>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '8px' }}>Your Message</label>
                                    <textarea 
                                        className="form-control" 
                                        style={{ width: '100%', height: '120px', padding: '12px', borderRadius: '12px', border: '1px solid #cbd5e1' }}
                                        placeholder="Type your response here..."
                                        value={responseText}
                                        onChange={e => setResponseText(e.target.value)}
                                        required={respondingTo.response_type === 'text'}
                                    />
                                </div>
                            )}

                            {(respondingTo.response_type === 'file' || respondingTo.response_type === 'both') && (
                                <div style={{ marginBottom: '24px' }}>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '8px' }}>Upload Requested File</label>
                                    <div style={{ border: '2px dashed #cbd5e1', borderRadius: '12px', padding: '20px', textAlign: 'center' }}>
                                        {responseFile ? (
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                                <FileText size={20} color="var(--brand)" />
                                                <span style={{ fontSize: '13px', fontWeight: 600 }}>{responseFile.name}</span>
                                                <button type="button" onClick={() => setResponseFile(null)} style={{ border: 'none', background: 'none', color: '#ef4444' }}><X size={16} /></button>
                                            </div>
                                        ) : (
                                            <label style={{ cursor: 'pointer' }}>
                                                <Upload size={24} color="#64748b" style={{ marginBottom: '8px' }} />
                                                <p style={{ fontSize: '13px', color: '#64748b' }}>Click to select a file (PDF, JPG, PNG)</p>
                                                <input type="file" style={{ display: 'none' }} onChange={e => setResponseFile(e.target.files?.[0] || null)} required={respondingTo.response_type === 'file'} />
                                            </label>
                                        )}
                                    </div>
                                    <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '8px', textAlign: 'center' }}>Note: This file will be automatically added to your Document Vault.</p>
                                </div>
                            )}

                            <button type="submit" className="btn-brand" style={{ width: '100%' }}>Submit Response</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

// ── PROFILE SECTION ──────────────────────────────────────────
const ProfileSection = ({ userData, asset }: any) => {
    const [isEditing, setIsEditing] = useState(false);
    const { data, setData, post, processing, errors } = useForm({
        phone: userData.user_profile?.phone || '',
        address: userData.user_profile?.address || '',
        nationality: userData.user_profile?.nationality || '',
        country: userData.user_profile?.country || '',
        degree: userData.user_profile?.degree || '',
        university: userData.user_profile?.university || '',
        specialty: userData.user_profile?.specialty || '',
        experience: userData.user_profile?.experience || '',
        nmc_pin: userData.user_profile?.nmc_pin || '',
        gender: userData.user_profile?.gender || '',
        dob: userData.user_profile?.dob || '',
        profile_image: userData.user_profile?.profile_image || '',
    });

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setData('profile_image', reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('user-profile.update'), {
            onSuccess: () => setIsEditing(false),
        });
    };

    return (
        <div className="p-4">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h2 className="page-title">My Profile</h2>
                <button 
                    onClick={() => setIsEditing(!isEditing)} 
                    className="btn-brand" 
                    style={{ width: 'auto', padding: '8px 20px' }}
                >
                    {isEditing ? 'Cancel' : 'Edit Profile'}
                </button>
            </div>

            {isEditing ? (
                <div className="card">
                    <form onSubmit={submit}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '24px', padding: '20px', background: '#f8fafc', borderRadius: '16px' }}>
                            <div style={{ position: 'relative' }}>
                                <div className="avatar" style={{ width: '100px', height: '100px' }}>
                                    {data.profile_image ? <img src={data.profile_image} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : userData.name?.charAt(0)}
                                </div>
                                <label className="avatar-edit-label" style={{ position: 'absolute', bottom: 0, right: 0, background: 'var(--brand)', color: 'white', width: '30px', height: '30px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', border: '2px solid white' }}>
                                    <Camera size={14} />
                                    <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
                                </label>
                            </div>
                            <div>
                                <h3 style={{ fontWeight: 700 }}>Profile Photo</h3>
                                <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Professional photos help with recruitment process.</p>
                            </div>
                        </div>

                        <div className="grid2">
                            <FormGroup label="Phone" value={data.phone} onChange={(v:any) => setData('phone', v)} />
                            <FormGroup label="Nationality" value={data.nationality} onChange={(v:any) => setData('nationality', v)} />
                            <FormGroup label="Gender" type="select" options={['Male', 'Female', 'Other']} value={data.gender} onChange={(v:any) => setData('gender', v)} />
                            <FormGroup label="Date of Birth" type="date" value={data.dob} onChange={(v:any) => setData('dob', v)} />
                            <FormGroup label="Degree" value={data.degree} onChange={(v:any) => setData('degree', v)} />
                            <FormGroup label="University" value={data.university} onChange={(v:any) => setData('university', v)} />
                            <FormGroup label="Specialty / Role" value={data.specialty} onChange={(v:any) => setData('specialty', v)} />
                            <FormGroup label="NMC PIN" value={data.nmc_pin} onChange={(v:any) => setData('nmc_pin', v)} />
                            <FormGroup label="Address" className="span2" value={data.address} onChange={(v:any) => setData('address', v)} />
                            <FormGroup label="Experience" className="span2" type="textarea" value={data.experience} onChange={(v:any) => setData('experience', v)} />
                        </div>

                        <button type="submit" disabled={processing} className="btn-brand" style={{ marginTop: '24px', width: '100%' }}>
                            {processing ? 'Saving...' : 'Save Changes'}
                        </button>
                    </form>
                </div>
            ) : (
                <div className="grid2">
                    <div className="card span2" style={{ display: 'flex', alignItems: 'center', gap: '24px', padding: '32px' }}>
                        <div className="avatar" style={{ width: '120px', height: '120px', fontSize: '48px' }}>
                            {userData.user_profile?.profile_image ? <img src={userData.user_profile.profile_image} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : userData.name?.charAt(0)}
                        </div>
                        <div>
                            <h2 style={{ fontSize: '28px', fontWeight: 800 }}>{userData.name}</h2>
                            <p style={{ color: 'var(--text-muted)' }}>{userData.email}</p>
                            <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                                <span className="badge b-purple">Applicant</span>
                                {userData.user_profile?.specialty && <span className="badge b-blue">{userData.user_profile.specialty}</span>}
                            </div>
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-head"><Info size={14} /> Personal Information</div>
                        <div style={{ display: 'grid', gap: '16px', marginTop: '12px' }}>
                            <DetailRow label="Phone" value={userData.user_profile?.phone} />
                            <DetailRow label="Nationality" value={userData.user_profile?.nationality} />
                            <DetailRow label="Address" value={userData.user_profile?.address} />
                            <DetailRow label="Gender" value={userData.user_profile?.gender} />
                            <DetailRow label="Date of Birth" value={userData.user_profile?.dob} />
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-head"><CheckCircle size={14} /> Professional Profile</div>
                        <div style={{ display: 'grid', gap: '16px', marginTop: '12px' }}>
                            <DetailRow label="Role" value={userData.user_profile?.specialty} />
                            <DetailRow label="Degree" value={userData.user_profile?.degree} />
                            <DetailRow label="NMC PIN" value={userData.user_profile?.nmc_pin} />
                            <DetailRow label="Experience" value={userData.user_profile?.experience} />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const FormGroup = ({ label, value, onChange, type = 'text', options = [], className = '' }: any) => (
    <div className={className}>
        <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '6px' }}>{label}</label>
        {type === 'textarea' ? (
            <textarea value={value} onChange={e => onChange(e.target.value)} className="filter-select" style={{ width: '100%', minHeight: '100px', padding: '10px' }} />
        ) : type === 'select' ? (
            <select value={value} onChange={e => onChange(e.target.value)} className="filter-select" style={{ width: '100%' }}>
                <option value="">Select {label}</option>
                {options.map((o: string) => <option key={o} value={o}>{o}</option>)}
            </select>
        ) : (
            <input type={type} value={value} onChange={e => onChange(e.target.value)} className="filter-select" style={{ width: '100%' }} />
        )}
    </div>
);

const DetailRow = ({ label, value }: any) => (
    <div style={{ fontSize: '13px' }}>
        <div className="text-muted" style={{ textTransform: 'uppercase', fontSize: '10px', fontWeight: 700 }}>{label}</div>
        <div style={{ fontWeight: 600 }}>{value || 'Not provided'}</div>
    </div>
);

// ── STEPPER COMPONENT ──────────────────────────────────────────
const ApplicationStepper = ({ status, complianceScore, hasDocs }: any) => {
    const steps = [
        { id: 1, label: 'Submitted', desc: 'Application received', active: true, complete: true },
        { id: 2, label: 'Verification', desc: 'Document review', active: status === 'Pending', complete: hasDocs },
        { id: 3, label: 'Interview', desc: 'Face-to-face / Online', active: status === 'Interview Scheduled', complete: status === 'Interview Scheduled' || status === 'Accepted' },
        { id: 4, label: 'Compliance', desc: 'Final background checks', active: status === 'Accepted' && complianceScore < 100, complete: complianceScore === 100 },
        { id: 5, label: 'Decision', desc: 'Hiring outcome', active: status === 'Accepted' || status === 'Rejected', complete: status === 'Accepted' || status === 'Rejected' }
    ];

    const currentStepIndex = steps.findIndex(s => s.active) === -1 ? (status === 'Accepted' ? 4 : 0) : steps.findIndex(s => s.active);

    return (
        <div className="stepper-container" style={{ position: 'relative', padding: '20px 0' }}>
            <div className="stepper-line" style={{ position: 'absolute', top: '45px', left: '40px', right: '40px', height: '3px', background: '#e2e8f0', zIndex: 0 }}>
                <div style={{ height: '100%', background: 'var(--brand)', width: `${(currentStepIndex / (steps.length - 1)) * 100}%`, transition: 'width 0.8s ease' }}></div>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', zIndex: 1 }}>
                {steps.map((step, idx) => {
                    const isComplete = step.complete || idx < currentStepIndex;
                    const isActive = idx === currentStepIndex;

                    return (
                        <div key={step.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '80px', textAlign: 'center' }}>
                            <div style={{ 
                                width: '50px', 
                                height: '50px', 
                                borderRadius: '50%', 
                                background: isComplete ? 'var(--brand)' : isActive ? '#fff' : '#f1f5f9', 
                                border: `3px solid ${isComplete || isActive ? 'var(--brand)' : '#e2e8f0'}`,
                                display: 'flex', 
                                alignItems: 'center', 
                                justifyContent: 'center',
                                color: isComplete ? '#fff' : isActive ? 'var(--brand)' : '#94a3b8',
                                fontWeight: 700,
                                marginBottom: '12px',
                                transition: 'all 0.3s ease',
                                boxShadow: isActive ? '0 0 15px rgba(22, 163, 74, 0.2)' : 'none'
                            }}>
                                {isComplete ? <CheckCircle size={24} /> : step.id}
                            </div>
                            <div style={{ fontSize: '13px', fontWeight: 800, color: isActive || isComplete ? 'var(--text-primary)' : '#94a3b8' }}>{step.label}</div>
                            <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: '4px', lineHeight: '1.2' }}>{step.desc}</div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};


const EmptyState = ({ icon, title, message }: any) => (
    <div style={{ textAlign: 'center', padding: '40px 20px' }}>
        <div style={{ color: 'var(--brand)', opacity: 0.2, marginBottom: '16px', display: 'flex', justifyContent: 'center' }}>
            {icon}
        </div>
        <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>{title}</h3>
        <p style={{ fontSize: '14px', color: 'var(--text-muted)', maxWidth: '300px', margin: '0 auto' }}>{message}</p>
    </div>
);
