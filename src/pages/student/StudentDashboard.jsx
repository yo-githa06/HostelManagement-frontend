import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import KeyTag, { statusTone } from '../../components/KeyTag';
import client, { getErrorMessage } from '../../api/client';

export default function StudentDashboard() {
  const [student, setStudent] = useState(null);
  const [fees, setFees] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [applications, setApplications] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data: me } = await client.get('/students/me');
        setStudent(me);
        const [feesRes, complaintsRes, appsRes] = await Promise.all([
          client.get(`/fees/student/${me.id}`),
          client.get(`/complaints/student/${me.id}`),
          client.get(`/applications/student/${me.id}`),
        ]);
        setFees(feesRes.data);
        setComplaints(complaintsRes.data);
        setApplications(appsRes.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const pendingFees = fees.filter((f) => f.status !== 'PAID');
  const openComplaints = complaints.filter((c) => c.status === 'OPEN' || c.status === 'IN_PROGRESS');

  return (
    <Layout eyebrow="Student" title={`Welcome back, ${student?.name?.split(' ')[0] || ''}`} subtitle="Here's where things stand with your room, fees, and complaints.">
      {error && <div className="alert alert-error">{error}</div>}
      {loading ? (
        <div className="loading-row">Loading your dashboard…</div>
      ) : (
        <>
          <div className="grid grid-3">
            <div className="stat-card">
              <div className="stat-label">Room</div>
              <div className="stat-value" style={{ fontSize: 20 }}>
                {student?.room ? (
                  <KeyTag tone="brass">{student.room.roomNumber}</KeyTag>
                ) : (
                  <KeyTag>Not allocated</KeyTag>
                )}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Pending fees</div>
              <div className={`stat-value ${pendingFees.length ? 'rust' : 'sage'}`}>{pendingFees.length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Open complaints</div>
              <div className={`stat-value ${openComplaints.length ? 'rust' : 'sage'}`}>{openComplaints.length}</div>
            </div>
          </div>

          <div className="card">
            <div className="card-title">Hostel applications</div>
            {applications.length === 0 ? (
              <div className="empty-state">
                <KeyTag>No applications yet</KeyTag>
                <p style={{ marginTop: 10 }}>Head to "Apply Hostel" to request a room.</p>
              </div>
            ) : (
              <table>
                <thead>
                  <tr><th>Hostel</th><th>Preferred room</th><th>Status</th><th>Applied</th></tr>
                </thead>
                <tbody>
                  {applications.map((a) => (
                    <tr key={a.id}>
                      <td>{a.hostel?.name}</td>
                      <td>{a.preferredRoomType || '—'}</td>
                      <td><KeyTag tone={statusTone(a.status)}>{a.status}</KeyTag></td>
                      <td className="muted">{new Date(a.appliedDate).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="grid grid-2" style={{ marginTop: 16 }}>
            <div className="card">
              <div className="card-title">Recent fees</div>
              {fees.length === 0 ? <p className="muted">No fee records yet.</p> : (
                <table>
                  <thead><tr><th>Type</th><th>Amount</th><th>Status</th></tr></thead>
                  <tbody>
                    {fees.slice(0, 5).map((f) => (
                      <tr key={f.id}>
                        <td>{f.feeType}</td>
                        <td>₹{Number(f.amount).toLocaleString()}</td>
                        <td><KeyTag tone={statusTone(f.status)}>{f.status}</KeyTag></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="card">
              <div className="card-title">Recent complaints</div>
              {complaints.length === 0 ? <p className="muted">No complaints raised yet.</p> : (
                <table>
                  <thead><tr><th>Title</th><th>Status</th></tr></thead>
                  <tbody>
                    {complaints.slice(0, 5).map((c) => (
                      <tr key={c.id}>
                        <td>{c.title}</td>
                        <td><KeyTag tone={statusTone(c.status)}>{c.status}</KeyTag></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </>
      )}
    </Layout>
  );
}
