import { useState, useEffect } from 'react'
import api from '../utils/api'
import Navbar from '../components/Navbar'
import Modal from '../components/Modal'

const TABS = ['Overview','Departments','Branches','Subjects','Teachers','HODs','Students','Assignments','Feedback Windows']

// ── Simple bar chart component ──────────────────────────────
function BarChart({ data, color = '#1a7fa0', height = 160, label = 'value' }) {
  if (!data || data.length === 0) return <p style={{ color:'var(--text3)', fontSize:13 }}>No data yet</p>
  const max = Math.max(...data.map(d => parseFloat(d.value) || 0), 0.1)
  return (
    <div style={{ display:'flex', alignItems:'flex-end', gap:8, height, padding:'8px 0' }}>
      {data.map((d, i) => {
        const pct = (parseFloat(d.value) || 0) / max
        return (
          <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:4, height:'100%', justifyContent:'flex-end' }}>
            <span style={{ fontSize:10, fontWeight:700, color, fontFamily:'monospace' }}>{parseFloat(d.value||0).toFixed(1)}</span>
            <div
              title={`${d.name}: ${d.value}`}
              style={{
                width:'100%', background: color,
                height: `${Math.max(pct * (height - 40), 4)}px`,
                borderRadius:'4px 4px 0 0',
                opacity: 0.75 + pct * 0.25,
                transition:'height 0.5s ease',
                cursor:'default'
              }}
            />
            <span style={{ fontSize:9, color:'var(--text3)', textAlign:'center', lineHeight:1.2, maxWidth:60, overflow:'hidden', whiteSpace:'nowrap', textOverflow:'ellipsis' }}>{d.name}</span>
          </div>
        )
      })}
    </div>
  )
}

// ── Donut chart component ────────────────────────────────────
function DonutChart({ segments, size = 120 }) {
  if (!segments || segments.length === 0) return null
  const total = segments.reduce((s, x) => s + (x.value || 0), 0)
  if (total === 0) return <p style={{ color:'var(--text3)', fontSize:13 }}>No data yet</p>
  let cum = 0
  const cx = size / 2, cy = size / 2, r = size * 0.38, ir = size * 0.22
  const COLORS = ['#0d2d5e','#1a7fa0','#b5742a','#1a8a4a','#c0311e','#7c3aed','#0891b2']
  const arcs = segments.map((seg, i) => {
    const frac = seg.value / total
    const startAngle = (cum / total) * 2 * Math.PI - Math.PI / 2
    cum += seg.value
    const endAngle = (cum / total) * 2 * Math.PI - Math.PI / 2
    const x1 = cx + r * Math.cos(startAngle), y1 = cy + r * Math.sin(startAngle)
    const x2 = cx + r * Math.cos(endAngle),   y2 = cy + r * Math.sin(endAngle)
    const ix1= cx + ir* Math.cos(endAngle),   iy1= cy + ir* Math.sin(endAngle)
    const ix2= cx + ir* Math.cos(startAngle), iy2= cy + ir* Math.sin(startAngle)
    const large = frac > 0.5 ? 1 : 0
    return { d: `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} L ${ix1} ${iy1} A ${ir} ${ir} 0 ${large} 0 ${ix2} ${iy2} Z`, color: COLORS[i % COLORS.length], ...seg }
  })
  return (
    <div style={{ display:'flex', alignItems:'center', gap:16, flexWrap:'wrap' }}>
      <svg width={size} height={size}>
        {arcs.map((a, i) => <path key={i} d={a.d} fill={a.color} opacity={0.85}><title>{a.name}: {a.value}</title></path>)}
        <text x={cx} y={cy+1} textAnchor="middle" dominantBaseline="middle" style={{ fontSize: size*0.14, fontWeight:700, fill:'#0d2d5e', fontFamily:'Crimson Pro, serif' }}>{total}</text>
      </svg>
      <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
        {arcs.map((a, i) => (
          <div key={i} style={{ display:'flex', alignItems:'center', gap:6 }}>
            <div style={{ width:10, height:10, borderRadius:2, background:a.color, flexShrink:0 }} />
            <span style={{ fontSize:12, color:'var(--text2)' }}>{a.name}</span>
            <span style={{ fontSize:12, fontWeight:700, color:'var(--navy)', marginLeft:'auto', paddingLeft:8, fontFamily:'monospace' }}>{a.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('Overview')
  const [report, setReport] = useState(null)
  const [departments, setDepartments] = useState([])
  const [branches, setBranches] = useState([])
  const [subjects, setSubjects] = useState([])
  const [teachers, setTeachers] = useState([])
  const [hods, setHods] = useState([])
  const [students, setStudents] = useState([])
  const [assignments, setAssignments] = useState([])
  const [windows, setWindows] = useState([])
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({})
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [pageLoading, setPageLoading] = useState(true)

  useEffect(() => { loadAll() }, [])

  const loadAll = async () => {
    try {
      const [r, d, b, s, t, h, st, a, w] = await Promise.all([
        api.get('/admin/report'),
        api.get('/admin/departments'),
        api.get('/admin/branches'),
        api.get('/admin/subjects'),
        api.get('/admin/teachers'),
        api.get('/admin/hods'),
        api.get('/admin/students'),
        api.get('/admin/assignments'),
        api.get('/admin/feedback-windows')
      ])
      setReport(r.data); setDepartments(d.data); setBranches(b.data)
      setSubjects(s.data); setTeachers(t.data); setHods(h.data)
      setStudents(st.data); setAssignments(a.data); setWindows(w.data)
    } catch { setError('Failed to load data') } finally { setPageLoading(false) }
  }

  const openModal = (type, item = {}) => { setForm({ ...item }); setModal(type); setError('') }
  const closeModal = () => { setModal(null); setForm({}); setError('') }
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const showSuccess = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(''), 3500) }

  const handleSubmit = async (e, endpoint, method = 'post') => {
    e.preventDefault(); setLoading(true); setError('')
    try {
      if (method === 'put') await api.put(`/admin/${endpoint}/${form.id}`, form)
      else {
        const res = await api.post(`/admin/${endpoint}`, form)
        if (res.data.defaultPassword) showSuccess(`Created! Default password: ${res.data.defaultPassword}`)
      }
      if (!success) showSuccess('Saved successfully')
      closeModal(); loadAll()
    } catch (err) { setError(err.response?.data?.message || 'Error saving') }
    finally { setLoading(false) }
  }

  const handleDelete = async (endpoint, id, label = 'this item') => {
    if (!window.confirm(`Delete ${label}? This cannot be undone.`)) return
    try { await api.delete(`/admin/${endpoint}/${id}`); showSuccess('Deleted successfully'); loadAll() }
    catch (err) { setError(err.response?.data?.message || 'Error deleting') }
  }

  const handleToggleWindow = async (id) => {
    try { await api.patch(`/admin/feedback-windows/${id}/toggle`); loadAll() }
    catch { setError('Error toggling window') }
  }

  const handleResetPassword = async (id, name) => {
    if (!window.confirm(`Reset ${name}'s password to their roll number?`)) return
    try { const res = await api.patch(`/admin/students/${id}/reset-password`); showSuccess(res.data.message) }
    catch { setError('Failed to reset password') }
  }

  const handleBulkUpload = async (e) => {
    const file = e.target.files[0]; if (!file) return
    const fd = new FormData(); fd.append('file', file)
    try {
      const res = await api.post('/admin/students/bulk-upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      showSuccess(`✓ Uploaded ${res.data.uploaded} students. ${res.data.errors.length} errors.`)
      loadAll()
    } catch { setError('Upload failed') }
    e.target.value = ''
  }

  if (pageLoading) return (
    <div style={{ minHeight:'100vh', background:'var(--bg)' }}>
      <Navbar />
      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'60vh', flexDirection:'column', gap:16 }}>
        <div style={{ width:44, height:44, border:'4px solid var(--navy-light)', borderTopColor:'var(--navy)', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        <p style={{ color:'var(--text2)' }}>Loading admin panel...</p>
      </div>
    </div>
  )

  // Chart data
  const teacherRatingChartData = report?.teacherRatings?.slice(0, 8).map(t => ({ name: t.teacher_name.split(' ')[0], value: parseFloat(t.avg_rating || 0).toFixed(2) })) || []
  const deptStudentData = departments.map(d => ({ name: d.code, value: students.filter(s => s.branch_id && branches.find(b => b.id === s.branch_id && b.department_id === d.id)).length }))
  const donutData = [
    { name: 'Students', value: parseInt(report?.totalStudents || 0) },
    { name: 'Teachers', value: parseInt(report?.totalTeachers || 0) },
    { name: 'HODs', value: hods.length },
    { name: 'Departments', value: departments.length }
  ].filter(d => d.value > 0)

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)' }}>
      <Navbar />
      <div style={{ background:'linear-gradient(135deg,#081d3f 0%,#0d2d5e 70%,#1a3f7a 100%)', padding:'24px 0 20px', borderBottom:'3px solid #b5742a' }}>
        <div className="container">
          <div style={{ display:'flex', alignItems:'center', gap:14 }}>
            <img src="/outr-logo.jpg" alt="OUTR" style={{ width:48, height:48, borderRadius:'50%', border:'2px solid #b5742a', objectFit:'cover' }} />
            <div>
              <h1 style={{ fontFamily:'Crimson Pro,serif', fontSize:24, color:'#fff', fontWeight:700 }}>Admin Control Panel</h1>
              <p style={{ fontSize:12, color:'#9db5d8' }}>OUTR Feedback Management System</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding:'24px' }}>
        {success && <div className="alert alert-success">✓ {success}</div>}
        {error && !modal && <div className="alert alert-error">⚠️ {error}</div>}

        <div style={{ overflowX:'auto', marginBottom:20 }}>
          <div className="tabs" style={{ minWidth:860 }}>
            {TABS.map(t => <button key={t} className={`tab ${activeTab===t?'active':''}`} onClick={() => setActiveTab(t)}>{t}</button>)}
          </div>
        </div>

        {/* ── OVERVIEW + CHARTS ── */}
        {activeTab === 'Overview' && report && (
          <>
            <div className="stat-grid">
              <div className="stat-card"><div className="stat-label">Departments</div><div className="stat-value">{departments.length}</div></div>
              <div className="stat-card"><div className="stat-label">Students</div><div className="stat-value">{report.totalStudents}</div></div>
              <div className="stat-card"><div className="stat-label">Teachers</div><div className="stat-value">{report.totalTeachers}</div></div>
              <div className="stat-card"><div className="stat-label">HODs</div><div className="stat-value">{hods.length}</div></div>
              <div className="stat-card">
                <div className="stat-label">Feedback Responses</div>
                <div className="stat-value">{report.totalFeedback}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Overall Avg Rating</div>
                <div className="stat-value" style={{ color:'var(--teal)' }}>{report.overallAvg}</div>
                <div className="stat-sub">out of 5.00</div>
              </div>
            </div>

            {/* Charts Row */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, marginBottom:20 }}>
              <div className="card">
                <div className="card-header"><span className="card-title">Teacher Avg Ratings</span><span style={{ fontSize:11, color:'var(--text3)' }}>Top 8</span></div>
                <BarChart data={teacherRatingChartData} color="#1a7fa0" height={160} />
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:11, color:'var(--text3)', marginTop:6 }}>
                  <span>0</span><span>Rating out of 5</span><span>5</span>
                </div>
              </div>
              <div className="card">
                <div className="card-header"><span className="card-title">System Overview</span><span style={{ fontSize:11, color:'var(--text3)' }}>Distribution</span></div>
                <DonutChart segments={donutData} size={130} />
              </div>
            </div>

            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, marginBottom:20 }}>
              <div className="card">
                <div className="card-header"><span className="card-title">Students per Department</span></div>
                <BarChart data={deptStudentData.filter(d=>d.value>0)} color="#0d2d5e" height={140} />
              </div>
              <div className="card">
                <div className="card-header"><span className="card-title">Feedback Windows</span></div>
                <div style={{ display:'grid', gap:10, marginTop:4 }}>
                  {windows.length === 0 ? <p style={{ color:'var(--text3)', fontSize:13 }}>No windows created</p> :
                    windows.slice(0,4).map(w => (
                      <div key={w.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 14px', background:'var(--surface2)', borderRadius:8, border:'1px solid var(--border)' }}>
                        <div>
                          <div style={{ fontWeight:600, fontSize:14, color:'var(--navy)' }}>{w.title}</div>
                          <div style={{ fontSize:12, color:'var(--text3)' }}>Sem {w.semester} · {w.academic_year}</div>
                        </div>
                        <span className={`badge ${w.is_open ? 'badge-green' : 'badge-red'}`}>{w.is_open ? '🟢 Open' : '🔴 Closed'}</span>
                      </div>
                    ))
                  }
                </div>
              </div>
            </div>

            {/* Teacher performance table */}
            <div className="card">
              <div className="card-header"><span className="card-title">Teacher Performance Summary</span></div>
              {report.teacherRatings.length === 0 ? (
                <div className="empty-state"><div className="empty-state-icon">📊</div><p>No feedback submitted yet</p></div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>#</th><th>Teacher</th><th>Department</th><th>Avg Rating</th><th>Responses</th></tr></thead>
                    <tbody>{report.teacherRatings.map((t, i) => (
                      <tr key={i}>
                        <td style={{ color:'var(--text3)', fontWeight:600 }}>{i+1}</td>
                        <td><strong>{t.teacher_name}</strong></td>
                        <td><span className="badge badge-teal">{t.department_name}</span></td>
                        <td>
                          <div className="rating-display">
                            <span style={{ fontFamily:'monospace', fontWeight:700, color:'var(--navy)', minWidth:36 }}>{parseFloat(t.avg_rating||0).toFixed(2)}</span>
                            <div className="rating-bar-wrap"><div className="rating-bar" style={{ width:`${(t.avg_rating/5)*100}%` }} /></div>
                          </div>
                        </td>
                        <td><span className="badge badge-navy">{t.response_count}</span></td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}

        {/* ── DEPARTMENTS ── */}
        {activeTab === 'Departments' && (
          <div className="card">
            <div className="card-header"><span className="card-title">Departments ({departments.length})</span><button className="btn btn-primary btn-sm" onClick={() => openModal('dept')}>+ Add Department</button></div>
            <div className="table-wrap"><table>
              <thead><tr><th>#</th><th>Name</th><th>Code</th><th>Actions</th></tr></thead>
              <tbody>{departments.map((d,i) => (
                <tr key={d.id}>
                  <td style={{ color:'var(--text3)',fontWeight:600 }}>{i+1}</td>
                  <td><strong>{d.name}</strong></td>
                  <td><span className="badge badge-navy">{d.code}</span></td>
                  <td><div className="actions">
                    <button className="btn btn-ghost btn-sm" onClick={() => openModal('dept', d)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete('departments', d.id, d.name)}>Delete</button>
                  </div></td>
                </tr>
              ))}</tbody>
            </table></div>
          </div>
        )}

        {/* ── BRANCHES ── */}
        {activeTab === 'Branches' && (
          <div className="card">
            <div className="card-header"><span className="card-title">Branches ({branches.length})</span><button className="btn btn-primary btn-sm" onClick={() => openModal('branch')}>+ Add Branch</button></div>
            <div className="table-wrap"><table>
              <thead><tr><th>#</th><th>Name</th><th>Code</th><th>Department</th><th>Actions</th></tr></thead>
              <tbody>{branches.map((b,i) => (
                <tr key={b.id}>
                  <td style={{ color:'var(--text3)',fontWeight:600 }}>{i+1}</td>
                  <td><strong>{b.name}</strong></td>
                  <td><span className="badge badge-teal">{b.code}</span></td>
                  <td>{b.department_name}</td>
                  <td><div className="actions">
                    <button className="btn btn-ghost btn-sm" onClick={() => openModal('branch', b)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete('branches', b.id, b.name)}>Delete</button>
                  </div></td>
                </tr>
              ))}</tbody>
            </table></div>
          </div>
        )}

        {/* ── SUBJECTS ── */}
        {activeTab === 'Subjects' && (
          <div className="card">
            <div className="card-header"><span className="card-title">Subjects ({subjects.length})</span><button className="btn btn-primary btn-sm" onClick={() => openModal('subject')}>+ Add Subject</button></div>
            <div className="table-wrap"><table>
              <thead><tr><th>#</th><th>Name</th><th>Code</th><th>Department</th><th>Semester</th><th>Credits</th><th>Actions</th></tr></thead>
              <tbody>{subjects.map((s,i) => (
                <tr key={s.id}>
                  <td style={{ color:'var(--text3)',fontWeight:600 }}>{i+1}</td>
                  <td><strong>{s.name}</strong></td>
                  <td><span className="badge badge-navy">{s.code}</span></td>
                  <td>{s.department_name}</td>
                  <td><span className="badge badge-gray">Sem {s.semester}</span></td>
                  <td>{s.credits}</td>
                  <td><div className="actions">
                    <button className="btn btn-ghost btn-sm" onClick={() => openModal('subject', s)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete('subjects', s.id, s.name)}>Delete</button>
                  </div></td>
                </tr>
              ))}</tbody>
            </table></div>
          </div>
        )}

        {/* ── TEACHERS ── */}
        {activeTab === 'Teachers' && (
          <div className="card">
            <div className="card-header"><span className="card-title">Teachers ({teachers.length})</span><button className="btn btn-primary btn-sm" onClick={() => openModal('teacher')}>+ Add Teacher</button></div>
            <div style={{ marginBottom:12, padding:'10px 14px', background:'var(--teal-light)', borderRadius:8, fontSize:13, color:'var(--teal-dark)', border:'1px solid #9dd4e8' }}>
              ℹ️ Teachers login using the <strong>email + password</strong> you set when creating them. They can view their own feedback analytics.
            </div>
            <div className="table-wrap"><table>
              <thead><tr><th>#</th><th>Name & Email</th><th>Employee ID</th><th>Department</th><th>Designation</th><th>Actions</th></tr></thead>
              <tbody>{teachers.map((t,i) => (
                <tr key={t.id}>
                  <td style={{ color:'var(--text3)',fontWeight:600 }}>{i+1}</td>
                  <td><strong>{t.name}</strong><div style={{ fontSize:12, color:'var(--text3)' }}>{t.email}</div></td>
                  <td><span className="badge badge-copper">{t.employee_id}</span></td>
                  <td>{t.department_name}</td>
                  <td style={{ color:'var(--text2)',fontSize:13 }}>{t.designation || '—'}</td>
                  <td><div className="actions">
                    <button className="btn btn-ghost btn-sm" onClick={() => openModal('editTeacher', t)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete('teachers', t.id, t.name)}>Delete</button>
                  </div></td>
                </tr>
              ))}</tbody>
            </table></div>
          </div>
        )}

        {/* ── HODs ── */}
        {activeTab === 'HODs' && (
          <div className="card">
            <div className="card-header"><span className="card-title">HODs — Heads of Department ({hods.length})</span><button className="btn btn-primary btn-sm" onClick={() => openModal('hod')}>+ Add HOD</button></div>
            <div style={{ marginBottom:12, padding:'12px 16px', background:'var(--copper-light)', borderRadius:8, fontSize:13, color:'var(--copper)', border:'1px solid #f0c888' }}>
              <strong>HOD Login:</strong> HODs login using the <strong>email + password</strong> you set here. They can see department-level analytics, teacher performance, and subject-wise feedback reports. Each HOD is linked to ONE department.
            </div>
            {hods.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">🏛️</div>
                <p>No HOD accounts created yet.</p>
                <p style={{ fontSize:13, marginTop:8 }}>Click "+ Add HOD" to create one. Each department should have one HOD.</p>
              </div>
            ) : (
              <div className="table-wrap"><table>
                <thead><tr><th>#</th><th>Name & Email</th><th>Department</th><th>Actions</th></tr></thead>
                <tbody>{hods.map((h,i) => (
                  <tr key={h.id}>
                    <td style={{ color:'var(--text3)',fontWeight:600 }}>{i+1}</td>
                    <td>
                      <strong>{h.name}</strong>
                      <div style={{ fontSize:12, color:'var(--text3)' }}>{h.email}</div>
                    </td>
                    <td>
                      {h.department_name
                        ? <span className="badge badge-copper">{h.department_name}</span>
                        : <span className="badge badge-red">No dept assigned!</span>
                      }
                    </td>
                    <td><div className="actions">
                      <button className="btn btn-ghost btn-sm" onClick={() => openModal('editHOD', h)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete('hods', h.id, h.name)}>Delete</button>
                    </div></td>
                  </tr>
                ))}</tbody>
              </table></div>
            )}
          </div>
        )}

        {/* ── STUDENTS ── */}
        {activeTab === 'Students' && (
          <div className="card">
            <div className="card-header">
              <span className="card-title">Students ({students.length})</span>
              <div style={{ display:'flex', gap:8 }}>
                <label className="btn btn-outline btn-sm" style={{ cursor:'pointer' }}>📤 Bulk CSV<input type="file" accept=".csv" onChange={handleBulkUpload} style={{ display:'none' }} /></label>
                <button className="btn btn-primary btn-sm" onClick={() => openModal('student')}>+ Add Student</button>
              </div>
            </div>
            <div style={{ marginBottom:12, padding:'10px 14px', background:'var(--surface2)', borderRadius:8, fontSize:13, color:'var(--text2)', border:'1px solid var(--border)' }}>
              📋 Default password = roll number. CSV format: <code style={{ background:'#e8eef8', padding:'1px 6px', borderRadius:4 }}>name, email, roll_number, branch_id, year, semester, section</code>
            </div>
            <div className="table-wrap"><table>
              <thead><tr><th>#</th><th>Name</th><th>Roll No</th><th>Branch</th><th>Year</th><th>Sem</th><th>Sec</th><th>Actions</th></tr></thead>
              <tbody>{students.map((s,i) => (
                <tr key={s.id}>
                  <td style={{ color:'var(--text3)',fontWeight:600 }}>{i+1}</td>
                  <td><strong>{s.name}</strong><div style={{ fontSize:12, color:'var(--text3)' }}>{s.email}</div></td>
                  <td><span className="badge badge-navy">{s.roll_number}</span></td>
                  <td>{s.branch_name}</td>
                  <td>Year {s.year}</td>
                  <td>Sem {s.semester}</td>
                  <td>{s.section}</td>
                  <td><div className="actions">
                    <button className="btn btn-ghost btn-sm" onClick={() => openModal('editStudent', s)}>Edit</button>
                    <button className="btn btn-ghost btn-sm" style={{ color:'var(--warning)',borderColor:'var(--warning)' }} onClick={() => handleResetPassword(s.id, s.name)}>Reset Pwd</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete('students', s.id, s.name)}>Delete</button>
                  </div></td>
                </tr>
              ))}</tbody>
            </table></div>
          </div>
        )}

        {/* ── ASSIGNMENTS ── */}
        {activeTab === 'Assignments' && (
          <div className="card">
            <div className="card-header"><span className="card-title">Assignments ({assignments.length})</span><button className="btn btn-primary btn-sm" onClick={() => openModal('assignment')}>+ Assign Teacher</button></div>
            <div className="table-wrap"><table>
              <thead><tr><th>#</th><th>Teacher</th><th>Subject</th><th>Branch</th><th>Section</th><th>Semester</th><th>Year</th><th>Actions</th></tr></thead>
              <tbody>{assignments.map((a,i) => (
                <tr key={a.id}>
                  <td style={{ color:'var(--text3)',fontWeight:600 }}>{i+1}</td>
                  <td><strong>{a.teacher_name}</strong></td>
                  <td>{a.subject_name}<div><span className="badge badge-teal" style={{ fontSize:10 }}>{a.subject_code}</span></div></td>
                  <td>{a.branch_name}</td>
                  <td>{a.section}</td>
                  <td>Sem {a.semester}</td>
                  <td>{a.academic_year}</td>
                  <td><button className="btn btn-danger btn-sm" onClick={() => handleDelete('assignments', a.id, 'this assignment')}>Remove</button></td>
                </tr>
              ))}</tbody>
            </table></div>
          </div>
        )}

        {/* ── FEEDBACK WINDOWS ── */}
        {activeTab === 'Feedback Windows' && (
          <div className="card">
            <div className="card-header"><span className="card-title">Feedback Windows</span><button className="btn btn-primary btn-sm" onClick={() => openModal('window')}>+ Create Window</button></div>
            <div style={{ marginBottom:14, padding:'12px 16px', background:'var(--teal-light)', borderRadius:8, fontSize:13, color:'var(--teal-dark)', border:'1px solid #9dd4e8' }}>
              ℹ️ Only when a window is <strong>Open</strong> can students submit feedback. You can open/close any window at any time.
            </div>
            <div className="table-wrap"><table>
              <thead><tr><th>Title</th><th>Semester</th><th>Academic Year</th><th>Start</th><th>End</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>{windows.map(w => (
                <tr key={w.id}>
                  <td><strong>{w.title}</strong><div style={{ fontSize:12, color:'var(--text3)' }}>by {w.created_by_name}</div></td>
                  <td>Sem {w.semester}</td>
                  <td>{w.academic_year}</td>
                  <td>{w.start_date ? new Date(w.start_date).toLocaleDateString() : '—'}</td>
                  <td>{w.end_date ? new Date(w.end_date).toLocaleDateString() : '—'}</td>
                  <td><span className={`badge ${w.is_open ? 'badge-green' : 'badge-red'}`}>{w.is_open ? '🟢 Open' : '🔴 Closed'}</span></td>
                  <td><button className={`btn btn-sm ${w.is_open ? 'btn-danger' : 'btn-success'}`} onClick={() => handleToggleWindow(w.id)}>{w.is_open ? 'Close Window' : 'Open Window'}</button></td>
                </tr>
              ))}</tbody>
            </table></div>
          </div>
        )}
      </div>

      {/* ── MODALS ── */}
      {modal === 'dept' && (
        <Modal title={form.id ? 'Edit Department' : 'Add Department'} onClose={closeModal}>
          <form onSubmit={(e) => handleSubmit(e, 'departments', form.id ? 'put' : 'post')}>
            {error && <div className="alert alert-error">{error}</div>}
            <div className="form-group"><label className="form-label">Department Name</label><input className="form-input" name="name" value={form.name||''} onChange={handleChange} required /></div>
            <div className="form-group"><label className="form-label">Short Code</label><input className="form-input" name="code" value={form.code||''} onChange={handleChange} placeholder="CS" required /></div>
            <div className="modal-footer"><button type="button" className="btn btn-ghost" onClick={closeModal}>Cancel</button><button type="submit" className="btn btn-primary" disabled={loading}>{loading?'Saving...':'Save'}</button></div>
          </form>
        </Modal>
      )}

      {modal === 'branch' && (
        <Modal title={form.id ? 'Edit Branch' : 'Add Branch'} onClose={closeModal}>
          <form onSubmit={(e) => handleSubmit(e, 'branches', form.id ? 'put' : 'post')}>
            {error && <div className="alert alert-error">{error}</div>}
            <div className="form-group"><label className="form-label">Branch Name</label><input className="form-input" name="name" value={form.name||''} onChange={handleChange} required /></div>
            <div className="form-group"><label className="form-label">Code</label><input className="form-input" name="code" value={form.code||''} onChange={handleChange} placeholder="CSE" required /></div>
            <div className="form-group"><label className="form-label">Department</label>
              <select className="form-select" name="department_id" value={form.department_id||''} onChange={handleChange} required>
                <option value="">Select</option>{departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div className="modal-footer"><button type="button" className="btn btn-ghost" onClick={closeModal}>Cancel</button><button type="submit" className="btn btn-primary" disabled={loading}>{loading?'Saving...':'Save'}</button></div>
          </form>
        </Modal>
      )}

      {modal === 'subject' && (
        <Modal title={form.id ? 'Edit Subject' : 'Add Subject'} onClose={closeModal}>
          <form onSubmit={(e) => handleSubmit(e, 'subjects', form.id ? 'put' : 'post')}>
            {error && <div className="alert alert-error">{error}</div>}
            <div className="form-group"><label className="form-label">Subject Name</label><input className="form-input" name="name" value={form.name||''} onChange={handleChange} required /></div>
            <div className="form-grid-2">
              <div className="form-group"><label className="form-label">Code</label><input className="form-input" name="code" value={form.code||''} onChange={handleChange} required /></div>
              <div className="form-group"><label className="form-label">Credits</label><input className="form-input" type="number" name="credits" value={form.credits||3} onChange={handleChange} min={1} max={6} /></div>
            </div>
            <div className="form-grid-2">
              <div className="form-group"><label className="form-label">Department</label>
                <select className="form-select" name="department_id" value={form.department_id||''} onChange={handleChange} required>
                  <option value="">Select</option>{departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Semester</label>
                <select className="form-select" name="semester" value={form.semester||''} onChange={handleChange} required>
                  <option value="">Select</option>{[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
                </select>
              </div>
            </div>
            <div className="modal-footer"><button type="button" className="btn btn-ghost" onClick={closeModal}>Cancel</button><button type="submit" className="btn btn-primary" disabled={loading}>{loading?'Saving...':'Save'}</button></div>
          </form>
        </Modal>
      )}

      {modal === 'teacher' && (
        <Modal title="Add New Teacher" onClose={closeModal}>
          <form onSubmit={(e) => handleSubmit(e, 'teachers')}>
            {error && <div className="alert alert-error">{error}</div>}
            <div className="form-grid-2">
              <div className="form-group"><label className="form-label">Full Name</label><input className="form-input" name="name" value={form.name||''} onChange={handleChange} required /></div>
              <div className="form-group"><label className="form-label">Employee ID</label><input className="form-input" name="employee_id" value={form.employee_id||''} onChange={handleChange} required /></div>
            </div>
            <div className="form-group"><label className="form-label">Email (used to login)</label><input className="form-input" type="email" name="email" value={form.email||''} onChange={handleChange} required /></div>
            <div className="form-group"><label className="form-label">Password (teacher uses this to login)</label><input className="form-input" type="password" name="password" value={form.password||''} onChange={handleChange} required /></div>
            <div className="form-grid-2">
              <div className="form-group"><label className="form-label">Department</label>
                <select className="form-select" name="department_id" value={form.department_id||''} onChange={handleChange} required>
                  <option value="">Select</option>{departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Designation</label><input className="form-input" name="designation" value={form.designation||''} onChange={handleChange} placeholder="Asst. Professor" /></div>
            </div>
            <div className="modal-footer"><button type="button" className="btn btn-ghost" onClick={closeModal}>Cancel</button><button type="submit" className="btn btn-primary" disabled={loading}>{loading?'Adding...':'Add Teacher'}</button></div>
          </form>
        </Modal>
      )}

      {modal === 'editTeacher' && (
        <Modal title="Edit Teacher" onClose={closeModal}>
          <form onSubmit={(e) => handleSubmit(e, 'teachers', 'put')}>
            {error && <div className="alert alert-error">{error}</div>}
            <div className="form-group"><label className="form-label">Full Name</label><input className="form-input" name="name" value={form.name||''} onChange={handleChange} required /></div>
            <div className="form-group"><label className="form-label">Employee ID</label><input className="form-input" name="employee_id" value={form.employee_id||''} onChange={handleChange} required /></div>
            <div className="form-grid-2">
              <div className="form-group"><label className="form-label">Department</label>
                <select className="form-select" name="department_id" value={form.department_id||''} onChange={handleChange} required>
                  <option value="">Select</option>{departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Designation</label><input className="form-input" name="designation" value={form.designation||''} onChange={handleChange} /></div>
            </div>
            <div className="modal-footer"><button type="button" className="btn btn-ghost" onClick={closeModal}>Cancel</button><button type="submit" className="btn btn-primary" disabled={loading}>{loading?'Saving...':'Update'}</button></div>
          </form>
        </Modal>
      )}

      {modal === 'hod' && (
        <Modal title="Add New HOD (Head of Department)" onClose={closeModal}>
          <form onSubmit={(e) => handleSubmit(e, 'hods')}>
            {error && <div className="alert alert-error">{error}</div>}
            <div style={{ padding:'10px 14px', background:'var(--copper-light)', borderRadius:8, marginBottom:16, fontSize:13, color:'var(--copper)', border:'1px solid #f0c888' }}>
              The HOD will login with the email and password you provide here. Each HOD can see analytics only for their assigned department.
            </div>
            <div className="form-group"><label className="form-label">Full Name</label><input className="form-input" name="name" value={form.name||''} onChange={handleChange} required /></div>
            <div className="form-group"><label className="form-label">Email (HOD uses this to login)</label><input className="form-input" type="email" name="email" value={form.email||''} onChange={handleChange} required /></div>
            <div className="form-group"><label className="form-label">Password</label><input className="form-input" type="password" name="password" value={form.password||''} onChange={handleChange} required /></div>
            <div className="form-group"><label className="form-label">Department (HOD will see analytics for this department only)</label>
              <select className="form-select" name="department_id" value={form.department_id||''} onChange={handleChange} required>
                <option value="">Select Department</option>
                {departments.map(d => <option key={d.id} value={d.id}>{d.name} ({d.code})</option>)}
              </select>
            </div>
            <div className="modal-footer"><button type="button" className="btn btn-ghost" onClick={closeModal}>Cancel</button><button type="submit" className="btn btn-primary" disabled={loading}>{loading?'Creating...':'Create HOD'}</button></div>
          </form>
        </Modal>
      )}

      {modal === 'editHOD' && (
        <Modal title="Edit HOD" onClose={closeModal}>
          <form onSubmit={(e) => handleSubmit(e, 'hods', 'put')}>
            {error && <div className="alert alert-error">{error}</div>}
            <div className="form-group"><label className="form-label">Full Name</label><input className="form-input" name="name" value={form.name||''} onChange={handleChange} required /></div>
            <div className="form-group"><label className="form-label">Department</label>
              <select className="form-select" name="department_id" value={form.department_id||''} onChange={handleChange} required>
                <option value="">Select</option>{departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div className="modal-footer"><button type="button" className="btn btn-ghost" onClick={closeModal}>Cancel</button><button type="submit" className="btn btn-primary" disabled={loading}>{loading?'Saving...':'Update'}</button></div>
          </form>
        </Modal>
      )}

      {modal === 'student' && (
        <Modal title="Add New Student" onClose={closeModal}>
          <form onSubmit={(e) => handleSubmit(e, 'students')}>
            {error && <div className="alert alert-error">{error}</div>}
            <div style={{ padding:'10px 14px', background:'var(--teal-light)', borderRadius:8, marginBottom:16, fontSize:13, color:'var(--teal-dark)', border:'1px solid #9dd4e8' }}>
              If no password set, roll number is used as the default password.
            </div>
            <div className="form-grid-2">
              <div className="form-group"><label className="form-label">Full Name</label><input className="form-input" name="name" value={form.name||''} onChange={handleChange} required /></div>
              <div className="form-group"><label className="form-label">Roll Number</label><input className="form-input" name="roll_number" value={form.roll_number||''} onChange={handleChange} placeholder="21CS001" required /></div>
            </div>
            <div className="form-group"><label className="form-label">Email</label><input className="form-input" type="email" name="email" value={form.email||''} onChange={handleChange} required /></div>
            <div className="form-group"><label className="form-label">Password (blank = roll number)</label><input className="form-input" type="password" name="password" value={form.password||''} onChange={handleChange} placeholder="Leave blank for roll number" /></div>
            <div className="form-group"><label className="form-label">Branch</label>
              <select className="form-select" name="branch_id" value={form.branch_id||''} onChange={handleChange} required>
                <option value="">Select Branch</option>{branches.map(b => <option key={b.id} value={b.id}>{b.name} ({b.code})</option>)}
              </select>
            </div>
            <div className="form-grid-3">
              <div className="form-group"><label className="form-label">Year</label>
                <select className="form-select" name="year" value={form.year||''} onChange={handleChange} required>
                  <option value="">Year</option>{[1,2,3,4].map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Semester</label>
                <select className="form-select" name="semester" value={form.semester||''} onChange={handleChange} required>
                  <option value="">Sem</option>{[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Section</label><input className="form-input" name="section" value={form.section||''} onChange={handleChange} placeholder="A" required /></div>
            </div>
            <div className="modal-footer"><button type="button" className="btn btn-ghost" onClick={closeModal}>Cancel</button><button type="submit" className="btn btn-primary" disabled={loading}>{loading?'Creating...':'Create Student'}</button></div>
          </form>
        </Modal>
      )}

      {modal === 'editStudent' && (
        <Modal title="Edit Student" onClose={closeModal}>
          <form onSubmit={(e) => handleSubmit(e, 'students', 'put')}>
            {error && <div className="alert alert-error">{error}</div>}
            <div className="form-group"><label className="form-label">Full Name</label><input className="form-input" name="name" value={form.name||''} onChange={handleChange} required /></div>
            <div className="form-group"><label className="form-label">Branch</label>
              <select className="form-select" name="branch_id" value={form.branch_id||''} onChange={handleChange} required>
                <option value="">Select</option>{branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div className="form-grid-3">
              <div className="form-group"><label className="form-label">Year</label>
                <select className="form-select" name="year" value={form.year||''} onChange={handleChange} required>
                  {[1,2,3,4].map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Semester</label>
                <select className="form-select" name="semester" value={form.semester||''} onChange={handleChange} required>
                  {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Section</label><input className="form-input" name="section" value={form.section||''} onChange={handleChange} required /></div>
            </div>
            <div className="modal-footer"><button type="button" className="btn btn-ghost" onClick={closeModal}>Cancel</button><button type="submit" className="btn btn-primary" disabled={loading}>{loading?'Saving...':'Update'}</button></div>
          </form>
        </Modal>
      )}

      {modal === 'assignment' && (
        <Modal title="Assign Teacher to Subject" onClose={closeModal}>
          <form onSubmit={(e) => handleSubmit(e, 'assignments')}>
            {error && <div className="alert alert-error">{error}</div>}
            <div className="form-group"><label className="form-label">Teacher</label>
              <select className="form-select" name="teacher_id" value={form.teacher_id||''} onChange={handleChange} required>
                <option value="">Select Teacher</option>{teachers.map(t => <option key={t.id} value={t.id}>{t.name} ({t.employee_id})</option>)}
              </select>
            </div>
            <div className="form-group"><label className="form-label">Subject</label>
              <select className="form-select" name="subject_id" value={form.subject_id||''} onChange={handleChange} required>
                <option value="">Select Subject</option>{subjects.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code}) — Sem {s.semester}</option>)}
              </select>
            </div>
            <div className="form-group"><label className="form-label">Branch</label>
              <select className="form-select" name="branch_id" value={form.branch_id||''} onChange={handleChange} required>
                <option value="">Select Branch</option>{branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div className="form-grid-3">
              <div className="form-group"><label className="form-label">Section</label><input className="form-input" name="section" value={form.section||''} onChange={handleChange} placeholder="A" required /></div>
              <div className="form-group"><label className="form-label">Semester</label>
                <select className="form-select" name="semester" value={form.semester||''} onChange={handleChange} required>
                  <option value="">Sem</option>{[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Acad. Year</label><input className="form-input" name="academic_year" value={form.academic_year||''} onChange={handleChange} placeholder="2024-25" required /></div>
            </div>
            <div className="modal-footer"><button type="button" className="btn btn-ghost" onClick={closeModal}>Cancel</button><button type="submit" className="btn btn-primary" disabled={loading}>{loading?'Assigning...':'Assign'}</button></div>
          </form>
        </Modal>
      )}

      {modal === 'window' && (
        <Modal title="Create Feedback Window" onClose={closeModal}>
          <form onSubmit={(e) => handleSubmit(e, 'feedback-windows')}>
            {error && <div className="alert alert-error">{error}</div>}
            <div className="form-group"><label className="form-label">Title</label><input className="form-input" name="title" value={form.title||''} onChange={handleChange} placeholder="Mid-Semester Feedback 2024" required /></div>
            <div className="form-grid-2">
              <div className="form-group"><label className="form-label">Semester</label>
                <select className="form-select" name="semester" value={form.semester||''} onChange={handleChange} required>
                  <option value="">Select</option>{[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Academic Year</label><input className="form-input" name="academic_year" value={form.academic_year||''} onChange={handleChange} placeholder="2024-25" required /></div>
            </div>
            <div className="form-grid-2">
              <div className="form-group"><label className="form-label">Start Date</label><input className="form-input" type="date" name="start_date" value={form.start_date||''} onChange={handleChange} /></div>
              <div className="form-group"><label className="form-label">End Date</label><input className="form-input" type="date" name="end_date" value={form.end_date||''} onChange={handleChange} /></div>
            </div>
            <div className="modal-footer"><button type="button" className="btn btn-ghost" onClick={closeModal}>Cancel</button><button type="submit" className="btn btn-primary" disabled={loading}>{loading?'Creating...':'Create Window'}</button></div>
          </form>
        </Modal>
      )}
    </div>
  )
}
