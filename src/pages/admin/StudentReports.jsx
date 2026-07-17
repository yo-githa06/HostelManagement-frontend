import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import Layout from '../../components/Layout';
import KeyTag from '../../components/KeyTag';
import client, { getErrorMessage } from '../../api/client';

const COLORS = ['#B8863B', '#4C7A5E', '#1B2A4A', '#B54834', '#5B6B85', '#96692A'];

export default function StudentReports() {
  const [report, setReport] = useState(null);
  const [students, setStudents] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [reportRes, studentsRes] = await Promise.all([
          client.get('/reports/students'),
          client.get('/students'),
        ]);
        setReport(reportRes.data);
        setStudents(studentsRes.data.filter((s) => s.role === 'STUDENT'));
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <Layout eyebrow="Admin · Student Reports" title="Student reports" subtitle="Occupancy and enrollment breakdown across the system.">
      {error && <div className="alert alert-error">{error}</div>}
      {loading ? (
        <div className="loading-row">Loading…</div>
      ) : (
        <>
          <div className="grid grid-4">
            <div className="stat-card">
              <div className="stat-label">Total students</div>
              <div className="stat-value">{report?.totalStudents ?? 0}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Allocated</div>
              <div className="stat-value sage">{report?.allocatedStudents ?? 0}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Unallocated</div>
              <div className="stat-value rust">{report?.unallocatedStudents ?? 0}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Pending applications</div>
              <div className="stat-value rust">{report?.pendingApplications ?? 0}</div>
            </div>
          </div>

          <div className="grid grid-2" style={{ marginTop: 16 }}>
            <div className="card">
              <div className="card-title">Allocation split</div>
              {report && (report.allocatedStudents + report.unallocatedStudents) > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Allocated', value: report.allocatedStudents },
                        { name: 'Unallocated', value: report.unallocatedStudents },
                      ]}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={3}
                    >
                      <Cell fill="#4C7A5E" />
                      <Cell fill="#B54834" />
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : <p className="muted">No student data yet.</p>}
            </div>

            <div className="card">
              <div className="card-title">Students per hostel</div>
              {Object.keys(report?.studentsPerHostel || {}).length === 0 ? (
                <p className="muted">No allocations yet.</p>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={Object.entries(report.studentsPerHostel).map(([name, count]) => ({ name, count }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EDE8DD" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#B8863B" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="grid grid-2" style={{ marginTop: 16 }}>
            <div className="card">
              <div className="card-title">Students per hostel (table)</div>
              {Object.keys(report?.studentsPerHostel || {}).length === 0 ? (
                <p className="muted">No allocations yet.</p>
              ) : (
                <table>
                  <thead><tr><th>Hostel</th><th>Students</th></tr></thead>
                  <tbody>
                    {Object.entries(report.studentsPerHostel).map(([name, count]) => (
                      <tr key={name}><td>{name}</td><td>{count}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            <div className="card">
              <div className="card-title">Students per course</div>
              {Object.keys(report?.studentsPerCourse || {}).length === 0 ? (
                <p className="muted">No course data yet.</p>
              ) : (
                <table>
                  <thead><tr><th>Course</th><th>Students</th></tr></thead>
                  <tbody>
                    {Object.entries(report.studentsPerCourse).map(([name, count]) => (
                      <tr key={name}><td>{name}</td><td>{count}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          <div className="card" style={{ marginTop: 16 }}>
            <div className="card-title">All students</div>
            {students.length === 0 ? <p className="muted">No students registered.</p> : (
              <table>
                <thead><tr><th>Name</th><th>Roll no.</th><th>Course</th><th>Room</th></tr></thead>
                <tbody>
                  {students.map((s) => (
                    <tr key={s.id}>
                      <td>{s.name}<div className="muted">{s.email}</div></td>
                      <td className="muted">{s.rollNumber || '—'}</td>
                      <td>{s.course || '—'}</td>
                      <td>{s.room ? <KeyTag tone="brass">{s.room.roomNumber}</KeyTag> : <KeyTag>Unallocated</KeyTag>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </Layout>
  );
}
