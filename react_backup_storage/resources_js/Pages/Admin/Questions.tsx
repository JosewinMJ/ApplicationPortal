import React, { useState } from 'react';
import AdminLayout from '../../Layouts/AdminLayout';
import { Head, useForm } from '@inertiajs/react';
import { MessageSquare, Send, User, Clock, CheckCircle } from 'lucide-react';

export default function Questions({ questions }: any) {
    const [replyingTo, setReplyingTo] = useState<any>(null);

    const { data, setData, post, processing, reset } = useForm({
        id: null as number | null,
        answer: '',
        status: 'Answered'
    });

    const handleReply = (q: any) => {
        setReplyingTo(q);
        setData('id', q.id);
        setData('answer', '');
    };

    const submitReply = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('admin.questions.update'), {
            onSuccess: () => {
                setReplyingTo(null);
                reset('answer');
            }
        });
    };

    return (
        <AdminLayout>
            <Head title="Candidate Inquiries" />
            <header className="top-header">
                <div>
                    <h1 className="page-title">Candidate Inquiries</h1>
                    <p className="subtitle">Respond to questions and support requests from applicants.</p>
                </div>
            </header>

            <div className="table-container">
                <div className="table-responsive">
                    <table>
                        <thead>
                            <tr>
                                <th>Candidate</th>
                                <th>Message</th>
                                <th>Status</th>
                                <th>Date</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {questions.map((q: any) => (
                                <tr key={q.id}>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <div className="avatar" style={{ width: '30px', height: '30px', fontSize: '12px' }}>{q.name?.charAt(0)}</div>
                                            <div>
                                                <div style={{ fontWeight: 600 }}>{q.name}</div>
                                                <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{q.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ maxWidth: '300px' }}>
                                        <div style={{ fontSize: '13px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={q.message}>
                                            {q.message}
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`status-badge ${q.status?.toLowerCase() || 'pending'}`}>
                                            {q.status || 'Pending'}
                                        </span>
                                    </td>
                                    <td>{new Date(q.created_at).toLocaleDateString()}</td>
                                    <td>
                                        <button className="btn-primary-sm" onClick={() => handleReply(q)}>
                                            <Send size={14} /> Reply
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {questions.length === 0 && (
                                <tr>
                                    <td colSpan={5} style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>No inquiries found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {replyingTo && (
                <div className="modal-backdrop" onClick={() => setReplyingTo(null)}>
                    <div className="modal" style={{ width: '100%', maxWidth: '500px' }} onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Reply to {replyingTo.name}</h3>
                            <button className="modal-close" onClick={() => setReplyingTo(null)}>&times;</button>
                        </div>
                        <div className="modal-body">
                            <div style={{ background: '#f1f5f9', padding: '16px', borderRadius: '12px', marginBottom: '20px', fontSize: '14px' }}>
                                <strong>Question:</strong> {replyingTo.message}
                            </div>
                            <form onSubmit={submitReply}>
                                <textarea 
                                    value={data.answer}
                                    onChange={(e) => setData('answer', e.target.value)}
                                    placeholder="Type your response here..."
                                    required
                                    style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', minHeight: '120px', marginBottom: '16px', fontFamily: 'inherit' }}
                                />
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={processing}>
                                        {processing ? 'Sending...' : 'Send Response'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
