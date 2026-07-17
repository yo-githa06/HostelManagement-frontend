import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import KeyTag from '../../components/KeyTag';
import client, { getErrorMessage } from '../../api/client';

const emptyHostel = { name: '', address: '', warden: '', totalRooms: '', hostelType: 'BOYS' };
const emptyRoom = { roomNumber: '', capacity: 2, roomType: 'DOUBLE' };

export default function HostelManagement() {
  const [tab, setTab] = useState('hostels');
  const [hostels, setHostels] = useState([]);
  const [selectedHostelId, setSelectedHostelId] = useState('');
  const [rooms, setRooms] = useState([]);
  const [hostelForm, setHostelForm] = useState(emptyHostel);
  const [roomForm, setRoomForm] = useState(emptyRoom);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  async function loadHostels() {
    setLoading(true);
    try {
      const { data } = await client.get('/hostels');
      setHostels(data);
      if (!selectedHostelId && data.length > 0) setSelectedHostelId(String(data[0].id));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadHostels(); }, []);

  useEffect(() => {
    if (!selectedHostelId) { setRooms([]); return; }
    client.get(`/rooms/hostel/${selectedHostelId}`).then((res) => setRooms(res.data)).catch((err) => setError(getErrorMessage(err)));
  }, [selectedHostelId]);

  async function handleCreateHostel(e) {
    e.preventDefault();
    setError(''); setSuccess(''); setSubmitting(true);
    try {
      await client.post('/hostels', { ...hostelForm, totalRooms: Number(hostelForm.totalRooms) || 0 });
      setSuccess('Hostel created.');
      setHostelForm(emptyHostel);
      loadHostels();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not create hostel.'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteHostel(id) {
    setError(''); setSuccess('');
    try {
      await client.delete(`/hostels/${id}`);
      setSuccess('Hostel removed.');
      loadHostels();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not delete hostel — it may still have rooms or students.'));
    }
  }

  async function handleCreateRoom(e) {
    e.preventDefault();
    if (!selectedHostelId) return;
    setError(''); setSuccess(''); setSubmitting(true);
    try {
      await client.post(`/rooms/hostel/${selectedHostelId}`, { ...roomForm, capacity: Number(roomForm.capacity) });
      setSuccess('Room added.');
      setRoomForm(emptyRoom);
      const { data } = await client.get(`/rooms/hostel/${selectedHostelId}`);
      setRooms(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not add room.'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteRoom(id) {
    setError(''); setSuccess('');
    try {
      await client.delete(`/rooms/${id}`);
      setRooms((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      setError(getErrorMessage(err, 'Could not delete room — it may still have students assigned.'));
    }
  }

  const selectedHostel = hostels.find((h) => String(h.id) === String(selectedHostelId));

  return (
    <Layout eyebrow="Admin · Hostel Management" title="Hostels & rooms" subtitle="Configure hostels and manage their room inventory.">
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="tabs">
        <button className={`tab-btn ${tab === 'hostels' ? 'active' : ''}`} onClick={() => setTab('hostels')}>Hostels</button>
        <button className={`tab-btn ${tab === 'rooms' ? 'active' : ''}`} onClick={() => setTab('rooms')}>Rooms</button>
      </div>

      {tab === 'hostels' && (
        <div className="grid grid-2">
          <div className="card">
            <div className="card-title">Add a hostel</div>
            <form onSubmit={handleCreateHostel}>
              <div className="field">
                <label>Name</label>
                <input required value={hostelForm.name} onChange={(e) => setHostelForm((f) => ({ ...f, name: e.target.value }))} />
              </div>
              <div className="field">
                <label>Address</label>
                <input value={hostelForm.address} onChange={(e) => setHostelForm((f) => ({ ...f, address: e.target.value }))} />
              </div>
              <div className="field-row">
                <div className="field">
                  <label>Warden</label>
                  <input value={hostelForm.warden} onChange={(e) => setHostelForm((f) => ({ ...f, warden: e.target.value }))} />
                </div>
                <div className="field">
                  <label>Total rooms</label>
                  <input type="number" min="0" value={hostelForm.totalRooms} onChange={(e) => setHostelForm((f) => ({ ...f, totalRooms: e.target.value }))} />
                </div>
              </div>
              <div className="field">
                <label>Type</label>
                <select value={hostelForm.hostelType} onChange={(e) => setHostelForm((f) => ({ ...f, hostelType: e.target.value }))}>
                  <option value="BOYS">Boys</option>
                  <option value="GIRLS">Girls</option>
                  <option value="CO_ED">Co-ed</option>
                </select>
              </div>
              <button className="btn btn-primary btn-block" disabled={submitting} type="submit">
                {submitting ? 'Saving…' : 'Add hostel'}
              </button>
            </form>
          </div>

          <div className="card">
            <div className="card-title">All hostels</div>
            {loading ? <div className="loading-row">Loading…</div> : hostels.length === 0 ? (
              <p className="muted">No hostels yet — add one to get started.</p>
            ) : (
              <table>
                <thead><tr><th>Name</th><th>Type</th><th>Rooms</th><th></th></tr></thead>
                <tbody>
                  {hostels.map((h) => (
                    <tr key={h.id}>
                      <td>{h.name}<div className="muted">{h.address}</div></td>
                      <td><KeyTag tone="brass">{h.hostelType}</KeyTag></td>
                      <td>{h.totalRooms}</td>
                      <td><button className="btn btn-danger btn-sm" onClick={() => handleDeleteHostel(h.id)}>Delete</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {tab === 'rooms' && (
        <div className="grid grid-2">
          <div className="card">
            <div className="card-title">Add a room</div>
            <div className="field">
              <label>Hostel</label>
              <select value={selectedHostelId} onChange={(e) => setSelectedHostelId(e.target.value)}>
                {hostels.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
              </select>
            </div>
            <form onSubmit={handleCreateRoom}>
              <div className="field-row">
                <div className="field">
                  <label>Room number</label>
                  <input required value={roomForm.roomNumber} onChange={(e) => setRoomForm((f) => ({ ...f, roomNumber: e.target.value }))} placeholder="A-101" />
                </div>
                <div className="field">
                  <label>Capacity</label>
                  <input type="number" min="1" required value={roomForm.capacity} onChange={(e) => setRoomForm((f) => ({ ...f, capacity: e.target.value }))} />
                </div>
              </div>
              <div className="field">
                <label>Room type</label>
                <select value={roomForm.roomType} onChange={(e) => setRoomForm((f) => ({ ...f, roomType: e.target.value }))}>
                  <option value="SINGLE">Single</option>
                  <option value="DOUBLE">Double</option>
                  <option value="TRIPLE">Triple</option>
                  <option value="DORMITORY">Dormitory</option>
                </select>
              </div>
              <button className="btn btn-primary btn-block" disabled={submitting || !selectedHostelId} type="submit">
                {submitting ? 'Saving…' : 'Add room'}
              </button>
            </form>
          </div>

          <div className="card">
            <div className="card-title">Rooms in {selectedHostel?.name || '—'}</div>
            {rooms.length === 0 ? (
              <p className="muted">No rooms added for this hostel yet.</p>
            ) : (
              <table>
                <thead><tr><th>Room</th><th>Type</th><th>Occupancy</th><th></th></tr></thead>
                <tbody>
                  {rooms.map((r) => (
                    <tr key={r.id}>
                      <td><KeyTag tone="brass">{r.roomNumber}</KeyTag></td>
                      <td className="muted">{r.roomType}</td>
                      <td>{r.occupied}/{r.capacity}</td>
                      <td><button className="btn btn-danger btn-sm" onClick={() => handleDeleteRoom(r.id)}>Delete</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
}
