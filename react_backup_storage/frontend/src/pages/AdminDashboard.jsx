import { useEffect, useState, useCallback, cloneElement } from 'react';
import AdminLayout from '../components/AdminLayout';
import '../styles/admin.css';
import { 
  Search, 
  Download, 
  Users, 
  Calendar, 
  MessageSquare, 
  Clock,
  CheckCircle 
} from 'lucide-react';

const AdminDashboard = () => {
  const [applicants, setApplicants] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [stats, setStats] = useState({
    pending: 0,
    interviewsToday: 0,
    questions: 0,
    month: 0
  });
  const [activeTab, setActiveTab] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  
  const [filters, setFilters] = useState({
    status: '',
    role: '',
    location: '',
    compliance: '',
    from: '',
    to: ''
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const calculateStats = useCallback((apps, interviews, questions) => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    setStats({
      pending: (apps || []).filter(a => (a.status || 'Pending') === 'Pending').length,
      interviewsToday: (interviews || []).filter(i => (i.scheduled_date || '').startsWith(todayStr) && i.status !== 'Cancelled').length,
      questions: (questions || []).filter(q => (q.status || 'Pending') === 'Pending').length,
      month: (apps || []).filter(a => (a.applied_date || '').startsWith(thisMonth)).length
    });
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [appRes, intRes, quesRes] = await Promise.all([
        fetch('/ApplicaitonPortal_php/api/get_applicants.php'),
        fetch('/ApplicaitonPortal_php/api/get_interviews.php'),
        fetch('/ApplicaitonPortal_php/api/get_questions.php')
      ]);

      const apps = await appRes.json();
      const interviews = await intRes.json();
      const questions = await quesRes.json();

      if (apps.error) throw new Error(apps.error);
      
      const appsArr = Array.isArray(apps) ? apps : [];
      const intArr = Array.isArray(interviews) ? interviews : [];
      const quesArr = Array.isArray(questions) ? questions : [];

      setApplicants(appsArr);
      calculateStats(appsArr, intArr, quesArr);
    } catch (err) {
      console.error('Fetch error:', err);
      setError(err.message);
      setApplicants([]);
    } finally {
      setLoading(false);
    }
  }, [calculateStats]);

  useEffect(() => {
    const load = async () => {
      await fetchData();
    };
    load();
  }, [fetchData]);

  const calculateCompliance = useCallback((a) => {
    if (!a) return 0;
    const fields = [
      'phone', 'nationality', 'address', 'degree', 'university', 
      'specialty', 'experience', 'nmc_pin', 'dbs_number', 
      'visa_type', 'share_code', 'training_expiry'
    ];
    let score = 0;
    const weight = 100 / fields.length;
    fields.forEach(f => { 
      if (a[f] && String(a[f]).trim() !== '' && String(a[f]).toLowerCase() !== 'n/a') {
        score += weight;
      }
    });
    return Math.round(score);
  }, []);

  const applyFilters = useCallback(() => {
    let result = [...applicants];

    // Search
    if (search) {
      const s = search.toLowerCase();
      result = result.filter(a => 
        (a.name || '').toLowerCase().includes(s) || 
        String(a.id || '').includes(s)
      );
    }

    // Status Tab
    if (activeTab !== 'All') {
      result = result.filter(a => (a.status || 'Pending') === activeTab);
    }

    // Sidebar/Bar Filters
    if (filters.status) result = result.filter(a => (a.status || 'Pending') === filters.status);
    if (filters.role) result = result.filter(a => a.role === filters.role);
    if (filters.location) result = result.filter(a => (a.workplace || '') === filters.location);
    
    if (filters.compliance) {
      result = result.filter(a => {
        const score = calculateCompliance(a);
        if (filters.compliance === '100') return score === 100;
        if (filters.compliance === '70') return score >= 70;
        if (filters.compliance === '40') return score >= 40;
        if (filters.compliance === 'low') return score < 40;
        return true;
      });
    }

    if (filters.from) result = result.filter(a => (a.applied_date || '') >= filters.from);
    if (filters.to) result = result.filter(a => (a.applied_date || '') <= filters.to + 'T23:59:59');

    // Sort newest first
    result.sort((a, b) => (b.id || 0) - (a.id || 0));
    setFiltered(result);
  }, [applicants, search, filters, activeTab, calculateCompliance]);

  useEffect(() => {
    const run = () => {
      applyFilters();
    };
    run();
  }, [applyFilters]);

  const deleteApplicant = async (id) => {
    if (!window.confirm('Delete this applicant?')) return;
    try {
      await fetch('/ApplicaitonPortal_php/api/delete_applicant.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      setApplicants(applicants.filter(a => a.id !== id));
    } catch (err) { console.error('Delete error:', err); }
  };

  return (
    <AdminLayout>
      <header className="top-header">
        <div className="header-main">
          <h1 className="page-title">Admin Command Center</h1>
          <p className="subtitle">Manage your candidates and recruitment pipeline.</p>
        </div>
        <div className="header-actions">
          <div className="search-bar">
            <Search size={16} />
            <input 
              type="text" 
              placeholder="Search applicants..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button className="btn-primary">
            <Download size={18} />
            <span>Export CSV</span>
          </button>
        </div>
      </header>

      {/* Stats Grid */}
      <section className="stats-grid">
        <StatCard title="Pending Apps" value={stats.pending} type="pending" icon={<Clock />} />
        <StatCard title="Interviews Today" value={stats.interviewsToday} type="interview" icon={<Calendar />} />
        <StatCard title="Pending Questions" value={stats.questions} type="warning" icon={<MessageSquare />} />
        <StatCard title="New This Month" value={stats.month} type="total" icon={<Users />} />
      </section>

      {/* Filter Bar */}
      <section className="filter-bar">
        <FilterSelect 
          value={filters.status} 
          onChange={(v) => setFilters({...filters, status: v})}
          options={['Pending', 'Accepted', 'Rejected', 'Interview Scheduled']}
          placeholder="All Status"
        />
        <FilterSelect 
          value={filters.role} 
          onChange={(v) => setFilters({...filters, role: v})}
          options={['Care Assistant', 'Support Worker', 'Registered Nurse', 'Senior Carer']}
          placeholder="All Roles"
        />
        <FilterSelect 
          value={filters.location} 
          onChange={(v) => setFilters({...filters, location: v})}
          options={['Yeovil', 'Weymouth', 'Poole', 'Cardiff', 'Bournemouth', 'Salisbury', 'Blandford', 'Birdport', 'Taunton', 'Dorchester', 'Chard', 'Glastonbury']}
          placeholder="All Locations"
        />
        <FilterSelect 
          value={filters.compliance} 
          onChange={(v) => setFilters({...filters, compliance: v})}
          options={[
            { label: 'Fully Compliant (100%)', value: '100' },
            { label: 'Highly Compliant (70%+)', value: '70' },
            { label: 'Moderately Compliant (40%+)', value: '40' },
            { label: 'Low Compliance (<40%)', value: 'low' },
          ]}
          placeholder="All Compliance"
        />
        <button className="btn-ghost" onClick={() => {
          setFilters({status:'', role:'', location:'', compliance:'', from:'', to:''});
          setSearch('');
        }}>Reset Filters</button>
      </section>

      {/* Tabs */}
      <div className="admin-tabs-bar">
        {['All', 'Pending', 'Interview Scheduled', 'Accepted', 'Rejected'].map(tab => (
          <button 
            key={tab}
            className={`admin-tab-btn ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab} {tab === 'All' ? 'Applicants' : ''}
          </button>
        ))}
      </div>

      {/* Main Table */}
      <section className="table-container">
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Applicant Name</th>
                <th>Role</th>
                <th>Status</th>
                <th>Applied On</th>
                <th>Compliance</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '60px' }}>
                    <div style={{ color: 'var(--brand)', fontWeight: '600' }}>Loading candidates...</div>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '60px' }}>
                    <div style={{ color: '#ef4444', fontWeight: '600' }}>Error: {error}</div>
                    <button onClick={fetchData} style={{ marginTop: '12px', padding: '8px 16px', background: 'var(--brand)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Retry</button>
                  </td>
                </tr>
              ) : (
                filtered.map(a => (
                  <tr key={a.id}>
                    <td><strong>{a.id}</strong></td>
                    <td><strong>{a.name}</strong></td>
                    <td>{a.role}</td>
                    <td>
                      <span className={`status-badge ${a.status?.toLowerCase().replace(/\s+/g, '-') || 'pending'}`}>
                        {a.status || 'Pending'}
                      </span>
                    </td>
                    <td>{a.applied_date ? new Date(a.applied_date).toLocaleDateString('en-GB') : 'N/A'}</td>
                    <td>
                      <ComplianceBar score={calculateCompliance(a)} />
                    </td>
                    <td>
                      <div className="action-group">
                        <button className="btn-primary-sm" onClick={() => setSelectedApplicant(a)}>View</button>
                        <button className="btn-danger-sm" onClick={() => deleteApplicant(a.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
              {!loading && !error && filtered.length === 0 && (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>
                    No candidates found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Detail Modal */}
      {selectedApplicant && (
        <ApplicantModal 
          applicant={selectedApplicant} 
          onClose={() => setSelectedApplicant(null)} 
        />
      )}
    </AdminLayout>
  );
};

const StatCard = ({ title, value, type, icon }) => (
  <div className={`stat-card ${type}`}>
    <div className="stat-title">{title}</div>
    <div className="stat-value">{value}</div>
    <div className="stat-sub">{type === 'pending' ? 'Action required' : 'Latest stats'}</div>
    <div className="stat-icon" style={{ opacity: 0.1, position: 'absolute', right: '20px', bottom: '20px' }}>
      {cloneElement(icon, { size: 48 })}
    </div>
  </div>
);

const FilterSelect = ({ value, onChange, options, placeholder }) => (
  <select 
    className="filter-select" 
    value={value} 
    onChange={(e) => onChange(e.target.value)}
  >
    <option value="">{placeholder}</option>
    {options.map(opt => (
      typeof opt === 'string' 
        ? <option key={opt} value={opt}>{opt}</option>
        : <option key={opt.value} value={opt.value}>{opt.label}</option>
    ))}
  </select>
);

const ComplianceBar = ({ score }) => {
  let color = '#EF4444';
  if (score >= 100) color = '#10B981';
  else if (score >= 70) color = '#3B82F6';
  else if (score >= 40) color = '#F59E0B';

  return (
    <div className="comp-bar-outer" style={{ position: 'relative' }}>
      <div className="comp-bar-inner" style={{ width: `${score}%`, background: color }} />
      <span style={{ position: 'absolute', right: '4px', top: '-14px', fontSize: '10px', fontWeight: '800', color }}>
        {score}%
      </span>
    </div>
  );
};

const ApplicantModal = ({ applicant, onClose }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [applicantDocs, setApplicantDocs] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [recruitmentData, setRecruitmentData] = useState({
    interviewDate: '',
    interviewRound: '1',
    interviewer: '',
    meetingLink: '',
    questionTitle: '',
    questionMsg: '',
    requestDocName: ''
  });

  const fetchApplicantDocs = useCallback(async () => {
    setLoadingDocs(true);
    try {
      const res = await fetch(`/ApplicaitonPortal_php/api/admin_get_doc_requests.php?email=${encodeURIComponent(applicant.email)}`);
      const data = await res.json();
      setApplicantDocs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Docs fetch error:', err);
    }
    setLoadingDocs(false);
  }, [applicant.email]);

  useEffect(() => {
    fetchApplicantDocs();
  }, [fetchApplicantDocs]);

  const handleAction = async (type) => {
    let endpoint = '';
    let body = {};

    if (type === 'schedule') {
      endpoint = '/ApplicaitonPortal_php/api/schedule_interview.php';
      body = {
        application_id: applicant.id,
        email: applicant.email,
        name: applicant.name,
        date: recruitmentData.interviewDate,
        round: recruitmentData.interviewRound,
        interviewer: recruitmentData.interviewer,
        meeting_link: recruitmentData.meetingLink
      };
    } else if (type === 'ask') {
      endpoint = '/ApplicaitonPortal_php/api/send_notification.php';
      body = {
        email: applicant.email,
        title: recruitmentData.questionTitle || 'Question from Admin',
        message: recruitmentData.questionMsg,
        type: 'question'
      };
    } else if (type === 'request_doc') {
      endpoint = '/ApplicaitonPortal_php/api/admin_request_document.php';
      body = {
        email: applicant.email,
        doc_name: recruitmentData.requestDocName
      };
    } else if (type.startsWith('status_')) {
      endpoint = '/ApplicaitonPortal_php/api/update_status.php';
      body = {
        id: applicant.id,
        status: type.replace('status_', '')
      };
    }

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message || 'Action completed');
        if (type === 'request_doc') fetchApplicantDocs();
      } else {
        alert(data.error || 'Action failed');
      }
    } catch (err) {
      alert('Error performing action');
    }
  };

  const openFile = (doc) => {
    if (!doc.file_data) return;
    const win = window.open();
    win.document.write(`<iframe src="${doc.file_data}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal-wide" onClick={e => e.stopPropagation()} style={{ height: '90vh', display: 'flex', flexDirection: 'column' }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <div className="avatar" style={{ width: '45px', height: '45px', fontSize: '18px' }}>
              {applicant.name?.charAt(0)}
            </div>
            <div>
              <h3 style={{ margin: 0 }}>{applicant.name}</h3>
              <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)' }}>ID: {applicant.id} • {applicant.role}</p>
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>
        
        <div className="modal-tabs">
          <button className={`modal-tab ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>Overview</button>
          <button className={`modal-tab ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>Detailed Profile</button>
          <button className={`modal-tab ${activeTab === 'documents' ? 'active' : ''}`} onClick={() => setActiveTab('documents')}>Document Vault</button>
          <button className={`modal-tab ${activeTab === 'recruitment' ? 'active' : ''}`} onClick={() => setActiveTab('recruitment')}>Recruitment Actions</button>
        </div>

        <div className="modal-body" style={{ flexGrow: 1 }}>
          {activeTab === 'overview' && (
            <div className="info-grid">
              <InfoItem label="Status" value={applicant.status} />
              <InfoItem label="Email" value={applicant.email} />
              <InfoItem label="Phone" value={applicant.phone} />
              <InfoItem label="Role" value={applicant.role} />
              <InfoItem label="Workplace" value={applicant.workplace} />
              <InfoItem label="Applied On" value={applicant.applied_date ? new Date(applicant.applied_date).toLocaleDateString() : 'N/A'} />
              <div className="info-item" style={{ gridColumn: '1 / -1' }}>
                <span className="info-label">Statement of Experience</span>
                <div style={{ padding: '20px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', marginTop: '10px', fontSize: '14px', lineHeight: '1.7', color: '#334155' }}>
                  {applicant.experience || 'No statement provided.'}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="info-grid">
              <InfoItem label="Nationality" value={applicant.nationality} />
              <InfoItem label="Current Country" value={applicant.country} />
              <InfoItem label="DOB" value={applicant.dob} />
              <InfoItem label="Gender" value={applicant.gender} />
              <InfoItem label="Degree" value={applicant.degree} />
              <InfoItem label="University" value={applicant.university} />
              <InfoItem label="NMC PIN" value={applicant.nmc_pin} />
              <InfoItem label="Visa Type" value={applicant.visa_type} />
              <InfoItem label="DBS Number" value={applicant.dbs_number} />
              <InfoItem label="Share Code" value={applicant.share_code} />
              <InfoItem label="Training Expiry" value={applicant.training_expiry} />
              <div className="info-item" style={{ gridColumn: '1 / -1' }}>
                <span className="info-label">Residential Address</span>
                <span className="info-value">{applicant.address}</span>
              </div>
            </div>
          )}

          {activeTab === 'documents' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h4 style={{ margin: 0 }}>Compliance Documents</h4>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input 
                    type="text" 
                    placeholder="Document name (e.g. DBS Check)" 
                    value={recruitmentData.requestDocName}
                    onChange={(e) => setRecruitmentData({...recruitmentData, requestDocName: e.target.value})}
                    style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '13px' }}
                  />
                  <button className="btn-primary-sm" onClick={() => handleAction('request_doc')}>Request New</button>
                </div>
              </div>

              {loadingDocs ? <div style={{ textAlign: 'center', padding: '40px' }}>Loading vault...</div> : (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  {applicantDocs.map(doc => (
                    <div key={doc.id} className="card" style={{ padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '4px' }}>{doc.doc_name}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                          {doc.status === 'Uploaded' ? `Uploaded: ${new Date(doc.uploaded_at).toLocaleDateString()}` : 'Pending Request'}
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span className={`status-badge ${doc.status === 'Uploaded' ? 'accepted' : 'pending'}`} style={{ fontSize: '10px' }}>
                          {doc.status}
                        </span>
                        {doc.status === 'Uploaded' && (
                          <button 
                            onClick={() => openFile(doc)}
                            style={{ background: 'var(--brand)', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}
                          >
                            View
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  {applicantDocs.length === 0 && (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: 'var(--text-secondary)', background: '#f8fafc', borderRadius: '12px' }}>
                      No documents requested or uploaded yet.
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'recruitment' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
              {/* Interview Section */}
              <div style={{ background: '#f8fafc', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Calendar size={20} color="var(--brand)" /> Schedule Interview
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div className="input-group">
                    <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)' }}>Date & Time</label>
                    <input 
                      type="datetime-local" 
                      value={recruitmentData.interviewDate}
                      onChange={(e) => setRecruitmentData({...recruitmentData, interviewDate: e.target.value})}
                      style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', marginTop: '4px' }}
                    />
                  </div>
                  <div className="input-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)' }}>Round</label>
                      <select 
                        value={recruitmentData.interviewRound}
                        onChange={(e) => setRecruitmentData({...recruitmentData, interviewRound: e.target.value})}
                        style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', marginTop: '4px' }}
                      >
                        <option value="1">Round 1 (Initial)</option>
                        <option value="2">Round 2 (Technical)</option>
                        <option value="3">Final Round</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)' }}>Interviewer</label>
                      <input 
                        type="text" 
                        placeholder="Name" 
                        value={recruitmentData.interviewer}
                        onChange={(e) => setRecruitmentData({...recruitmentData, interviewer: e.target.value})}
                        style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', marginTop: '4px' }}
                      />
                    </div>
                  </div>
                  <div className="input-group">
                    <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)' }}>Meeting Link (Optional)</label>
                    <input 
                      type="text" 
                      placeholder="Zoom / Teams / GMeet" 
                      value={recruitmentData.meetingLink}
                      onChange={(e) => setRecruitmentData({...recruitmentData, meetingLink: e.target.value})}
                      style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', marginTop: '4px' }}
                    />
                  </div>
                  <button className="btn-primary" style={{ marginTop: '10px' }} onClick={() => handleAction('schedule')}>
                    Confirm Schedule
                  </button>
                </div>

                {/* Final Decision Section */}
                <div style={{ background: '#fff', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', marginTop: '20px' }}>
                  <h4 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <CheckCircle size={20} color="#10b981" /> Final Decision
                  </h4>
                  <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '20px' }}>
                    Once the interview process is complete, you can mark the final status of this application.
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <button 
                      className="btn-success" 
                      style={{ padding: '12px', background: '#10b981', color: 'white', border: 'none', borderRadius: '10px', fontWeight: '700', cursor: 'pointer' }}
                      onClick={() => {
                        if(window.confirm('Are you sure you want to ACCEPT this application? This will notify the candidate.')) {
                          handleAction('status_Accepted');
                        }
                      }}
                    >
                      Accept Application
                    </button>
                    <button 
                      className="btn-error" 
                      style={{ padding: '12px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '10px', fontWeight: '700', cursor: 'pointer' }}
                      onClick={() => {
                        if(window.confirm('Are you sure you want to REJECT this application? This will notify the candidate.')) {
                          handleAction('status_Rejected');
                        }
                      }}
                    >
                      Reject Application
                    </button>
                  </div>
                </div>
              </div>

              {/* Ask Question Section */}
              <div style={{ background: '#fef2f2', padding: '24px', borderRadius: '16px', border: '1px solid #fee2e2' }}>
                <h4 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <MessageSquare size={20} color="#ef4444" /> Ask Anything / Send Question
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div className="input-group">
                    <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)' }}>Subject / Topic</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Missing Reference Details" 
                      value={recruitmentData.questionTitle}
                      onChange={(e) => setRecruitmentData({...recruitmentData, questionTitle: e.target.value})}
                      style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #fca5a5', marginTop: '4px' }}
                    />
                  </div>
                  <div className="input-group">
                    <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)' }}>Your Message</label>
                    <textarea 
                      placeholder="Type your question or clarification request here..." 
                      value={recruitmentData.questionMsg}
                      onChange={(e) => setRecruitmentData({...recruitmentData, questionMsg: e.target.value})}
                      style={{ width: '100%', height: '120px', padding: '12px', borderRadius: '8px', border: '1px solid #fca5a5', marginTop: '4px', resize: 'none' }}
                    />
                  </div>
                  <button className="btn-primary" style={{ marginTop: '10px', background: '#ef4444' }} onClick={() => handleAction('ask')}>
                    Send Question
                  </button>
                </div>
              </div>
            </div>
          )}
          
          <div style={{ marginTop: '40px', display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #e2e8f0', paddingTop: '24px' }}>
            <button className="btn-primary" onClick={onClose} style={{ background: '#f1f5f9', color: 'var(--text-primary)', border: '1px solid #cbd5e1' }}>Close</button>
          </div>
        </div>
      </div>
    </div>
  );
};

const InfoItem = ({ label, value }) => (
  <div className="info-item">
    <span className="info-label">{label}</span>
    <span className="info-value">{value || '—'}</span>
  </div>
);

export default AdminDashboard;

