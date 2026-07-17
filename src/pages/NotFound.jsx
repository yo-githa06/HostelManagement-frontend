import { Link } from 'react-router-dom';
import KeyTag from '../components/KeyTag';

export default function NotFound() {
  return (
    <div className="auth-page">
      <div className="auth-card" style={{ textAlign: 'center' }}>
        <KeyTag tone="rust">404</KeyTag>
        <h2 style={{ marginTop: 16 }}>Page not found</h2>
        <p className="sub">The room you're looking for doesn't exist.</p>
        <Link to="/" className="btn btn-primary">Back to dashboard</Link>
      </div>
    </div>
  );
}
