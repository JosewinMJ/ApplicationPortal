import React from 'react';
import AdminLayout from '../../Layouts/AdminLayout';
import { Head, router } from '@inertiajs/react';
import { Calendar, Clock, Video, User, CheckCircle, XCircle } from 'lucide-react';

export default function Interviews({ interviews }: any) {
    const handleUpdateStatus = (id: number, status: string) => {
        if (window.confirm(`Mark this interview as ${status}?`)) {
            router.post(route('admin.interviews.update-status'), { id, status });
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
                                            <div className="avatar" style={{ width: '30px', height: '30px', fontSize: '12px', background: 'var(--brand)', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{inv.applicant_name?.charAt(0)}</div>
                                            <strong>{inv.applicant_name}</strong>
                                        </div>
                                    </td>
                                    <td>{inv.interviewer}</td>
                                    <td>
                                        <div style={{ fontSize: '13px' }}>
                                            <div>{new Date(inv.scheduled_date).toLocaleDateString()}</div>
                                            <div style={{ color: '#94a3b8' }}>{new Date(inv.scheduled_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                        </div>
                                    </td>
                                    <td><span className="badge" style={{ background: '#f1f5f9', color: '#475569', padding: '4px 10px', borderRadius: '20px', fontSize: '12px' }}>Round {inv.round_number}</span></td>
                                    <td>
                                        {inv.meeting_link ? (
                                            <a href={inv.meeting_link} target="_blank" rel="noreferrer" style={{ color: '#3b82f6', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '14px', fontWeight: 600 }}>
                                                <Video size={14} /> Join
                                            </a>
                                        ) : <span style={{ color: '#cbd5e1' }}>—</span>}
                                    </td>
                                    <td>
                                        <span className={`status-badge ${inv.status?.toLowerCase() || 'scheduled'}`} style={{
                                            padding: '4px 12px',
                                            borderRadius: '6px',
                                            fontSize: '12px',
                                            fontWeight: 600,
                                            background: inv.status?.toLowerCase() === 'passed' ? '#ecfdf5' : inv.status?.toLowerCase() === 'failed' ? '#fef2f2' : inv.status?.toLowerCase() === 'completed' ? '#eff6ff' : '#f8fafc',
                                            color: inv.status?.toLowerCase() === 'passed' ? '#10b981' : inv.status?.toLowerCase() === 'failed' ? '#ef4444' : inv.status?.toLowerCase() === 'completed' ? '#3b82f6' : '#64748b',
                                            border: `1px solid ${inv.status?.toLowerCase() === 'passed' ? '#a7f3d0' : inv.status?.toLowerCase() === 'failed' ? '#fecaca' : inv.status?.toLowerCase() === 'completed' ? '#bfdbfe' : '#e2e8f0'}`
                                        }}>
                                            {inv.status || 'Scheduled'}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="action-group" style={{ display: 'flex', gap: '8px' }}>
                                            {(inv.status?.toLowerCase() === 'scheduled' || !inv.status) && (
                                                <>
                                                    <button className="btn-primary-sm" onClick={() => handleUpdateStatus(inv.id, 'Completed')} title="Mark Completed" style={{ padding: '6px', borderRadius: '6px', background: '#3b82f6', color: 'white', border: 'none', cursor: 'pointer' }}><CheckCircle size={16} /></button>
                                                    <button className="btn-danger-sm" onClick={() => handleUpdateStatus(inv.id, 'Cancelled')} title="Cancel Interview" style={{ padding: '6px', borderRadius: '6px', background: '#ef4444', color: 'white', border: 'none', cursor: 'pointer' }}><XCircle size={16} /></button>
                                                </>
                                            )}
                                            
                                            {inv.status?.toLowerCase() === 'completed' && (
                                                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                                                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', marginRight: '4px' }}>OUTCOME:</span>
                                                    <button 
                                                        onClick={() => handleUpdateStatus(inv.id, 'Passed')} 
                                                        style={{ padding: '4px 10px', borderRadius: '4px', background: '#10b981', color: 'white', border: 'none', cursor: 'pointer', fontSize: '11px', fontWeight: 700 }}
                                                    >PASS</button>
                                                    <button 
                                                        onClick={() => handleUpdateStatus(inv.id, 'Failed')} 
                                                        style={{ padding: '4px 10px', borderRadius: '4px', background: '#ef4444', color: 'white', border: 'none', cursor: 'pointer', fontSize: '11px', fontWeight: 700 }}
                                                    >FAIL</button>
                                                </div>
                                            )}

                                            {(inv.status?.toLowerCase() === 'passed' || inv.status?.toLowerCase() === 'failed' || inv.status?.toLowerCase() === 'cancelled') && (
                                                <button 
                                                    className="btn-ghost-sm" 
                                                    onClick={() => handleUpdateStatus(inv.id, 'Scheduled')} 
                                                    style={{ fontSize: '11px', background: 'none', border: '1px solid #e2e8f0', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', color: '#94a3b8' }}
                                                >Reset</button>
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
