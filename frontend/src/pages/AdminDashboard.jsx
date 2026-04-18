import { useState, useEffect } from 'react'
import api from '../utils/api'
import Navbar from '../components/Navbar'
import Modal from '../components/Modal'

const TABS = ['Overview','Departments','Branches','Subjects','Teachers','Students','Assignments','Feedback Windows']

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('Overview')
  const [report, setReport] = useState(null)
  const [departments, setDepartments] = useState([])
  const [branches, setBranches] = useState([])
  const [subjects, setSubjects] = useState([])
  const [teachers, setTeachers] = useState([])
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
      const [r, d, b, s, t, st, a, w] = await Promise.all([
        api.get('/admin/report'),
        api.get('/admin/departments'),
        api.get('/admin/branches'),
        api.get('/admin/subjects'),
        api.get('/admin/teachers'),
        api.get('/admin/students'),
        api.get('/admin/assignments'),
        api.get('/admin/feedback-windows')
      ])
      setReport(r.data); setDepartments(d.data); setBranches(b.data)
      setSubjects(s.data); setTeachers(t.data); setStudents(st.data)
      setAssignments(a.data); setWindows(w.data)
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
      else { const res = await api.post(`/admin/${endpoint}`, form); if (res.data.defaultPassword) showSuccess(`Student created! Default password: ${res.data.defaultPassword}`) }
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
    if (!window.confirm(`Reset password for ${name} to their roll number?`)) return
    try {
      const res = await api.patch(`/admin/students/${id}/reset-password`)
      showSuccess(res.data.message)
    } catch { setError('Failed to reset password') }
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
        <div style={{ width:48, height:48, border:'4px solid var(--navy-light)', borderTopColor:'var(--navy)', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        <p style={{ color:'var(--text2)' }}>Loading admin panel...</p>
      </div>
    </div>
  )

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)' }}>
      <Navbar />

      {/* Page Hero */}
      <div style={{
        background:'linear-gradient(135deg, #081d3f 0%, #0d2d5e 70%, #1a3f7a 100%)',
        padding:'28px 0 22px', borderBottom:'3px solid #b5742a'
      }}>
        <div className="container">
          <div style={{ display:'flex', alignItems:'center', gap:16 }}>
            <img src="/outr-logo.jpg" alt="OUTR" style={{ width:50, height:50, borderRadius:'50%', border:'2px solid #b5742a', objectFit:'cover' }} />
            <div>
              <h1 style={{ fontFamily:'Crimson Pro, serif', fontSize:26, color:'#fff', fontWeight:700 }}>Admin Control Panel</h1>
              <p style={{ fontSize:13, color:'#9db5d8' }}>OUTR Feedback Management System</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding:'28px 24px' }}>
        {success && <div className="alert alert-success">✓ {success}</div>}
        {error && !modal && <div className="alert alert-error">⚠️ {error}</div>}

        {/* Tabs */}
        <div style={{ overflowX:'auto', marginBottom:24 }}>
          <div className="tabs" style={{ minWidth:780 }}>
            {TABS.map(t => (
              <button key={t} className={`tab ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* ── OVERVIEW ── */}
        {activeTab === 'Overview' && report && (
          <>
            <div className="stat-grid">
              <div className="stat-card"><div className="stat-label">Departments</div><div className="stat-value">{departments.length}</div></div>
              <div className="stat-card"><div className="stat-label">Students</div><div className="stat-value">{report.totalStudents}</div></div>
              <div className="stat-card"><div className="stat-label">Teachers</div><div className="stat-value">{report.totalTeachers}</div></div>
              <div className="stat-card"><div className="stat-label">Feedback Responses</div><div className="stat-value">{report.totalFeedback}</div></div>
              <div className="stat-card">
                <div className="stat-label">Overall Avg Rating</div>
                <div className="stat-value" style={{ color:'var(--teal)' }}>{report.overallAvg}</div>
                <div className="stat-sub">out of 5.00</div>
              </div>
            </div>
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
                        <td style={{ fontWeight:700, color:'var(--text3)' }}>{i+1}</td>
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
            <div className="card-header">
              <span className="card-title">Departments ({departments.length})</span>
              <button className="btn btn-primary btn-sm" onClick={() => openModal('dept')}>+ Add Department</button>
            </div>
            <div className="table-wrap"><table>
              <thead><tr><th>#</th><th>Name</th><th>Code</th><th>Actions</th></tr></thead>
              <tbody>{departments.map((d,i) => (
                <tr key={d.id}>
                  <td style={{ color:'var(--text3)', fontWeight:600 }}>{i+1}</td>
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
            <div className="card-header">
              <span className="card-title">Branches ({branches.length})</span>
              <button className="btn btn-primary btn-sm" onClick={() => openModal('branch')}>+ Add Branch</button>
            </div>
            <div className="table-wrap"><table>
              <thead><tr><th>#</th><th>Name</th><th>Code</th><th>Department</th><th>Actions</th></tr></thead>
              <tbody>{branches.map((b,i) => (
                <tr key={b.id}>
                  <td style={{ color:'var(--text3)', fontWeight:600 }}>{i+1}</td>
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
            <div className="card-header">
              <span className="card-title">Subjects ({subjects.length})</span>
              <button className="btn btn-primary btn-sm" onClick={() => openModal('subject')}>+ Add Subject</button>
            </div>
            <div className="table-wrap"><table>
              <thead><tr><th>#</th><th>Name</th><th>Code</th><th>Department</th><th>Semester</th><th>Credits</th><th>Actions</th></tr></thead>
              <tbody>{subjects.map((s,i) => (
                <tr key={s.id}>
                  <td style={{ color:'var(--text3)', fontWeight:600 }}>{i+1}</td>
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
            <div className="card-header">
              <span className="card-title">Teachers ({teachers.length})</span>
              <button className="btn btn-primary btn-sm" onClick={() => openModal('teacher')}>+ Add Teacher</button>
            </div>
            <div className="table-wrap"><table>
              <thead><tr><th>#</th><th>Name</th><th>Employee ID</th><th>Department</th><th>Designation</th><th>Actions</th></tr></thead>
              <tbody>{teachers.map((t,i) => (
                <tr key={t.id}>
                  <td style={{ color:'var(--text3)', fontWeight:600 }}>{i+1}</td>
                  <td>
                    <strong>{t.name}</strong>
                    <div style={{ fontSize:12, color:'var(--text3)' }}>{t.email}</div>
                  </td>
                  <td><span className="badge badge-copper">{t.employee_id}</span></td>
                  <td>{t.department_name}</td>
                  <td style={{ color:'var(--text2)', fontSize:13 }}>{t.designation || '—'}</td>
                  <td><div className="actions">
                    <button className="btn btn-ghost btn-sm" onClick={() => openModal('editTeacher', t)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete('teachers', t.id, t.name)}>Delete</button>
                  </div></td>
                </tr>
              ))}</tbody>
            </table></div>
          </div>
        )}

        {/* ── STUDENTS ── */}
        {activeTab === 'Students' && (
          <div className="card">
            <div className="card-header">
              <span className="card-title">Students ({students.length})</span>
              <div style={{ display:'flex', gap:8 }}>
                <label className="btn btn-outline btn-sm" style={{ cursor:'pointer' }}>
                  📤 Bulk CSV
                  <input type="file" accept=".csv" onChange={handleBulkUpload} style={{ display:'none' }} />
                </label>
                <button className="btn btn-primary btn-sm" onClick={() => openModal('student')}>+ Add Student</button>
              </div>
            </div>
            <div style={{ marginBottom:14, padding:'10px 14px', background:'var(--surface2)', borderRadius:8, fontSize:13, color:'var(--text2)', border:'1px solid var(--border)' }}>
              📋 <strong>Default password</strong> = student's roll number. Use "Reset Password" to restore if changed.
              &nbsp;·&nbsp; CSV format: <code style={{ background:'#e8eef8', padding:'1px 6px', borderRadius:4 }}>name, email, roll_number, branch_id, year, semester, section</code>
            </div>
            <div className="table-wrap"><table>
              <thead><tr><th>#</th><th>Name</th><th>Roll No</th><th>Branch</th><th>Year</th><th>Sem</th><th>Sec</th><th>Actions</th></tr></thead>
              <tbody>{students.map((s,i) => (
                <tr key={s.id}>
                  <td style={{ color:'var(--text3)', fontWeight:600 }}>{i+1}</td>
                  <td>
                    <strong>{s.name}</strong>
                    <div style={{ fontSize:12, color:'var(--text3)' }}>{s.email}</div>
                  </td>
                  <td><span className="badge badge-navy">{s.roll_number}</span></td>
                  <td>{s.branch_name}</td>
                  <td>Year {s.year}</td>
                  <td>Sem {s.semester}</td>
                  <td>{s.section}</td>
                  <td><div className="actions">
                    <button className="btn btn-ghost btn-sm" onClick={() => openModal('editStudent', s)}>Edit</button>
                    <button className="btn btn-ghost btn-sm" style={{ color:'var(--warning)', borderColor:'var(--warning)' }} onClick={() => handleResetPassword(s.id, s.name)}>Reset Pwd</button>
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
            <div className="card-header">
              <span className="card-title">Teacher-Subject Assignments ({assignments.length})</span>
              <button className="btn btn-primary btn-sm" onClick={() => openModal('assignment')}>+ Assign Teacher</button>
            </div>
            <div className="table-wrap"><table>
              <thead><tr><th>#</th><th>Teacher</th><th>Subject</th><th>Branch</th><th>Section</th><th>Semester</th><th>Year</th><th>Actions</th></tr></thead>
              <tbody>{assignments.map((a,i) => (
                <tr key={a.id}>
                  <td style={{ color:'var(--text3)', fontWeight:600 }}>{i+1}</td>
                  <td><strong>{a.teacher_name}</strong></td>
                  <td>
                    {a.subject_name}
                    <div><span className="badge badge-teal" style={{ fontSize:10 }}>{a.subject_code}</span></div>
                  </td>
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
            <div className="card-header">
              <span className="card-title">Feedback Windows</span>
              <button className="btn btn-primary btn-sm" onClick={() => openModal('window')}>+ Create Window</button>
            </div>
            <div style={{ marginBottom:16, padding:'12px 16px', background:'var(--teal-light)', borderRadius:8, fontSize:13, color:'var(--teal-dark)', border:'1px solid #9dd4e8' }}>
              ℹ️ Only when a window is <strong>Open</strong> can students submit feedback. Toggle the status using the button below.
            </div>
            <div className="table-wrap"><table>
              <thead><tr><th>Title</th><th>Semester</th><th>Academic Year</th><th>Start Date</th><th>End Date</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>{windows.map(w => (
                <tr key={w.id}>
                  <td><strong>{w.title}</strong><div style={{ fontSize:12, color:'var(--text3)' }}>by {w.created_by_name}</div></td>
                  <td>Sem {w.semester}</td>
                  <td>{w.academic_year}</td>
                  <td>{w.start_date ? new Date(w.start_date).toLocaleDateString() : '—'}</td>
                  <td>{w.end_date ? new Date(w.end_date).toLocaleDateString() : '—'}</td>
                  <td>
                    <span className={`badge ${w.is_open ? 'badge-green' : 'badge-red'}`}>
                      {w.is_open ? '🟢 Open' : '🔴 Closed'}
                    </span>
                  </td>
                  <td>
                    <button
                      className={`btn btn-sm ${w.is_open ? 'btn-danger' : 'btn-success'}`}
                      onClick={() => handleToggleWindow(w.id)}
                    >
                      {w.is_open ? 'Close Window' : 'Open Window'}
                    </button>
                  </td>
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
            <div className="form-group"><label className="form-label">Department Name</label><input className="form-input" name="name" value={form.name||''} onChange={handleChange} placeholder="Computer Science" required /></div>
            <div className="form-group"><label className="form-label">Short Code</label><input className="form-input" name="code" value={form.code||''} onChange={handleChange} placeholder="CS" required /></div>
            <div className="modal-footer">
              <button type="button" className="btn btn-ghost" onClick={closeModal}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>{loading?'Saving...':'Save'}</button>
            </div>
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
                <option value="">Select Department</option>
                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-ghost" onClick={closeModal}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>{loading?'Saving...':'Save'}</button>
            </div>
          </form>
        </Modal>
      )}

      {modal === 'subject' && (
        <Modal title={form.id ? 'Edit Subject' : 'Add Subject'} onClose={closeModal}>
          <form onSubmit={(e) => handleSubmit(e, 'subjects', form.id ? 'put' : 'post')}>
            {error && <div className="alert alert-error">{error}</div>}
            <div className="form-group"><label className="form-label">Subject Name</label><input className="form-input" name="name" value={form.name||''} onChange={handleChange} required /></div>
            <div className="form-grid-2">
              <div className="form-group"><label className="form-label">Subject Code</label><input className="form-input" name="code" value={form.code||''} onChange={handleChange} required /></div>
              <div className="form-group"><label className="form-label">Credits</label><input className="form-input" type="number" name="credits" value={form.credits||3} onChange={handleChange} min={1} max={6} /></div>
            </div>
            <div className="form-grid-2">
              <div className="form-group"><label className="form-label">Department</label>
                <select className="form-select" name="department_id" value={form.department_id||''} onChange={handleChange} required>
                  <option value="">Select</option>
                  {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Semester</label>
                <select className="form-select" name="semester" value={form.semester||''} onChange={handleChange} required>
                  <option value="">Select</option>
                  {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-ghost" onClick={closeModal}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>{loading?'Saving...':'Save'}</button>
            </div>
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
            <div className="form-group"><label className="form-label">Email Address</label><input className="form-input" type="email" name="email" value={form.email||''} onChange={handleChange} required /></div>
            <div className="form-group"><label className="form-label">Password</label><input className="form-input" type="password" name="password" value={form.password||''} onChange={handleChange} required /></div>
            <div className="form-grid-2">
              <div className="form-group"><label className="form-label">Department</label>
                <select className="form-select" name="department_id" value={form.department_id||''} onChange={handleChange} required>
                  <option value="">Select</option>
                  {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Designation</label><input className="form-input" name="designation" value={form.designation||''} onChange={handleChange} placeholder="Asst. Professor" /></div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-ghost" onClick={closeModal}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>{loading?'Adding...':'Add Teacher'}</button>
            </div>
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
                  <option value="">Select</option>
                  {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Designation</label><input className="form-input" name="designation" value={form.designation||''} onChange={handleChange} /></div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-ghost" onClick={closeModal}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>{loading?'Saving...':'Update'}</button>
            </div>
          </form>
        </Modal>
      )}

      {modal === 'student' && (
        <Modal title="Add New Student" onClose={closeModal}>
          <form onSubmit={(e) => handleSubmit(e, 'students')}>
            {error && <div className="alert alert-error">{error}</div>}
            <div style={{ padding:'10px 14px', background:'var(--teal-light)', borderRadius:8, marginBottom:16, fontSize:13, color:'var(--teal-dark)', border:'1px solid #9dd4e8' }}>
              ℹ️ If no password is set, the student's roll number will be used as the default password.
            </div>
            <div className="form-grid-2">
              <div className="form-group"><label className="form-label">Full Name</label><input className="form-input" name="name" value={form.name||''} onChange={handleChange} required /></div>
              <div className="form-group"><label className="form-label">Roll Number</label><input className="form-input" name="roll_number" value={form.roll_number||''} onChange={handleChange} placeholder="21CS001" required /></div>
            </div>
            <div className="form-group"><label className="form-label">Email Address</label><input className="form-input" type="email" name="email" value={form.email||''} onChange={handleChange} required /></div>
            <div className="form-group"><label className="form-label">Password <span style={{ color:'var(--text3)', fontWeight:400, textTransform:'none' }}>(leave blank to use roll number)</span></label><input className="form-input" type="password" name="password" value={form.password||''} onChange={handleChange} placeholder="Leave blank = roll number" /></div>
            <div className="form-group"><label className="form-label">Branch</label>
              <select className="form-select" name="branch_id" value={form.branch_id||''} onChange={handleChange} required>
                <option value="">Select Branch</option>
                {branches.map(b => <option key={b.id} value={b.id}>{b.name} ({b.code})</option>)}
              </select>
            </div>
            <div className="form-grid-3">
              <div className="form-group"><label className="form-label">Year</label>
                <select className="form-select" name="year" value={form.year||''} onChange={handleChange} required>
                  <option value="">Year</option>
                  {[1,2,3,4].map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Semester</label>
                <select className="form-select" name="semester" value={form.semester||''} onChange={handleChange} required>
                  <option value="">Sem</option>
                  {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Section</label><input className="form-input" name="section" value={form.section||''} onChange={handleChange} placeholder="A" required /></div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-ghost" onClick={closeModal}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>{loading?'Creating...':'Create Student'}</button>
            </div>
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
                <option value="">Select</option>
                {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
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
            <div className="modal-footer">
              <button type="button" className="btn btn-ghost" onClick={closeModal}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>{loading?'Saving...':'Update'}</button>
            </div>
          </form>
        </Modal>
      )}

      {modal === 'assignment' && (
        <Modal title="Assign Teacher to Subject" onClose={closeModal}>
          <form onSubmit={(e) => handleSubmit(e, 'assignments')}>
            {error && <div className="alert alert-error">{error}</div>}
            <div className="form-group"><label className="form-label">Teacher</label>
              <select className="form-select" name="teacher_id" value={form.teacher_id||''} onChange={handleChange} required>
                <option value="">Select Teacher</option>
                {teachers.map(t => <option key={t.id} value={t.id}>{t.name} ({t.employee_id})</option>)}
              </select>
            </div>
            <div className="form-group"><label className="form-label">Subject</label>
              <select className="form-select" name="subject_id" value={form.subject_id||''} onChange={handleChange} required>
                <option value="">Select Subject</option>
                {subjects.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code}) — Sem {s.semester}</option>)}
              </select>
            </div>
            <div className="form-group"><label className="form-label">Branch</label>
              <select className="form-select" name="branch_id" value={form.branch_id||''} onChange={handleChange} required>
                <option value="">Select Branch</option>
                {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div className="form-grid-3">
              <div className="form-group"><label className="form-label">Section</label><input className="form-input" name="section" value={form.section||''} onChange={handleChange} placeholder="A" required /></div>
              <div className="form-group"><label className="form-label">Semester</label>
                <select className="form-select" name="semester" value={form.semester||''} onChange={handleChange} required>
                  <option value="">Sem</option>
                  {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Acad. Year</label><input className="form-input" name="academic_year" value={form.academic_year||''} onChange={handleChange} placeholder="2024-25" required /></div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-ghost" onClick={closeModal}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>{loading?'Assigning...':'Assign'}</button>
            </div>
          </form>
        </Modal>
      )}

      {modal === 'window' && (
        <Modal title="Create Feedback Window" onClose={closeModal}>
          <form onSubmit={(e) => handleSubmit(e, 'feedback-windows')}>
            {error && <div className="alert alert-error">{error}</div>}
            <div className="form-group"><label className="form-label">Window Title</label><input className="form-input" name="title" value={form.title||''} onChange={handleChange} placeholder="Mid-Semester Feedback 2024" required /></div>
            <div className="form-grid-2">
              <div className="form-group"><label className="form-label">Semester</label>
                <select className="form-select" name="semester" value={form.semester||''} onChange={handleChange} required>
                  <option value="">Select</option>
                  {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Academic Year</label><input className="form-input" name="academic_year" value={form.academic_year||''} onChange={handleChange} placeholder="2024-25" required /></div>
            </div>
            <div className="form-grid-2">
              <div className="form-group"><label className="form-label">Start Date</label><input className="form-input" type="date" name="start_date" value={form.start_date||''} onChange={handleChange} /></div>
              <div className="form-group"><label className="form-label">End Date</label><input className="form-input" type="date" name="end_date" value={form.end_date||''} onChange={handleChange} /></div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-ghost" onClick={closeModal}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>{loading?'Creating...':'Create Window'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
