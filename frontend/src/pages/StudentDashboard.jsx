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
    }).catch(() => setError('Failed to load data'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div style={{ minHeight:'100vh', background:'var(--bg)' }}>
        <Navbar />
        <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'60vh', flexDirection:'column', gap:16 }}>
          <div style={{ width:48, height:48, border:'4px solid var(--navy-light)', borderTopColor:'var(--navy)', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
          <p style={{ color:'var(--text2)' }}>Loading your dashboard...</p>
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      </div>
    )
  }

  const submitted = data.assignments.filter(a => a.feedbackSubmitted).length
  const total = data.assignments.length
  const pending = total - submitted
  const windowOpen = !!data.window

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)' }}>
      <Navbar />

      {/* Page Hero */}
      <div style={{
        background:'linear-gradient(135deg, #081d3f 0%, #0d2d5e 70%, #1a3f7a 100%)',
        padding:'32px 0', borderBottom:'3px solid #b5742a'
      }}>
        <div className="container">
          {error && <div className="alert alert-error">{error}</div>}
          {profile && (
            <div style={{ display:'flex', alignItems:'center', gap:20, flexWrap:'wrap' }}>
              <div style={{
                width:60, height:60, borderRadius:'50%',
                background:'rgba(181,116,42,0.2)', border:'2px solid #b5742a',
                display:'flex', alignItems:'center', justifyContent:'center',
                fontSize:24, fontWeight:700, color:'#f0c878', fontFamily:'Crimson Pro, serif'
              }}>
                {profile.name.charAt(0)}
              </div>
              <div>
                <h1 style={{ fontFamily:'Crimson Pro, serif', fontSize:26, fontWeight:700, color:'#ffffff', marginBottom:4 }}>
                  {profile.name}
                </h1>
                <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                  <span style={{ fontSize:13, color:'#9db5d8' }}>
                    📚 {profile.branch_name}
                  </span>
                  <span style={{ color:'#4a6a9a' }}>·</span>
                  <span style={{ fontSize:13, color:'#9db5d8' }}>Year {profile.year}</span>
                  <span style={{ color:'#4a6a9a' }}>·</span>
                  <span style={{ fontSize:13, color:'#9db5d8' }}>Sem {profile.semester}</span>
                  <span style={{ color:'#4a6a9a' }}>·</span>
                  <span style={{ fontSize:13, color:'#9db5d8' }}>Section {profile.section}</span>
                  <span style={{ color:'#4a6a9a' }}>·</span>
                  <span style={{ fontSize:13, color:'#b5742a', fontWeight:600 }}>{profile.roll_number}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="container" style={{ padding:'28px 24px' }}>

        {/* Stats Row */}
        <div className="stat-grid" style={{ marginBottom:24 }}>
          <div className="stat-card">
            <div className="stat-label">Total Subjects</div>
            <div className="stat-value">{total}</div>
            <div className="stat-sub">This semester</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Feedback Submitted</div>
            <div className="stat-value" style={{ color:'var(--success)' }}>{submitted}</div>
            <div className="stat-sub">Completed</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Pending</div>
            <div className="stat-value" style={{ color: pending > 0 ? 'var(--warning)' : 'var(--success)' }}>{pending}</div>
            <div className="stat-sub">{pending === 0 ? 'All done!' : 'Awaiting feedback'}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Window Status</div>
            <div style={{ marginTop:6 }}>
              {windowOpen ? (
                <span style={{
                  display:'inline-flex', alignItems:'center', gap:6,
                  background:'var(--success-light)', color:'var(--success)',
                  padding:'6px 14px', borderRadius:20, fontWeight:700, fontSize:14
                }}>
                  <span style={{ width:8, height:8, borderRadius:'50%', background:'var(--success)', display:'inline-block' }} />
                  Open
                </span>
              ) : (
                <span style={{
                  display:'inline-flex', alignItems:'center', gap:6,
                  background:'var(--danger-light)', color:'var(--danger)',
                  padding:'6px 14px', borderRadius:20, fontWeight:700, fontSize:14
                }}>
                  <span style={{ width:8, height:8, borderRadius:'50%', background:'var(--danger)', display:'inline-block' }} />
                  Closed
                </span>
              )}
            </div>
            <div className="stat-sub" style={{ marginTop:4 }}>{data.window?.title || 'No active window'}</div>
          </div>
        </div>

        {/* WINDOW CLOSED BANNER */}
        {!windowOpen && (
          <div style={{
            background:'linear-gradient(135deg, #fdf0e0, #fff8f0)',
            border:'2px solid #f0c888',
            borderRadius:16,
            padding:'40px 32px',
            textAlign:'center',
            marginBottom:24
          }}>
            <div style={{ fontSize:64, marginBottom:16 }}>🔒</div>
            <h2 style={{
              fontFamily:'Crimson Pro, serif', fontSize:26, fontWeight:700,
              color:'#b06a10', marginBottom:10
            }}>
              Feedback Window is Currently Closed
            </h2>
            <p style={{ color:'#8a5520', fontSize:15, maxWidth:480, margin:'0 auto', lineHeight:1.7 }}>
              The feedback submission window has not been opened by the administrator yet.
              Please check back later or contact your department admin for the schedule.
            </p>
            <div style={{
              marginTop:24, display:'inline-flex', alignItems:'center', gap:8,
              background:'#fef3c7', border:'1px solid #f0c888', borderRadius:10,
              padding:'10px 20px', color:'#78450a', fontSize:13
            }}>
              <span>📧</span>
              <span>Contact your HOD or Department Admin for the feedback schedule</span>
            </div>
          </div>
        )}

        {/* Subjects */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Your Subjects — Semester {profile?.semester}</span>
            {windowOpen && (
              <span style={{
                fontSize:12, fontWeight:600, color:'var(--success)',
                background:'var(--success-light)', padding:'4px 12px', borderRadius:20
              }}>
                ✓ Feedback Open
              </span>
            )}
          </div>

          {data.assignments.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📚</div>
              <p>No subjects assigned to your section yet.</p>
              <p style={{ fontSize:13, marginTop:8 }}>Contact your administrator if this seems incorrect.</p>
            </div>
          ) : (
            <div style={{ display:'grid', gap:14 }}>
              {data.assignments.map(a => (
                <div
                  key={a.id}
                  style={{
                    border:`1.5px solid ${a.feedbackSubmitted ? '#a8dfc0' : 'var(--border)'}`,
                    borderLeft:`4px solid ${a.feedbackSubmitted ? 'var(--success)' : windowOpen ? 'var(--teal)' : 'var(--border-dark)'}`,
                    borderRadius:12,
                    padding:'18px 20px',
                    display:'flex',
                    alignItems:'center',
                    justifyContent:'space-between',
                    background: a.feedbackSubmitted ? '#f0fdf5' : 'var(--surface)',
                    flexWrap:'wrap',
                    gap:14,
                    transition:'box-shadow 0.18s'
                  }}
                >
                  <div style={{ flex:1 }}>
                    <div style={{ fontWeight:700, fontSize:16, color:'var(--navy)', marginBottom:6, fontFamily:'Crimson Pro, serif' }}>
                      {a.subject_name}
                    </div>
                    <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:8 }}>
                      <span className="badge badge-navy">{a.subject_code}</span>
                      <span className="badge badge-teal">{a.credits} Credits</span>
                      <span className="badge badge-gray">Section {a.section}</span>
                    </div>
                    <div style={{ fontSize:13, color:'var(--text2)' }}>
                      <span style={{ fontWeight:600 }}>👨‍🏫 {a.teacher_name}</span>
                      {a.designation && <span style={{ color:'var(--text3)' }}> · {a.designation}</span>}
                    </div>
                  </div>

                  <div style={{ textAlign:'right', flexShrink:0 }}>
                    {a.feedbackSubmitted ? (
                      <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:4 }}>
                        <span style={{
                          display:'inline-flex', alignItems:'center', gap:6,
                          background:'var(--success-light)', color:'var(--success)',
                          padding:'8px 16px', borderRadius:10, fontWeight:700, fontSize:14
                        }}>
                          ✓ Submitted
                        </span>
                        <span style={{ fontSize:11, color:'var(--text3)' }}>Thank you for your feedback</span>
                      </div>
                    ) : windowOpen ? (
                      <button
                        className="btn btn-teal"
                        style={{ padding:'10px 20px', fontSize:14 }}
                        onClick={() => navigate('/student/feedback', { state: { assignment: a, window: data.window } })}
                      >
                        Give Feedback →
                      </button>
                    ) : (
                      <span style={{
                        display:'inline-flex', alignItems:'center', gap:6,
                        background:'var(--surface2)', color:'var(--text3)',
                        padding:'8px 14px', borderRadius:10, fontSize:13, fontWeight:500
                      }}>
                        🔒 Window Closed
                      </span>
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
