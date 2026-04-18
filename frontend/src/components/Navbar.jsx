import { useAuth } from '../utils/AuthContext'
import { useNavigate } from 'react-router-dom'

const roleLabels = { admin: 'Administrator', student: 'Student', teacher: 'Faculty', hod: 'HOD' }
const roleColors = { admin: '#b5742a', student: '#1a7fa0', teacher: '#0d2d5e', hod: '#1a8a4a' }

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  if (!user) return null

  return (
    <nav style={{
      background: 'linear-gradient(135deg, #081d3f 0%, #0d2d5e 60%, #1a3f7a 100%)',
      borderBottom: '3px solid #b5742a',
      padding: '0 28px',
      height: 68,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      boxShadow: '0 4px 20px rgba(8,29,63,0.35)'
    }}>
      {/* Left: Logo + Name */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <img
          src="/outr-logo.jpg"
          alt="OUTR Logo"
          style={{
            width: 46,
            height: 46,
            borderRadius: '50%',
            border: '2px solid #b5742a',
            objectFit: 'cover',
            flexShrink: 0
          }}
        />
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#ffffff', letterSpacing: '0.01em', fontFamily: 'Crimson Pro, serif' }}>
            OUTR Feedback System
          </div>
          <div style={{ fontSize: 11, color: '#9db5d8', fontWeight: 400 }}>
            Odisha University of Technology & Research
          </div>
        </div>
      </div>

      {/* Right: Role badge + user + logout */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 34, height: 34, borderRadius: '50%',
            background: roleColors[user.role] + '30',
            border: `1.5px solid ${roleColors[user.role]}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 13, fontWeight: 700, color: roleColors[user.role],
            textTransform: 'uppercase', flexShrink: 0
          }}>
            {user.name.charAt(0)}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: '#ffffff' }}>{user.name}</span>
            <span style={{
              fontSize: 11, fontWeight: 600, color: roleColors[user.role],
              textTransform: 'uppercase', letterSpacing: '0.05em'
            }}>{roleLabels[user.role]}</span>
          </div>
        </div>
        <button
          onClick={() => { logout(); navigate('/login') }}
          style={{
            padding: '7px 16px', border: '1.5px solid rgba(255,255,255,0.25)',
            borderRadius: 8, background: 'rgba(255,255,255,0.08)',
            color: '#c8d8f0', fontSize: 13, cursor: 'pointer',
            fontFamily: 'DM Sans, sans-serif', fontWeight: 500,
            transition: 'all 0.18s'
          }}
          onMouseEnter={e => { e.target.style.background = 'rgba(181,116,42,0.25)'; e.target.style.borderColor = '#b5742a'; e.target.style.color = '#fff'; }}
          onMouseLeave={e => { e.target.style.background = 'rgba(255,255,255,0.08)'; e.target.style.borderColor = 'rgba(255,255,255,0.25)'; e.target.style.color = '#c8d8f0'; }}
        >
          Sign Out
        </button>
      </div>
    </nav>
  )
}
