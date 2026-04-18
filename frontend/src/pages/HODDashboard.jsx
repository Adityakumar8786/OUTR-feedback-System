import { useState, useEffect } from 'react'
import api from '../utils/api'
import Navbar from '../components/Navbar'

const QUESTION_LABELS = [
  'Explains Clearly', 'Well Prepared', 'Encourages Questions', 'Helpful Feedback',
  'Subject Knowledge', 'Uses Examples', 'Punctual', 'Appropriate Pace',
  'Approachable', 'Overall Satisfaction'
]

export default function HODDashboard() {
  const [activeTab, setActiveTab] = useState('overview')
  const [deptStats, setDeptStats] = useState(null)
  const [teachers, setTeachers] = useState([])
  const [subjects, setSubjects] = useState([])
  const [selectedTeacher, setSelectedTeacher] = useState(null)
  const [teacherDetail, setTeacherDetail] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      api.get('/hod/stats'),
      api.get('/hod/teachers'),
      api.get('/hod/subjects')
    ]).then(([d, t, s]) => {
      setDeptStats(d.data)
      setTeachers(t.data)
      setSubjects(s.data)
    }).catch(() => setError('Failed to load data')).finally(() => setLoading(false))
  }, [])

  const loadTeacherDetail = async (teacherId) => {
    setSelectedTeacher(teacherId)
    setTeacherDetail(null)
    try {
      const res = await api.get(`/hod/teachers/${teacherId}`)
      setTeacherDetail(res.data)
    } catch {
      setError('Failed to load teacher details')
    }
  }

  const exportReport = () => {
    const rows = [
      ['Teacher', 'Department', 'Subjects', 'Responses', 'Avg Rating'],
      ...teachers.map(t => [
        t.teacher_name, t.designation || '', t.subjects_assigned,
        t.total_responses, t.avg_rating ? parseFloat(t.avg_rating).toFixed(2) : 'N/A'
      ])
    ]
    const csv = rows.map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'teacher_performance_report.csv'
    a.click()
  }

  if (loading) return <div style={{ textAlign: 'center', padding: 80, color: '#6b7280' }}>Loading...</div>

  const getRatingColor = (r) => {
    if (!r) return '#9ca3af'
    const v = parseFloat(r)
    if (v >= 4) return '#16a34a'
    if (v >= 3) return '#d97706'
    return '#dc2626'
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <div className="container" style={{ padding: '32px 24px' }}>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="page-header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h1 className="page-title">HOD Dashboard</h1>
              {deptStats && <p className="page-sub">Department: {deptStats.department?.name}</p>}
            </div>
            <button className="btn btn-outline" onClick={exportReport}>📥 Export CSV Report</button>
          </div>
        </div>

        {deptStats && (
          <div className="stat-grid">
            <div className="stat-card"><div className="stat-label">Teachers</div><div className="stat-value">{deptStats.teacherCount}</div></div>
            <div className="stat-card"><div className="stat-label">Students</div><div className="stat-value">{deptStats.studentCount}</div></div>
            <div className="stat-card"><div className="stat-label">Feedback Collected</div><div className="stat-value">{deptStats.feedbackCount}</div></div>
            <div className="stat-card">
              <div className="stat-label">Dept Avg Rating</div>
              <div className="stat-value" style={{ color: getRatingColor(deptStats.avgRating) }}>{deptStats.avgRating || '—'}</div>
              <div className="stat-sub">out of 5.00</div>
            </div>
          </div>
        )}

        <div className="tabs">
          {['overview', 'teachers', 'subjects'].map(t => (
            <button key={t} className={`tab ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>
              {t === 'overview' ? '📊 Overview' : t === 'teachers' ? '👨‍🏫 Teacher Performance' : '📚 Subject Reports'}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <div className="card">
            <div className="card-header"><span className="card-title">Teacher Ranking</span></div>
            {teachers.length === 0 ? (
              <div className="empty-state"><div className="empty-state-icon">📊</div><p>No feedback data available</p></div>
            ) : (
              <div style={{ display: 'grid', gap: 12 }}>
                {teachers.sort((a, b) => (b.avg_rating || 0) - (a.avg_rating || 0)).map((t, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 16px', border: '1px solid var(--border)', borderRadius: 10, background: 'var(--surface)', flexWrap: 'wrap' }}>
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: i === 0 ? '#fef3c7' : i === 1 ? '#f3f4f6' : '#fff7ed', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 16, flexShrink: 0 }}>
                      {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600 }}>{t.teacher_name}</div>
                      <div style={{ fontSize: 13, color: '#6b7280' }}>{t.designation || 'Teacher'}</div>
                    </div>
                    <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: 22, fontWeight: 700, color: getRatingColor(t.avg_rating), fontFamily: 'monospace' }}>
                          {t.avg_rating ? parseFloat(t.avg_rating).toFixed(2) : '—'}
                        </div>
                        <div style={{ fontSize: 11, color: '#9ca3af' }}>avg rating</div>
                      </div>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: 18, fontWeight: 600, color: '#374151' }}>{t.total_responses || 0}</div>
                        <div style={{ fontSize: 11, color: '#9ca3af' }}>responses</div>
                      </div>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: 18, fontWeight: 600, color: '#374151' }}>{t.subjects_assigned || 0}</div>
                        <div style={{ fontSize: 11, color: '#9ca3af' }}>subjects</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'teachers' && (
          <div style={{ display: 'grid', gridTemplateColumns: selectedTeacher ? '1fr 1.2fr' : '1fr', gap: 20 }}>
            <div className="card">
              <div className="card-header"><span className="card-title">Select Teacher to View Details</span></div>
              <div style={{ display: 'grid', gap: 10 }}>
                {teachers.map((t, i) => (
                  <div
                    key={i}
                    onClick={() => loadTeacherDetail(i + 1)}
                    style={{
                      padding: '14px 16px',
                      border: `2px solid ${selectedTeacher === i + 1 ? '#7c3aed' : '#e1e4e8'}`,
                      borderRadius: 10,
                      cursor: 'pointer',
                      background: selectedTeacher === i + 1 ? '#f5f3ff' : 'var(--surface)',
                      transition: 'all 0.15s'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                      <div>
                        <div style={{ fontWeight: 600 }}>{t.teacher_name}</div>
                        <div style={{ fontSize: 13, color: '#6b7280' }}>{t.employee_id} · {t.designation || 'Teacher'}</div>
                      </div>
                      <div style={{ fontSize: 20, fontWeight: 700, color: getRatingColor(t.avg_rating), fontFamily: 'monospace' }}>
                        {t.avg_rating ? parseFloat(t.avg_rating).toFixed(2) : '—'}
                      </div>
                    </div>
                    {t.avg_rating && (
                      <div style={{ marginTop: 8 }}>
                        <div className="rating-bar-wrap" style={{ height: 4 }}>
                          <div className="rating-bar" style={{ width: `${(t.avg_rating / 5) * 100}%`, background: getRatingColor(t.avg_rating) }} />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {selectedTeacher && teacherDetail && (
              <div className="card">
                <div className="card-header">
                  <span className="card-title">{teacherDetail.teacher?.name}</span>
                  <button className="btn btn-ghost btn-sm" onClick={() => { setSelectedTeacher(null); setTeacherDetail(null) }}>✕</button>
                </div>
                <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 16 }}>
                  {teacherDetail.teacher?.employee_id} · {teacherDetail.teacher?.designation}
                </div>
                {teacherDetail.perSubject.map((s, i) => (
                  <div key={i} style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 16, marginBottom: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
                      <div>
                        <div style={{ fontWeight: 600 }}>{s.subject_name}</div>
                        <div style={{ display: 'flex', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
                          <span className="badge badge-blue">{s.code}</span>
                          <span className="badge badge-gray">Sec {s.section} · Sem {s.semester}</span>
                          <span className="badge badge-gray">{s.response_count} responses</span>
                        </div>
                      </div>
                      <div style={{ fontSize: 22, fontWeight: 700, color: '#7c3aed', fontFamily: 'monospace' }}>
                        {s.overall_avg ? parseFloat(s.overall_avg).toFixed(2) : '—'}
                      </div>
                    </div>
                    {QUESTION_LABELS.map((label, j) => {
                      const val = parseFloat(s[`avg_q${j + 1}`] || 0)
                      return (
                        <div key={j} style={{ marginBottom: 6 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 2 }}>
                            <span style={{ color: '#6b7280' }}>{label}</span>
                            <span style={{ fontWeight: 600 }}>{val.toFixed(1)}</span>
                          </div>
                          <div className="rating-bar-wrap" style={{ height: 3 }}>
                            <div className="rating-bar" style={{ width: `${(val / 5) * 100}%`, background: getRatingColor(val) }} />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'subjects' && (
          <div className="card">
            <div className="card-header"><span className="card-title">Subject-wise Feedback Report</span></div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Teacher</th>
                    <th>Section</th>
                    <th>Sem</th>
                    <th>Acad Year</th>
                    <th>Responses</th>
                    <th>Avg Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {subjects.map((s, i) => (
                    <tr key={i}>
                      <td><strong>{s.subject_name}</strong><br /><span className="badge badge-blue" style={{ fontSize: 11 }}>{s.code}</span></td>
                      <td>{s.teacher_name}</td>
                      <td>{s.section}</td>
                      <td>Sem {s.semester}</td>
                      <td>{s.academic_year}</td>
                      <td><span className="badge badge-gray">{s.response_count}</span></td>
                      <td>
                        {s.avg_rating ? (
                          <div className="rating-display">
                            <span style={{ fontFamily: 'monospace', fontWeight: 700, color: getRatingColor(s.avg_rating) }}>
                              {parseFloat(s.avg_rating).toFixed(2)}
                            </span>
                            <div className="rating-bar-wrap"><div className="rating-bar" style={{ width: `${(s.avg_rating / 5) * 100}%`, background: getRatingColor(s.avg_rating) }} /></div>
                          </div>
                        ) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
