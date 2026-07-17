import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import KeyTag from '../../components/KeyTag';
import client, { getErrorMessage } from '../../api/client';

export default function VisitorEntry() {
  const [students, setStudents] = useState([]);
  const [visitors, setVisitors] = useState([]);
  const [form, setForm] = useState({ studentId: '', visitorName: '', relation: '', phone: '', purpose: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [checkoutId, setCheckoutId] = useState(null);

  async function loadData() {
    setLoading(true);
    try {
      const [studentsRes, visitorsRes] = await Promise.all([
        client.get('/students'),
        client.get('/visitors'),
      ]);
      setStudents(studentsRes.data.filter((s) => s.role === 'STUDENT'));
      setVisitors(visitorsRes.data);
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
      const { studentId, ...visitorPayload } = form;
      await client.post(`/visitors/student/${studentId}/checkin`, visitorPayload);
      setSuccess('Visitor checked in.');
      setForm({ studentId: '', visitorName: '', relation: '', phone: '', purpose: '' });
      loadData();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not log visitor.'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCheckout(id) {
    setCheckoutId(id);
    try {
      await client.patch(`/visitors/${id}/checkout`);
      loadData();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not check out visitor.'));
    } finally {
      setCheckoutId(null);
    }
  }

  const active = visitors.filter((v) => !v.checkOutTime);
  const past = visitors.filter((v) => v.checkOutTime);

  return (
    <Layout eyebrow="Warden · Visitor Entry" title="Visitor log" subtitle="Check visitors in and out of the hostel premises.">
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="grid grid-2">
        <div className="card">
          <div className="card-title">Check in a visitor</div>
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label>Visiting student</label>
              <select required value={form.studentId} onChange={(e) => setForm((f) => ({ ...f, studentId: e.target.value }))}>
                <option value="">Select student</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} ({s.rollNumber || 'no roll no.'})</option>
                ))}
              </select>
            </div>
            <div className="field-row">
              <div className="field">
                <label>Visitor name</label>
                <input required value={form.visitorName} onChange={(e) => setForm((f) => ({ ...f, visitorName: e.target.value }))} />
              </div>
              <div className="field">
                <label>Relation</label>
                <input value={form.relation} onChange={(e) => setForm((f) => ({ ...f, relation: e.target.value }))} placeholder="Father, friend…" />
              </div>
            </div>
            <div className="field">
              <label>Phone</label>
              <input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
            </div>
            <div className="field">
              <label>Purpose</label>
              <input value={form.purpose} onChange={(e) => setForm((f) => ({ ...f, purpose: e.target.value }))} />
            </div>
            <button className="btn btn-primary btn-block" disabled={submitting} type="submit">
              {submitting ? 'Checking in…' : 'Check in visitor'}
            </button>
          </form>
        </div>

        <div className="card">
          <div className="card-title">Currently on site ({active.length})</div>
          {loading ? (
            <div className="loading-row">Loading…</div>
          ) : active.length === 0 ? (
            <p className="muted">No visitors checked in.</p>
          ) : (
            <table>
              <thead><tr><th>Visitor</th><th>Visiting</th><th>Since</th><th></th></tr></thead>
              <tbody>
                {active.map((v) => (
                  <tr key={v.id}>
                    <td>{v.visitorName}<div className="muted">{v.relation}</div></td>
                    <td>{v.student?.name}</td>
                    <td className="muted">{new Date(v.checkInTime).toLocaleTimeString()}</td>
                    <td>
                      <button className="btn btn-ghost btn-sm" disabled={checkoutId === v.id} onClick={() => handleCheckout(v.id)}>
                        Check out
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {past.length > 0 && (
            <>
              <div className="card-title" style={{ marginTop: 20 }}>Recent checkouts</div>
              <table>
                <tbody>
                  {past.slice(0, 5).map((v) => (
                    <tr key={v.id}>
                      <td>{v.visitorName}</td>
                      <td>{v.student?.name}</td>
                      <td><KeyTag tone="sage">Checked out</KeyTag></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}
