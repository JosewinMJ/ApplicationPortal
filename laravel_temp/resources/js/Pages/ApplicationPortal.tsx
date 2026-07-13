import React, { useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, CheckCircle, Upload, Send } from 'lucide-react';
import '../../css/pages/base.css';

export default function ApplicationPortal() {
    const { auth }: any = usePage().props;
    const user = auth.user;

    const { data, setData, post, processing, errors, reset } = useForm({
        name: user.name || '',
        email: user.email || '',
        phone: '',
        address: '',
        workplace: '',
        role: '',
        experience: '',
        cvData: null as string | null,
        cvName: ''
    });

    const [submitted, setSubmitted] = useState(false);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 2 * 1024 * 1024) {
            alert('File too large. Max 2MB.');
            return;
        }
        if (file.type !== 'application/pdf') {
            alert('Only PDF files are allowed.');
            return;
        }

        setData((prev) => ({
            ...prev,
            cvName: file.name,
            cvData: file as any // Store the file object
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('applications.store'), {
            onSuccess: () => setSubmitted(true),
            onError: (err) => console.error(err)
        });
    };

    if (submitted) {
        return (
            <div className="app-wrapper">
                <div className="form-container" style={{ textAlign: 'center', padding: '60px 40px' }}>
                    <CheckCircle size={80} color="#4a7cff" style={{ margin: '0 auto 24px' }} />
                    <h1 style={{ color: '#4a7cff', marginBottom: '16px' }}>Application Received!</h1>
                    <p style={{ color: '#64748b', fontSize: '16px', lineHeight: '1.6', marginBottom: '40px' }}>
                        Your application has been successfully submitted. We will review your details and contact you soon.
                        You can track your status in the dashboard.
                    </p>
                    <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
                        <Link href={route('dashboard')} className="btn-submit-theme" style={{ textDecoration: 'none' }}>Go to Dashboard</Link>
                        <Link href="/" className="btn-secondary-nav" style={{ textDecoration: 'none' }}>Back to Home</Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div style={{ background: 'linear-gradient(180deg, #eef4ff 0%, #f8fbff 100%)', minHeight: '100vh' }}>
            <Head title="Job Application Form" />
            <div className="app-wrapper">
                <header className="app-header" style={{ borderBottom: '1px solid rgba(74, 124, 255, 0.1)', paddingBottom: '15px', marginBottom: '10px' }}>
                    <Link href={route('dashboard')} className="back-link" style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '8px 12px', borderRadius: '8px', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <ArrowLeft size={18} /> <span>Back</span>
                    </Link>
                    <div className="header-logo">
                        <img src="/NSG-Logo.png" alt="Logo" style={{ height: '55px' }} />
                    </div>
                    <div style={{ width: '80px' }}></div>
                </header>

                <div className="form-container">
                    <div className="form-title-area">
                        <h1>Job Application Form</h1>
                        <p className="form-subtitle">Please fill in your details below to apply.</p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="grid-2">
                            <div className="field">
                                <label>Full Name</label>
                                <input 
                                    type="text" 
                                    value={data.name} 
                                    onChange={e => setData('name', e.target.value)} 
                                    placeholder="Enter your full name"
                                    className={errors.name ? 'input-error' : ''}
                                />
                                {errors.name && <span className="err">{errors.name}</span>}
                            </div>
                            <div className="field">
                                <label>Email Address</label>
                                <input 
                                    type="text" 
                                    value={data.email} 
                                    readOnly
                                    style={{ background: '#f1f5f9', cursor: 'not-allowed' }}
                                    className={errors.email ? 'input-error' : ''}
                                />
                                {errors.email && <span className="err">{errors.email}</span>}
                            </div>
                            <div className="field">
                                <label>Phone Number</label>
                                <input 
                                    type="text" 
                                    value={data.phone} 
                                    onChange={e => setData('phone', e.target.value)} 
                                    placeholder="Enter your phone number"
                                    className={errors.phone ? 'input-error' : ''}
                                />
                                {errors.phone && <span className="err">{errors.phone}</span>}
                            </div>
                            <div className="field">
                                <label>Current Location</label>
                                <input 
                                    type="text" 
                                    value={data.address} 
                                    onChange={e => setData('address', e.target.value)} 
                                    placeholder="e.g. London, UK"
                                    className={errors.address ? 'input-error' : ''}
                                />
                                {errors.address && <span className="err">{errors.address}</span>}
                            </div>
                            
                            <div className="field">
                                <label>Preferred Work Location</label>
                                <select 
                                    value={data.workplace} 
                                    onChange={(e) => setData('workplace', e.target.value)}
                                    className={errors.workplace ? 'input-error' : ''}
                                >
                                    <option value="">-- select option --</option>
                                    {['Yeovil', 'Weymouth', 'Poole', 'Cardiff', 'Bournemouth', 'Salisbury', 'Blandford', 'Birdport', 'Taunton', 'Dorchester', 'Chard', 'Glastonbury'].map(loc => (
                                        <option key={loc} value={loc}>{loc}</option>
                                    ))}
                                </select>
                                {errors.workplace && <span className="err">{errors.workplace}</span>}
                            </div>

                            <div className="field">
                                <label>Job Category</label>
                                <select 
                                    value={data.role} 
                                    onChange={(e) => setData('role', e.target.value)}
                                    className={errors.role ? 'input-error' : ''}
                                >
                                    <option value="">-- select option --</option>
                                    {['Registered General Nurse', 'Healthcare Assistant', 'Support Worker', 'Kitchen Assistant'].map(role => (
                                        <option key={role} value={role}>{role}</option>
                                    ))}
                                </select>
                                {errors.role && <span className="err">{errors.role}</span>}
                            </div>

                            <div className="field full-width">
                                <label>Supporting Documents (CV / Certificates)</label>
                                <div style={{ position: 'relative' }}>
                                    <input 
                                        type="file" 
                                        accept=".pdf" 
                                        onChange={handleFileChange}
                                        style={{ opacity: 0, position: 'absolute', inset: 0, cursor: 'pointer', zIndex: 2 }} 
                                    />
                                    <div style={{ 
                                        padding: '12px', 
                                        border: '1.5px dashed #cbd5e1', 
                                        borderRadius: '8px', 
                                        textAlign: 'center',
                                        background: '#f8fafc',
                                        color: '#64748b',
                                        fontSize: '14px'
                                    }}>
                                        <Upload size={18} style={{ marginBottom: '4px' }} />
                                        <div>{data.cvName || 'Click to upload PDF (Max 2MB)'}</div>
                                    </div>
                                </div>
                            </div>

                            <div className="field full-width">
                                <label>Experience / Message</label>
                                <textarea 
                                    rows={5} 
                                    value={data.experience} 
                                    onChange={(e) => setData('experience', e.target.value)}
                                    placeholder="Briefly describe your experience..."
                                    className={errors.experience ? 'input-error' : ''}
                                />
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
                                    <span className="err">{errors.experience}</span>
                                    <span style={{ fontSize: '11px', color: '#94a3b8', marginLeft: 'auto' }}>
                                        {data.experience.length} / 500
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="form-nav">
                            <button type="submit" className="btn-submit-theme" disabled={processing} style={{ width: '100%', justifyContent: 'center' }}>
                                {processing ? 'Submitting...' : <><Send size={18} style={{ marginRight: '8px' }} /> Submit Application</>}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

// Helper to provide route() function if not globally available
function route(name: string) {
    // This is a placeholder; Ziggy should handle this
    return `/${name.replace('.', '/')}`;
}
