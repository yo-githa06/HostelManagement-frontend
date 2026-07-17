import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import KeyTag, { statusTone } from '../../components/KeyTag';
import client, { getErrorMessage } from '../../api/client';

export default function PayFees() {
  const [fees, setFees] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState(null);

  async function loadFees() {
    setLoading(true);
    try {
      const { data: me } = await client.get('/students/me');
      const { data } = await client.get(`/fees/student/${me.id}`);
      setFees(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadFees(); }, []);

  async function handlePay(id) {
    setError('');
    setPayingId(id);
    try {
      await client.patch(`/fees/${id}/pay`);
      loadFees();
    } catch (err) {
      setError(getErrorMessage(err, 'Payment could not be processed.'));
    } finally {
      setPayingId(null);
    }
  }

  const totalPending = fees.filter((f) => f.status !== 'PAID').reduce((sum, f) => sum + Number(f.amount), 0);
  const totalPaid = fees.filter((f) => f.status === 'PAID').reduce((sum, f) => sum + Number(f.amount), 0);

  return (
    <Layout eyebrow="Student · Pay Fees" title="Fee payments" subtitle="Review what's due and settle pending hostel fees.">
      {error && <div className="alert alert-error">{error}</div>}

      <div className="grid grid-2" style={{ marginBottom: 16 }}>
        <div className="stat-card">
          <div className="stat-label">Total pending</div>
          <div className="stat-value rust">₹{totalPending.toLocaleString()}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total paid</div>
          <div className="stat-value sage">₹{totalPaid.toLocaleString()}</div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Fee records</div>
        {loading ? (
          <div className="loading-row">Loading…</div>
        ) : fees.length === 0 ? (
          <div className="empty-state">
            <KeyTag>No fees billed yet</KeyTag>
          </div>
        ) : (
          <table>
            <thead>
              <tr><th>Type</th><th>Amount</th><th>Due date</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {fees.map((f) => (
                <tr key={f.id}>
                  <td>{f.feeType}</td>
                  <td>₹{Number(f.amount).toLocaleString()}</td>
                  <td className="muted">{f.dueDate ? new Date(f.dueDate).toLocaleDateString() : '—'}</td>
                  <td><KeyTag tone={statusTone(f.status)}>{f.status}</KeyTag></td>
                  <td>
                    {f.status !== 'PAID' && (
                      <button className="btn btn-primary btn-sm" disabled={payingId === f.id} onClick={() => handlePay(f.id)}>
                        {payingId === f.id ? 'Processing…' : 'Pay now'}
                      </button>
                    )}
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
