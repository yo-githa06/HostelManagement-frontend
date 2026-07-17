import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import KeyTag, { statusTone } from '../../components/KeyTag';
import client, { getErrorMessage } from '../../api/client';

const STATUS_OPTIONS = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'REJECTED'];
const FILTERS = ['ALL', ...STATUS_OPTIONS];

export default function ViewComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  async function loadComplaints() {
    setLoading(true);
    try {
      const { data } = await client.get('/complaints');
      setComplaints(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadComplaints(); }, []);

  async function updateStatus(id, status) {
    setError('');
    setBusyId(id);
    try {
      await client.patch(`/complaints/${id}/status?status=${status}`);
      loadComplaints();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not update complaint status.'));
    } finally {
      setBusyId(null);
    }
  }

  const visible = filter === 'ALL' ? complaints : complaints.filter((c) => c.status === filter);

  return (
    <Layout eyebrow="Warden · Complaints" title="Student complaints" subtitle="Triage and resolve issues raised by students.">
      {error && <div className="alert alert-error">{error}</div>}

      <div className="tabs">
        {FILTERS.map((f) => (
          <button key={f} className={`tab-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f === 'ALL' ? 'All' : f.replace('_', ' ')}
          </button>
        ))}
      </div>

      <div className="card">
        {loading ? (
          <div className="loading-row">Loading…</div>
        ) : visible.length === 0 ? (
          <div className="empty-state"><KeyTag tone="sage">Nothing here</KeyTag></div>
        ) : (
          <table>
            <thead>
              <tr><th>Title</th><th>Student</th><th>Category</th><th>Status</th><th>Update</th></tr>
            </thead>
            <tbody>
              {visible.map((c) => (
                <tr key={c.id}>
                  <td>
                    {c.title}
                    <div className="muted">{c.description}</div>
                  </td>
                  <td>{c.student?.name}</td>
                  <td>{c.category}</td>
                  <td><KeyTag tone={statusTone(c.status)}>{c.status}</KeyTag></td>
                  <td>
                    <select
                      style={{ padding: '6px 8px', borderRadius: 6, border: '1px solid var(--border)' }}
                      disabled={busyId === c.id}
                      value={c.status}
                      onChange={(e) => updateStatus(c.id, e.target.value)}
                    >
                      {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Layout>
  );
}
