import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import Layout from '../../components/Layout';
import KeyTag, { statusTone } from '../../components/KeyTag';
import client, { getErrorMessage } from '../../api/client';

const emptyFee = { studentId: '', amount: '', feeType: 'Semester Hostel Fee', dueDate: '' };

export default function FeeReports() {
  const [report, setReport] = useState(null);
  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(emptyFee);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  async function loadData() {
    setLoading(true);
    try {
      const [reportRes, feesRes, studentsRes] = await Promise.all([
        client.get('/reports/fees'),
        client.get('/fees'),
        client.get('/students'),
      ]);
      setReport(reportRes.data);
      setFees(feesRes.data);
      setStudents(studentsRes.data.filter((s) => s.role === 'STUDENT'));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, []);

  async function handleCreateFee(e) {
    e.preventDefault();
    setError(''); setSuccess(''); setSubmitting(true);
    try {
      await client.post('/fees', { ...form, studentId: Number(form.studentId), amount: Number(form.amount) });
      setSuccess('Fee billed to student.');
      setForm(emptyFee);
      loadData();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not create fee record.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Layout eyebrow="Admin · Fee Reports" title="Fee reports" subtitle="Track collections and bill new fees to students.">
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {loading ? (
        <div className="loading-row">Loading…</div>
      ) : (
        <>
          <div className="grid grid-4">
            <div className="stat-card">
              <div className="stat-label">Total billed</div>
              <div className="stat-value">₹{Number(report?.totalBilled ?? 0).toLocaleString()}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Collected</div>
              <div className="stat-value sage">₹{Number(report?.totalCollected ?? 0).toLocaleString()}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Pending</div>
              <div className="stat-value rust">₹{Number(report?.totalPending ?? 0).toLocaleString()}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Paid / Pending / Overdue</div>
              <div className="stat-value" style={{ fontSize: 18 }}>
                {report?.paidCount ?? 0} / {report?.pendingCount ?? 0} / {report?.overdueCount ?? 0}
              </div>
            </div>
          </div>

          <div className="card" style={{ marginTop: 16 }}>
            <div className="card-title">Fee status breakdown</div>
            {(report?.paidCount || 0) + (report?.pendingCount || 0) + (report?.overdueCount || 0) === 0 ? (
              <p className="muted">No fee records yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Paid', value: report.paidCount },
                      { name: 'Pending', value: report.pendingCount },
                      { name: 'Overdue', value: report.overdueCount },
                    ]}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                  >
                    <Cell fill="#4C7A5E" />
                    <Cell fill="#B8863B" />
                    <Cell fill="#B54834" />
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="grid grid-2" style={{ marginTop: 16 }}>
            <div className="card">
              <div className="card-title">Bill a new fee</div>
              <form onSubmit={handleCreateFee}>
                <div className="field">
                  <label>Student</label>
                  <select required value={form.studentId} onChange={(e) => setForm((f) => ({ ...f, studentId: e.target.value }))}>
                    <option value="">Select student</option>
                    {students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div className="field-row">
                  <div className="field">
                    <label>Amount (₹)</label>
                    <input type="number" min="0" step="0.01" required value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))} />
                  </div>
                  <div className="field">
                    <label>Due date</label>
                    <input type="date" value={form.dueDate} onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))} />
                  </div>
                </div>
                <div className="field">
                  <label>Fee type</label>
                  <input value={form.feeType} onChange={(e) => setForm((f) => ({ ...f, feeType: e.target.value }))} />
                </div>
                <button className="btn btn-primary btn-block" disabled={submitting} type="submit">
                  {submitting ? 'Billing…' : 'Bill fee'}
                </button>
              </form>
            </div>

            <div className="card">
              <div className="card-title">All fee records</div>
              {fees.length === 0 ? <p className="muted">No fees billed yet.</p> : (
                <table>
                  <thead><tr><th>Student</th><th>Amount</th><th>Status</th></tr></thead>
                  <tbody>
                    {fees.map((f) => (
                      <tr key={f.id}>
                        <td>{f.student?.name}</td>
                        <td>₹{Number(f.amount).toLocaleString()}</td>
                        <td><KeyTag tone={statusTone(f.status)}>{f.status}</KeyTag></td>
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
