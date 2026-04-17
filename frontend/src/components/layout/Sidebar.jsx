import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

const NAV = [
  { to: '/',                label: 'Dashboard',  icon: '📊' },
  { to: '/chat',            label: 'Chat',        icon: '💬' },
  { to: '/journal',         label: 'Journal',     icon: '📓' },
  { to: '/tools/breathing', label: 'Breathing',   icon: '🌬️' },
  { to: '/crisis',          label: 'Crisis Help', icon: '🆘' },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/auth')
  }

  return (
    <aside className="sidebar">
      {/* logo */}
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--accent)', fontSize: '1.4rem' }}>
          🧠 MindBridge
        </h2>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
          AI Mental Health Support
        </p>
      </div>

      {/* user */}
      {user && (
        <div style={{
          background: 'var(--bg-elevated)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius)',
          padding: '0.75rem',
          marginBottom: '1.5rem',
        }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Signed in as</div>
          <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{user.username}</div>
        </div>
      )}

      {/* nav */}
      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        {NAV.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            style={({ isActive }) => ({
              display:       'flex',
              alignItems:    'center',
              gap:           '0.75rem',
              padding:       '0.65rem 0.9rem',
              borderRadius:  'var(--radius)',
              textDecoration: 'none',
              fontSize:       '0.9rem',
              fontWeight:     isActive ? 600 : 400,
              color:          isActive ? 'var(--accent)' : 'var(--text-muted)',
              background:     isActive ? 'rgba(124,156,255,0.1)' : 'transparent',
              transition:     'all 0.15s',
            })}
          >
            <span>{icon}</span>
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* logout */}
      <button
        onClick={handleLogout}
        style={{
          marginTop:     'auto',
          background:    'transparent',
          border:        '1px solid var(--border)',
          borderRadius:  'var(--radius)',
          color:         'var(--text-muted)',
          padding:       '0.6rem 1rem',
          cursor:        'pointer',
          fontSize:      '0.85rem',
          width:         '100%',
          textAlign:     'left',
        }}
      >
        ← Sign Out
      </button>
    </aside>
  )
}
