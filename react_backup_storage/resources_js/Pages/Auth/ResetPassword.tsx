import React from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Lock, ShieldCheck } from 'lucide-react';
import '../../../css/pages/lostyle.css';

export default function ResetPassword({ token, email }: { token: string; email: string }) {
    const { app_url }: any = usePage().props;
    const asset = (path: string) => {
        const cleanPath = path.startsWith('/') ? path.substring(1) : path;
        return app_url ? `${app_url}/${cleanPath}` : `/${cleanPath}`;
    };

    const { data, setData, post, processing, errors, reset } = useForm({
        token: token,
        email: email,
        password: '',
        password_confirmation: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('password.store'), {
            onFinish: () => reset('password', 'password_confirmation'),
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
                            <ShieldCheck size={48} color="#2563eb" style={{ margin: '0 auto 16px' }} />
                            <h2>Reset Password</h2>
                            <p className="sub-text-legacy">Secure your account with a new password.</p>
                        </div>

                        <form onSubmit={submit}>
                            <div className="input-group-legacy">
                                <label htmlFor="email">Email Address</label>
                                <input
                                    id="email"
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    required
                                    readOnly
                                    style={{ background: '#f1f5f9', cursor: 'not-allowed' }}
                                />
                                {errors.email && <div className="error" style={{ background: 'none', color: '#ef4444', textAlign: 'left', padding: '4px 0' }}>{errors.email}</div>}
                            </div>

                            <div className="input-group-legacy">
                                <label htmlFor="password">New Password</label>
                                <input
                                    id="password"
                                    type="password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    required
                                    autoFocus
                                />
                                {errors.password && <div className="error" style={{ background: 'none', color: '#ef4444', textAlign: 'left', padding: '4px 0' }}>{errors.password}</div>}
                            </div>

                            <div className="input-group-legacy">
                                <label htmlFor="password_confirmation">Confirm New Password</label>
                                <input
                                    id="password_confirmation"
                                    type="password"
                                    value={data.password_confirmation}
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    required
                                />
                                {errors.password_confirmation && <div className="error" style={{ background: 'none', color: '#ef4444', textAlign: 'left', padding: '4px 0' }}>{errors.password_confirmation}</div>}
                            </div>

                            <button className="btn-legacy" disabled={processing} style={{ marginTop: '10px' }}>
                                {processing ? 'Updating...' : 'Reset Password'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
