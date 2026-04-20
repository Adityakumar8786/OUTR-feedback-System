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

function BarChart({ data, color='#1a7fa0', height=160 }) {
  if (!data || data.length === 0) return <p style={{ color:'var(--text3)', fontSize:13 }}>No data yet</p>
  const max = Math.max(...data.map(d => parseFloat(d.value)||0), 0.1)
  return (
    <div style={{ display:'flex', alignItems:'flex-end', gap:6, height, padding:'8px 0' }}>
      {data.map((d, i) => {
        const pct = (parseFloat(d.value)||0) / max
        return (
          <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:3, height:'100%', justifyContent:'flex-end' }}>
            <span style={{ fontSize:9, fontWeight:700, color, fontFamily:'monospace' }}>{parseFloat(d.value||0).toFixed(1)}</span>
            <div title={`${d.name}: ${d.value}`} style={{ width:'100%', background:color, height:`${Math.max(pct*(height-40),4)}px`, borderRadius:'4px 4px 0 0', opacity:0.75+pct*0.25, transition:'height 0.5s ease', cursor:'default' }} />
            <span style={{ fontSize:9, color:'var(--text3)', textAlign:'center', lineHeight:1.2, maxWidth:56, overflow:'hidden', whiteSpace:'nowrap', textOverflow:'ellipsis' }}>{d.name}</span>
          </div>
        )
      })}
    </div>
  )
}

function RatingBar({ label, value, small }) {
  const pct = ((parseFloat(value)||0)/5)*100
  return (
    <div style={{ marginBottom: small ? 5 : 8 }}>
      <div style={{ display:'flex', justifyContent:'space-between', fontSize: small ? 11 : 13, marginBottom:2 }}>
        <span style={{ color:'var(--text2)' }}>{label}</span>
        <span style={{ fontWeight:700, color:ratingColor(value), fontFamily:'monospace' }}>{value?parseFloat(value).toFixed(1):'—'}</span>
      </div>
      <div style={{ height: small ? 3 : 5, background:'var(--border)', borderRadius:3, overflow:'hidden' }}>
        <div style={{ height:'100%', width:`${pct}%`, background:`linear-gradient(90deg,var(--navy),${ratingColor(value)})`, borderRadius:3 }} />
      </div>
    </div>
  )
}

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
    Promise.all([api.get('/hod/stats'), api.get('/hod/teachers'), api.get('/hod/subjects')])
      .then(([d, t, s]) => { setDeptStats(d.data); setTeachers(t.data); setSubjects(s.data) })
      .catch(() => setError('Failed to load data'))
      .finally(() => setLoading(false))
  }, [])

  const loadTeacherDetail = async (id) => {
    setSelectedTeacher(id); setTeacherDetail(null)
    try { const res = await api.get(`/hod/teachers/${id}`); setTeacherDetail(res.data) }
    catch { setError('Failed to load teacher details') }
  }

  const exportCSV = () => {
    const rows = [['Teacher','Designation','Subjects','Responses','Avg Rating'],
      ...teachers.map(t => [t.teacher_name, t.designation||'', t.subjects_assigned, t.total_responses, t.avg_rating ? parseFloat(t.avg_rating).toFixed(2) : 'N/A'])]
    const csv = rows.map(r => r.join(',')).join('\n')
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv],{type:'text/csv'})); a.download='department_report.csv'; a.click()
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

  const teacherChartData = [...teachers].sort((a,b)=>(b.avg_rating||0)-(a.avg_rating||0)).slice(0,8)
    .map(t => ({ name: t.teacher_name.split(' ')[0], value: parseFloat(t.avg_rating||0).toFixed(2) }))

  const subjectChartData = subjects.filter(s=>s.avg_rating).slice(0,8)
    .map(s => ({ name: s.code || s.subject_name?.slice(0,6), value: parseFloat(s.avg_rating||0).toFixed(2) }))

  const medals = ['🥇','🥈','🥉']

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)' }}>
      <Navbar />
      <div style={{ background:'linear-gradient(135deg,#081d3f 0%,#0d2d5e 70%,#1a3f7a 100%)', padding:'28px 0', borderBottom:'3px solid #b5742a' }}>
        <div className="container">
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:12 }}>
            <div>
              <h1 style={{ fontFamily:'Crimson Pro,serif', fontSize:24, color:'#fff', fontWeight:700 }}>HOD Dashboard</h1>
              <p style={{ fontSize:13, color:'#9db5d8' }}>{deptStats?.department?.name} — Department Analytics</p>
            </div>
            <button onClick={exportCSV} style={{ padding:'8px 18px', background:'rgba(181,116,42,0.2)', border:'1.5px solid #b5742a', color:'#f0c878', borderRadius:10, cursor:'pointer', fontSize:13, fontWeight:600, fontFamily:'DM Sans,sans-serif' }}>
              📥 Export CSV
            </button>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding:'28px 24px' }}>
        {error && <div className="alert alert-error">{error}</div>}

        {deptStats && (
          <div className="stat-grid">
            <div className="stat-card"><div className="stat-label">Teachers</div><div className="stat-value">{deptStats.teacherCount}</div></div>
            <div className="stat-card"><div className="stat-label">Students</div><div className="stat-value">{deptStats.studentCount}</div></div>
            <div className="stat-card"><div className="stat-label">Feedback Collected</div><div className="stat-value">{deptStats.feedbackCount}</div></div>
            <div className="stat-card">
              <div className="stat-label">Dept Avg Rating</div>
              <div className="stat-value" style={{ color:ratingColor(deptStats.avgRating) }}>{deptStats.avgRating || '—'}</div>
              <div className="stat-sub">out of 5.00</div>
            </div>
          </div>
        )}

        <div className="tabs">
          {[{k:'overview',l:'📊 Overview'},{k:'teachers',l:'👨‍🏫 Teachers'},{k:'subjects',l:'📚 Subjects'}].map(t => (
            <button key={t.k} className={`tab ${activeTab===t.k?'active':''}`} onClick={() => setActiveTab(t.k)}>{t.l}</button>
          ))}
        </div>

        {/* ── OVERVIEW ── */}
        {activeTab === 'overview' && (
          <>
            {/* Charts */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, marginBottom:20 }}>
              <div className="card">
                <div className="card-header"><span className="card-title">Teacher Ratings</span><span style={{ fontSize:11, color:'var(--text3)' }}>Top 8 by rating</span></div>
                <BarChart data={teacherChartData} color="#0d2d5e" height={160} />
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:11, color:'var(--text3)', marginTop:4 }}>
                  <span>0</span><span>Rating out of 5</span><span>5</span>
                </div>
              </div>
              <div className="card">
                <div className="card-header"><span className="card-title">Subject Ratings</span><span style={{ fontSize:11, color:'var(--text3)' }}>By subject code</span></div>
                <BarChart data={subjectChartData} color="#1a7fa0" height={160} />
                {subjectChartData.length === 0 && <p style={{ color:'var(--text3)', fontSize:13 }}>No subject feedback yet</p>}
              </div>
            </div>

            {/* Ranking */}
            <div className="card">
              <div className="card-header"><span className="card-title">Teacher Ranking</span></div>
              {teachers.length === 0 ? (
                <div className="empty-state"><div className="empty-state-icon">📊</div><p>No feedback data available</p></div>
              ) : (
                <div style={{ display:'grid', gap:10 }}>
                  {[...teachers].sort((a,b)=>(b.avg_rating||0)-(a.avg_rating||0)).map((t,i) => (
                    <div key={i} style={{ display:'flex', alignItems:'center', gap:14, padding:'14px 16px', border:'1px solid var(--border)', borderRadius:12, background:i===0?'#fffbeb':i===1?'#f8faff':'var(--surface)', borderLeft:`4px solid ${i===0?'#b5742a':i===1?'#9db5d8':i===2?'#c8a060':'var(--border)'}`, flexWrap:'wrap' }}>
                      <div style={{ fontSize:26, flexShrink:0 }}>{medals[i] || <span style={{ fontWeight:700, color:'var(--text3)', fontSize:14 }}>#{i+1}</span>}</div>
                      <div style={{ flex:1 }}>
                        <div style={{ fontWeight:700, color:'var(--navy)', fontFamily:'Crimson Pro,serif' }}>{t.teacher_name}</div>
                        <div style={{ fontSize:12, color:'var(--text2)' }}>{t.designation||'Faculty'} · ID: {t.employee_id}</div>
                        {t.avg_rating && <div style={{ marginTop:6 }}><div className="rating-bar-wrap" style={{ height:4 }}><div className="rating-bar" style={{ width:`${(t.avg_rating/5)*100}%`, background:ratingColor(t.avg_rating) }} /></div></div>}
                      </div>
                      <div style={{ display:'flex', gap:20, flexWrap:'wrap' }}>
                        <div style={{ textAlign:'center' }}>
                          <div style={{ fontSize:22, fontWeight:700, color:ratingColor(t.avg_rating), fontFamily:'Crimson Pro,serif' }}>{t.avg_rating?parseFloat(t.avg_rating).toFixed(2):'—'}</div>
                          <div style={{ fontSize:11, color:'var(--text3)' }}>avg rating</div>
                        </div>
                        <div style={{ textAlign:'center' }}>
                          <div style={{ fontSize:18, fontWeight:700, color:'var(--navy)' }}>{t.total_responses||0}</div>
                          <div style={{ fontSize:11, color:'var(--text3)' }}>responses</div>
                        </div>
                        <div style={{ textAlign:'center' }}>
                          <div style={{ fontSize:18, fontWeight:700, color:'var(--navy)' }}>{t.subjects_assigned||0}</div>
                          <div style={{ fontSize:11, color:'var(--text3)' }}>subjects</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {/* ── TEACHERS ── */}
        {activeTab === 'teachers' && (
          <div style={{ display:'grid', gridTemplateColumns: selectedTeacher ? '1fr 1.3fr' : '1fr', gap:20, alignItems:'start' }}>
            <div className="card">
              <div className="card-header"><span className="card-title">Select Teacher</span></div>
              <div style={{ display:'grid', gap:10 }}>
                {teachers.map((t,i) => (
                  <div key={i} onClick={() => loadTeacherDetail(t.id)}
                    style={{ padding:'14px 16px', borderRadius:12, cursor:'pointer', border:`2px solid ${selectedTeacher===t.id?'var(--navy)':'var(--border)'}`, background:selectedTeacher===t.id?'var(--navy-light)':'var(--surface)', transition:'all 0.18s' }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:8 }}>
                      <div>
                        <div style={{ fontWeight:700, color:'var(--navy)', fontFamily:'Crimson Pro,serif' }}>{t.teacher_name}</div>
                        <div style={{ fontSize:12, color:'var(--text2)' }}>{t.employee_id} · {t.designation||'Faculty'}</div>
                      </div>
                      <div style={{ fontSize:20, fontWeight:700, color:ratingColor(t.avg_rating), fontFamily:'Crimson Pro,serif' }}>{t.avg_rating?parseFloat(t.avg_rating).toFixed(2):'—'}</div>
                    </div>
                    {t.avg_rating && <div style={{ marginTop:8 }}><div className="rating-bar-wrap" style={{ height:4 }}><div className="rating-bar" style={{ width:`${(t.avg_rating/5)*100}%`, background:ratingColor(t.avg_rating) }} /></div></div>}
                  </div>
                ))}
              </div>
            </div>

            {selectedTeacher && teacherDetail && (
              <div style={{ display:'grid', gap:16 }}>
                <div className="card">
                  <div className="card-header">
                    <span className="card-title">{teacherDetail.teacher?.name}</span>
                    <button className="btn btn-ghost btn-sm" onClick={() => { setSelectedTeacher(null); setTeacherDetail(null) }}>✕</button>
                  </div>
                  <p style={{ fontSize:13, color:'var(--text2)', marginBottom:16 }}>{teacherDetail.teacher?.employee_id} · {teacherDetail.teacher?.designation}</p>
                  {teacherDetail.perSubject.map((s,i) => (
                    <div key={i} style={{ border:'1px solid var(--border)', borderRadius:12, padding:'14px 16px', marginBottom:12 }}>
                      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:10, flexWrap:'wrap', gap:8 }}>
                        <div>
                          <div style={{ fontWeight:700, color:'var(--navy)', fontFamily:'Crimson Pro,serif' }}>{s.subject_name}</div>
                          <div style={{ display:'flex', gap:6, marginTop:4, flexWrap:'wrap' }}>
                            <span className="badge badge-teal">{s.code}</span>
                            <span className="badge badge-gray">Sec {s.section} · Sem {s.semester}</span>
                            <span className="badge badge-gray">{s.response_count} responses</span>
                          </div>
                        </div>
                        <div style={{ fontSize:22, fontWeight:700, color:ratingColor(s.overall_avg), fontFamily:'Crimson Pro,serif' }}>{s.overall_avg?parseFloat(s.overall_avg).toFixed(2):'—'}</div>
                      </div>
                      {Q_LABELS.map((label,j) => <RatingBar key={j} label={label} value={s[`avg_q${j+1}`]} small />)}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── SUBJECTS ── */}
        {activeTab === 'subjects' && (
          <>
            {/* Subject chart */}
            {subjectChartData.length > 0 && (
              <div className="card" style={{ marginBottom:20 }}>
                <div className="card-header"><span className="card-title">Subject-wise Rating Chart</span></div>
                <BarChart data={subjectChartData} color="#1a7fa0" height={160} />
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:11, color:'var(--text3)', marginTop:4 }}>
                  <span>0</span><span>Rating out of 5</span><span>5</span>
                </div>
              </div>
            )}
            <div className="card">
              <div className="card-header"><span className="card-title">Subject-wise Feedback</span></div>
              <div className="table-wrap"><table>
                <thead><tr><th>Subject</th><th>Teacher</th><th>Section</th><th>Semester</th><th>Year</th><th>Responses</th><th>Avg Rating</th></tr></thead>
                <tbody>{subjects.map((s,i) => (
                  <tr key={i}>
                    <td><strong>{s.subject_name}</strong><div><span className="badge badge-navy" style={{ fontSize:10 }}>{s.code}</span></div></td>
                    <td>{s.teacher_name}</td>
                    <td>{s.section}</td>
                    <td>Sem {s.semester}</td>
                    <td>{s.academic_year}</td>
                    <td><span className="badge badge-gray">{s.response_count}</span></td>
                    <td>{s.avg_rating ? (
                      <div className="rating-display">
                        <span style={{ fontFamily:'monospace', fontWeight:700, color:ratingColor(s.avg_rating), minWidth:40 }}>{parseFloat(s.avg_rating).toFixed(2)}</span>
                        <div className="rating-bar-wrap"><div className="rating-bar" style={{ width:`${(s.avg_rating/5)*100}%`, background:ratingColor(s.avg_rating) }} /></div>
                      </div>
                    ) : <span style={{ color:'var(--text3)' }}>No data</span>}</td>
                  </tr>
                ))}</tbody>
              </table></div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
