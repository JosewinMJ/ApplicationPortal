import { useState, useEffect, useCallback } from 'react';
import AdminLayout from '../components/AdminLayout';
import { MessageSquare, Send, User, Clock, CheckCircle } from 'lucide-react';

const AdminQuestions = () => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/ApplicaitonPortal_php/api/get_questions.php');
      const data = await res.json();
      if (Array.isArray(data)) {
        setQuestions(data);
      } else if (data.error) {
        throw new Error(data.error);
      } else {
        throw new Error('Failed to load questions: Unexpected format');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  const submitReply = async () => {
    if (!replyText.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/ApplicaitonPortal_php/api/update_question.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          id: replyingTo.id, 
          answer: replyText,
          status: 'Answered'
        })
      });
      if (res.ok) {
        setReplyText('');
        setReplyingTo(null);
        fetchQuestions();
      }
    } catch (err) {
      console.error('Reply error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminLayout>
      <header className="top-header">
        <div>
          <h1 className="page-title">Candidate Inquiries</h1>
          <p className="subtitle">Respond to questions and support requests from applicants.</p>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
        {loading ? (
          <div style={{ padding: '60px', textAlign: 'center', color: 'var(--brand)' }}>Loading inquiries...</div>
        ) : error ? (
          <div style={{ padding: '60px', textAlign: 'center', color: '#ef4444' }}>Error: {error}</div>
        ) : (
          questions.map((q) => (
            <div key={q.id} className="card" style={{ 
              padding: '24px', 
              borderRadius: '16px', 
              border: '1px solid var(--border-color)',
              background: q.status === 'Answered' ? '#f8fafc' : '#fff',
              borderLeft: q.status === 'Answered' ? '4px solid #10b981' : '4px solid #f59e0b'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <div className="avatar" style={{ width: '40px', height: '40px' }}>{q.name?.charAt(0)}</div>
                  <div>
                    <div style={{ fontWeight: '700' }}>{q.name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{q.email} • {new Date(q.asked_at).toLocaleString()}</div>
                  </div>
                </div>
                <span className={`status-badge ${q.status?.toLowerCase() || 'pending'}`}>
                  {q.status || 'Pending'}
                </span>
              </div>

              <div style={{ background: '#f1f5f9', padding: '16px', borderRadius: '12px', marginBottom: '16px', fontSize: '14px', lineHeight: '1.6' }}>
                <strong>Q:</strong> {q.message}
              </div>

              {q.answer ? (
                <div style={{ background: '#dcfce7', padding: '16px', borderRadius: '12px', fontSize: '14px', color: '#065f46', lineHeight: '1.6' }}>
                  <strong>A:</strong> {q.answer}
                </div>
              ) : replyingTo?.id === q.id ? (
                <div style={{ marginTop: '16px' }}>
                  <textarea 
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Type your response here..."
                    style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--brand)', minHeight: '100px', marginBottom: '10px', fontFamily: 'inherit' }}
                  />
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button className="btn-primary" onClick={submitReply} disabled={submitting}>
                      {submitting ? 'Sending...' : 'Send Response'}
                    </button>
                    <button className="btn-ghost" onClick={() => setReplyingTo(null)}>Cancel</button>
                  </div>
                </div>
              ) : (
                <button className="btn-primary-sm" onClick={() => setReplyingTo(q)}>
                  <Send size={14} style={{ marginRight: '6px' }} /> Reply to Inquiry
                </button>
              )}
            </div>
          ))
        )}
        {!loading && questions.length === 0 && (
          <div style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>No inquiries found.</div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminQuestions;
