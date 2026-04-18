import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../utils/api'
import Navbar from '../components/Navbar'

export default function StudentDashboard() {
  const [profile, setProfile] = useState(null)
  const [data, setData] = useState({ assignments: [], window: null })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([
      api.get('/student/profile'),
      api.get('/student/subjects')
    ]).then(([p, s]) => {
      setProfile(p.data)
      setData(s.data)
    }).catch(() => setError('Failed to load data')).finally(() => setLoading(false))
  }, [])

  const submitted = data.assignments.filter(a => a.feedbackSubmitted).length
  const total = data.assignments.length
  const pending = total - submitted

  if (loading) return <div style={{ textAlign: 'center', padding: 80, color: '#6b7280' }}>Loading...</div>

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <div className="container" style={{ padding: '32px 24px' }}>
        {error && <div className="alert alert-error">{error}</div>}
        {profile && (
          <div className="page-header">
            <h1 className="page-title">Welcome, {profile.name}</h1>
            <p className="page-sub">{profile.branch_name} — Year {profile.year}, Semester {profile.semester}, Section {profile.section} · Roll: {profile.roll_number}</p>
          </div>
        )}

        <div className="stat-grid">
          <div className="stat-card"><div className="stat-label">Total Subjects</div><div className="stat-value">{total}</div></div>
          <div className="stat-card"><div className="stat-label">Feedback Submitted</div><div className="stat-value" style={{ color: '#16a34a' }}>{submitted}</div></div>
          <div className="stat-card"><div className="stat-label">Pending Feedback</div><div className="stat-value" style={{ color: pending > 0 ? '#d97706' : '#16a34a' }}>{pending}</div></div>
          <div className="stat-card">
            <div className="stat-label">Window Status</div>
            <div className="stat-value" style={{ fontSize: 20 }}>
              {data.window ? <span style={{ color: '#16a34a' }}>🟢 Open</span> : <span style={{ color: '#dc2626' }}>🔴 Closed</span>}
            </div>
            <div className="stat-sub">{data.window ? data.window.title : 'No active window'}</div>
          </div>
        </div>

        {!data.window && (
          <div className="alert alert-info" style={{ marginBottom: 24 }}>
            ℹ️ Feedback window is currently closed. You cannot submit feedback at this time.
          </div>
        )}

        <div className="card">
          <div className="card-header">
            <span className="card-title">Your Subjects This Semester</span>
          </div>
          {data.assignments.length === 0 ? (
            <div className="empty-state"><div className="empty-state-icon">📚</div><p>No subjects assigned to your section yet</p></div>
          ) : (
            <div style={{ display: 'grid', gap: 14 }}>
              {data.assignments.map(a => (
                <div key={a.id} style={{
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: 20,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: a.feedbackSubmitted ? '#f0fdf4' : 'var(--surface)',
                  flexWrap: 'wrap',
                  gap: 12
                }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 4 }}>{a.subject_name}</div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <span className="badge badge-blue">{a.subject_code}</span>
                      <span className="badge badge-gray">{a.credits} credits</span>
                    </div>
                    <div style={{ fontSize: 13, color: '#6b7280', marginTop: 6 }}>
                      Teacher: <strong>{a.teacher_name}</strong>{a.designation ? ` · ${a.designation}` : ''}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    {a.feedbackSubmitted ? (
                      <span className="badge badge-green" style={{ fontSize: 14, padding: '6px 14px' }}>✓ Submitted</span>
                    ) : data.window ? (
                      <button
                        className="btn btn-primary"
                        onClick={() => navigate('/student/feedback', { state: { assignment: a, window: data.window } })}
                      >
                        Give Feedback
                      </button>
                    ) : (
                      <span className="badge badge-gray" style={{ fontSize: 13, padding: '6px 14px' }}>Window Closed</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
