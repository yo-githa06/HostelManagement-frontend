import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import KeyTag from '../../components/KeyTag';
import client, { getErrorMessage } from '../../api/client';

export default function AdminDashboard() {
  const [studentReport, setStudentReport] = useState(null);
  const [feeReport, setFeeReport] = useState(null);
  const [hostels, setHostels] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [srRes, frRes, hostelsRes] = await Promise.all([
          client.get('/reports/students'),
          client.get('/reports/fees'),
          client.get('/hostels'),
        ]);
        setStudentReport(srRes.data);
        setFeeReport(frRes.data);
        setHostels(hostelsRes.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <Layout eyebrow="Admin" title="Administration overview" subtitle="A snapshot of occupancy, fees, and hostels across the system.">
      {error && <div className="alert alert-error">{error}</div>}
      {loading ? (
        <div className="loading-row">Loading…</div>
      ) : (
        <>
          <div className="grid grid-4">
            <div className="stat-card">
              <div className="stat-label">Total students</div>
              <div className="stat-value">{studentReport?.totalStudents ?? 0}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Allocated</div>
              <div className="stat-value sage">{studentReport?.allocatedStudents ?? 0}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Pending applications</div>
              <div className="stat-value rust">{studentReport?.pendingApplications ?? 0}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Fees collected</div>
              <div className="stat-value sage" style={{ fontSize: 22 }}>
                ₹{Number(feeReport?.totalCollected ?? 0).toLocaleString()}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-title">Hostels</div>
            {hostels.length === 0 ? (
              <p className="muted">No hostels configured yet.</p>
            ) : (
              <table>
                <thead><tr><th>Name</th><th>Type</th><th>Warden</th><th>Total rooms</th></tr></thead>
                <tbody>
                  {hostels.map((h) => (
                    <tr key={h.id}>
                      <td>{h.name}</td>
                      <td><KeyTag tone="brass">{h.hostelType}</KeyTag></td>
                      <td>{h.warden}</td>
                      <td>{h.totalRooms}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </Layout>
  );
}
