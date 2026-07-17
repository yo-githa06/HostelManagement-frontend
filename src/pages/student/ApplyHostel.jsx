import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import KeyTag, { statusTone } from '../../components/KeyTag';
import client, { getErrorMessage } from '../../api/client';

export default function ApplyHostel() {
  const [hostels, setHostels] = useState([]);
  const [applications, setApplications] = useState([]);
  const [student, setStudent] = useState(null);
  const [form, setForm] = useState({ hostelId: '', preferredRoomType: 'DOUBLE', reason: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
    try {
      const { data: me } = await client.get('/students/me');
      setStudent(me);
      const [hostelsRes, appsRes] = await Promise.all([
        client.get('/hostels'),
        client.get(`/applications/student/${me.id}`),
      ]);
      setHostels(hostelsRes.data);
      setApplications(appsRes.data);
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
      await client.post(`/applications/student/${student.id}`, {
        hostelId: Number(form.hostelId),
        preferredRoomType: form.preferredRoomType,
        reason: form.reason,
      });
      setSuccess('Application submitted. A warden will review it shortly.');
      setForm({ hostelId: '', preferredRoomType: 'DOUBLE', reason: '' });
      loadData();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not submit application.'));
    } finally {
      setSubmitting(false);
    }
  }

  const alreadyAllocated = !!student?.room;

  return (
    <Layout eyebrow="Student · Apply Hostel" title="Apply for a hostel" subtitle="Request a hostel and preferred room type. A warden allocates the actual room.">
      <div className="grid grid-2">
        <div className="card">
          <div className="card-title">New application</div>
          {error && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          {alreadyAllocated ? (
            <div className="empty-state">
              <KeyTag tone="sage">{student.room.roomNumber}</KeyTag>
              <p style={{ marginTop: 10 }}>You already have a room allocated. Contact your warden to change hostels.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="field">
                <label>Hostel</label>
                <select required value={form.hostelId} onChange={(e) => setForm((f) => ({ ...f, hostelId: e.target.value }))}>
                  <option value="">Select a hostel</option>
                  {hostels.map((h) => (
                    <option key={h.id} value={h.id}>{h.name} ({h.hostelType})</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Preferred room type</label>
                <select value={form.preferredRoomType} onChange={(e) => setForm((f) => ({ ...f, preferredRoomType: e.target.value }))}>
                  <option value="SINGLE">Single</option>
                  <option value="DOUBLE">Double</option>
                  <option value="TRIPLE">Triple</option>
                  <option value="DORMITORY">Dormitory</option>
                </select>
              </div>
              <div className="field">
                <label>Reason / notes (optional)</label>
                <textarea value={form.reason} onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))} placeholder="Anything the warden should know" />
              </div>
              <button className="btn btn-primary btn-block" disabled={submitting} type="submit">
                {submitting ? 'Submitting…' : 'Submit application'}
              </button>
            </form>
          )}
        </div>

        <div className="card">
          <div className="card-title">Your applications</div>
          {loading ? (
            <div className="loading-row">Loading…</div>
          ) : applications.length === 0 ? (
            <p className="muted">No applications submitted yet.</p>
          ) : (
            <table>
              <thead><tr><th>Hostel</th><th>Room type</th><th>Status</th></tr></thead>
              <tbody>
                {applications.map((a) => (
                  <tr key={a.id}>
                    <td>{a.hostel?.name}</td>
                    <td>{a.preferredRoomType || '—'}</td>
                    <td><KeyTag tone={statusTone(a.status)}>{a.status}</KeyTag></td>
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
