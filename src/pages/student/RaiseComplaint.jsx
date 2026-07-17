import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import KeyTag, { statusTone } from '../../components/KeyTag';
import client, { getErrorMessage } from '../../api/client';

const CATEGORIES = ['Maintenance', 'Internet', 'Housekeeping', 'Food & Mess', 'Security', 'Other'];

export default function RaiseComplaint() {
  const [complaints, setComplaints] = useState([]);
  const [student, setStudent] = useState(null);
  const [form, setForm] = useState({ title: '', category: CATEGORIES[0], description: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
    try {
      const { data: me } = await client.get('/students/me');
      setStudent(me);
      const { data } = await client.get(`/complaints/student/${me.id}`);
      setComplaints(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      await client.post(`/complaints/student/${student.id}`, form);
      setSuccess('Complaint submitted. The warden has been notified.');
      setForm({ title: '', category: CATEGORIES[0], description: '' });
      loadData();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not submit complaint.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Layout eyebrow="Student · Raise Complaint" title="Raise a complaint" subtitle="Report an issue with your room, hostel facilities, or services.">
      <div className="grid grid-2">
        <div className="card">
          <div className="card-title">New complaint</div>
          {error && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label>Title</label>
              <input required value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="e.g. Leaking tap in bathroom" />
            </div>
            <div className="field">
              <label>Category</label>
              <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Description</label>
              <textarea required value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Describe the issue in detail" />
            </div>
            <button className="btn btn-primary btn-block" disabled={submitting} type="submit">
              {submitting ? 'Submitting…' : 'Submit complaint'}
            </button>
          </form>
        </div>

        <div className="card">
          <div className="card-title">Your complaints</div>
          {loading ? (
            <div className="loading-row">Loading…</div>
          ) : complaints.length === 0 ? (
            <p className="muted">No complaints raised yet.</p>
          ) : (
            <table>
              <thead><tr><th>Title</th><th>Category</th><th>Status</th></tr></thead>
              <tbody>
                {complaints.map((c) => (
                  <tr key={c.id}>
                    <td>{c.title}</td>
                    <td className="muted">{c.category}</td>
                    <td><KeyTag tone={statusTone(c.status)}>{c.status}</KeyTag></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </Layout>
  );
}
