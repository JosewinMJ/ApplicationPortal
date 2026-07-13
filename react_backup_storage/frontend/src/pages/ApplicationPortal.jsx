import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Upload, Send } from 'lucide-react';
import '../styles/base.css';

const ApplicationPortal = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    workplace: '',
    role: '',
    experience: '',
    cvData: null,
    cvName: ''
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const navigate = useNavigate();

  const autoFillProfile = useCallback(async (email) => {
    try {
      const res = await fetch(`/ApplicaitonPortal_php/api/get_dashboard.php?email=${encodeURIComponent(email)}`);
      if (!res.ok) return;
      const data = await res.json();
      const user = data.user;
      
      if (user) {
        setFormData(prev => ({
          ...prev,
          email: email,
          name: user.full_name || '',
          phone: user.phone || '',
          address: user.address || ''
        }));
      }
    } catch (err) {
      console.error('Auto-fill error:', err);
    }
  }, []);

  useEffect(() => {
    const loggedEmail = localStorage.getItem('loggedUser');
    if (!loggedEmail) {
      navigate('/user-login');
      return;
    }
    const init = async () => {
      await autoFillProfile(loggedEmail);
    };
    init();
  }, [navigate, autoFillProfile]);

  const validate = () => {
    let newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    else if (!/^[A-Za-z\s]+$/.test(formData.name)) newErrors.name = 'Name must contain only alphabets';

    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/@/.test(formData.email)) newErrors.email = 'Invalid email address';

    if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
    if (!formData.address.trim()) newErrors.address = 'Location is required';
    if (!formData.workplace) newErrors.workplace = 'Please select a preferred location';
    if (!formData.role) newErrors.role = 'Please select a category';
    if (!formData.experience.trim()) newErrors.experience = 'Message is required';
    else if (formData.experience.length > 500) newErrors.experience = 'Max 500 characters';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert('File too large. Max 2MB.');
      return;
    }
    if (file.type !== 'application/pdf') {
      alert('Only PDF files are allowed.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      setFormData(prev => ({
        ...prev,
        cvName: file.name,
        cvData: e.target.result
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    const payload = {
      ...formData,
      status: 'Pending',
      nationality: 'N/A',
      degree: 'N/A',
      university: 'N/A',
      country: 'N/A',
      specialty: 'N/A',
      shift: 'N/A',
      availability: 'N/A',
      documents: formData.cvData ? { cv: { name: formData.cvName, data: formData.cvData } } : {}
    };

    try {
      const res = await fetch('/ApplicaitonPortal_php/api/submit.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setSubmitted(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        const errData = await res.json();
        alert(errData.error || 'Submission failed');
      }
    } catch {
      alert('Error submitting application.');
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/dashboard');
    }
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
            <Link to="/dashboard" className="btn-submit-theme" style={{ textDecoration: 'none' }}>Go to Dashboard</Link>
            <Link to="/" className="btn-secondary-nav" style={{ textDecoration: 'none' }}>Back to Home</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: 'linear-gradient(180deg, #eef4ff 0%, #f8fbff 100%)', minHeight: '100vh' }}>
      <div className="app-wrapper">
        <header className="app-header" style={{ borderBottom: '1px solid rgba(74, 124, 255, 0.1)', paddingBottom: '15px', marginBottom: '10px' }}>
          <button onClick={goBack} className="back-link" style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '8px 12px', borderRadius: '8px' }}>
            <ArrowLeft size={18} /> <span>Back</span>
          </button>
          <div className="header-logo">
            <img src="/NSG-Logo.png" alt="Logo" style={{ height: '55px' }} />
          </div>
          <div style={{ width: '80px' }}></div> {/* Spacer to keep logo centered */}
        </header>

        <div className="form-container">
          <div className="form-title-area">
            <h1>Job Application Form</h1>
            <p className="form-subtitle">Please fill in your details below to apply.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid-2">
              <InputField 
                label="Full Name" 
                value={formData.name} 
                onChange={(v) => setFormData({...formData, name: v})} 
                error={errors.name}
                placeholder="Enter your full name"
              />
              <InputField 
                label="Email Address" 
                value={formData.email} 
                onChange={(v) => setFormData({...formData, email: v})} 
                error={errors.email}
                placeholder="Enter your email address"
              />
              <InputField 
                label="Phone Number" 
                value={formData.phone} 
                onChange={(v) => setFormData({...formData, phone: v})} 
                error={errors.phone}
                placeholder="Enter your phone number"
              />
              <InputField 
                label="Current Location" 
                value={formData.address} 
                onChange={(v) => setFormData({...formData, address: v})} 
                error={errors.address}
                placeholder="e.g. London, UK"
              />
              
              <div className="field">
                <label>Preferred Work Location</label>
                <select 
                  value={formData.workplace} 
                  onChange={(e) => setFormData({...formData, workplace: e.target.value})}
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
                  value={formData.role} 
                  onChange={(e) => setFormData({...formData, role: e.target.value})}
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
                    style={{ opacity: 0, position: 'absolute', inset: 0, cursor: 'pointer' }} 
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
                    <div>{formData.cvName || 'Click to upload PDF (Max 2MB)'}</div>
                  </div>
                </div>
              </div>

              <div className="field full-width">
                <label>Experience / Message</label>
                <textarea 
                  rows="5" 
                  value={formData.experience} 
                  onChange={(e) => setFormData({...formData, experience: e.target.value})}
                  placeholder="Briefly describe your experience..."
                  className={errors.experience ? 'input-error' : ''}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
                  <span className="err">{errors.experience}</span>
                  <span style={{ fontSize: '11px', color: '#94a3b8', marginLeft: 'auto' }}>
                    {formData.experience.length} / 500
                  </span>
                </div>
              </div>
            </div>

            <div className="form-nav">
              <button type="submit" className="btn-submit-theme" disabled={loading} style={{ width: '100%', justifyContent: 'center' }}>
                {loading ? 'Submitting...' : <><Send size={18} style={{ marginRight: '8px' }} /> Submit Application</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

const InputField = ({ label, value, onChange, error, placeholder, readOnly = false }) => (
  <div className="field">
    <label>{label}</label>
    <input 
      type="text" 
      value={value} 
      onChange={(e) => onChange && onChange(e.target.value)} 
      placeholder={placeholder}
      readOnly={readOnly}
      className={error ? 'input-error' : ''}
      style={readOnly ? { background: '#f1f5f9', cursor: 'not-allowed' } : {}}
    />
    {error && <span className="err">{error}</span>}
  </div>
);

export default ApplicationPortal;
