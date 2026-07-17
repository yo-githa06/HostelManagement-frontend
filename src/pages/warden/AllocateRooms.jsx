import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import KeyTag, { statusTone } from '../../components/KeyTag';
import client, { getErrorMessage } from '../../api/client';

export default function AllocateRooms() {
  const [applications, setApplications] = useState([]);
  const [roomsByHostel, setRoomsByHostel] = useState({});
  const [selectedRoom, setSelectedRoom] = useState({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  async function loadApplications() {
    setLoading(true);
    try {
      const { data } = await client.get('/applications/pending');
      setApplications(data);
      const hostelIds = [...new Set(data.map((a) => a.hostel?.id).filter(Boolean))];
      const results = await Promise.all(hostelIds.map((id) => client.get(`/rooms/hostel/${id}`)));
      const map = {};
      hostelIds.forEach((id, i) => { map[id] = results[i].data; });
      setRoomsByHostel(map);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadApplications(); }, []);

  async function ensureRoomsLoaded(hostelId) {
    if (roomsByHostel[hostelId]) return;
    const { data } = await client.get(`/rooms/hostel/${hostelId}`);
    setRoomsByHostel((prev) => ({ ...prev, [hostelId]: data }));
  }

  async function handleApprove(app) {
    const roomId = selectedRoom[app.id];
    if (!roomId) {
      setError('Select a room before approving this application.');
      return;
    }
    setError('');
    setSuccess('');
    setBusyId(app.id);
    try {
      await client.patch(`/applications/${app.id}/approve?roomId=${roomId}`);
      setSuccess(`Room allocated to ${app.student?.name}.`);
      loadApplications();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not allocate room. It may be at full capacity.'));
    } finally {
      setBusyId(null);
    }
  }

  async function handleReject(app) {
    setError('');
    setSuccess('');
    setBusyId(app.id);
    try {
      await client.patch(`/applications/${app.id}/reject`, { remarks: 'Rejected by warden' });
      loadApplications();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not reject application.'));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <Layout eyebrow="Warden · Allocate Rooms" title="Room allocation" subtitle="Review pending hostel applications and assign a specific room.">
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card">
        <div className="card-title">Pending applications</div>
        {loading ? (
          <div className="loading-row">Loading…</div>
        ) : applications.length === 0 ? (
          <div className="empty-state">
            <KeyTag tone="sage">All caught up</KeyTag>
            <p style={{ marginTop: 10 }}>No applications are waiting on allocation.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr><th>Student</th><th>Hostel</th><th>Preferred type</th><th>Assign room</th><th></th></tr>
            </thead>
            <tbody>
              {applications.map((app) => {
                const hostelId = app.hostel?.id;
                const rooms = roomsByHostel[hostelId] || [];
                return (
                  <tr key={app.id}>
                    <td>
                      {app.student?.name}
                      <div className="muted">{app.student?.email}</div>
                    </td>
                    <td>{app.hostel?.name}</td>
                    <td><KeyTag>{app.preferredRoomType || 'Any'}</KeyTag></td>
                    <td>
                      <select
                        style={{ padding: '6px 8px', borderRadius: 6, border: '1px solid var(--border)' }}
                        value={selectedRoom[app.id] || ''}
                        onChange={(e) => setSelectedRoom((prev) => ({ ...prev, [app.id]: e.target.value }))}
                      >
                        <option value="">Select room…</option>
                        {rooms.map((r) => (
                          <option key={r.id} value={r.id} disabled={r.occupied >= r.capacity}>
                            {r.roomNumber} — {r.occupied}/{r.capacity} occupied
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <div className="list-inline">
                        <button className="btn btn-primary btn-sm" disabled={busyId === app.id} onClick={() => handleApprove(app)}>
                          Allocate
                        </button>
                        <button className="btn btn-danger btn-sm" disabled={busyId === app.id} onClick={() => handleReject(app)}>
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </Layout>
  );
}
