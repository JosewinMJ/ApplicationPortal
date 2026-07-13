import React, { useState, useEffect } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { Eye, EyeOff } from 'lucide-react';
import '../../../css/pages/lostyle.css';

export default function Login({ status, canResetPassword }: { status?: string, canResetPassword?: boolean }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const [showPassword, setShowPassword] = useState(false);
    const [captchaValue, setCaptchaValue] = useState('');
    const [userInputCaptcha, setUserInputCaptcha] = useState('');
    const [captchaError, setCaptchaError] = useState('');

    const generateCaptcha = () => {
        const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
        let code = '';
        for (let i = 0; i < 6; i++) {
            code += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        setCaptchaValue(code);
    };

    useEffect(() => {
        generateCaptcha();
    }, []);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        setCaptchaError('');

        if (userInputCaptcha.toLowerCase() !== captchaValue.toLowerCase()) {
            setCaptchaError('Invalid captcha code');
            generateCaptcha();
            setUserInputCaptcha('');
            return;
        }

        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <div className="login-page-root">
            <Head title="Log in" />
            
            <div className="login-container-legacy">
                <Link href="/" className="page-logo-legacy">
                    <img src="/NSG-Logo.png" alt="Nurses Group" />
                </Link>

                <div className="right-section-legacy">
                    <div className="login-box-legacy">
                        <h2>Welcome</h2>
                        <p className="sub-text-legacy">Sign in to your account</p>

                        {status && <div className="mb-4 font-medium text-sm text-green-600">{status}</div>}

                        <form onSubmit={submit}>
                            <div className="input-group-legacy">
                                <label>Email</label>
                                <input 
                                    type="email" 
                                    placeholder="name@example.com" 
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    required 
                                />
                                {errors.email && <div className="error">{errors.email}</div>}
                            </div>

                            <div className="input-group-legacy">
                                <label>Password</label>
                                <div className="password-wrapper-legacy">
                                    <input 
                                        type={showPassword ? 'text' : 'password'} 
                                        placeholder="Enter your password" 
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        required 
                                    />
                                    <button 
                                        type="button" 
                                        className="password-toggle-legacy"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                                {errors.password && <div className="error">{errors.password}</div>}
                            </div>

                            <div className="captcha-section-legacy">
                                <div className="captcha-display-legacy">
                                    <div className="captcha-code-wrapper-legacy">
                                        {captchaValue.split('').map((char, index) => (
                                            <span key={index} className="captcha-char-legacy">{char}</span>
                                        ))}
                                        <div className="captcha-noise-legacy"></div>
                                    </div>
                                    <button type="button" onClick={generateCaptcha} className="refresh-captcha-legacy" title="Refresh Captcha">
                                        ↻
                                    </button>
                                </div>
                                <div className="input-group-legacy">
                                    <input 
                                        type="text" 
                                        placeholder="Enter the code" 
                                        value={userInputCaptcha}
                                        onChange={(e) => setUserInputCaptcha(e.target.value)}
                                        required 
                                    />
                                </div>
                            </div>
                            {captchaError && <div className="error">{captchaError}</div>}

                            <div className="options-legacy">
                                {canResetPassword && (
                                    <Link href={route('password.request')}>Forgot password?</Link>
                                )}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                    <input 
                                        type="checkbox" 
                                        id="remember" 
                                        style={{ width: 'auto' }} 
                                        checked={data.remember}
                                        onChange={(e) => setData('remember', e.target.checked)}
                                    />
                                    <label htmlFor="remember" style={{ margin: 0, fontWeight: 400 }}>Remember me</label>
                                </div>
                            </div>

                            <button type="submit" className="btn-legacy" disabled={processing}>
                                {processing ? 'Signing In...' : 'Sign In'}
                            </button>

                            <p className="register-legacy">
                                Don't have an account? <Link href={route('register')}>Register</Link>
                            </p>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Helper to provide route() function if not globally available
function route(name: string) {
    if (name === 'login') return '/login';
    if (name === 'register') return '/register';
    if (name === 'password.request') return '/forgot-password';
    return `/${name.replace('.', '/')}`;
}
