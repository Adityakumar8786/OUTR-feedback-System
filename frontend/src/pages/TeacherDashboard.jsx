import { useState, useEffect } from 'react'
import api from '../utils/api'
import Navbar from '../components/Navbar'

const Q_LABELS = ['Explains Clearly','Well Prepared','Encourages Questions','Helpful Feedback','Subject Knowledge','Uses Examples','Punctual','Appropriate Pace','Approachable','Overall Satisfaction']

function RatingBar({ label, value }) {
  const pct = ((value || 0) / 5) * 100
  const color = value >= 4 ? '#1a8a4a' : value >= 3 ? '#b06a10' : '#c0311e'
  return (
    <div style={{ marginBottom:10 }}>
      <div style={{ display:'flex', justifyContent:'space-between', fontSize:13, marginBottom:4 }}>
        <span style={{ color:'var(--text2)' }}>{label}</span>
        <span style={{ fontWeight:700, color, fontFamily:'monospace' }}>{value ? parseFloat(value).toFixed(2) : '—'}</span>
      </div>
      <div style={{ height:6, background:'var(--border)', borderRadius:3, overflow:'hidden' }}>
        <div style={{ height:'100%', width:`${pct}%`, background:`linear-gradient(90deg, var(--navy), ${color})`, borderRadius:3, transition:'width 0.5s ease' }} />
      </div>
    </div>
  )
}

export default function TeacherDashboard() {
  const [profile, setProfile] = useState(null)
  const [stats, setStats] = useState(null)
  const [selected, setSelected] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api.get('/teacher/profile'), api.get('/teacher/stats')])
      .then(([p, s]) => { setProfile(p.data); setStats(s.data) })
      .catch(() => setError('Failed to load data'))
      .finally(() => setLoading(false))
  }, [])

  const loadFeedback = async (assignmentId) => {
    setSelected(assignmentId); setFeedback(null)
    try { const res = await api.get(`/teacher/feedback/${assignmentId}`); setFeedback(res.data) }
    catch { setError('Failed to load feedback details') }
  }

  if (loading) return (
    <div style={{ minHeight:'100vh', background:'var(--bg)' }}>
      <Navbar />
      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'60vh', flexDirection:'column', gap:16 }}>
        <div style={{ width:48, height:48, border:'4px solid var(--navy-light)', borderTopColor:'var(--navy)', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    </div>
  )

  const overallColor = (v) => {
    if (!v) return 'var(--text3)'
    const n = parseFloat(v)
    if (n >= 4) return '#1a8a4a'
    if (n >= 3) return '#b06a10'
    return '#c0311e'
  }

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)' }}>
      <Navbar />
      <div style={{
        background:'linear-gradient(135deg, #081d3f 0%, #0d2d5e 70%, #1a3f7a 100%)',
        padding:'28px 0', borderBottom:'3px solid #b5742a'
      }}>
        <div className="container">
          {profile && (
            <div style={{ display:'flex', alignItems:'center', gap:16 }}>
              <div style={{ width:56, height:56, borderRadius:'50%', background:'rgba(181,116,42,0.2)', border:'2px solid #b5742a', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, fontWeight:700, color:'#f0c878', fontFamily:'Crimson Pro, serif' }}>
                {profile.name.charAt(0)}
              </div>
              <div>
                <h1 style={{ fontFamily:'Crimson Pro, serif', fontSize:24, color:'#fff', fontWeight:700 }}>
                  {profile.name}
                </h1>
                <p style={{ fontSize:13, color:'#9db5d8' }}>
                  {profile.designation || 'Faculty'} · {profile.department_name} · ID: {profile.employee_id}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="container" style={{ padding:'28px 24px' }}>
        {error && <div className="alert alert-error">{error}</div>}

        {stats && (
          <>
            <div className="stat-grid">
              <div className="stat-card"><div className="stat-label">Subjects Assigned</div><div className="stat-value">{stats.overall.total_subjects || 0}</div></div>
              <div className="stat-card"><div className="stat-label">Total Responses</div><div className="stat-value">{stats.overall.total_responses || 0}</div></div>
              <div className="stat-card">
                <div className="stat-label">Overall Rating</div>
                <div className="stat-value" style={{ color: overallColor(stats.overall.overall_avg) }}>
                  {stats.overall.overall_avg ? parseFloat(stats.overall.overall_avg).toFixed(2) : '—'}
                </div>
                <div className="stat-sub">out of 5.00</div>
              </div>
            </div>

            <div style={{ display:'grid', gridTemplateColumns: selected ? '1fr 1.3fr' : '1fr', gap:20, alignItems:'start' }}>
              {/* Subject list */}
              <div className="card">
                <div className="card-header">
                  <span className="card-title">Your Subjects</span>
                  <span style={{ fontSize:12, color:'var(--text3)' }}>Click to view feedback</span>
                </div>
                {stats.perSubject.length === 0 ? (
                  <div className="empty-state"><div className="empty-state-icon">📊</div><p>No feedback collected yet</p></div>
                ) : (
                  <div style={{ display:'grid', gap:12 }}>
                    {stats.perSubject.map(s => (
                      <div
                        key={s.assignment_id}
                        onClick={() => loadFeedback(s.assignment_id)}
                        style={{
                          border:`2px solid ${selected === s.assignment_id ? 'var(--teal)' : 'var(--border)'}`,
                          borderLeft:`4px solid ${selected === s.assignment_id ? 'var(--teal)' : s.avg_rating ? overallColor(s.avg_rating) : 'var(--border)'}`,
                          borderRadius:12, padding:'16px 18px', cursor:'pointer',
                          background: selected === s.assignment_id ? 'var(--teal-light)' : 'var(--surface)',
                          transition:'all 0.18s'
                        }}
                      >
                        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:8 }}>
                          <div>
                            <div style={{ fontWeight:700, color:'var(--navy)', fontFamily:'Crimson Pro, serif', fontSize:16 }}>{s.subject_name}</div>
                            <div style={{ display:'flex', gap:6, marginTop:5, flexWrap:'wrap' }}>
                              <span className="badge badge-navy">{s.code}</span>
                              <span className="badge badge-gray">Sem {s.semester}</span>
                              <span className="badge badge-gray">Sec {s.section}</span>
                              <span className="badge badge-gray">{s.academic_year}</span>
                            </div>
                          </div>
                          <div style={{ textAlign:'right' }}>
                            <div style={{ fontSize:26, fontWeight:700, color: overallColor(s.avg_rating), fontFamily:'Crimson Pro, serif' }}>
                              {s.avg_rating ? parseFloat(s.avg_rating).toFixed(2) : '—'}
                            </div>
                            <div style={{ fontSize:11, color:'var(--text3)' }}>{s.response_count} responses</div>
                          </div>
                        </div>
                        {s.avg_rating && (
                          <div style={{ marginTop:10 }}>
                            <div className="rating-bar-wrap" style={{ height:4 }}>
                              <div className="rating-bar" style={{ width:`${(s.avg_rating/5)*100}%` }} />
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Feedback Detail */}
              {selected && feedback && (
                <div className="card">
                  <div className="card-header">
                    <span className="card-title">Feedback Analysis</span>
                    <button className="btn btn-ghost btn-sm" onClick={() => { setSelected(null); setFeedback(null) }}>✕ Close</button>
                  </div>

                  <div style={{ marginBottom:20, padding:'14px 16px', background:'var(--navy-light)', borderRadius:10, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                    <span style={{ fontSize:13, color:'var(--text2)' }}>{feedback.stats.response_count} students rated</span>
                    <span style={{ fontSize:22, fontWeight:700, color: overallColor(feedback.stats.overall_avg), fontFamily:'Crimson Pro, serif' }}>
                      {feedback.stats.overall_avg ? parseFloat(feedback.stats.overall_avg).toFixed(2) : '—'} / 5.00
                    </span>
                  </div>

                  <div style={{ marginBottom:20 }}>
                    <div style={{ fontSize:12, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.07em', color:'var(--text3)', marginBottom:12 }}>Question-wise Ratings</div>
                    {Q_LABELS.map((label, i) => (
                      <RatingBar key={i} label={label} value={parseFloat(feedback.stats[`avg_q${i+1}`] || 0).toFixed(2)} />
                    ))}
                  </div>

                  <div style={{ borderTop:'1px solid var(--border)', paddingTop:16 }}>
                    <div style={{ fontSize:12, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.07em', color:'var(--text3)', marginBottom:12 }}>Student Comments ({feedback.comments.length})</div>
                    {feedback.comments.length === 0 ? (
                      <p style={{ color:'var(--text3)', fontSize:14 }}>No comments submitted for this subject.</p>
                    ) : (
                      <div style={{ display:'grid', gap:10, maxHeight:280, overflowY:'auto' }}>
                        {feedback.comments.map((c, i) => (
                          <div key={i} style={{ background:'var(--surface2)', borderRadius:10, padding:'12px 14px', fontSize:14, color:'var(--text)', borderLeft:'3px solid var(--teal)' }}>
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
