import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../utils/AuthContext'

export default function Login() {
  const { login, loading } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const res = await login(form.email, form.password)
    if (res.success) {
      const paths = { admin: '/admin', student: '/student', teacher: '/teacher', hod: '/hod' }
      navigate(paths[res.role] || '/login')
    } else {
      setError(res.message)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      background: 'linear-gradient(135deg, #081d3f 0%, #0d2d5e 50%, #1a3f7a 100%)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Decorative background circles */}
      <div style={{ position:'absolute', width:400, height:400, borderRadius:'50%', background:'rgba(26,127,160,0.08)', top:-100, right:-100 }} />
      <div style={{ position:'absolute', width:300, height:300, borderRadius:'50%', background:'rgba(181,116,42,0.06)', bottom:-80, left:-80 }} />
      <div style={{ position:'absolute', width:200, height:200, borderRadius:'50%', border:'1px solid rgba(181,116,42,0.15)', bottom:100, right:200 }} />

      {/* Left Panel — Branding */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '60px 48px', gap: 24
      }}>
        <img
          src="/outr-logo.jpg"
          alt="OUTR Logo"
          style={{
            width: 130, height: 130, borderRadius: '50%',
            border: '3px solid #b5742a',
            boxShadow: '0 0 0 6px rgba(181,116,42,0.2), 0 12px 40px rgba(0,0,0,0.4)',
            objectFit: 'cover',
            animation: 'fadeIn 0.6s ease'
          }}
        />
        <div style={{ textAlign: 'center' }}>
          <h1 style={{
            fontFamily: 'Crimson Pro, serif', fontSize: 32, fontWeight: 700,
            color: '#ffffff', lineHeight: 1.2, marginBottom: 10
          }}>
            Odisha University of<br />Technology & Research
          </h1>
          <div style={{ width: 60, height: 2, background: '#b5742a', margin: '12px auto' }} />
          <p style={{ fontSize: 16, color: '#9db5d8', fontWeight: 400, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            Student Feedback Management
          </p>
        </div>
        <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 12, width: '100%', maxWidth: 280 }}>
          {[
            { icon: '🎓', text: 'Students — Login with roll number' },
            { icon: '👨‍🏫', text: 'Faculty — View your feedback analytics' },
            { icon: '🏛️', text: 'HOD — Department-wide reports' },
            { icon: '⚙️', text: 'Admin — Manage entire system' }
          ].map((item, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: 'rgba(255,255,255,0.05)', borderRadius: 10, border: '1px solid rgba(255,255,255,0.08)' }}>
              <span style={{ fontSize: 18 }}>{item.icon}</span>
              <span style={{ fontSize: 13, color: '#b8cce8' }}>{item.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right Panel — Login Form */}
      <div style={{
        width: 420, background: '#ffffff',
        display: 'flex', flexDirection: 'column',
        justifyContent: 'center', padding: '60px 48px',
        boxShadow: '-8px 0 40px rgba(0,0,0,0.3)'
      }}>
        <div style={{ marginBottom: 36 }}>
          <h2 style={{ fontFamily: 'Crimson Pro, serif', fontSize: 28, fontWeight: 700, color: '#0d2d5e', marginBottom: 6 }}>
            Sign In
          </h2>
          <p style={{ fontSize: 14, color: '#7a8fb5' }}>
            Enter your credentials to access the portal
          </p>
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 20 }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              className="form-input"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="yourname@outr.ac.in"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              className="form-input"
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%', padding: '12px', marginTop: 8,
              background: 'linear-gradient(135deg, #0d2d5e, #1a3f7a)',
              color: '#fff', border: 'none', borderRadius: 10,
              fontSize: 15, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer',
              fontFamily: 'DM Sans, sans-serif', opacity: loading ? 0.7 : 1,
              boxShadow: '0 4px 16px rgba(13,45,94,0.3)',
              transition: 'all 0.18s'
            }}
          >
            {loading ? 'Signing in...' : 'Sign In to Portal'}
          </button>
        </form>

        <div style={{ marginTop: 32, padding: '16px', background: '#f0f4fc', borderRadius: 10, border: '1px solid #d0d9ee' }}>
          <p style={{ fontSize: 12, color: '#7a8fb5', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
            Student Login Info
          </p>
          <p style={{ fontSize: 13, color: '#3d5080', lineHeight: 1.6 }}>
            Your email and password are set by the administrator. Use the credentials provided to you. Contact your department admin if you need access.
          </p>
        </div>

        <div style={{ marginTop: 24, padding: '12px 14px', background: '#fdf0e0', borderRadius: 10, border: '1px solid #f0c888' }}>
          <p style={{ fontSize: 12, color: '#b06a10' }}>
            <strong>Admin:</strong> admin@feedback.com &nbsp;/&nbsp; <strong>Pass:</strong> password
          </p>
        </div>
      </div>
    </div>
  )
}
