import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/client';
import KeyTag from '../components/KeyTag';
import BrandIllustration from '../components/BrandIllustration';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login(form.email, form.password);
      redirectByRole(data.role, navigate);
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <BrandIllustration className="auth-visual-illustration" />
        <div className="auth-visual-text">
          <h3>Every room, tracked like a ledger.</h3>
          <p>Applications, allocation, fees, and complaints — one live system for students, wardens, and admins.</p>
        </div>
      </div>
      <div className="auth-form-side">
        <div className="auth-card fade-in-up">
          <div className="auth-brand">
            <KeyTag tone="brass">HMS</KeyTag>
            <span className="auth-brand-text">Hostel Ledger</span>
          </div>
          <h2>Sign in</h2>
          <p className="sub">Manage rooms, fees, complaints, and visitors in one place.</p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label>Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
                placeholder="you@example.com"
              />
            </div>
            <div className="field">
              <label>Password</label>
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => update('password', e.target.value)}
                placeholder="••••••••"
              />
            </div>
            <button className="btn btn-primary btn-block" disabled={loading} type="submit">
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="auth-switch">
            New here? <Link to="/register">Create an account</Link>
          </div>

          <div className="demo-box">
            Demo admin — admin@hostel.com / password123
          </div>
        </div>
      </div>
    </div>
  );
}

export function redirectByRole(role, navigate) {
  if (role === 'ADMIN') navigate('/admin');
  else if (role === 'WARDEN') navigate('/warden');
  else navigate('/student');
}
