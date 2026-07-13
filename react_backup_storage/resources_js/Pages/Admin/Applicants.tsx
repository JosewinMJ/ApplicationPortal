import React, { useState } from 'react';
import AdminLayout from '../../Layouts/AdminLayout';
import { Head, router, Link, usePage } from '@inertiajs/react';
import { 
    Search, 
    Download, 
    Clock, 
    Calendar, 
    MessageSquare, 
    Users, 
    Filter, 
    X, 
    CheckCircle, 
    XCircle, 
    AlertCircle,
    Send,
    FileText,
    MoreHorizontal,
    ChevronRight,
    ArrowUpRight,
    User,
    Mail,
    Phone,
    MapPin,
    Briefcase,
    Globe,
    GraduationCap,
    Clock3
} from 'lucide-react';
import '../../../css/pages/admin_portal.css';

const StatSmallCard = ({ label, value, icon, color }: any) => (
    <div className={`small-stat ${color}`}>
        <div className="s-icon">{icon}</div>
        <div className="s-info">
            <div className="s-val">{value}</div>
            <div className="s-label">{label}</div>
        </div>
    </div>
);

const InfoBox = ({ label, value, icon }: any) => (
    <div className="info-box">
        <div className="i-label">{icon} {label}</div>
        <div className="i-val">{value || '—'}</div>
    </div>
);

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

export default function Applicants({ applicants }: any) {
  const { app_url } = usePage().props as any;
  const asset = (path: string) => {
      if (!path) return '';
      const cleanPath = path.startsWith('/') ? path.substring(1) : path;
      return app_url ? `${app_url}/${cleanPath}` : `/${cleanPath}`;
  };

  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('All');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [selectedApplicant, setSelectedApplicant] = useState<any>(null);
  const [modalTab, setModalTab] = useState('overview');
  
  // Advanced Filters
  const [filters, setFilters] = useState({
      status: '',
      role: '',
      location: '',
      compliance: '',
      dateFrom: '',
      dateTo: ''
  });

  const [interviewData, setInterviewData] = useState({
      date: '',
      interviewer: '',
      link: ''
  });
  const [noteContent, setNoteContent] = useState('');
  const [docRequestName, setDocRequestName] = useState('');
  const [queryText, setQueryText] = useState('');
  const [queryType, setQueryType] = useState('text');

  const handleRequestDocument = (appId: number) => {
      if (!docRequestName) {
          alert('Please select a document name.');
          return;
      }
      router.post(route('admin.doc-requests.store'), {
          application_id: appId,
          doc_name: docRequestName
      }, {
          onSuccess: () => {
              setDocRequestName('');
              alert('Request sent successfully');
          }
      });
  };

  const handleSendQuery = (appId: number) => {
      if (!queryText) {
          alert('Please enter your query.');
          return;
      }
      router.post(route('admin.queries.store'), {
          application_id: appId,
          query_text: queryText,
          response_type: queryType
      }, {
          onSuccess: () => {
              setQueryText('');
              alert('Inquiry sent successfully');
          }
      });
  };

  const handleScheduleInterview = (appId: number) => {
      if (!interviewData.date || !interviewData.interviewer) {
          alert('Please provide interview date and interviewer name.');
          return;
      }
      router.post(route('admin.interviews.store'), {
          application_id: appId,
          date: interviewData.date,
          interviewer: interviewData.interviewer,
          link: interviewData.link
      }, {
          onSuccess: () => {
              setInterviewData({ date: '', interviewer: '', link: '' });
              alert('Interview scheduled and candidate notified.');
          }
      });
  };

  const filtered = applicants.filter((a: any) => {
    const matchSearch = a.name.toLowerCase().includes(search.toLowerCase()) || 
                       a.email.toLowerCase().includes(search.toLowerCase()) ||
                       String(a.id).includes(search);
    
    const matchTab = activeTab === 'All' || 
                    ((a.status || 'Pending') === activeTab) || 
                    (activeTab === 'Verification' && a.status === 'Passed Interview');
    const matchStatus = !filters.status || (a.status || 'Pending') === filters.status;
    const matchRole = !filters.role || a.role === filters.role;
    const matchLoc = !filters.location || a.workplace === filters.location;
    
    let matchCompliance = true;
    const score = a.compliance_score;
    if (filters.compliance === '100') matchCompliance = score === 100;
    else if (filters.compliance === '70') matchCompliance = score >= 70;
    else if (filters.compliance === '40') matchCompliance = score >= 40;
    else if (filters.compliance === 'low') matchCompliance = score < 40;

    const appDate = a.created_at;
    const matchFrom = !filters.dateFrom || appDate >= filters.dateFrom;
    const matchTo = !filters.dateTo || appDate <= filters.dateTo + 'T23:59:59';

    return matchSearch && matchTab && matchStatus && matchRole && matchLoc && matchCompliance && matchFrom && matchTo;
  });

  const handleSelectAll = (e: any) => {
      if (e.target.checked) setSelectedIds(filtered.map((a: any) => a.id));
      else setSelectedIds([]);
  };

  const handleSelectOne = (id: number) => {
      if (selectedIds.includes(id)) setSelectedIds(selectedIds.filter(x => x !== id));
      else setSelectedIds([...selectedIds, id]);
  };

  const getStatusClass = (status: string) => {
      const s = (status || 'Pending').toLowerCase().replace(/\s+/g, '-');
      return `status-badge ${s}`;
  };

  const getComplianceColor = (score: number) => {
      if (score >= 100) return '#10b981';
      if (score >= 70) return '#3b82f6';
      if (score >= 40) return '#f59e0b';
      return '#ef4444';
  };

  const handleUpdateStatus = (id: number, status: string) => {
      if (window.confirm(`Are you sure you want to set this applicant to ${status}?`)) {
          router.post(route('admin.applications.update-status'), { id, status }, {
              onSuccess: () => setSelectedApplicant(null)
          });
      }
  };

  const handleSaveNotes = (id: number) => {
      router.post(route('admin.applications.save-notes'), { application_id: id, notes: noteContent }, {
          onSuccess: () => alert('Notes saved')
      });
  };

  return (
    <AdminLayout>
      <Head title="Manage Applicants" />
      <div className="admin-page-content">
        <header className="top-header">
            <div className="header-main">
                <h1 className="page-title">Command Center</h1>
                <p className="subtitle">Real-time candidate management & recruitment flow.</p>
            </div>
            <div className="header-actions">
                <div className="search-bar">
                    <Search size={16} />
                    <input 
                        type="text" 
                        placeholder="Search by name, ID or email..." 
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <a href={route('admin.export.applicants')} className="btn-secondary" style={{ textDecoration: 'none' }}>
                    <Download size={18} />
                    <span>Export CSV</span>
                </a>
            </div>
        </header>

        {/* Stats Section */}
        <section className="stats-strip">
            <StatSmallCard label="Total Apps" value={applicants.length} icon={<Users size={16} />} color="blue" />
            <StatSmallCard label="Pending" value={applicants.filter((a: any) => a.status === 'Pending').length} icon={<Clock size={16} />} color="amber" />
            <StatSmallCard label="Interviews" value={applicants.filter((a: any) => a.status === 'Interview Scheduled').length} icon={<Calendar size={16} />} color="indigo" />
            <StatSmallCard label="Verification" value={applicants.filter((a: any) => a.status === 'Passed Interview').length} icon={<CheckCircle size={16} />} color="green" />
            <StatSmallCard label="Rejected" value={applicants.filter((a: any) => a.status === 'Rejected').length} icon={<XCircle size={16} />} color="red" />
        </section>

        {/* Filter Bar */}
        <section className="advanced-filters">
            <div className="filter-group">
                <select value={filters.status} onChange={e => setFilters({...filters, status: e.target.value})}>
                    <option value="">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Interview Scheduled">Interview Scheduled</option>
                    <option value="Passed Interview">Verification (Step 2)</option>
                    <option value="Accepted">Accepted</option>
                    <option value="Rejected">Rejected</option>
                </select>
                <select value={filters.role} onChange={e => setFilters({...filters, role: e.target.value})}>
                    <option value="">All Roles</option>
                    <option value="Registered General Nurse">Registered General Nurse</option>
                    <option value="Healthcare Assistant">Healthcare Assistant</option>
                    <option value="Support Worker">Support Worker</option>
                    <option value="Kitchen Assistant">Kitchen Assistant</option>
                </select>
                <select value={filters.location} onChange={e => setFilters({...filters, location: e.target.value})}>
                    <option value="">All Locations</option>
                    {['Yeovil', 'Weymouth', 'Poole', 'Cardiff', 'Bournemouth'].map(l => <option key={l} value={l}>{l}</option>)}
                </select>
                <select value={filters.compliance} onChange={e => setFilters({...filters, compliance: e.target.value})}>
                    <option value="">All Compliance</option>
                    <option value="100">100% Fully Compliant</option>
                    <option value="70">70%+ High</option>
                    <option value="40">40%+ Moderate</option>
                    <option value="low">{'<'} 40% Low</option>
                </select>
                <div className="date-filters">
                    <input type="date" value={filters.dateFrom} onChange={e => setFilters({...filters, dateFrom: e.target.value})} title="From Date" />
                    <span>to</span>
                    <input type="date" value={filters.dateTo} onChange={e => setFilters({...filters, dateTo: e.target.value})} title="To Date" />
                </div>
                <button className="btn-ghost-sm" onClick={() => setFilters({status:'', role:'', location:'', compliance:'', dateFrom:'', dateTo:''})}>Clear</button>
            </div>
        </section>

        {/* Bulk Action Bar */}
        {selectedIds.length > 0 && (
            <div className="bulk-bar">
                <span>{selectedIds.length} candidates selected</span>
                <div style={{ display: 'flex', gap: '8px' }}>
                    <button className="btn-secondary-sm">Send Message</button>
                    <button className="btn-secondary-sm">Export Selected</button>
                    <button className="btn-danger-sm">Bulk Reject</button>
                    <button className="btn-ghost-sm" onClick={() => setSelectedIds([])}>Clear selection</button>
                </div>
            </div>
        )}

        {/* Tabs */}
        <div className="admin-tabs">
            {['All', 'Pending', 'Interview Scheduled', 'Verification', 'Accepted', 'Rejected'].map(tab => (
                <button 
                    key={tab} 
                    className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
                    onClick={() => setActiveTab(tab)}
                >
                    {tab}
                </button>
            ))}
        </div>

        <section className="table-container">
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th style={{ width: '40px' }}>
                      <input type="checkbox" onChange={handleSelectAll} checked={selectedIds.length === filtered.length && filtered.length > 0} />
                  </th>
                  <th>ID</th>
                  <th>Applicant</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Applied On</th>
                  <th>Compliance</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((a: any) => (
                  <tr key={a.id} className={selectedIds.includes(a.id) ? 'selected' : ''}>
                    <td>
                        <input type="checkbox" checked={selectedIds.includes(a.id)} onChange={() => handleSelectOne(a.id)} />
                    </td>
                    <td><strong>{a.id}</strong></td>
                    <td>
                        <div className="applicant-cell">
                            <div className="avatar-sm">{a.name.charAt(0)}</div>
                            <div>
                                <div className="name">{a.name}</div>
                                <div className="email">{a.email}</div>
                            </div>
                        </div>
                    </td>
                    <td>{a.role}</td>
                    <td>
                      <span className={getStatusClass(a.status)}>
                        {a.status === 'Passed Interview' ? 'Verification' : (a.status || 'Pending')}
                      </span>
                    </td>
                    <td>{new Date(a.created_at).toLocaleDateString('en-GB')}</td>
                    <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ 
                                width: '36px', 
                                height: '36px', 
                                borderRadius: '50%', 
                                border: '3px solid #e2e8f0',
                                borderTopColor: getComplianceColor(a.compliance_score),
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '10px',
                                fontWeight: 700,
                                color: getComplianceColor(a.compliance_score),
                                transform: 'rotate(-45deg)'
                            }}>
                                <span style={{ transform: 'rotate(45deg)' }}>{a.compliance_score}%</span>
                            </div>
                        </div>
                    </td>
                    <td>
                      <button className="btn-primary-sm" onClick={() => {
                          setSelectedApplicant(a);
                          setNoteContent(a.admin_notes?.[0]?.notes || '');
                      }}>View Profile</button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>
                      No applicants found matching your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* DETAILED MODAL */}
      {selectedApplicant && (
          <div className="modal-overlay" onClick={() => setSelectedApplicant(null)}>
              <div className="modal-content" onClick={e => e.stopPropagation()}>
                  <div className="modal-header">
                      <div className="header-info">
                          <div className="modal-avatar">{selectedApplicant.name.charAt(0)}</div>
                          <div>
                              <h2>{selectedApplicant.name}</h2>
                              <p>ID: #{selectedApplicant.id} • {selectedApplicant.role}</p>
                          </div>
                      </div>
                      <button className="close-btn" onClick={() => setSelectedApplicant(null)}><X size={24} /></button>
                  </div>

                  <div className="modal-tabs">
                      <button className={`m-tab ${modalTab === 'overview' ? 'active' : ''}`} onClick={() => setModalTab('overview')}>Overview</button>
                      <button className={`m-tab ${modalTab === 'profile' ? 'active' : ''}`} onClick={() => setModalTab('profile')}>Professional Profile</button>
                      <button className={`m-tab ${modalTab === 'recruitment' ? 'active' : ''}`} onClick={() => setModalTab('recruitment')}>Recruitment & Workflow</button>
                  </div>

                  <div className="modal-body">
                      {modalTab === 'overview' && (
                          <div className="tab-pane">
                              <div className="info-grid-3">
                                  <InfoBox label="Full Name" value={selectedApplicant.name} icon={<User size={16}/>} />
                                  <InfoBox label="Email" value={selectedApplicant.email} icon={<Mail size={16}/>} />
                                  <InfoBox label="Phone" value={selectedApplicant.user_profile?.phone || selectedApplicant.phone} icon={<Phone size={16}/>} />
                                  <InfoBox label="Current Address" value={selectedApplicant.user_profile?.address || selectedApplicant.address} icon={<MapPin size={16}/>} />
                                  <InfoBox label="Preferred Workplace" value={selectedApplicant.workplace} icon={<Briefcase size={16}/>} />
                                  <InfoBox label="Applied On" value={new Date(selectedApplicant.created_at).toLocaleDateString('en-GB')} icon={<Calendar size={16}/>} />
                              </div>

                              {(() => {
                                  let docs = selectedApplicant.documents_json;
                                  if (typeof docs === 'string') {
                                      try { docs = JSON.parse(docs); } catch(e) { docs = null; }
                                  }
                                  
                                  if (docs?.cv) {
                                      return (
                                          <div style={{ marginTop: '24px', padding: '20px', background: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)', borderRadius: '16px', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                                  <div style={{ width: '48px', height: '48px', background: 'rgba(255,255,255,0.2)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                      <FileText size={24} />
                                                  </div>
                                                  <div>
                                                      <div style={{ fontSize: '13px', opacity: 0.8, fontWeight: 500 }}>PRIMARY RESUME / CV</div>
                                                      <div style={{ fontSize: '16px', fontWeight: 700 }}>{docs.cv.name || 'Resume.pdf'}</div>
                                                  </div>
                                              </div>
                                              <a 
                                                  href={asset(`storage/${docs.cv.path}`)} 
                                                  target="_blank" 
                                                  rel="noopener noreferrer"
                                                  className="btn-secondary"
                                                  style={{ background: '#fff', color: '#4f46e5', fontWeight: 700, padding: '10px 20px', borderRadius: '10px', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}
                                              >
                                                  <Download size={18} /> View Resume
                                              </a>
                                          </div>
                                      );
                                  }
                                  return null;
                              })()}
                              
                              <div className="message-box" style={{ marginTop: '24px' }}>
                                  <label><MessageSquare size={16} /> Candidate Message</label>
                                  <p>{selectedApplicant.experience || 'No message provided.'}</p>
                              </div>

                              <div className="status-audit">
                                  <h3><Clock3 size={16} /> Status History (Audit Trail)</h3>
                                  <div className="audit-timeline">
                                      {selectedApplicant.status_history?.length > 0 ? (
                                          selectedApplicant.status_history.map((h: any) => (
                                              <div key={h.id} className="timeline-item">
                                                  <div className="t-point"></div>
                                                  <div className="t-content">
                                                      <div className="t-header">
                                                          <strong>{h.old_status || 'New'} ➔ {h.new_status}</strong>
                                                          <span>{new Date(h.created_at).toLocaleString()}</span>
                                                      </div>
                                                      <p>Changed by: {h.changed_by}</p>
                                                  </div>
                                              </div>
                                          ))
                                      ) : (
                                          <p className="text-muted">No status changes recorded.</p>
                                      )}
                                  </div>
                              </div>
                          </div>
                      )}

                      {modalTab === 'profile' && (
                          <div className="tab-pane">
                              <div className="info-grid-3">
                                  <InfoBox label="Nationality" value={selectedApplicant.user_profile?.nationality || selectedApplicant.nationality} icon={<Globe size={16}/>} />
                                  <InfoBox label="Degree/Qualification" value={selectedApplicant.user_profile?.degree || selectedApplicant.degree} icon={<GraduationCap size={16}/>} />
                                  <InfoBox label="University" value={selectedApplicant.user_profile?.university || selectedApplicant.university} icon={<Globe size={16}/>} />
                                  <InfoBox label="Specialty" value={selectedApplicant.user_profile?.specialty || selectedApplicant.specialty} icon={<Briefcase size={16}/>} />
                                  <InfoBox label="NMC PIN" value={selectedApplicant.user_profile?.nmc_pin || selectedApplicant.nmc_pin} icon={<FileText size={16}/>} />
                                  <InfoBox label="DBS Number" value={selectedApplicant.user_profile?.dbs_number || selectedApplicant.dbs_number} icon={<FileText size={16}/>} />
                                  <InfoBox label="Visa Type" value={selectedApplicant.user_profile?.visa_type || selectedApplicant.visa_type} icon={<FileText size={16}/>} />
                                  <InfoBox label="Training Expiry" value={selectedApplicant.user_profile?.training_expiry || selectedApplicant.training_expiry} icon={<Calendar size={16}/>} />
                              </div>

                              <div className="document-manager" style={{ marginTop: '32px' }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                      <h3>Compliance Documents</h3>
                                      <div className="comp-badge" style={{ background: getComplianceColor(selectedApplicant.compliance_score) }}>
                                          {selectedApplicant.compliance_score}% Compliant
                                      </div>
                                  </div>

                                  <div className="doc-grid">
                                       {(() => {
                                           const docs = selectedApplicant.doc_requests || [];
                                           const merged = REQUIRED_DOCS.map(reqDoc => {
                                               const uploaded = docs.find((d: any) => d.doc_name === reqDoc);
                                               if (uploaded) return uploaded;
                                               return { id: `req-${reqDoc}`, doc_name: reqDoc, status: 'Requested' };
                                           });
                                           
                                           // Add extra docs that were requested but not in REQUIRED_DOCS
                                           docs.forEach((doc: any) => {
                                               if (!REQUIRED_DOCS.includes(doc.doc_name)) {
                                                   merged.push(doc);
                                               }
                                           });

                                           return merged.map((doc: any) => (
                                               <div key={doc.id} className="doc-item" style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                                                   <FileText size={20} color="#64748b" />
                                                   <div style={{ flex: 1 }}>
                                                       <div className="doc-name" style={{ fontWeight: 700, fontSize: '13px' }}>{doc.doc_name}</div>
                                                       <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '4px' }}>
                                                           <span className={`badge ${doc.status === 'Requested' ? 'b-amber' : doc.status === 'Rejected' ? 'b-red' : 'b-green'}`} style={{ 
                                                               fontSize: '10px', 
                                                               padding: '2px 8px', 
                                                               borderRadius: '4px', 
                                                               background: doc.status === 'Requested' ? '#fffbeb' : doc.status === 'Rejected' ? '#fef2f2' : '#ecfdf5', 
                                                               color: doc.status === 'Requested' ? '#d97706' : doc.status === 'Rejected' ? '#ef4444' : '#059669', 
                                                               border: `1px solid ${doc.status === 'Requested' ? '#fde68a' : doc.status === 'Rejected' ? '#fecaca' : '#a7f3d0'}` 
                                                           }}>
                                                               {doc.status}
                                                           </span>
                                                           {doc.uploaded_at && (
                                                               <span style={{ fontSize: '10px', color: '#94a3b8' }}>
                                                                   Uploaded: {new Date(doc.uploaded_at).toLocaleDateString()}
                                                               </span>
                                                           )}
                                                       </div>
                                                   </div>
                                                   {doc.file_data && (
                                                       <a 
                                                           href={asset(`storage/${doc.file_data}`)} 
                                                           target="_blank" 
                                                           rel="noopener noreferrer"
                                                           className="btn-primary-sm"
                                                           style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}
                                                       >
                                                           <ArrowUpRight size={14} /> View
                                                       </a>
                                                   )}
                                               </div>
                                           ));
                                       })()}
                                   </div>

                                  <div className="request-area" style={{ marginTop: '24px', padding: '20px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                      <h4 style={{ marginBottom: '12px', fontSize: '14px' }}>Request Missing Document</h4>
                                      <div style={{ display: 'flex', gap: '12px' }}>
                                          <select 
                                             style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                                             value={docRequestName}
                                             onChange={(e) => setDocRequestName(e.target.value)}
                                          >
                                              <option value="">Select document to request...</option>
                                              {REQUIRED_DOCS.map(doc => (
                                                  <option key={doc} value={doc}>{doc}</option>
                                              ))}
                                          </select>
                                          <button className="btn-primary-sm" onClick={() => handleRequestDocument(selectedApplicant.id)}>Send Request</button>
                                      </div>
                                  </div>
                              </div>
                          </div>
                      )}

                      {modalTab === 'recruitment' && (
                          <div className="tab-pane">
                              <div className="rec-grid">
                                  <div className="rec-col">
                                      <h3>Internal Admin Notes</h3>
                                      <textarea 
                                          placeholder="Type internal notes here..." 
                                          style={{ width: '100%', height: '150px', padding: '12px', borderRadius: '12px', border: '1px solid #cbd5e1', marginBottom: '12px', fontFamily: 'inherit' }}
                                          value={noteContent}
                                          onChange={(e) => setNoteContent(e.target.value)}
                                      />
                                      <button className="btn-primary" style={{ width: '100%' }} onClick={() => handleSaveNotes(selectedApplicant.id)}>Save Admin Notes</button>
                                  </div>
                                  <div className="rec-col">
                                      <h3>Interview Management</h3>
                                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                          <div className="input-group">
                                              <label>Date & Time</label>
                                              <input type="datetime-local" className="form-input" value={interviewData.date} onChange={e => setInterviewData({...interviewData, date: e.target.value})} />
                                          </div>
                                          <div className="input-group">
                                              <label>Interviewer</label>
                                              <input type="text" placeholder="Interviewer Name" className="form-input" value={interviewData.interviewer} onChange={e => setInterviewData({...interviewData, interviewer: e.target.value})} />
                                          </div>
                                          <div className="input-group">
                                              <label>Meeting Link</label>
                                              <input type="text" placeholder="https://zoom.us/j/..." className="form-input" value={interviewData.link} onChange={e => setInterviewData({...interviewData, link: e.target.value})} />
                                          </div>
                                          <button className="btn-primary" style={{ width: '100%', background: '#4f46e5' }} onClick={() => handleScheduleInterview(selectedApplicant.id)}>Schedule & Notify Candidate</button>
                                      </div>
                                  </div>
                              </div>

                              <div className="queries-section" style={{ marginTop: '32px', padding: '24px', background: '#f1f5f9', borderRadius: '16px' }}>
                                  <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><MessageSquare size={18} /> Direct Inquiries & Follow-ups</h3>
                                  <p className="text-muted" style={{ marginBottom: '20px' }}>Ask the candidate for specific details or clarifications.</p>
                                  
                                  <div className="query-form" style={{ background: '#fff', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '24px' }}>
                                      <textarea 
                                          placeholder="Enter your question or request..." 
                                          style={{ width: '100%', height: '80px', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', marginBottom: '12px' }}
                                          value={queryText}
                                          onChange={e => setQueryText(e.target.value)}
                                      />
                                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                                              <span style={{ fontSize: '13px', fontWeight: 600 }}>Requested Response:</span>
                                              <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px' }}>
                                                  <input type="radio" name="qType" value="text" checked={queryType === 'text'} onChange={() => setQueryType('text')} /> Text Answer
                                              </label>
                                              <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px' }}>
                                                  <input type="radio" name="qType" value="file" checked={queryType === 'file'} onChange={() => setQueryType('file')} /> File Upload
                                              </label>
                                              <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px' }}>
                                                  <input type="radio" name="qType" value="both" checked={queryType === 'both'} onChange={() => setQueryType('both')} /> Both
                                              </label>
                                          </div>
                                          <button className="btn-primary" onClick={() => handleSendQuery(selectedApplicant.id)}>Send Inquiry</button>
                                      </div>
                                  </div>

                                  <div className="query-list" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                      {selectedApplicant.admin_queries?.length > 0 ? (
                                          selectedApplicant.admin_queries.map((q: any) => (
                                              <div key={q.id} style={{ background: '#fff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                                      <span style={{ fontWeight: 700, color: '#1e293b' }}>Q: {q.query_text}</span>
                                                      <span className={`badge ${q.status === 'Pending' ? 'b-amber' : 'b-green'}`} style={{ fontSize: '10px' }}>{q.status}</span>
                                                  </div>
                                                  <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px', fontSize: '13px' }}>
                                                      {q.status === 'Answered' ? (
                                                          <div>
                                                              {q.response_text && <p style={{ marginBottom: q.response_file ? '8px' : 0 }}><strong>A:</strong> {q.response_text}</p>}
                                                              {q.response_file && (
                                                                  <a href={asset(`storage/${q.response_file}`)} target="_blank" className="btn-ghost-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                                                      <Download size={14} /> Download Attachment
                                                                  </a>
                                                              )}
                                                          </div>
                                                      ) : (
                                                          <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>Waiting for response...</span>
                                                      )}
                                                  </div>
                                              </div>
                                          ))
                                      ) : (
                                          <div style={{ textAlign: 'center', padding: '20px', color: '#94a3b8', border: '2px dashed #e2e8f0', borderRadius: '12px' }}>
                                              No custom inquiries sent yet.
                                          </div>
                                      )}
                                  </div>
                              </div>

                              <div className="decision-footer" style={{ marginTop: '40px', paddingTop: '32px', borderTop: '1px solid #e2e8f0' }}>
                                  <h3>Final Recruitment Decision</h3>
                                  <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
                                      <button className="btn-success" style={{ flex: 1, padding: '16px', background: '#10b981' }} onClick={() => handleUpdateStatus(selectedApplicant.id, 'Accepted')}>Accept & Hire</button>
                                      <button className="btn-primary" style={{ flex: 1, padding: '16px', background: '#4f46e5' }} onClick={() => handleUpdateStatus(selectedApplicant.id, 'Passed Interview')}>Move to Verification</button>
                                      <button className="btn-danger" style={{ flex: 1, padding: '16px' }} onClick={() => handleUpdateStatus(selectedApplicant.id, 'Rejected')}>Reject Candidate</button>
                                      <button className="btn-ghost" style={{ flex: 1, padding: '16px' }} onClick={() => handleUpdateStatus(selectedApplicant.id, 'Pending')}>Set to Pending</button>
                                  </div>
                              </div>
                          </div>
                      )}
                  </div>
              </div>
          </div>
      )}
    </AdminLayout>
  );
}


