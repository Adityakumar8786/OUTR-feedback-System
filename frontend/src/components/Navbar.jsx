import { useAuth } from '../utils/AuthContext'
import { useNavigate } from 'react-router-dom'

const roleColors = {
  admin: '#2563eb',
  student: '#16a34a',
  teacher: '#d97706',
  hod: '#7c3aed'
}

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  if (!user) return null

  return (
    <nav style={{
      background: '#fff',
      borderBottom: '1px solid #e1e4e8',
      padding: '0 24px',
      height: 60,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      boxShadow: '0 1px 3px rgba(0,0,0,0.06)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ fontSize: 20, fontWeight: 700, color: '#2563eb' }}>FeedbackMS</span>
        <span style={{
          fontSize: 11,
          fontWeight: 600,
          padding: '2px 10px',
          borderRadius: 20,
          background: roleColors[user.role] + '18',
          color: roleColors[user.role],
          textTransform: 'uppercase',
          letterSpacing: '0.05em'
        }}>{user.role}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <span style={{ fontSize: 14, color: '#374151', fontWeight: 500 }}>{user.name}</span>
        <button
          onClick={handleLogout}
          style={{
            padding: '6px 14px',
            border: '1px solid #e1e4e8',
            borderRadius: 8,
            background: 'transparent',
            color: '#6b7280',
            fontSize: 14,
            cursor: 'pointer',
            fontFamily: 'inherit'
          }}
        >Logout</button>
      </div>
    </nav>
  )
}
