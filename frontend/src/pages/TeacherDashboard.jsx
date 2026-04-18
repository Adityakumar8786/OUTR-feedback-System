import { useState, useEffect } from 'react'
import api from '../utils/api'
import Navbar from '../components/Navbar'

const QUESTION_LABELS = [
  'Explains Clearly', 'Well Prepared', 'Encourages Questions', 'Helpful Feedback',
  'Subject Knowledge', 'Uses Examples', 'Punctual', 'Appropriate Pace',
  'Approachable', 'Overall Satisfaction'
]

export default function TeacherDashboard() {
  const [profile, setProfile] = useState(null)
  const [stats, setStats] = useState(null)
  const [selectedAssignment, setSelectedAssignment] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      api.get('/teacher/profile'),
      api.get('/teacher/stats')
    ]).then(([p, s]) => {
      setProfile(p.data)
      setStats(s.data)
    }).catch(() => setError('Failed to load data')).finally(() => setLoading(false))
  }, [])

  const loadFeedback = async (assignmentId) => {
    setSelectedAssignment(assignmentId)
    setFeedback(null)
    try {
      const res = await api.get(`/teacher/feedback/${assignmentId}`)
      setFeedback(res.data)
    } catch {
      setError('Failed to load feedback details')
    }
  }

  if (loading) return <div style={{ textAlign: 'center', padding: 80, color: '#6b7280' }}>Loading...</div>

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <div className="container" style={{ padding: '32px 24px' }}>
        {error && <div className="alert alert-error">{error}</div>}
        {profile && (
          <div className="page-header">
            <h1 className="page-title">Welcome, {profile.name}</h1>
            <p className="page-sub">{profile.department_name} · {profile.designation || 'Teacher'} · ID: {profile.employee_id}</p>
          </div>
        )}

        {stats && (
          <>
            <div className="stat-grid">
              <div className="stat-card"><div className="stat-label">Subjects Assigned</div><div className="stat-value">{stats.overall.total_subjects || 0}</div></div>
              <div className="stat-card"><div className="stat-label">Total Responses</div><div className="stat-value">{stats.overall.total_responses || 0}</div></div>
              <div className="stat-card">
                <div className="stat-label">Overall Avg Rating</div>
                <div className="stat-value" style={{ color: '#2563eb' }}>
                  {stats.overall.overall_avg ? parseFloat(stats.overall.overall_avg).toFixed(2) : '—'}
                </div>
                <div className="stat-sub">out of 5.00</div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: selectedAssignment ? '1fr 1.2fr' : '1fr', gap: 20 }}>
              <div className="card">
                <div className="card-header"><span className="card-title">Subject Performance</span></div>
                {stats.perSubject.length === 0 ? (
                  <div className="empty-state"><div className="empty-state-icon">📊</div><p>No feedback data yet</p></div>
                ) : (
                  <div style={{ display: 'grid', gap: 12 }}>
                    {stats.perSubject.map(s => (
                      <div
                        key={s.assignment_id}
                        onClick={() => loadFeedback(s.assignment_id)}
                        style={{
                          border: `2px solid ${selectedAssignment === s.assignment_id ? '#2563eb' : '#e1e4e8'}`,
                          borderRadius: 10,
                          padding: 16,
                          cursor: 'pointer',
                          background: selectedAssignment === s.assignment_id ? '#eff6ff' : 'var(--surface)',
                          transition: 'all 0.15s'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8 }}>
                          <div>
                            <div style={{ fontWeight: 600, marginBottom: 4 }}>{s.subject_name}</div>
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                              <span className="badge badge-blue">{s.code}</span>
                              <span className="badge badge-gray">Sem {s.semester}</span>
                              <span className="badge badge-gray">Section {s.section}</span>
                              <span className="badge badge-gray">{s.academic_year}</span>
                            </div>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <div style={{ fontSize: 24, fontWeight: 700, color: '#2563eb', fontFamily: 'monospace' }}>
                              {s.avg_rating ? parseFloat(s.avg_rating).toFixed(2) : '—'}
                            </div>
                            <div style={{ fontSize: 12, color: '#9ca3af' }}>{s.response_count} responses</div>
                          </div>
                        </div>
                        {s.avg_rating && (
                          <div style={{ marginTop: 10 }}>
                            <div className="rating-bar-wrap" style={{ height: 4 }}>
                              <div className="rating-bar" style={{ width: `${(s.avg_rating / 5) * 100}%` }} />
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {selectedAssignment && feedback && (
                <div className="card">
                  <div className="card-header">
                    <span className="card-title">Detailed Feedback</span>
                    <button className="btn btn-ghost btn-sm" onClick={() => { setSelectedAssignment(null); setFeedback(null) }}>✕ Close</button>
                  </div>
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 8 }}>Question-wise Average Ratings</div>
                    {QUESTION_LABELS.map((label, i) => {
                      const key = `avg_q${i + 1}`
                      const val = parseFloat(feedback.stats[key] || 0)
                      return (
                        <div key={i} style={{ marginBottom: 10 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 3 }}>
                            <span style={{ color: '#374151' }}>{label}</span>
                            <span style={{ fontWeight: 600, color: '#2563eb', fontFamily: 'monospace' }}>{val.toFixed(2)}</span>
                          </div>
                          <div className="rating-bar-wrap">
                            <div className="rating-bar" style={{ width: `${(val / 5) * 100}%`, background: val >= 4 ? '#16a34a' : val >= 3 ? '#d97706' : '#dc2626' }} />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#6b7280', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Student Comments</div>
                    {feedback.comments.length === 0 ? (
                      <p style={{ color: '#9ca3af', fontSize: 14 }}>No comments submitted</p>
                    ) : (
                      <div style={{ display: 'grid', gap: 10, maxHeight: 300, overflowY: 'auto' }}>
                        {feedback.comments.map((c, i) => (
                          <div key={i} style={{ background: 'var(--surface2)', borderRadius: 8, padding: '10px 14px', fontSize: 14, color: '#374151' }}>
                            "{c.comment}"
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
