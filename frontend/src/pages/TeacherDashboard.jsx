import { useState, useEffect } from 'react'
import api from '../utils/api'
import Navbar from '../components/Navbar'

const Q_LABELS = ['Explains Clearly','Well Prepared','Encourages Questions','Helpful Feedback','Subject Knowledge','Uses Examples','Punctual','Appropriate Pace','Approachable','Overall Satisfaction']

const ratingColor = (v) => {
  const n = parseFloat(v)
  if (!n) return '#9ca3af'
  if (n >= 4) return '#1a8a4a'
  if (n >= 3) return '#b06a10'
  return '#c0311e'
}

// Spider/Radar chart for question-wise ratings
function RadarChart({ data, size = 240 }) {
  if (!data || data.length === 0) return null
  const cx = size / 2, cy = size / 2
  const r = size * 0.38
  const n = data.length
  const max = 5

  const getPoint = (i, val) => {
    const angle = (i / n) * 2 * Math.PI - Math.PI / 2
    const dist = (val / max) * r
    return { x: cx + dist * Math.cos(angle), y: cy + dist * Math.sin(angle) }
  }

  const gridLevels = [1, 2, 3, 4, 5]
  const dataPoints = data.map((d, i) => getPoint(i, parseFloat(d.value) || 0))
  const polyPoints = dataPoints.map(p => `${p.x},${p.y}`).join(' ')

  return (
    <svg width={size} height={size} style={{ overflow:'visible' }}>
      {/* Grid circles */}
      {gridLevels.map(level => (
        <polygon key={level}
          points={Array.from({ length: n }, (_, i) => { const p = getPoint(i, level); return `${p.x},${p.y}` }).join(' ')}
          fill="none" stroke="#e1e4e8" strokeWidth={1}
        />
      ))}
      {/* Axis lines */}
      {data.map((_, i) => { const p = getPoint(i, max); return <line key={i} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke="#d0d9ee" strokeWidth={1} /> })}
      {/* Data polygon */}
      <polygon points={polyPoints} fill="rgba(26,127,160,0.2)" stroke="#1a7fa0" strokeWidth={2} />
      {/* Data points */}
      {dataPoints.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={3} fill="#1a7fa0"><title>{data[i].label}: {data[i].value}</title></circle>)}
      {/* Labels */}
      {data.map((d, i) => {
        const labelP = getPoint(i, max * 1.2)
        return <text key={i} x={labelP.x} y={labelP.y} textAnchor="middle" dominantBaseline="middle" style={{ fontSize: 8.5, fill:'#6b7280', fontFamily:'DM Sans, sans-serif' }}>{d.label}</text>
      })}
    </svg>
  )
}

function RatingBar({ label, value, small }) {
  const pct = ((parseFloat(value) || 0) / 5) * 100
  return (
    <div style={{ marginBottom: small ? 6 : 10 }}>
      <div style={{ display:'flex', justifyContent:'space-between', fontSize: small ? 12 : 13, marginBottom:3 }}>
        <span style={{ color:'var(--text2)' }}>{label}</span>
        <span style={{ fontWeight:700, color: ratingColor(value), fontFamily:'monospace' }}>{value ? parseFloat(value).toFixed(2) : '—'}</span>
      </div>
      <div style={{ height: small ? 4 : 6, background:'var(--border)', borderRadius:3, overflow:'hidden' }}>
        <div style={{ height:'100%', width:`${pct}%`, background:`linear-gradient(90deg,var(--navy),${ratingColor(value)})`, borderRadius:3, transition:'width 0.5s ease' }} />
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
        <div style={{ width:44, height:44, border:'4px solid var(--navy-light)', borderTopColor:'var(--navy)', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    </div>
  )

  const radarData = feedback ? Q_LABELS.map((label, i) => ({
    label: label.split(' ')[0],
    value: parseFloat(feedback.stats[`avg_q${i+1}`] || 0)
  })) : []

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)' }}>
      <Navbar />
      <div style={{ background:'linear-gradient(135deg,#081d3f 0%,#0d2d5e 70%,#1a3f7a 100%)', padding:'28px 0', borderBottom:'3px solid #b5742a' }}>
        <div className="container">
          {profile && (
            <div style={{ display:'flex', alignItems:'center', gap:16 }}>
              <div style={{ width:56, height:56, borderRadius:'50%', background:'rgba(181,116,42,0.2)', border:'2px solid #b5742a', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, fontWeight:700, color:'#f0c878', fontFamily:'Crimson Pro,serif' }}>
                {profile.name.charAt(0)}
              </div>
              <div>
                <h1 style={{ fontFamily:'Crimson Pro,serif', fontSize:24, color:'#fff', fontWeight:700 }}>{profile.name}</h1>
                <p style={{ fontSize:13, color:'#9db5d8' }}>{profile.designation || 'Faculty'} · {profile.department_name} · ID: {profile.employee_id}</p>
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
                <div className="stat-label">Overall Avg Rating</div>
                <div className="stat-value" style={{ color: ratingColor(stats.overall.overall_avg) }}>
                  {stats.overall.overall_avg ? parseFloat(stats.overall.overall_avg).toFixed(2) : '—'}
                </div>
                <div className="stat-sub">out of 5.00</div>
              </div>
            </div>

            <div style={{ display:'grid', gridTemplateColumns: selected && feedback ? '1fr 1.4fr' : '1fr', gap:20 }}>
              {/* Subject cards */}
              <div className="card">
                <div className="card-header"><span className="card-title">Your Subjects</span><span style={{ fontSize:12, color:'var(--text3)' }}>Click to see analytics</span></div>
                {stats.perSubject.length === 0 ? (
                  <div className="empty-state"><div className="empty-state-icon">📊</div><p>No feedback collected yet</p></div>
                ) : (
                  <div style={{ display:'grid', gap:12 }}>
                    {stats.perSubject.map(s => (
                      <div key={s.assignment_id} onClick={() => loadFeedback(s.assignment_id)}
                        style={{ border:`2px solid ${selected===s.assignment_id?'var(--teal)':'var(--border)'}`, borderLeft:`4px solid ${s.avg_rating?ratingColor(s.avg_rating):'var(--border)'}`, borderRadius:12, padding:'14px 16px', cursor:'pointer', background:selected===s.assignment_id?'var(--teal-light)':'var(--surface)', transition:'all 0.18s' }}>
                        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:8 }}>
                          <div>
                            <div style={{ fontWeight:700, color:'var(--navy)', fontFamily:'Crimson Pro,serif', fontSize:15 }}>{s.subject_name}</div>
                            <div style={{ display:'flex', gap:6, marginTop:4, flexWrap:'wrap' }}>
                              <span className="badge badge-navy">{s.code}</span>
                              <span className="badge badge-gray">Sem {s.semester}</span>
                              <span className="badge badge-gray">Sec {s.section}</span>
                            </div>
                          </div>
                          <div style={{ textAlign:'right' }}>
                            <div style={{ fontSize:24, fontWeight:700, color: ratingColor(s.avg_rating), fontFamily:'Crimson Pro,serif' }}>{s.avg_rating ? parseFloat(s.avg_rating).toFixed(2) : '—'}</div>
                            <div style={{ fontSize:11, color:'var(--text3)' }}>{s.response_count} responses</div>
                          </div>
                        </div>
                        {s.avg_rating && <div style={{ marginTop:8 }}><div className="rating-bar-wrap" style={{ height:4 }}><div className="rating-bar" style={{ width:`${(s.avg_rating/5)*100}%` }} /></div></div>}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Feedback detail with charts */}
              {selected && feedback && (
                <div style={{ display:'grid', gap:20 }}>
                  {/* Radar chart card */}
                  <div className="card">
                    <div className="card-header">
                      <span className="card-title">Performance Radar</span>
                      <button className="btn btn-ghost btn-sm" onClick={() => { setSelected(null); setFeedback(null) }}>✕ Close</button>
                    </div>
                    <div style={{ display:'flex', justifyContent:'center', padding:'8px 0' }}>
                      <RadarChart data={radarData} size={220} />
                    </div>
                    <div style={{ display:'flex', justifyContent:'center', gap:20, marginTop:8 }}>
                      <span style={{ fontSize:12, color:'var(--text3)', display:'flex', alignItems:'center', gap:4 }}><div style={{ width:12, height:3, background:'#1a7fa0', borderRadius:2 }} />Your rating</span>
                      <span style={{ fontSize:12, color:'var(--text3)' }}>Total responses: <strong>{feedback.stats.response_count}</strong></span>
                    </div>
                  </div>

                  {/* Bar chart of each question */}
                  <div className="card">
                    <div className="card-header"><span className="card-title">Question-wise Ratings</span></div>
                    {Q_LABELS.map((label, i) => (
                      <RatingBar key={i} label={label} value={parseFloat(feedback.stats[`avg_q${i+1}`] || 0).toFixed(2)} />
                    ))}
                  </div>

                  {/* Comments */}
                  <div className="card">
                    <div className="card-header"><span className="card-title">Student Comments ({feedback.comments.length})</span></div>
                    {feedback.comments.length === 0 ? (
                      <p style={{ color:'var(--text3)', fontSize:14 }}>No comments for this subject.</p>
                    ) : (
                      <div style={{ display:'grid', gap:10, maxHeight:260, overflowY:'auto' }}>
                        {feedback.comments.map((c, i) => (
                          <div key={i} style={{ background:'var(--surface2)', borderRadius:10, padding:'10px 14px', fontSize:14, color:'var(--text)', borderLeft:'3px solid var(--teal)' }}>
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
