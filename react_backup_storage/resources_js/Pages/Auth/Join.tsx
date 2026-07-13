import React, { useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import axios from 'axios';
import '../../../css/pages/lostyle.css';

export default function Join() {
    const { app_url }: any = usePage().props;
    const asset = (path: string) => {
        const cleanPath = path.startsWith('/') ? path.substring(1) : path;
        return app_url ? `${app_url}/${cleanPath}` : `/${cleanPath}`;
    };

    const [activeTab, setActiveTab] = useState<'login' | 'register'>('register');

    const { data: loginData, setData: setLoginData, post: postLogin, processing: loginProcessing, errors: loginErrors } = useForm({
        email: '',
        password: '',
        remember: true,
        redirect: 'apply'
    });

    const { data: regData, setData: setRegData, post: postReg, processing: regProcessing, errors: regErrors, reset: resetReg } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        otp: '',
        redirect: 'apply'
    });

    const [otpSent, setOtpSent] = useState(false);
    const [sendingOtp, setSendingOtp] = useState(false);
    const [otpMessage, setOtpMessage] = useState('');

    React.useEffect(() => {
        if (Object.keys(regErrors).length > 0) {
            const firstError = Object.values(regErrors)[0];
            alert(`Registration Error: ${firstError}`);
        }
    }, [regErrors]);

    const sendOtp = () => {
        if (!regData.email) {
            alert('Please enter your email address first.');
            return;
        }
        setSendingOtp(true);
        setOtpMessage('');
        
        axios.post('/ApplicaitonPortal_php/public/register/otp', { email: regData.email })
            .then((res: any) => {
                setOtpSent(true);
                setOtpMessage(res.data.message);
            })
            .catch((err: any) => {
                alert(err.response?.data?.message || 'Failed to send OTP.');
            })
            .finally(() => setSendingOtp(false));
    };

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        postLogin('/ApplicaitonPortal_php/public/login');
    };

    const handleRegister = (e: React.FormEvent) => {
        e.preventDefault();
        if (!otpSent) {
            alert('Please verify your email with an OTP first.');
            return;
        }
        postReg('/ApplicaitonPortal_php/public/register', {
            onFinish: () => resetReg('password', 'password_confirmation', 'otp'),
        });
    };

    return (
        <div className="login-page-root">
            <Head title="Join | Nurses Group" />
            
            <header className="page-logo-legacy">
                <Link href={route('home')}>
                    <img src={asset('/NSG-Logo.png')} alt="Nurses Group" />
                </Link>
            </header>

            <main className="login-container-legacy">
                <div className="right-section-legacy">
                    <div className="login-box-legacy">
                        <h2>Join Nurses Group</h2>
                        <p className="sub-text-legacy" style={{ marginBottom: '20px' }}>Start your journey as an elite professional.</p>

                        <div className="options-legacy" style={{ borderBottom: '1px solid #e2e8f0', marginBottom: '20px', paddingBottom: '10px' }}>
                            <button 
                                onClick={() => setActiveTab('register')}
                                style={{ 
                                    flex: 1, 
                                    background: 'none', 
                                    border: 'none', 
                                    color: activeTab === 'register' ? '#4f46e5' : '#64748b',
                                    fontWeight: activeTab === 'register' ? '700' : '400',
                                    cursor: 'pointer',
                                    fontSize: '14px'
                                }}
                            >
                                New Account
                            </button>
                            <button 
                                onClick={() => setActiveTab('login')}
                                style={{ 
                                    flex: 1, 
                                    background: 'none', 
                                    border: 'none', 
                                    color: activeTab === 'login' ? '#4f46e5' : '#64748b',
                                    fontWeight: activeTab === 'login' ? '700' : '400',
                                    cursor: 'pointer',
                                    fontSize: '14px'
                                }}
                            >
                                Sign In
                            </button>
                        </div>

                        {activeTab === 'register' ? (
                            <form onSubmit={handleRegister}>
                                <div className="input-group-legacy">
                                    <label>Full Name</label>
                                    <input 
                                        type="text" 
                                        placeholder="Your full name"
                                        value={regData.name}
                                        onChange={e => setRegData('name', e.target.value)}
                                        required 
                                    />
                                    {regErrors.name && <div className="error">{regErrors.name}</div>}
                                </div>
                                <div className="input-group-legacy">
                                    <label>Email Address</label>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <input 
                                            type="email" 
                                            placeholder="name@example.com"
                                            value={regData.email}
                                            onChange={e => setRegData('email', e.target.value)}
                                            required 
                                            style={{ flex: 1 }}
                                            disabled={otpSent}
                                        />
                                        {!otpSent ? (
                                            <button 
                                                type="button" 
                                                onClick={sendOtp} 
                                                className="btn-legacy" 
                                                style={{ width: 'auto', padding: '0 15px', marginTop: 0, height: '45px', fontSize: '12px' }}
                                                disabled={sendingOtp}
                                            >
                                                {sendingOtp ? '...' : 'Send OTP'}
                                            </button>
                                        ) : (
                                            <button 
                                                type="button" 
                                                onClick={() => setOtpSent(false)} 
                                                className="btn-legacy" 
                                                style={{ width: 'auto', padding: '0 15px', marginTop: 0, height: '45px', fontSize: '12px', background: '#64748b' }}
                                            >
                                                Change
                                            </button>
                                        )}
                                    </div>
                                    {otpMessage && <div style={{ fontSize: '11px', color: '#16a34a', marginTop: '4px' }}>{otpMessage}</div>}
                                    {regErrors.email && <div className="error">{regErrors.email}</div>}
                                </div>

                                {otpSent && (
                                    <div className="input-group-legacy">
                                        <label>Email Verification Code (OTP)</label>
                                        <input 
                                            type="text" 
                                            placeholder="Enter 6-digit code" 
                                            value={regData.otp}
                                            onChange={(e) => setRegData('otp', e.target.value)}
                                            required 
                                            maxLength={6}
                                        />
                                        {regErrors.otp && <div className="error">{regErrors.otp}</div>}
                                    </div>
                                )}

                                <div className="input-group-legacy">
                                    <label>Password</label>
                                    <input 
                                        type="password" 
                                        placeholder="Create a password"
                                        value={regData.password}
                                        onChange={e => setRegData('password', e.target.value)}
                                        required 
                                    />
                                    {regErrors.password && <div className="error">{regErrors.password}</div>}
                                </div>
                                <div className="input-group-legacy">
                                    <label>Confirm Password</label>
                                    <input 
                                        type="password" 
                                        placeholder="Repeat your password"
                                        value={regData.password_confirmation}
                                        onChange={e => setRegData('password_confirmation', e.target.value)}
                                        required 
                                    />
                                    {regErrors.password_confirmation && <div className="error">{regErrors.password_confirmation}</div>}
                                </div>
                                <button className="btn-legacy" disabled={regProcessing || !otpSent} style={{ opacity: !otpSent ? 0.6 : 1 }}>
                                    {regProcessing ? 'Creating...' : 'Register & Apply'}
                                </button>
                            </form>
                        ) : (
                            <form onSubmit={handleLogin}>
                                <div className="input-group-legacy">
                                    <label>Email Address</label>
                                    <input 
                                        type="email" 
                                        placeholder="name@example.com"
                                        value={loginData.email}
                                        onChange={e => setLoginData('email', e.target.value)}
                                        required 
                                    />
                                    {loginErrors.email && <div className="error">{loginErrors.email}</div>}
                                </div>
                                <div className="input-group-legacy">
                                    <label>Password</label>
                                    <input 
                                        type="password" 
                                        placeholder="Enter your password"
                                        value={loginData.password}
                                        onChange={e => setLoginData('password', e.target.value)}
                                        required 
                                    />
                                    {loginErrors.password && <div className="error">{loginErrors.password}</div>}
                                </div>
                                <button className="btn-legacy" disabled={loginProcessing}>
                                    {loginProcessing ? 'Signing In...' : 'Sign In & Apply'}
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
