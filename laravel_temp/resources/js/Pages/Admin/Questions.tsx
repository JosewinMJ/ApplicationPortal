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

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
                {questions.map((q: any) => (
                    <div key={q.id} className="card" style={{ 
                        padding: '24px', 
                        borderRadius: '16px', 
                        border: '1px solid var(--border-color)',
                        background: q.status === 'Answered' ? '#f8fafc' : '#fff',
                        borderLeft: q.status === 'Answered' ? '4px solid #10b981' : '4px solid #f59e0b',
                        marginBottom: '16px'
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
                                <form onSubmit={submitReply}>
                                    <textarea 
                                        value={data.answer}
                                        onChange={(e) => setData('answer', e.target.value)}
                                        placeholder="Type your response here..."
                                        style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--brand)', minHeight: '100px', marginBottom: '10px', fontFamily: 'inherit' }}
                                    />
                                    <div style={{ display: 'flex', gap: '10px' }}>
                                        <button type="submit" className="btn-primary" disabled={processing}>
                                            {processing ? 'Sending...' : 'Send Response'}
                                        </button>
                                        <button type="button" className="btn-ghost" onClick={() => setReplyingTo(null)}>Cancel</button>
                                    </div>
                                </form>
                            </div>
                        ) : (
                            <button className="btn-primary-sm" onClick={() => handleReply(q)}>
                                <Send size={14} style={{ marginRight: '6px' }} /> Reply to Inquiry
                            </button>
                        )}
                    </div>
                ))}
                {questions.length === 0 && (
                    <div style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>No inquiries found.</div>
                )}
            </div>
        </AdminLayout>
    );
}

function route(name: string) {
    if (name === 'admin.questions.update') return '/admin/questions/update';
    return `/${name.replace('.', '/')}`;
}
