import { useState, useEffect, useCallback } from 'react';
import AdminLayout from '../components/AdminLayout';
import { Calendar, Clock, Video, User, CheckCircle, XCircle } from 'lucide-react';

const AdminInterviews = () => {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchInterviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/ApplicaitonPortal_php/api/get_interviews.php');
      const data = await res.json();
      if (Array.isArray(data)) {
        setInterviews(data);
      } else {
        throw new Error('Failed to load interviews');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInterviews();
  }, [fetchInterviews]);

  const rescheduleInterview = async (inv) => {
    const newDate = window.prompt('Enter new date and time (YYYY-MM-DD HH:MM):', inv.scheduled_date.replace('T', ' ').substring(0, 16));
    if (!newDate) return;

    try {
      const res = await fetch('/ApplicaitonPortal_php/api/update_interview.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          id: inv.id, 
          scheduled_date: newDate.replace(' ', 'T'),
          applicant_email: inv.applicant_email,
          applicant_name: inv.name
        })
      });
      if (res.ok) {
        alert('Interview rescheduled and candidate notified.');
        fetchInterviews();
      }
    } catch (err) {
      alert('Reschedule failed');
    }
  };

  const handleCompleteInterview = (id) => {
    if (window.confirm('Is this interview completed?')) {
      updateStatus(id, 'Completed');
    }
  };

  const handleFinalDecision = async (applicationId, status) => {
    const confirmMsg = `Are you sure you want to ${status.toUpperCase()} this applicant? This will notify the candidate.`;
    if (!window.confirm(confirmMsg)) return;

    try {
      const res = await fetch('/ApplicaitonPortal_php/api/update_status.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: applicationId, status: status })
      });
      const data = await res.json();
      if (res.ok) {
        alert(`Applicant successfully ${status}`);
        fetchInterviews(); 
      } else {
        alert(data.error || 'Failed to update status');
      }
    } catch (err) {
      alert('Error performing final decision');
    }
  };

  return (
    <AdminLayout>
      <header className="top-header">
        <div>
          <h1 className="page-title">Interview Calendar</h1>
          <p className="subtitle">Manage and track upcoming candidate interviews.</p>
        </div>
      </header>

      <div className="table-container">
        {loading ? (
          <div style={{ padding: '60px', textAlign: 'center', color: 'var(--brand)' }}>Loading interviews...</div>
        ) : error ? (
          <div style={{ padding: '60px', textAlign: 'center', color: '#ef4444' }}>Error: {error}</div>
        ) : (
          <div className="table-responsive">
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th>Candidate</th>
                  <th>Interviewer</th>
                  <th>Date & Time</th>
                  <th>Round</th>
                  <th>Meeting</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {interviews.map((inv) => (
                  <tr key={inv.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div className="avatar" style={{ width: '30px', height: '30px', fontSize: '12px' }}>{inv.name?.charAt(0)}</div>
                        <strong>{inv.name}</strong>
                      </div>
                    </td>
                    <td>{inv.interviewer}</td>
                    <td>
                      <div style={{ fontSize: '13px' }}>
                        <div>{new Date(inv.scheduled_date).toLocaleDateString()}</div>
                        <div style={{ color: 'var(--text-secondary)' }}>{new Date(inv.scheduled_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                      </div>
                    </td>
                    <td><span className="badge">Round {inv.round}</span></td>
                    <td>
                      {inv.meeting_link ? (
                        <a href={inv.meeting_link} target="_blank" rel="noreferrer" style={{ color: 'var(--brand)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Video size={14} /> Join
                        </a>
                      ) : <span style={{ color: '#94a3b8' }}>—</span>}
                    </td>
                    <td>
                      <span className={`status-badge ${inv.status?.toLowerCase() || 'scheduled'}`}>
                        {inv.status || 'Scheduled'}
                      </span>
                    </td>
                    <td>
                      <div className="action-group">
                        {inv.status !== 'Completed' && (
                          <>
                            <button className="btn-primary-sm" onClick={() => handleCompleteInterview(inv.id)} title="Mark Completed"><CheckCircle size={14} /></button>
                            <button className="btn-warning-sm" style={{ background: '#f59e0b', color: 'white', border: 'none', padding: '6px', borderRadius: '4px', cursor: 'pointer' }} onClick={() => rescheduleInterview(inv)} title="Reschedule"><Clock size={14} /></button>
                            <button className="btn-danger-sm" onClick={() => updateStatus(inv.id, 'Cancelled')} title="Cancel Interview"><XCircle size={14} /></button>
                          </>
                        )}
                        {inv.status === 'Completed' && (
                          <div style={{ display: 'flex', gap: '8px' }}>
                            {inv.application_status !== 'Accepted' && inv.application_status !== 'Rejected' ? (
                              <>
                                <button 
                                  className="btn-success-sm" 
                                  style={{ background: '#10b981', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: '700', cursor: 'pointer' }}
                                  onClick={() => handleFinalDecision(inv.application_id, 'Accepted')}
                                >
                                  Hire
                                </button>
                                <button 
                                  className="btn-error-sm" 
                                  style={{ background: '#ef4444', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: '700', cursor: 'pointer' }}
                                  onClick={() => handleFinalDecision(inv.application_id, 'Rejected')}
                                >
                                  Reject
                                </button>
                              </>
                            ) : (
                              <span style={{ fontSize: '12px', fontWeight: '800', color: inv.application_status === 'Accepted' ? '#10b981' : '#ef4444' }}>
                                Decision: {inv.application_status}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {interviews.length === 0 && (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>No interviews found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminInterviews;
