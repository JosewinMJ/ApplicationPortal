import React from 'react';
import AdminLayout from '../../Layouts/AdminLayout';
import { Head, router } from '@inertiajs/react';
import { Calendar, Clock, Video, User, CheckCircle, XCircle } from 'lucide-react';

export default function Interviews({ interviews }: any) {
    const handleCompleteInterview = (id: number) => {
        if (window.confirm('Is this interview completed?')) {
            router.post(route('admin.interviews.update-status'), { id, status: 'Completed' });
        }
    };

    return (
        <AdminLayout>
            <Head title="Interview Calendar" />
            <header className="top-header">
                <div>
                    <h1 className="page-title">Interview Calendar</h1>
                    <p className="subtitle">Manage and track upcoming candidate interviews.</p>
                </div>
            </header>

            <div className="table-container">
                <div className="table-responsive">
                    <table>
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
                            {interviews.map((inv: any) => (
                                <tr key={inv.id}>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <div className="avatar" style={{ width: '30px', height: '30px', fontSize: '12px' }}>{inv.applicant_name?.charAt(0)}</div>
                                            <strong>{inv.applicant_name}</strong>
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
                                                    <button className="btn-danger-sm" onClick={() => router.post(route('admin.interviews.update-status'), { id: inv.id, status: 'Cancelled' })} title="Cancel Interview"><XCircle size={14} /></button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {interviews.length === 0 && (
                                <tr>
                                    <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>No interviews found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
}

function route(name: string) {
    if (name === 'admin.interviews.update-status') return '/admin/interviews/update-status';
    return `/${name.replace('.', '/')}`;
}
