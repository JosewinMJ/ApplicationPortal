import React, { useState } from 'react';
import { Head, Link, useForm, usePage, router } from '@inertiajs/react';
import { ArrowLeft, CheckCircle, Upload, Send } from 'lucide-react';
import '../../css/pages/base.css';

export default function ApplicationPortal() {
    const { auth, flash, app_url }: any = usePage().props;
    const asset = (path: string) => {
        const cleanPath = path.startsWith('/') ? path.substring(1) : path;
        return app_url ? `${app_url}/${cleanPath}` : `/${cleanPath}`;
    };
    const user = auth.user;

    const { data, setData, post, processing, errors, reset } = useForm({
        name: user.name || '',
        email: user.email || '',
        phone: '',
        address: '',
        workplace: '',
        role: '',
        experience: '',
        nationality: '',
        cvData: null as string | null,
        cvName: ''
    });

    const [localSubmitted, setLocalSubmitted] = useState(false);
    const queryParams = new URLSearchParams(window.location.search);
    const source = queryParams.get('source');
    const submitted = localSubmitted || !!flash.success;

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
            onSuccess: () => {
                if (source === 'dashboard') {
                    // Immediate redirect or short delay for dashboard users
                    setLocalSubmitted(true);
                } else {
                    setLocalSubmitted(true);
                }
            },
            onError: (err) => console.error(err)
        });
    };

    if (submitted) {
        return (
            <div style={{ background: 'linear-gradient(180deg, #f8fbff 0%, #eef4ff 100%)', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                <Head title="Submission Successful" />
                <div className="card" style={{ maxWidth: '600px', width: '100%', textAlign: 'center', padding: '60px 40px', borderRadius: '32px', boxShadow: '0 20px 50px rgba(79, 70, 229, 0.1)' }}>
                    <div style={{ background: 'var(--green-bg)', color: 'var(--green-txt)', width: '80px', height: '80px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 32px' }}>
                        <CheckCircle size={48} />
                    </div>
                    <h1 style={{ fontSize: '32px', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '16px' }}>Application Submitted!</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '16px', lineHeight: '1.6', marginBottom: '40px' }}>
                        Thank you for applying to Nurses Group. Your application has been successfully received and is now being reviewed by our recruitment team.
                    </p>
                    
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <Link href={route('dashboard')} className="btn-brand" style={{ textDecoration: 'none', padding: '16px', borderRadius: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', background: 'var(--brand)', color: '#fff' }}>
                            <span style={{ fontSize: '18px', fontWeight: '700' }}>Go to Dashboard</span>
                            <span style={{ fontSize: '12px', opacity: 0.8, fontWeight: '400' }}>Track your status</span>
                        </Link>
                        <Link href={route('home')} className="btn-secondary" style={{ textDecoration: 'none', padding: '16px', borderRadius: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', border: '2px solid var(--border)', color: 'var(--text-primary)', background: '#fff' }}>
                            <span style={{ fontSize: '18px', fontWeight: '700' }}>Back to Home</span>
                            <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '400' }}>Return to main page</span>
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div style={{ background: 'linear-gradient(180deg, #eef4ff 0%, #f8fbff 100%)', minHeight: '100vh' }}>
            <Head>
                <title>Job Application Form</title>
                <link rel="icon" type="image/png" href={asset('/NSG-LogoFace.png')} />
            </Head>
            <div className="app-wrapper">
                <header className="app-header" style={{ borderBottom: '1px solid rgba(74, 124, 255, 0.1)', paddingBottom: '15px', marginBottom: '10px' }}>
                    <Link href={route('dashboard')} className="back-link" style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '8px 12px', borderRadius: '8px', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <ArrowLeft size={18} /> <span>Back</span>
                    </Link>
                    <div className="header-logo">
                        <img src={asset('/NSG-Logo.png')} alt="Logo" style={{ height: '55px' }} />
                    </div>
                    <div style={{ width: '80px' }}></div>
                </header>

                <div className="form-container">
                    <div className="form-title-area">
                        <h1>Job Application Form</h1>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: 'var(--brand)', marginBottom: '8px', fontWeight: 600, fontSize: '14px' }}>
                            <span style={{ display: 'inline-block', width: '8px', height: '8px', background: 'var(--brand)', borderRadius: '50%' }}></span>
                            Private & Confidential
                        </div>
                        <p className="form-subtitle">Please fill in your details below. Your personal information will be handled with strict confidentiality.</p>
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
                                <label>Nationality</label>
                                <input 
                                    type="text" 
                                    value={data.nationality} 
                                    onChange={e => setData('nationality', e.target.value)} 
                                    placeholder="Enter your nationality"
                                    className={errors.nationality ? 'input-error' : ''}
                                />
                                {errors.nationality && <span className="err">{errors.nationality}</span>}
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
                                <label>Resume / CV <span style={{ color: '#94a3b8', fontWeight: '400', fontSize: '12px' }}>(Optional)</span></label>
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

                        <div style={{ margin: '20px 0', padding: '15px', background: '#f0f9ff', borderRadius: '12px', border: '1px solid #bae6fd', fontSize: '12px', color: '#0369a1', lineHeight: '1.5' }}>
                            <strong>Data Protection Notice:</strong> By submitting this form, you acknowledge that the information provided is <strong>personal</strong> and will be stored securely in our recruitment database. This data will be used solely for the purpose of processing your application at Nurses Group.
                        </div>

                        <div className="form-nav">
                            <button type="submit" className="btn-submit-theme" disabled={processing} style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                {processing ? 'Submitting...' : <><Send size={18} /> <span>Submit Application</span></>}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

