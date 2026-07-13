import React, { useState, useEffect } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import '../../../css/pages/lostyle.css';

export default function VerifyOtp({ email, mode, redirect }: { email: string, mode?: string, redirect?: string }) {
    const { app_url }: any = usePage().props;
    const asset = (path: string) => {
        const cleanPath = path.startsWith('/') ? path.substring(1) : path;
        return app_url ? `${app_url}/${cleanPath}` : `/${cleanPath}`;
    };

    const { data, setData, post, processing, errors } = useForm({
        email: email,
        otp: '',
        mode: mode || '',
        redirect: redirect || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('login.otp.verify'));
    };

    return (
        <div className="login-page-root">
            <Head title="Two-Factor Authentication" />
            
            <div className="login-container-legacy">
                <Link href={route('home')} className="page-logo-legacy">
                    <img src={asset('/NSG-Logo.png')} alt="Nurses Group" />
                </Link>

                <div className="right-section-legacy">
                    <div className="login-box-legacy">
                        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                            <ShieldCheck size={48} color="#2563eb" style={{ margin: '0 auto 16px' }} />
                            <h2>Verify Your Identity</h2>
                            <p className="sub-text-legacy">A 6-digit code has been sent to <br/><strong>{email}</strong></p>
                        </div>

                        <form onSubmit={submit}>
                            <div className="input-group-legacy">
                                <label>Enter Security Code</label>
                                <input 
                                    type="text" 
                                    placeholder="000000" 
                                    maxLength={6}
                                    value={data.otp}
                                    onChange={(e) => setData('otp', e.target.value)}
                                    required 
                                    autoFocus
                                    style={{ textAlign: 'center', fontSize: '24px', letterSpacing: '8px', fontWeight: 'bold' }}
                                />
                                {errors.otp && <div className="error">{errors.otp}</div>}
                            </div>

                            <button type="submit" className="btn-legacy" disabled={processing} style={{ marginTop: '10px' }}>
                                {processing ? 'Verifying...' : 'Verify & Sign In'}
                            </button>

                            <div style={{ textAlign: 'center', marginTop: '20px' }}>
                                <Link href={route('login')} className="sub-text-legacy" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', textDecoration: 'none' }}>
                                    <ArrowLeft size={16} /> Back to Login
                                </Link>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}

