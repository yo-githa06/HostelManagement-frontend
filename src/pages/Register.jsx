import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/client';
import KeyTag from '../components/KeyTag';
import BrandIllustration from '../components/BrandIllustration';
import { redirectByRole } from './Login';

const initialForm = {
  name: '', email: '', password: '', phone: '',
  rollNumber: '', course: '', year: '',
  guardianName: '', guardianPhone: '', address: '',
};

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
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
      const payload = {
        ...form,
        year: form.year ? Number(form.year) : null,
        role: 'STUDENT',
      };
      const data = await register(payload);
      redirectByRole(data.role, navigate);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not create account. Please check your details.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <BrandIllustration className="auth-visual-illustration" />
        <div className="auth-visual-text">
          <h3>Get a room without the paperwork.</h3>
          <p>Register once, apply for a hostel, and track approval in real time.</p>
        </div>
      </div>
      <div className="auth-form-side">
        <div className="auth-card fade-in-up" style={{ maxWidth: 480 }}>
          <div className="auth-brand">
            <KeyTag tone="brass">HMS</KeyTag>
            <span className="auth-brand-text">Hostel Ledger</span>
          </div>
          <h2>Create your student account</h2>
          <p className="sub">Register once, then apply for a hostel from your dashboard.</p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="field-row">
              <div className="field">
                <label>Full name</label>
                <input required value={form.name} onChange={(e) => update('name', e.target.value)} />
              </div>
              <div className="field">
                <label>Phone</label>
                <input value={form.phone} onChange={(e) => update('phone', e.target.value)} />
              </div>
            </div>

            <div className="field">
              <label>Email</label>
              <input type="email" required value={form.email} onChange={(e) => update('email', e.target.value)} />
            </div>

            <div className="field">
              <label>Password</label>
              <input type="password" required minLength={6} value={form.password} onChange={(e) => update('password', e.target.value)} />
            </div>

            <div className="field-row">
              <div className="field">
                <label>Roll number</label>
                <input value={form.rollNumber} onChange={(e) => update('rollNumber', e.target.value)} />
              </div>
              <div className="field">
                <label>Year</label>
                <input type="number" min="1" max="6" value={form.year} onChange={(e) => update('year', e.target.value)} />
              </div>
            </div>

            <div className="field">
              <label>Course</label>
              <input value={form.course} onChange={(e) => update('course', e.target.value)} placeholder="B.Tech CSE" />
            </div>

            <div className="field-row">
              <div className="field">
                <label>Guardian name</label>
                <input value={form.guardianName} onChange={(e) => update('guardianName', e.target.value)} />
              </div>
              <div className="field">
                <label>Guardian phone</label>
                <input value={form.guardianPhone} onChange={(e) => update('guardianPhone', e.target.value)} />
              </div>
            </div>

            <div className="field">
              <label>Address</label>
              <textarea value={form.address} onChange={(e) => update('address', e.target.value)} />
            </div>

            <button className="btn btn-primary btn-block" disabled={loading} type="submit">
              {loading ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <div className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
