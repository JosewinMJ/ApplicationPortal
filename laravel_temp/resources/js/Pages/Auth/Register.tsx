import React from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import axios from 'axios';
import '../../../css/pages/lostyle.css';

export default function Register() {
    const { app_url }: any = usePage().props;
    const asset = (path: string) => {
        const cleanPath = path.startsWith('/') ? path.substring(1) : path;
        return app_url ? `${app_url}/${cleanPath}` : `/${cleanPath}`;
    };

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        otp: '',
    });

    React.useEffect(() => {
        if (Object.keys(errors).length > 0) {
            const firstError = Object.values(errors)[0];
            alert(`Registration Error: ${firstError}`);
        }
    }, [errors]);

    const [otpSent, setOtpSent] = React.useState(false);
    const [sendingOtp, setSendingOtp] = React.useState(false);
    const [otpMessage, setOtpMessage] = React.useState('');

    const sendOtp = () => {
        if (!data.email) {
            alert('Please enter your email address first.');
            return;
        }
        setSendingOtp(true);
        setOtpMessage('');
        
        axios.post('/ApplicaitonPortal_php/laravel_temp/public/register/otp', { email: data.email })
            .then((res: any) => {
                setOtpSent(true);
                setOtpMessage(res.data.message);
            })
            .catch((err: any) => {
                alert(err.response?.data?.message || 'Failed to send OTP.');
            })
            .finally(() => setSendingOtp(false));
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!otpSent) {
            alert('Please verify your email with an OTP first.');
            return;
        }

        post('/ApplicaitonPortal_php/laravel_temp/public/register', {
            onFinish: () => reset('password', 'password_confirmation', 'otp'),
        });
    };

    return (
        <div className="login-page-root">
            <Head title="Register" />
            
            <div className="login-container-legacy">
                <Link href="/ApplicaitonPortal_php/laravel_temp/public" className="page-logo-legacy">
                    <img src={asset('/NSG-Logo.png')} alt="Nurses Group" />
                </Link>

                <div className="right-section-legacy">
                    <div className="login-box-legacy">
                        <h2>Create Account</h2>
                        <p className="sub-text-legacy">Start your application journey</p>

                        <form onSubmit={submit}>
                            <div className="input-group-legacy">
                                <label>Full Name</label>
                                <input 
                                    type="text" 
                                    placeholder="Enter your name" 
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    required 
                                />
                                {errors.name && <div className="error">{errors.name}</div>}
                            </div>

                            <div className="input-group-legacy">
                                <label>Email Address</label>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <input 
                                        type="email" 
                                        placeholder="name@example.com" 
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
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
                                {errors.email && <div className="error">{errors.email}</div>}
                            </div>

                            {otpSent && (
                                <div className="input-group-legacy">
                                    <label>Email Verification Code (OTP)</label>
                                    <input 
                                        type="text" 
                                        placeholder="Enter 6-digit code" 
                                        value={data.otp}
                                        onChange={(e) => setData('otp', e.target.value)}
                                        required 
                                        maxLength={6}
                                    />
                                    {errors.otp && <div className="error">{errors.otp}</div>}
                                </div>
                            )}

                            <div className="input-group-legacy">
                                <label>Password</label>
                                <input 
                                    type="password" 
                                    placeholder="Create a password" 
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    required 
                                />
                                {errors.password && <div className="error">{errors.password}</div>}
                            </div>

                            <div className="input-group-legacy">
                                <label>Confirm Password</label>
                                <input 
                                    type="password" 
                                    placeholder="Repeat your password" 
                                    value={data.password_confirmation}
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    required 
                                />
                                {errors.password_confirmation && <div className="error">{errors.password_confirmation}</div>}
                            </div>

                            <button type="submit" className="btn-legacy" disabled={processing || !otpSent} style={{ marginTop: '20px', opacity: !otpSent ? 0.6 : 1 }}>
                                {processing ? 'Creating Account...' : 'Register'}
                            </button>

                            <p className="register-legacy">
                                Already have an account? <Link href="/ApplicaitonPortal_php/laravel_temp/public/login">Sign In</Link>
                            </p>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
