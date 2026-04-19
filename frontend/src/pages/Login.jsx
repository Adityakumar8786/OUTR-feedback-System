import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../utils/AuthContext'

export default function Login() {
  const { login, loading } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [showPass, setShowPass] = useState(false)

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
      {/* Decorative circles */}
      <div style={{ position:'absolute', width:500, height:500, borderRadius:'50%', background:'rgba(26,127,160,0.06)', top:-150, right:-100, pointerEvents:'none' }} />
      <div style={{ position:'absolute', width:350, height:350, borderRadius:'50%', background:'rgba(181,116,42,0.05)', bottom:-100, left:-80, pointerEvents:'none' }} />
      <div style={{ position:'absolute', width:180, height:180, borderRadius:'50%', border:'1px solid rgba(181,116,42,0.12)', bottom:120, right:460, pointerEvents:'none' }} />

      {/* Left branding panel */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '60px 48px',
        gap: 28
      }}>
        <img
          src="/outr-logo.jpg"
          alt="OUTR Logo"
          style={{
            width: 140,
            height: 140,
            borderRadius: '50%',
            border: '3px solid #b5742a',
            boxShadow: '0 0 0 8px rgba(181,116,42,0.15), 0 16px 48px rgba(0,0,0,0.4)',
            objectFit: 'cover'
          }}
        />
        <div style={{ textAlign: 'center', maxWidth: 340 }}>
          <h1 style={{
            fontFamily: 'Crimson Pro, serif',
            fontSize: 30,
            fontWeight: 700,
            color: '#ffffff',
            lineHeight: 1.25,
            marginBottom: 12
          }}>
            Odisha University of<br />Technology & Research
          </h1>
          <div style={{ width: 56, height: 2, background: '#b5742a', margin: '0 auto 14px' }} />
          <p style={{
            fontSize: 13,
            color: '#9db5d8',
            fontWeight: 400,
            letterSpacing: '0.08em',
            textTransform: 'uppercase'
          }}>
            Student Feedback Management System
          </p>
        </div>

        {/* Subtle decorative stat blocks */}
        <div style={{ display:'flex', gap:20, marginTop:8 }}>
          {[
            { num: '4', label: 'Roles' },
            { num: '10', label: 'Questions' },
            { num: '100%', label: 'Anonymous' }
          ].map((s, i) => (
            <div key={i} style={{
              textAlign:'center',
              padding:'12px 20px',
              background:'rgba(255,255,255,0.05)',
              borderRadius:12,
              border:'1px solid rgba(255,255,255,0.07)'
            }}>
              <div style={{ fontSize:20, fontWeight:700, color:'#b5742a', fontFamily:'Crimson Pro, serif' }}>{s.num}</div>
              <div style={{ fontSize:11, color:'#7a9ac0', textTransform:'uppercase', letterSpacing:'0.05em', marginTop:2 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right login form */}
      <div style={{
        width: 440,
        background: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '60px 48px',
        boxShadow: '-8px 0 48px rgba(0,0,0,0.35)'
      }}>
        {/* Logo for mobile feel */}
        <div style={{ marginBottom: 36 }}>
          <h2 style={{
            fontFamily: 'Crimson Pro, serif',
            fontSize: 30,
            fontWeight: 700,
            color: '#0d2d5e',
            marginBottom: 6
          }}>
            Welcome Back
          </h2>
          <p style={{ fontSize: 14, color: '#7a8fb5', lineHeight: 1.6 }}>
            Sign in to your OUTR portal account to continue.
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
              autoComplete="email"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position:'relative' }}>
              <input
                className="form-input"
                type={showPass ? 'text' : 'password'}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                autoComplete="current-password"
                style={{ paddingRight: 44 }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                style={{
                  position:'absolute', right:12, top:'50%', transform:'translateY(-50%)',
                  background:'none', border:'none', cursor:'pointer', fontSize:16,
                  color:'var(--text3)', padding:4
                }}
              >
                {showPass ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '13px',
              marginTop: 8,
              background: loading ? '#9db5d8' : 'linear-gradient(135deg, #0d2d5e, #1a3f7a)',
              color: '#fff',
              border: 'none',
              borderRadius: 10,
              fontSize: 15,
              fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              fontFamily: 'DM Sans, sans-serif',
              boxShadow: loading ? 'none' : '0 4px 18px rgba(13,45,94,0.35)',
              transition: 'all 0.2s',
              letterSpacing: '0.01em'
            }}
          >
            {loading ? 'Signing in...' : 'Sign In →'}
          </button>
        </form>

        {/* Info box — no credentials shown */}
        <div style={{
          marginTop: 32,
          padding: '16px 18px',
          background: '#f0f4fc',
          borderRadius: 12,
          border: '1px solid #d0d9ee'
        }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: '#3d5080', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:6 }}>
            Need access?
          </p>
          <p style={{ fontSize: 13, color: '#7a8fb5', lineHeight: 1.7 }}>
            Your login credentials are issued by the Department Administrator.
            Contact your HOD or admin office if you have not received them.
          </p>
        </div>

        <p style={{ marginTop:24, fontSize:12, color:'#b8c8e0', textAlign:'center' }}>
          © {new Date().getFullYear()} OUTR Bhubaneswar · All rights reserved
        </p>
      </div>
    </div>
  )
}
