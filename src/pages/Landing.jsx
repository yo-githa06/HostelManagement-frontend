import { Link, Navigate } from 'react-router-dom';
import {
  KeyRound, ClipboardList, MessageSquareWarning, Wallet,
  DoorOpen, ShieldCheck, BarChart3, Users, ArrowRight, Building2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import KeyTag from '../components/KeyTag';
import BrandIllustration from '../components/BrandIllustration';

const MODULES = [
  {
    group: 'Student', tone: 'brass', icon: ClipboardList,
    items: [
      { icon: DoorOpen, label: 'Apply Hostel', desc: 'Request a hostel and preferred room type in a few clicks.' },
      { icon: Wallet, label: 'Pay Fees', desc: 'See what\'s due and settle hostel fees instantly.' },
      { icon: MessageSquareWarning, label: 'Raise Complaint', desc: 'Report maintenance or service issues and track resolution.' },
    ],
  },
  {
    group: 'Warden', tone: 'sage', icon: ShieldCheck,
    items: [
      { icon: KeyRound, label: 'Allocate Rooms', desc: 'Review applications and assign the exact room.' },
      { icon: MessageSquareWarning, label: 'View Complaints', desc: 'Triage and resolve issues raised by residents.' },
      { icon: Users, label: 'Visitor Entry', desc: 'Log visitor check-ins and check-outs in real time.' },
    ],
  },
  {
    group: 'Admin', tone: 'ink', icon: Building2,
    items: [
      { icon: Building2, label: 'Hostel Management', desc: 'Configure hostels, rooms, and capacity.' },
      { icon: BarChart3, label: 'Student Reports', desc: 'Occupancy and enrollment insight across hostels.' },
      { icon: BarChart3, label: 'Fee Reports', desc: 'Real-time collection, pending, and overdue totals.' },
    ],
  },
];

export default function Landing() {
  const { isAuthenticated, user } = useAuth();

  if (isAuthenticated) {
    const target = user?.role === 'ADMIN' ? '/admin' : user?.role === 'WARDEN' ? '/warden' : '/student';
    return <Navigate to={target} replace />;
  }

  return (
    <div className="landing">
      <nav className="landing-nav">
        <div className="landing-nav-brand">
          <KeyTag tone="brass">HMS</KeyTag>
          <span>Hostel Ledger</span>
        </div>
        <div className="landing-nav-actions">
          <Link to="/login" className="btn btn-ghost btn-sm">Sign in</Link>
          <Link to="/register" className="btn btn-primary btn-sm">Get started</Link>
        </div>
      </nav>

      <header className="hero">
        <div className="hero-copy fade-in-up">
          <div className="hero-eyebrow">Full-stack hostel operations</div>
          <h1>One ledger for every room, fee, and complaint.</h1>
          <p className="hero-sub">
            Hostel Ledger brings students, wardens, and admins onto a single
            live system — applications, allocation, payments, and support,
            all tracked from first request to final receipt.
          </p>
          <div className="hero-actions">
            <Link to="/register" className="btn btn-primary btn-lg">
              Create an account <ArrowRight size={16} />
            </Link>
            <Link to="/login" className="btn btn-ghost btn-lg">Sign in</Link>
          </div>
          <div className="hero-trust">
            <KeyTag tone="sage">Live JWT auth</KeyTag>
            <KeyTag tone="brass">Role-based access</KeyTag>
            <KeyTag>MySQL-backed</KeyTag>
          </div>
        </div>
        <div className="hero-art fade-in-up" style={{ animationDelay: '0.1s' }}>
          <BrandIllustration className="hero-illustration" />
        </div>
      </header>

      <section className="stats-strip fade-in-up">
        <div><div className="stats-num">3</div><div className="stats-label">Role dashboards</div></div>
        <div><div className="stats-num">20+</div><div className="stats-label">API endpoints</div></div>
        <div><div className="stats-num">100%</div><div className="stats-label">Live data, no mocks</div></div>
        <div><div className="stats-num">24/7</div><div className="stats-label">Visitor & complaint log</div></div>
      </section>

      <section className="modules-section">
        <div className="section-header" style={{ justifyContent: 'center', flexDirection: 'column', textAlign: 'center' }}>
          <div className="topbar-eyebrow">Everything, role-scoped</div>
          <h2>Built around three real workflows</h2>
          <p className="sub" style={{ maxWidth: 560 }}>Each role sees exactly what it needs — nothing borrowed from a generic admin template.</p>
        </div>

        <div className="modules-grid">
          {MODULES.map((m, i) => (
            <div className="module-card fade-in-up" style={{ animationDelay: `${i * 0.08}s` }} key={m.group}>
              <div className={`module-card-head tone-${m.tone}`}>
                <m.icon size={22} />
                <span>{m.group}</span>
              </div>
              <ul>
                {m.items.map((it) => (
                  <li key={it.label}>
                    <it.icon size={17} className="module-item-icon" />
                    <div>
                      <div className="module-item-title">{it.label}</div>
                      <div className="module-item-desc">{it.desc}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="cta-band fade-in-up">
        <div>
          <h2 style={{ color: '#fff', marginBottom: 6 }}>Ready to see it live?</h2>
          <p style={{ color: 'rgba(255,255,255,0.7)', margin: 0 }}>Sign in with the demo admin, or register as a student to try the full flow.</p>
        </div>
        <Link to="/register" className="btn btn-primary btn-lg">Get started <ArrowRight size={16} /></Link>
      </section>

      <footer className="landing-footer">
        <span>Hostel Ledger — built with React, Spring Boot &amp; MySQL</span>
      </footer>
    </div>
  );
}
