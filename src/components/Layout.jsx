import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, DoorOpen, Wallet, MessageSquareWarning,
  KeyRound, ShieldCheck, Users, Building2, BarChart3, LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import KeyTag from './KeyTag';

const NAV_BY_ROLE = {
  STUDENT: {
    group: 'Student',
    links: [
      { to: '/student', label: 'Overview', end: true, icon: LayoutDashboard },
      { to: '/student/apply-hostel', label: 'Apply Hostel', icon: DoorOpen },
      { to: '/student/pay-fees', label: 'Pay Fees', icon: Wallet },
      { to: '/student/raise-complaint', label: 'Raise Complaint', icon: MessageSquareWarning },
    ],
  },
  WARDEN: {
    group: 'Warden',
    links: [
      { to: '/warden', label: 'Overview', end: true, icon: LayoutDashboard },
      { to: '/warden/allocate-rooms', label: 'Allocate Rooms', icon: KeyRound },
      { to: '/warden/complaints', label: 'View Complaints', icon: MessageSquareWarning },
      { to: '/warden/visitor-entry', label: 'Visitor Entry', icon: Users },
    ],
  },
  ADMIN: {
    group: 'Admin',
    links: [
      { to: '/admin', label: 'Overview', end: true, icon: LayoutDashboard },
      { to: '/admin/hostel-management', label: 'Hostel Management', icon: Building2 },
      { to: '/admin/student-reports', label: 'Student Reports', icon: BarChart3 },
      { to: '/admin/fee-reports', label: 'Fee Reports', icon: BarChart3 },
    ],
  },
};

export default function Layout({ children, title, subtitle, eyebrow }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const nav = NAV_BY_ROLE[user?.role] || NAV_BY_ROLE.STUDENT;

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <KeyTag tone="brass">HMS</KeyTag>
          <div className="sidebar-brand-text">
            Hostel Ledger
            <small>Management System</small>
          </div>
        </div>

        <div className="nav-group-label">{nav.group}</div>
        {nav.links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}
          >
            <link.icon size={16} />
            {link.label}
          </NavLink>
        ))}

        <div className="sidebar-footer">
          <div className="sidebar-user">
            {user?.name}
            <span className="role-pill">{user?.role}</span>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={14} style={{ marginRight: 6, verticalAlign: -2 }} />
            Sign out
          </button>
        </div>
      </aside>

      <div className="main-area">
        <div className="topbar">
          {eyebrow && <div className="topbar-eyebrow">{eyebrow}</div>}
          <h1>{title}</h1>
          {subtitle && <p className="sub">{subtitle}</p>}
        </div>
        <div className="content">{children}</div>
      </div>
    </div>
  );
}
