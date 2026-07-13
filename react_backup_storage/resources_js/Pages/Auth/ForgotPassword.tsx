import React, { useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Mail, ArrowLeft, ShieldCheck, Lock } from 'lucide-react';
import '../../../css/pages/lostyle.css';

export default function ForgotPassword({ status }: { status?: string }) {
    const { app_url }: any = usePage().props;
    const asset = (path: string) => {
        const cleanPath = path.startsWith('/') ? path.substring(1) : path;
        return app_url ? `${app_url}/${cleanPath}` : `/${cleanPath}`;
    };

    const [step, setStep] = useState(1); // 1: Email, 2: OTP + New Password
    const [localStatus, setLocalStatus] = useState(status || '');

    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        otp: '',
        password: '',
        password_confirmation: '',
    });

    const handleSendOtp = (e: React.FormEvent) => {
        e.preventDefault();
        // We use axios directly for the intermediate step to avoid full page reload/Inertia state reset
        // Or we can use post() and stay on the page.
        post(route('password.otp.send'), {
            onSuccess: () => {
                setStep(2);
                setLocalStatus('Security code sent to your email.');
            },
        });
    };

    const handleResetPassword = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('password.otp.reset'), {
            onSuccess: () => {
                // Controller redirects to login
            },
        });
    };

    return (
        <div className="login-page-root">
            <Head title="Reset Password" />
            
            <div className="login-container-legacy">
                <Link href={route('home')} className="page-logo-legacy">
                    <img src={asset('/NSG-Logo.png')} alt="Nurses Group" />
                </Link>

                <div className="right-section-legacy">
                    <div className="login-box-legacy">
                        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                            {step === 1 ? (
                                <Mail size={48} color="#2563eb" style={{ margin: '0 auto 16px' }} />
                            ) : (
                                <ShieldCheck size={48} color="#10b981" style={{ margin: '0 auto 16px' }} />
                            )}
                            <h2>{step === 1 ? 'Password Recovery' : 'Reset Password'}</h2>
                            <p className="sub-text-legacy">
                                {step === 1 
                                    ? 'Enter your email to receive a security code.' 
                                    : 'Enter the code from your email and your new password.'}
                            </p>
                        </div>

                        {localStatus && (
                            <div className="status-msg-legacy" style={{ color: '#10b981', textAlign: 'center', marginBottom: '15px', fontSize: '13px', background: 'rgba(16, 185, 129, 0.1)', padding: '10px', borderRadius: '4px' }}>
                                {localStatus}
                            </div>
                        )}

                        {step === 1 ? (
                            <form onSubmit={handleSendOtp}>
                                <div className="input-group-legacy">
                                    <label htmlFor="email">Email Address</label>
                                    <input
                                        id="email"
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        required
                                        autoFocus
                                        placeholder="Enter your registered email"
                                    />
                                    {errors.email && <div className="error" style={{ background: 'none', color: '#ef4444', textAlign: 'left', padding: '4px 0' }}>{errors.email}</div>}
                                </div>

                                <button className="btn-legacy" disabled={processing} style={{ marginTop: '10px' }}>
                                    {processing ? 'Sending Code...' : 'Send Security Code'}
                                </button>

                                <div style={{ textAlign: 'center', marginTop: '20px' }}>
                                    <Link href={route('login')} className="sub-text-legacy" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', textDecoration: 'none' }}>
                                        <ArrowLeft size={16} /> Back to Login
                                    </Link>
                                </div>
                            </form>
                        ) : (
                            <form onSubmit={handleResetPassword}>
                                <div className="input-group-legacy">
                                    <label>Security Code</label>
                                    <input
                                        type="text"
                                        maxLength={6}
                                        value={data.otp}
                                        onChange={(e) => setData('otp', e.target.value)}
                                        required
                                        autoFocus
                                        placeholder="000000"
                                        style={{ textAlign: 'center', fontSize: '20px', letterSpacing: '4px' }}
                                    />
                                    {errors.otp && <div className="error" style={{ background: 'none', color: '#ef4444', textAlign: 'left', padding: '4px 0' }}>{errors.otp}</div>}
                                </div>

                                <div className="input-group-legacy">
                                    <label>New Password</label>
                                    <input
                                        type="password"
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        required
                                        placeholder="Minimum 8 characters"
                                    />
                                    {errors.password && <div className="error" style={{ background: 'none', color: '#ef4444', textAlign: 'left', padding: '4px 0' }}>{errors.password}</div>}
                                </div>

                                <div className="input-group-legacy">
                                    <label>Confirm Password</label>
                                    <input
                                        type="password"
                                        value={data.password_confirmation}
                                        onChange={(e) => setData('password_confirmation', e.target.value)}
                                        required
                                    />
                                </div>

                                <button className="btn-legacy" disabled={processing} style={{ marginTop: '10px' }}>
                                    {processing ? 'Updating...' : 'Reset Password'}
                                </button>

                                <div style={{ textAlign: 'center', marginTop: '20px' }}>
                                    <button 
                                        type="button" 
                                        onClick={() => setStep(1)} 
                                        className="sub-text-legacy" 
                                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', textDecoration: 'none', background: 'none', border: 'none', width: '100%', cursor: 'pointer' }}
                                    >
                                        <ArrowLeft size={16} /> Use a different email
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
