import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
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
import '../styles/user.css';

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

const UserDashboard = () => {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [applications, setApplications] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [questions, setQuestions] = useState([]);
  
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);
  
  const [uploading, setUploading] = useState(false);
  const [newQuestion, setNewQuestion] = useState('');
  const [submittingQ, setSubmittingQ] = useState(false);
  
  const navigate = useNavigate();

  const fetchDashboardData = useCallback(async (email) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/ApplicaitonPortal_php/api/get_dashboard.php?email=${encodeURIComponent(email)}`);
      const data = await res.json();
      
      if (data.error) throw new Error(data.error);

      setUserData(data.user);
      setEditData(data.user || {});
      setApplications(data.applications || []);
      setNotifications(data.notifications || []);
      setInterviews(data.interviews || []);
      setQuestions(data.questions || []);
      
      const docRes = await fetch(`/ApplicaitonPortal_php/api/user_get_doc_requests.php?email=${encodeURIComponent(email)}`);
      if (docRes.ok) {
        const docData = await docRes.json();
        setDocuments(docData || []);
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const email = localStorage.getItem('loggedUser');
    if (!email) {
      navigate('/user-login');
      return;
    }
    const init = async () => {
      await fetchDashboardData(email);
    };
    init();
  }, [navigate, fetchDashboardData]);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/user-login');
  };

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      const res = await fetch('/ApplicaitonPortal_php/api/user_update_profile.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editData)
      });
      if (res.ok) {
        alert('Profile updated successfully!');
        setIsEditing(false);
        await fetchDashboardData(editData.email);
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to update profile');
      }
    } catch (err) {
      alert('Error updating profile');
    }
    setSavingProfile(false);
  };

  const handleFileUpload = async (e, reqDocName, requestId = null) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      alert('Only PDF files are allowed.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('File too large. Max 5MB.');
      return;
    }

    const email = localStorage.getItem('loggedUser');
    const reader = new FileReader();
    
    reader.onload = async (event) => {
      setUploading(true);
      try {
        const payload = requestId ? {
          request_id: requestId,
          file_name: file.name,
          file_data: event.target.result
        } : {
          email: email,
          doc_name: reqDocName || file.name.split('.')[0] || 'Manual Upload',
          file_name: file.name,
          file_data: event.target.result
        };

        const endpoint = requestId ? '/ApplicaitonPortal_php/api/user_upload_document.php' : '/ApplicaitonPortal_php/api/user_upload_manual.php';

        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          alert('Document uploaded successfully!');
          await fetchDashboardData(email);
        } else {
          const errData = await res.json();
          alert(errData.error || 'Upload failed');
        }
      } catch (err) {
        alert('Error uploading document.');
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAskQuestion = async () => {
    if (!newQuestion.trim()) return;
    setSubmittingQ(true);
    try {
      const email = localStorage.getItem('loggedUser');
      const res = await fetch('/ApplicaitonPortal_php/api/submit_question.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: userData?.full_name || 'Applicant',
          email: email,
          message: newQuestion
        })
      });
      if (res.ok) {
        alert('Question submitted!');
        setNewQuestion('');
        await fetchDashboardData(email);
      } else {
        alert('Failed to submit question.');
      }
    } catch(err) {
      alert('Error submitting question.');
    }
    setSubmittingQ(false);
  };

  if (loading) return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '20px', background: '#f8fafc' }}>
      <div className="spinner" style={{ width: '40px', height: '40px', border: '4px solid #e2e8f0', borderTop: '4px solid var(--brand)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
      <div style={{ color: 'var(--text-secondary)', fontWeight: '600' }}>Preparing your dashboard...</div>
      <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
    </div>
  );

  if (error) return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px', background: '#f8fafc', padding: '20px', textAlign: 'center' }}>
      <div style={{ fontSize: '48px' }}>⚠️</div>
      <h2 style={{ margin: 0, color: '#1e293b' }}>Dashboard Error</h2>
      <p style={{ color: '#64748b', maxWidth: '400px', margin: '0 auto' }}>{error}</p>
      <button 
        onClick={() => fetchDashboardData(localStorage.getItem('loggedUser'))} 
        style={{ background: 'var(--brand)', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '12px', fontWeight: '700', cursor: 'pointer', marginTop: '10px' }}
      >
        Try Again
      </button>
      <button onClick={handleLogout} style={{ background: 'none', border: 'none', color: '#64748b', textDecoration: 'underline', cursor: 'pointer' }}>Sign Out</button>
    </div>
  );

  const sections = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'applications', label: 'My Applications', icon: FileText },
    { id: 'documents', label: 'Document Vault', icon: Folder },
    { id: 'interviews', label: 'Interviews', icon: Calendar },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'questions', label: 'Ask a Question', icon: MessageCircle },
    { id: 'profile', label: 'My Profile', icon: UserIcon },
  ];

  // Merge Required Docs with Uploaded Docs
  const mergedDocs = REQUIRED_DOCS.map(reqDoc => {
    const uploaded = documents.find(d => d.doc_name === reqDoc);
    if (uploaded) return uploaded;
    return { id: `req-${reqDoc}`, doc_name: reqDoc, status: 'Requested', is_required: true };
  });
  
  documents.forEach(doc => {
    if (!REQUIRED_DOCS.includes(doc.doc_name)) {
      mergedDocs.push(doc);
    }
  });

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <Link to="/" className="sidebar-header" style={{ textDecoration: 'none', color: 'inherit' }}>
          <img src="/NSG-LogoFace.png" alt="Logo" style={{ width: '32px' }} />
          <span>Nurses Group</span>
        </Link>
        
        <nav className="sidebar-nav">
          <div className="nav-label">Portal</div>
          {sections.map(s => (
            <button 
              key={s.id}
              className={`nav-link ${activeSection === s.id ? 'active' : ''}`}
              onClick={() => setActiveSection(s.id)}
            >
              <s.icon size={18} className="icon" />
              <span>{s.label}</span>
            </button>
          ))}
          
          <Link to="/apply" className="nav-link" style={{ marginTop: 'auto', color: 'var(--brand)' }}>
            <Plus size={18} className="icon" />
            <span>New Application</span>
          </Link>
        </nav>

        <div className="sidebar-footer">
          <div className="user-pill" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="avatar" style={{ width: '32px', height: '32px' }}>
              {userData?.full_name?.charAt(0) || '?'}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <div className="user-name" style={{ fontSize: '13px' }}>{userData?.full_name || 'User'}</div>
              <div className="user-role" style={{ fontSize: '11px' }}>Applicant</div>
            </div>
          </div>
          <button onClick={handleLogout} className="logout-btn" style={{ background: '#fee2e2', color: '#b91c1c', border: 'none', width: '100%', marginTop: '10px', padding: '10px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        {activeSection === 'dashboard' && (
          <>
            <header className="top-header">
              <div>
                <h1 className="page-title">Welcome back, {userData?.full_name?.split(' ')[0] || 'Applicant'}!</h1>
                <p className="subtitle">Track your applications and recruitment journey.</p>
              </div>
            </header>

            <div className="dashboard-hero">
              <div>
                <h2 style={{ fontSize: '24px', marginBottom: '8px', fontFamily: 'Outfit' }}>Your Recruitment Journey</h2>
                <p style={{ opacity: 0.9 }}>Stay updated with your latest activities and requirements.</p>
              </div>
            </div>

            {/* Stats Overview */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '32px' }}>
              <div className="card" style={{ background: '#fff', padding: '24px', borderRadius: '16px', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ background: 'var(--brand-light)', color: 'var(--brand)', padding: '12px', borderRadius: '12px' }}>
                  <FileText size={24} />
                </div>
                <div>
                  <div style={{ fontSize: '24px', fontWeight: '800' }}>{applications.length}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '600' }}>Applications</div>
                </div>
              </div>
              <div className="card" style={{ background: '#fff', padding: '24px', borderRadius: '16px', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ background: '#fef3c7', color: '#d97706', padding: '12px', borderRadius: '12px' }}>
                  <Folder size={24} />
                </div>
                <div>
                  <div style={{ fontSize: '24px', fontWeight: '800' }}>{mergedDocs.filter(d => d.status === 'Requested').length}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '600' }}>Pending Docs</div>
                </div>
              </div>
              <div className="card" style={{ background: '#fff', padding: '24px', borderRadius: '16px', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ background: '#dcfce7', color: '#16a34a', padding: '12px', borderRadius: '12px' }}>
                  <Calendar size={24} />
                </div>
                <div>
                  <div style={{ fontSize: '24px', fontWeight: '800' }}>{interviews.length}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '600' }}>Interviews</div>
                </div>
              </div>
              <div className="card" style={{ background: '#fff', padding: '24px', borderRadius: '16px', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ background: '#ede9fe', color: '#7c3aed', padding: '12px', borderRadius: '12px' }}>
                  <MessageCircle size={24} />
                </div>
                <div>
                  <div style={{ fontSize: '24px', fontWeight: '800' }}>{questions.length}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '600' }}>Questions</div>
                </div>
              </div>
            </div>

            <div className="charts-grid">
              <div className="chart-container">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h3 style={{ margin: 0 }}>📋 Recent Applications</h3>
                  <button onClick={() => setActiveSection('applications')} style={{ border: 'none', background: 'none', color: 'var(--brand)', fontWeight: '700', cursor: 'pointer', fontSize: '13px' }}>See All</button>
                </div>
                <div className="list-container-pro">
                  {applications.slice(0, 3).map(app => (
                    <div key={app.id} className="list-item-pro">
                      <div>
                        <div style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{app.role}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{app.workplace} - {app.applied_date}</div>
                      </div>
                      <span className={`status-badge ${app.status?.toLowerCase().replace(/\s+/g, '-') || 'pending'}`}>
                        {app.status || 'Pending'}
                      </span>
                    </div>
                  ))}
                  {applications.length === 0 && <p style={{ color: '#94a3b8', padding: '20px', textAlign: 'center' }}>No applications yet.</p>}
                </div>
              </div>

              <div className="chart-container">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h3 style={{ margin: 0 }}>🔔 Latest Notifications</h3>
                  <button onClick={() => setActiveSection('notifications')} style={{ border: 'none', background: 'none', color: 'var(--brand)', fontWeight: '700', cursor: 'pointer', fontSize: '13px' }}>View All</button>
                </div>
                <div className="list-container-pro">
                  {notifications.slice(0, 3).map(n => (
                    <div key={n.id} className="list-item-pro">
                      <div style={{ display: 'flex', gap: '12px' }}>
                        <div style={{ background: 'var(--brand-light)', padding: '8px', borderRadius: '8px', display: 'flex', alignItems: 'center' }}>
                          <Bell size={16} color="var(--brand)" />
                        </div>
                        <div>
                          <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)' }}>{n.title}</div>
                          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{n.message}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {notifications.length === 0 && <p style={{ color: '#94a3b8', padding: '20px', textAlign: 'center' }}>No new notifications.</p>}
                </div>
              </div>
            </div>

            {/* Next Step Section */}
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
        )}

        {activeSection === 'applications' && (
          <div className="p-10">
            <h2 className="page-title mb-6">My Applications</h2>
            <div className="grid gap-6">
              {applications.map(app => (
                <div key={app.id} className="card p-6" style={{ background: '#fff', borderRadius: '12px', padding: '20px', border: '1px solid var(--border-color)', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <h3 style={{ fontSize: '18px', fontWeight: '700' }}>{app.role}</h3>
                    <span className={`status-badge ${app.status?.toLowerCase().replace(/\s+/g, '-') || 'pending'}`}>
                      {app.status || 'Pending'}
                    </span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '14px', color: 'var(--text-secondary)' }}>
                    <div><strong>Location:</strong> {app.workplace}</div>
                    <div><strong>Applied On:</strong> {app.applied_date}</div>
                    <div><strong>Shift:</strong> {app.shift || 'Flexible'}</div>
                    <div><strong>Availability:</strong> {app.availability}</div>
                  </div>
                </div>
              ))}
              {applications.length === 0 && <p style={{ textAlign: 'center', color: '#94a3b8', padding: '40px' }}>No applications submitted yet.</p>}
            </div>
          </div>
        )}

        {activeSection === 'documents' && (
          <div className="p-10">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 className="page-title">Document Vault</h2>
              <div>
                <input type="file" id="manual-upload" style={{ display: 'none' }} accept=".pdf" onChange={(e) => handleFileUpload(e, null)} />
                <button onClick={() => document.getElementById('manual-upload').click()} className="btn-primary" disabled={uploading} style={{ background: 'var(--brand)', color: 'white', border: 'none', padding: '10px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>
                  {uploading ? 'Uploading...' : <><Upload size={16} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'text-bottom' }} /> Quick Upload</>}
                </button>
              </div>
            </div>
            
            <p style={{ marginBottom: '24px', color: 'var(--text-secondary)' }}>Please ensure all required compliance documents are uploaded to proceed with your placement.</p>

            <div className="doc-list" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
              {mergedDocs.map((doc, idx) => {
                const isRequested = doc.status === 'Requested';
                return (
                  <div key={doc.id || idx} className="doc-card" style={{ background: '#fff', border: `1px solid ${isRequested ? '#fcd34d' : 'var(--border-color)'}`, borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div className="doc-card-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div className="doc-icon" style={{ background: isRequested ? '#fef3c7' : '#dcfce7', color: isRequested ? '#d97706' : '#16a34a', padding: '10px', borderRadius: '8px' }}>
                        {isRequested ? <Clock size={20} /> : <CheckCircle size={20} />}
                      </div>
                      <span className={`badge ${isRequested ? 'b-amber' : 'b-green'}`} style={{ padding: '4px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold', background: isRequested ? '#fef3c7' : '#dcfce7', color: isRequested ? '#d97706' : '#16a34a' }}>
                        {isRequested ? 'Action Required' : 'Verified'}
                      </span>
                    </div>
                    <div className="doc-info" style={{ flex: 1 }}>
                      <div className="doc-title" style={{ fontWeight: '700', fontSize: '14px', marginBottom: '4px' }}>{doc.doc_name}</div>
                      <div className="doc-status" style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                        {isRequested ? 'Pending Upload' : `Uploaded on ${new Date(doc.uploaded_at || Date.now()).toLocaleDateString()}`}
                      </div>
                    </div>
                    {isRequested && (
                      <div className="doc-actions" style={{ marginTop: '8px' }}>
                        <input type="file" id={`upload-${idx}`} style={{ display: 'none' }} accept=".pdf" onChange={(e) => handleFileUpload(e, doc.doc_name, doc.id && !doc.is_required ? doc.id : null)} />
                        <button onClick={() => document.getElementById(`upload-${idx}`).click()} className="doc-btn" disabled={uploading} style={{ width: '100%', background: '#f1f5f9', border: '1px solid #cbd5e1', padding: '8px', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', color: 'var(--text-primary)' }}>
                          <Upload size={14} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} /> Upload Document
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeSection === 'interviews' && (
          <div className="p-10">
            <h2 className="page-title mb-6">My Interviews</h2>
            <div className="grid gap-6">
              {interviews.map(inv => (
                <div key={inv.id} className="card p-6" style={{ background: '#fff', borderRadius: '12px', padding: '20px', border: '1px solid var(--border-color)', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <h3 style={{ fontSize: '18px', fontWeight: '700' }}>Interview with {inv.interviewer}</h3>
                    <span className={`status-badge ${inv.status?.toLowerCase().replace(/\s+/g, '-') || 'scheduled'}`}>
                      {inv.status || 'Scheduled'}
                    </span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '8px', fontSize: '14px', color: 'var(--text-secondary)' }}>
                    <div><strong>Date & Time:</strong> {new Date(inv.scheduled_date).toLocaleString()}</div>
                    {inv.meeting_link && (
                      <div style={{ marginTop: '12px' }}>
                        <a href={inv.meeting_link} target="_blank" rel="noreferrer" style={{ background: 'var(--brand)', color: '#fff', padding: '8px 16px', borderRadius: '6px', textDecoration: 'none', display: 'inline-block', fontWeight: '600' }}>Join Meeting</a>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {interviews.length === 0 && <p style={{ textAlign: 'center', color: '#94a3b8', padding: '40px' }}>No interviews scheduled at this time.</p>}
            </div>
          </div>
        )}

        {activeSection === 'questions' && (
          <div className="p-10">
            <h2 className="page-title mb-6">Ask a Question</h2>
            <div className="card p-6" style={{ background: '#fff', borderRadius: '12px', padding: '20px', border: '1px solid var(--border-color)', marginBottom: '24px' }}>
              <textarea 
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                placeholder="What do you need help with?"
                style={{ width: '100%', minHeight: '100px', padding: '12px', borderRadius: '8px', border: '1px solid var(--border)', marginBottom: '12px', fontFamily: 'inherit' }}
              />
              <button 
                onClick={handleAskQuestion} 
                disabled={submittingQ}
                style={{ background: 'var(--brand)', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}
              >
                {submittingQ ? 'Sending...' : <><Send size={16} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'text-bottom' }} /> Submit Question</>}
              </button>
            </div>

            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>Previous Questions</h3>
            <div className="grid gap-4">
              {questions.map(q => (
                <div key={q.id} className="card p-4" style={{ background: '#f8fafc', borderRadius: '12px', padding: '16px', border: '1px solid var(--border-color)', marginBottom: '12px' }}>
                  <div style={{ fontWeight: '600', marginBottom: '8px' }}>Q: {q.message}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '12px' }}>Asked on {new Date(q.asked_at).toLocaleDateString()}</div>
                  {q.answer ? (
                    <div style={{ background: '#dcfce7', color: '#16a34a', padding: '12px', borderRadius: '8px', fontSize: '14px' }}>
                      <strong>A:</strong> {q.answer}
                    </div>
                  ) : (
                    <div style={{ color: '#d97706', fontSize: '13px', fontWeight: '600' }}>Pending Answer...</div>
                  )}
                </div>
              ))}
              {questions.length === 0 && <p style={{ color: '#94a3b8' }}>You haven't asked any questions yet.</p>}
            </div>
          </div>
        )}

        {activeSection === 'notifications' && (
          <div className="p-10">
            <h2 className="page-title mb-6">Notifications</h2>
            <div className="list-container-pro" style={{ background: '#fff', borderRadius: '12px', border: '1px solid var(--border-color)', padding: '16px' }}>
              {notifications.map(n => (
                <div key={n.id} style={{ padding: '16px', borderBottom: '1px solid var(--border)', display: 'flex', gap: '16px' }}>
                  <div style={{ background: 'var(--brand-light)', padding: '10px', borderRadius: '50%', height: 'fit-content' }}>
                    <Bell size={18} color="var(--brand)" />
                  </div>
                  <div>
                    <div style={{ fontSize: '16px', fontWeight: '600', color: 'var(--text-primary)' }}>{n.title}</div>
                    <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>{n.message}</div>
                    <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '8px' }}>{new Date(n.created_at).toLocaleString()}</div>
                  </div>
                </div>
              ))}
              {notifications.length === 0 && <p style={{ color: '#94a3b8', textAlign: 'center', padding: '40px' }}>No notifications.</p>}
            </div>
          </div>
        )}

        {activeSection === 'profile' && (
          <div className="p-10">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
              <div>
                <h2 className="page-title">My Profile</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Manage your personal and professional information.</p>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                {isEditing ? (
                  <>
                    <button 
                      onClick={() => setIsEditing(false)} 
                      style={{ background: '#f1f5f9', color: 'var(--text-primary)', padding: '10px 20px', borderRadius: '10px', border: '1px solid #cbd5e1', fontWeight: '600', cursor: 'pointer' }}
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={handleSaveProfile} 
                      disabled={savingProfile}
                      style={{ background: 'var(--brand)', color: '#fff', padding: '10px 20px', borderRadius: '10px', border: 'none', fontWeight: '600', cursor: 'pointer', boxShadow: '0 4px 12px rgba(37, 99, 235, 0.2)' }}
                    >
                      {savingProfile ? 'Saving...' : 'Save Changes'}
                    </button>
                  </>
                ) : (
                  <button 
                    onClick={() => setIsEditing(true)} 
                    style={{ 
                      background: 'var(--brand)', 
                      color: '#fff', 
                      padding: '10px 20px', 
                      borderRadius: '10px', 
                      border: 'none',
                      fontWeight: '600',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      cursor: 'pointer',
                      boxShadow: '0 4px 12px rgba(37, 99, 235, 0.2)'
                    }}
                  >
                    <UserIcon size={18} /> Edit Details
                  </button>
                )}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '32px' }}>
              {/* Left Column: Summary Card */}
              <div className="card" style={{ 
                background: '#fff', 
                borderRadius: '20px', 
                padding: '32px', 
                border: '1px solid var(--border-color)',
                textAlign: 'center',
                height: 'fit-content'
              }}>
                <div style={{ 
                  width: '100px', 
                  height: '100px', 
                  background: 'var(--brand-light)', 
                  color: 'var(--brand)', 
                  borderRadius: '50%', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  fontSize: '40px', 
                  fontWeight: '800',
                  margin: '0 auto 20px',
                  border: '4px solid #fff',
                  boxShadow: '0 8px 16px rgba(0,0,0,0.05)'
                }}>
                  {userData?.full_name?.charAt(0) || '?'}
                </div>
                <h3 style={{ fontSize: '20px', fontWeight: '800', marginBottom: '4px' }}>{userData?.full_name}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '24px' }}>{userData?.email}</p>
                
                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '24px', textAlign: 'left' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                    <div style={{ color: 'var(--brand)' }}><UserIcon size={18} /></div>
                    <div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase' }}>Role</div>
                      <div style={{ fontSize: '14px', fontWeight: '600' }}>Applicant</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ color: 'var(--brand)' }}><Clock size={18} /></div>
                    <div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase' }}>Logins</div>
                      <div style={{ fontSize: '14px', fontWeight: '600' }}>{userData?.loginCount || 0} Sessions</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Detailed Info */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {/* Personal Information Group */}
                <div className="card" style={{ background: '#fff', borderRadius: '20px', padding: '24px', border: '1px solid var(--border-color)' }}>
                  <h4 style={{ fontSize: '16px', fontWeight: '800', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '4px', height: '16px', background: 'var(--brand)', borderRadius: '2px' }}></div>
                    Personal Information
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <ProfileField 
                      label="Phone Number" 
                      value={isEditing ? editData.phone : userData?.phone} 
                      isEditing={isEditing} 
                      onChange={(v) => setEditData({...editData, phone: v})}
                    />
                    <ProfileField 
                      label="Nationality" 
                      value={isEditing ? editData.nationality : userData?.nationality} 
                      isEditing={isEditing} 
                      onChange={(v) => setEditData({...editData, nationality: v})}
                    />
                    <ProfileField 
                      label="Country" 
                      value={isEditing ? editData.country : userData?.country} 
                      isEditing={isEditing} 
                      onChange={(v) => setEditData({...editData, country: v})}
                    />
                    <ProfileField 
                      label="Date of Birth" 
                      value={isEditing ? editData.dob : userData?.dob} 
                      isEditing={isEditing} 
                      onChange={(v) => setEditData({...editData, dob: v})}
                      type="date"
                    />
                    <ProfileField 
                      label="Gender" 
                      value={isEditing ? editData.gender : userData?.gender} 
                      isEditing={isEditing} 
                      onChange={(v) => setEditData({...editData, gender: v})}
                    />
                    <div style={{ gridColumn: '1 / -1' }}>
                      <ProfileField 
                        label="Current Address" 
                        value={isEditing ? editData.address : userData?.address} 
                        isEditing={isEditing} 
                        onChange={(v) => setEditData({...editData, address: v})}
                      />
                    </div>
                  </div>
                </div>

                {/* Professional Details Group */}
                <div className="card" style={{ background: '#fff', borderRadius: '20px', padding: '24px', border: '1px solid var(--border-color)' }}>
                  <h4 style={{ fontSize: '16px', fontWeight: '800', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '4px', height: '16px', background: 'var(--brand)', borderRadius: '2px' }}></div>
                    Professional Details
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <ProfileField 
                      label="Degree / Qualification" 
                      value={isEditing ? editData.degree : userData?.degree} 
                      isEditing={isEditing} 
                      onChange={(v) => setEditData({...editData, degree: v})}
                    />
                    <ProfileField 
                      label="University" 
                      value={isEditing ? editData.university : userData?.university} 
                      isEditing={isEditing} 
                      onChange={(v) => setEditData({...editData, university: v})}
                    />
                    <ProfileField 
                      label="NMC PIN" 
                      value={isEditing ? editData.nmc_pin : userData?.nmc_pin} 
                      isEditing={isEditing} 
                      onChange={(v) => setEditData({...editData, nmc_pin: v})}
                    />
                    <ProfileField 
                      label="Visa Type" 
                      value={isEditing ? editData.visa_type : userData?.visa_type} 
                      isEditing={isEditing} 
                      onChange={(v) => setEditData({...editData, visa_type: v})}
                    />
                    <ProfileField 
                      label="Specialty" 
                      value={userData?.specialty} 
                      isEditing={isEditing} 
                      onChange={(v) => setEditData({...editData, specialty: v})}
                    />
                    <ProfileField 
                      label="Total Experience" 
                      value={userData?.experience} 
                      isEditing={isEditing} 
                      onChange={(v) => setEditData({...editData, experience: v})}
                    />
                    <ProfileField 
                      label="DBS Number" 
                      value={userData?.dbs_number} 
                      isEditing={isEditing} 
                      onChange={(v) => setEditData({...editData, dbs_number: v})}
                    />
                    <ProfileField 
                      label="Share Code" 
                      value={userData?.share_code} 
                      isEditing={isEditing} 
                      onChange={(v) => setEditData({...editData, share_code: v})}
                    />
                    <ProfileField 
                      label="Training Expiry" 
                      value={userData?.training_expiry} 
                      isEditing={isEditing} 
                      onChange={(v) => setEditData({...editData, training_expiry: v})}
                      type="date"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

const ProfileField = ({ label, value, isEditing, onChange, type = "text" }) => (
  <div>
    <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</label>
    {isEditing ? (
      <input 
        type={type}
        defaultValue={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ 
          width: '100%', 
          padding: '10px', 
          borderRadius: '8px', 
          border: '1px solid #cbd5e1', 
          marginTop: '6px', 
          fontSize: '14px', 
          fontWeight: '500',
          outline: 'none',
          boxSizing: 'border-box'
        }}
      />
    ) : (
      <div style={{ fontSize: '15px', fontWeight: '600', marginTop: '6px', color: 'var(--text-primary)' }}>{value || 'N/A'}</div>
    )}
  </div>
);

export default UserDashboard;
