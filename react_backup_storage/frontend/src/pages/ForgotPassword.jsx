import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Lock, Mail, Key } from 'lucide-react';
import '../styles/lostyle.css';

const ForgotPassword = () => {
  const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: Reset
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/ApplicaitonPortal_php/api/forgot_password_send_otp.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (res.ok) {
        setStep(2);
      } else {
        setError(data.error || 'Failed to send OTP');
      }
    } catch (err) {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/ApplicaitonPortal_php/api/forgot_password_verify_otp.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp })
      });
      const data = await res.json();
      if (res.ok) {
        setStep(3);
      } else {
        setError(data.error || 'Invalid or expired OTP');
      }
    } catch (err) {
      setError('Verification error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/ApplicaitonPortal_php/api/reset_password.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, password: newPassword })
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess('Password reset successfully!');
        setTimeout(() => navigate('/login'), 3000);
      } else {
        setError(data.error || 'Reset failed');
      }
    } catch (err) {
      setError('Reset error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page-root">
      <div className="login-container-legacy">
        <Link to="/" className="page-logo-legacy">
          <img src="/NSG-Logo.png" alt="Nurses Group" />
        </Link>

        <div className="right-section-legacy">
          <div className="login-box-legacy">
            <Link to="/login" className="back-link" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', textDecoration: 'none', fontSize: '13px', marginBottom: '24px' }}>
              <ArrowLeft size={16} /> Back to Login
            </Link>

            <h2>{step === 3 ? 'Reset Password' : 'Forgot Password?'}</h2>
            <p className="sub-text-legacy" style={{ marginBottom: '32px' }}>
              {step === 1 && "Enter your email to receive a verification code."}
              {step === 2 && `Enter the code sent to ${email}`}
              {step === 3 && "Create a new strong password for your account."}
            </p>

            {success ? (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <CheckCircle size={60} color="#10b981" style={{ margin: '0 auto 20px' }} />
                <p style={{ fontWeight: '600', color: '#1e293b' }}>{success}</p>
                <p style={{ fontSize: '14px', color: '#64748b', marginTop: '10px' }}>Redirecting to login...</p>
              </div>
            ) : (
              <form onSubmit={step === 1 ? handleSendOtp : (step === 2 ? handleVerifyOtp : handleResetPassword)}>
                {step === 1 && (
                  <div className="input-group-legacy">
                    <label>Email Address</label>
                    <div style={{ position: 'relative' }}>
                      <input 
                        type="email" 
                        placeholder="your@email.com" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required 
                      />
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="input-group-legacy">
                    <label>Verification Code</label>
                    <input 
                      type="text" 
                      placeholder="6-digit code" 
                      maxLength="6"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      required 
                    />
                  </div>
                )}

                {step === 3 && (
                  <>
                    <div className="input-group-legacy">
                      <label>New Password</label>
                      <input 
                        type="password" 
                        placeholder="Min 8 characters" 
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required 
                      />
                    </div>
                    <div className="input-group-legacy">
                      <label>Confirm Password</label>
                      <input 
                        type="password" 
                        placeholder="Repeat password" 
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required 
                      />
                    </div>
                  </>
                )}

                {error && <div className="error" style={{ marginBottom: '20px' }}>{error}</div>}

                <button type="submit" className="btn-legacy" disabled={loading}>
                  {loading ? 'Processing...' : (step === 1 ? 'Send Code' : (step === 2 ? 'Verify Code' : 'Update Password'))}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
