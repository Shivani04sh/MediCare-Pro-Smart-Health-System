import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import GridMotion from './GridMotion';
import LightPillar from './LightPillar';

const DEMO = {
  patient: { email: 'patient@medicare.com', password: 'Patient@123' },
  doctor:  { email: 'rajesh@medicare.com',  password: 'Doctor@123'  },
  admin:   { email: 'admin@medicare.com',   password: 'Admin@123'   },
};

export default function LoginPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab]       = useState('login');
  const [role, setRole]     = useState('patient');
  const [loading, setLoading] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [form, setForm]     = useState({ name:'', email:'', password:'', confirmPassword:'', phone:'', specialization:'', licenseNumber:'', gender:'male' });

  const upd = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const fillDemo = () => { setForm(p => ({ ...p, ...DEMO[role], name: role === 'patient' ? 'Arjun Kumar' : role === 'doctor' ? 'Dr. Rajesh Sharma' : 'Admin User' })); };

  const gridImages = [
    '/images/auth-grid-1.png',
    '/images/auth-grid-2.png',
    '/images/auth-grid-3.png',
    '/images/auth-grid-4.png',
    '/images/auth-grid-5.png',
    '/images/auth-grid-6.png'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (tab === 'register' && form.password !== form.confirmPassword) { toast.error('Passwords do not match'); return; }
    setLoading(true);
    try {
      if (tab === 'login') {
        const data = await login(form.email, form.password);
        toast.success(`Welcome back, ${data.user.name}!`);
        navigate(`/${data.user.role}`);
      } else {
        const data = await register({ ...form, role });
        toast.success(`Account created! Welcome, ${data.user.name}!`);
        navigate(`/${data.user.role}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally { setLoading(false); }
  };

  return (
    <div className={`auth-page ${panelOpen ? 'panel-open' : ''}`}>
      <div className="auth-bg">
        <GridMotion items={gridImages} gradientColor="rgba(255,255,255,0.08)" />
      </div>

      <div className="auth-overlay" onClick={() => setPanelOpen(false)} />

      {/* LEFT PANEL */}
      <div className="auth-left">
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 40 }}>
            <div style={{ width: 48, height: 48, background: 'rgba(255,255,255,0.2)', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>🏥</div>
            <div>
              <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', fontWeight: 700, color: 'white' }}>MediCare <span style={{ opacity: 0.85 }}>Pro</span></div>
              <div style={{ fontSize: '0.65rem', opacity: 0.75, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Smart Health System</div>
            </div>
          </div>

          <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2.6rem', fontWeight: 700, color: 'white', lineHeight: 1.15, marginBottom: 16 }}>
            Your Health,<br />Digitally<br />Transformed.
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.82)', fontSize: '0.95rem', lineHeight: 1.7, maxWidth: 340 }}>
            Predict diseases with AI, book appointments instantly, manage your complete health journey — all in one place.
          </p>

          <button type="button" className="btn btn-primary auth-start" onClick={() => setPanelOpen(true)}>
            Get Started
          </button>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 28, maxWidth: 340 }}>
            {[['🔬', 'AI Symptom Analysis', 'Predict conditions instantly'],['📅', 'Online Appointments', 'Book in under 60 seconds'],['🧪', 'Lab Reports', 'Digital results & tracking'],['💊', 'Pharmacy', 'Order medicines online']].map(([icon, title, sub]) => (
              <div key={title} style={{ background: 'rgba(255,255,255,0.12)', borderRadius: 12, padding: '14px 16px', border: '1px solid rgba(255,255,255,0.2)' }}>
                <div style={{ fontSize: 20, marginBottom: 5 }}>{icon}</div>
                <div style={{ fontWeight: 700, fontSize: '0.82rem', color: 'white', marginBottom: 2 }}>{title}</div>
                <div style={{ fontSize: '0.68rem', opacity: 0.72 }}>{sub}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 1, fontSize: '0.72rem', color: 'rgba(255,255,255,0.6)' }}>
          © 2025 MediCare Pro. All rights reserved.
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className={`auth-right ${panelOpen ? 'open' : ''}`}>
        <div className="auth-box">
          <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.9rem', fontWeight: 700, color: 'var(--slate-900)', marginBottom: 4 }}>
            {tab === 'login' ? 'Welcome Back' : 'Create Account'}
          </h3>
          <p style={{ color: 'var(--slate-500)', fontSize: '0.875rem', marginBottom: 24 }}>
            {tab === 'login' ? 'Sign in to your MediCare account' : 'Join MediCare Pro today'}
          </p>

          {/* Tab */}
          <div className="auth-tabs">
            <div className={`auth-tab ${tab === 'login' ? 'active' : ''}`} onClick={() => setTab('login')}>Sign In</div>
            <div className={`auth-tab ${tab === 'register' ? 'active' : ''}`} onClick={() => setTab('register')}>Register</div>
          </div>

          {/* Role Selection */}
          <div className="role-btns">
            {[['patient', '👤', 'Patient'], ['doctor', '👨‍⚕️', 'Doctor'], ['admin', '🛡️', 'Admin']].map(([r, icon, label]) => (
              <div key={r} className={`role-btn ${role === r ? 'active' : ''}`} onClick={() => setRole(r)}>
                <div className="rb-icon">{icon}</div>
                <div className="rb-label">{label}</div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            {tab === 'register' && (
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-control" placeholder="Enter your full name" value={form.name} onChange={e => upd('name', e.target.value)} required />
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" className="form-control" placeholder={`Enter ${role} email`} value={form.email} onChange={e => upd('email', e.target.value)} required />
            </div>

            {tab === 'register' && (
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input className="form-control" placeholder="+91 XXXXX XXXXX" value={form.phone} onChange={e => upd('phone', e.target.value)} />
              </div>
            )}

            {tab === 'register' && role === 'doctor' && (
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Specialization</label>
                  <select className="form-control" value={form.specialization} onChange={e => upd('specialization', e.target.value)}>
                    <option value="">Select</option>
                    {['Cardiology','Neurology','Dermatology','Orthopedics','Pediatrics','Gynecology','General Medicine','ENT','Ophthalmology','Psychiatry'].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">License No.</label>
                  <input className="form-control" placeholder="LIC-XXXXX" value={form.licenseNumber} onChange={e => upd('licenseNumber', e.target.value)} />
                </div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Password</label>
              <input type="password" className="form-control" placeholder="••••••••" value={form.password} onChange={e => upd('password', e.target.value)} required />
            </div>

            {tab === 'register' && (
              <div className="form-group">
                <label className="form-label">Confirm Password</label>
                <input type="password" className="form-control" placeholder="••••••••" value={form.confirmPassword} onChange={e => upd('confirmPassword', e.target.value)} required />
              </div>
            )}

            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '13px', fontSize: '0.95rem', marginBottom: 12 }} disabled={loading}>
              {loading ? '⏳ Please wait…' : tab === 'login' ? '🔐 Sign In' : '✅ Create Account'}
            </button>

            <button type="button" className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center', fontSize: '0.82rem' }} onClick={fillDemo}>
              🎭 Fill Demo Credentials ({role})
            </button>
          </form>

          <div style={{ marginTop: 20, padding: 14, background: 'var(--indigo-50)', border: '1px solid var(--indigo-100)', borderRadius: 10, fontSize: '0.72rem', color: 'var(--slate-600)', lineHeight: 1.6 }}>
            <strong>Demo Accounts:</strong><br />
            👤 Patient: patient@medicare.com / Patient@123<br />
            👨‍⚕️ Doctor: rajesh@medicare.com / Doctor@123<br />
            🛡️ Admin: admin@medicare.com / Admin@123
          </div>
        </div>
      </div>
    </div>
  );
}
