import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import '../styles/lostyle.css';

const UserLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState('');
  const [showOtp, setShowOtp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [captchaValue, setCaptchaValue] = useState('');
  const [userInputCaptcha, setUserInputCaptcha] = useState('');
  const navigate = useNavigate();

  // Generate random alphanumeric captcha
  const generateCaptcha = () => {
    // Excluding ambiguous characters: 0, O, I, l, 1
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

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (userInputCaptcha.toLowerCase() !== captchaValue.toLowerCase()) {
      setError('Invalid captcha code');
      setLoading(false);
      generateCaptcha();
      setUserInputCaptcha('');
      return;
    }

    try {
      const res = await fetch('/ApplicaitonPortal_php/api/login.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (data.requireOTP) {
        setShowOtp(true);
      } else if (data.role) {
        saveAuthAndNavigate(data);
      } else {
        setError(data.error || 'Invalid credentials');
      }
    } catch {
      setError('Connection failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/ApplicaitonPortal_php/api/verify_login_otp.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp })
      });

      const data = await res.json();

      if (data.role) {
        saveAuthAndNavigate(data);
      } else {
        setError(data.error || 'Invalid OTP');
      }
    } catch {
      setError('Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const saveAuthAndNavigate = (data) => {
    localStorage.setItem('loggedUser', data.email);
    localStorage.setItem('userToken', data.token);
    
    if (data.role === 'admin') {
      localStorage.setItem('isAdmin', 'true');
      navigate('/admin');
    } else {
      localStorage.setItem('isAdmin', 'false');
      navigate('/dashboard');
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
            <h2>Welcome</h2>
            <p className="sub-text-legacy">
              {showOtp ? 'Verification required' : 'Sign in to Applicant Dashboard'}
            </p>

            {!showOtp ? (
              <form onSubmit={handleLogin}>
                <div className="input-group-legacy">
                  <label>Email</label>
                  <input 
                    type="email" 
                    placeholder="name@example.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required 
                  />
                </div>

                <div className="input-group-legacy">
                  <label>Password</label>
                  <div className="password-wrapper-legacy">
                    <input 
                      type={showPassword ? 'text' : 'password'} 
                      placeholder="Enter your password" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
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

                <div className="options-legacy">
                  <Link to="/forgot-password">Forgot password?</Link>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <input type="checkbox" id="remember" style={{ width: 'auto' }} />
                    <label htmlFor="remember" style={{ margin: 0, fontWeight: 400 }}>Remember me</label>
                  </div>
                </div>

                {error && <div className="error">{error}</div>}

                <button type="submit" className="btn-legacy" disabled={loading}>
                  {loading ? 'Signing In...' : 'Sign In'}
                </button>

                <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '13px', color: '#64748b' }}>
                  Don't have an account? <Link to="/register" style={{ color: '#4a7cff', fontWeight: '700', textDecoration: 'none' }}>Register here</Link>
                </div>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp}>
                <p style={{ marginBottom: '20px', color: '#666', fontSize: '13px' }}>
                  We've sent a 6-digit verification code to your email.
                </p>
                <div className="input-group-legacy">
                  <label>Verification Code</label>
                  <input 
                    type="text" 
                    placeholder="Enter 6-digit code" 
                    maxLength="6"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    required 
                    autoFocus
                  />
                </div>

                {error && <div className="error">{error}</div>}

                <button type="submit" className="btn-legacy" disabled={loading}>
                  {loading ? 'Verifying...' : 'Verify Code'}
                </button>
                
                <button 
                  type="button" 
                  onClick={() => setShowOtp(false)}
                  style={{ width: '100%', background: 'none', border: 'none', color: '#4a7cff', marginTop: '15px', cursor: 'pointer', fontSize: '13px' }}
                >
                  Back to login
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserLogin;
