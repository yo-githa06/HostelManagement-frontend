import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import KeyTag, { statusTone } from '../../components/KeyTag';
import client, { getErrorMessage } from '../../api/client';

export default function WardenDashboard() {
  const [pendingApps, setPendingApps] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [visitors, setVisitors] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [appsRes, complaintsRes, visitorsRes] = await Promise.all([
          client.get('/applications/pending'),
          client.get('/complaints'),
          client.get('/visitors'),
        ]);
        setPendingApps(appsRes.data);
        setComplaints(complaintsRes.data);
        setVisitors(visitorsRes.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const openComplaints = complaints.filter((c) => c.status === 'OPEN' || c.status === 'IN_PROGRESS');
  const activeVisitors = visitors.filter((v) => !v.checkOutTime);

  return (
    <Layout eyebrow="Warden" title="Warden overview" subtitle="Applications awaiting allocation, open complaints, and visitors on site.">
      {error && <div className="alert alert-error">{error}</div>}
      {loading ? (
        <div className="loading-row">Loading…</div>
      ) : (
        <>
          <div className="grid grid-3">
            <div className="stat-card">
              <div className="stat-label">Pending applications</div>
              <div className={`stat-value ${pendingApps.length ? 'rust' : 'sage'}`}>{pendingApps.length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Open complaints</div>
              <div className={`stat-value ${openComplaints.length ? 'rust' : 'sage'}`}>{openComplaints.length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Visitors on site</div>
              <div className="stat-value">{activeVisitors.length}</div>
            </div>
          </div>

          <div className="card">
            <div className="card-title">Latest pending applications</div>
            {pendingApps.length === 0 ? (
              <p className="muted">Nothing waiting on allocation right now.</p>
            ) : (
              <table>
                <thead><tr><th>Student</th><th>Hostel</th><th>Room type</th><th>Applied</th></tr></thead>
                <tbody>
                  {pendingApps.slice(0, 6).map((a) => (
                    <tr key={a.id}>
                      <td>{a.student?.name}</td>
                      <td>{a.hostel?.name}</td>
                      <td>{a.preferredRoomType || '—'}</td>
                      <td className="muted">{new Date(a.appliedDate).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="grid grid-2" style={{ marginTop: 16 }}>
            <div className="card">
              <div className="card-title">Open complaints</div>
              {openComplaints.length === 0 ? <p className="muted">All clear.</p> : (
                <table>
                  <thead><tr><th>Title</th><th>Student</th><th>Status</th></tr></thead>
                  <tbody>
                    {openComplaints.slice(0, 6).map((c) => (
                      <tr key={c.id}>
                        <td>{c.title}</td>
                        <td>{c.student?.name}</td>
                        <td><KeyTag tone={statusTone(c.status)}>{c.status}</KeyTag></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="card">
              <div className="card-title">Visitors currently on site</div>
              {activeVisitors.length === 0 ? <p className="muted">No visitors checked in.</p> : (
                <table>
                  <thead><tr><th>Visitor</th><th>Visiting</th></tr></thead>
                  <tbody>
                    {activeVisitors.slice(0, 6).map((v) => (
                      <tr key={v.id}>
                        <td>{v.visitorName}</td>
                        <td>{v.student?.name}</td>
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
