import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';

import StudentDashboard from './pages/student/StudentDashboard';
import ApplyHostel from './pages/student/ApplyHostel';
import PayFees from './pages/student/PayFees';
import RaiseComplaint from './pages/student/RaiseComplaint';

import WardenDashboard from './pages/warden/WardenDashboard';
import AllocateRooms from './pages/warden/AllocateRooms';
import ViewComplaints from './pages/warden/ViewComplaints';
import VisitorEntry from './pages/warden/VisitorEntry';

import AdminDashboard from './pages/admin/AdminDashboard';
import HostelManagement from './pages/admin/HostelManagement';
import StudentReports from './pages/admin/StudentReports';
import FeeReports from './pages/admin/FeeReports';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/student" element={<ProtectedRoute roles={['STUDENT']}><StudentDashboard /></ProtectedRoute>} />
      <Route path="/student/apply-hostel" element={<ProtectedRoute roles={['STUDENT']}><ApplyHostel /></ProtectedRoute>} />
      <Route path="/student/pay-fees" element={<ProtectedRoute roles={['STUDENT']}><PayFees /></ProtectedRoute>} />
      <Route path="/student/raise-complaint" element={<ProtectedRoute roles={['STUDENT']}><RaiseComplaint /></ProtectedRoute>} />

      <Route path="/warden" element={<ProtectedRoute roles={['WARDEN', 'ADMIN']}><WardenDashboard /></ProtectedRoute>} />
      <Route path="/warden/allocate-rooms" element={<ProtectedRoute roles={['WARDEN', 'ADMIN']}><AllocateRooms /></ProtectedRoute>} />
      <Route path="/warden/complaints" element={<ProtectedRoute roles={['WARDEN', 'ADMIN']}><ViewComplaints /></ProtectedRoute>} />
      <Route path="/warden/visitor-entry" element={<ProtectedRoute roles={['WARDEN', 'ADMIN']}><VisitorEntry /></ProtectedRoute>} />

      <Route path="/admin" element={<ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/hostel-management" element={<ProtectedRoute roles={['ADMIN']}><HostelManagement /></ProtectedRoute>} />
      <Route path="/admin/student-reports" element={<ProtectedRoute roles={['ADMIN']}><StudentReports /></ProtectedRoute>} />
      <Route path="/admin/fee-reports" element={<ProtectedRoute roles={['ADMIN']}><FeeReports /></ProtectedRoute>} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
