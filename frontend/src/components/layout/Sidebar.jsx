import React, { useState, useEffect } from 'react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../../hooks/useAuth'
import { useActivityTracker } from '../../hooks/useActivityTracker'
import ThemeToggle from '../ui/ThemeToggle'
import { Sparkles } from 'lucide-react'

const NAV = [
  { to: '/dashboard',       label: 'Dashboard',     icon: '📊' },
  { to: '/chat',            label: 'AI Chat',       icon: '💬' },
  { to: '/journal',         label: 'Mood Journal',  icon: '📓' },
  { to: '/report',          label: 'Weekly Report', icon: '📅' },
  { to: '/tools/breathing', label: 'Breathing',     icon: '🌬️' },
  { to: '/play',            label: 'Zenith Arcade',  icon: '🎮' },
  { to: '/crisis',          label: 'Immediate Help', icon: '🆘' },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const { getSuggestions } = useActivityTracker()
  const navigate = useNavigate()
  const location = useLocation()
  const [topItem, setTopItem] = useState(null)

  useEffect(() => {
    if (user) {
      getSuggestions().then(data => {
        if (data.suggestions && data.suggestions.length > 0) {
          setTopItem(data.suggestions[0].item)
        }
      })
    }
  }, [user, location.pathname])

  const handleLogout = () => {
    logout()
    navigate('/auth')
  }

  return (
    <motion.aside 
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="sidebar zenith-glass"
      style={{
        width: '260px',
        margin: '1.5rem',
        borderRadius: 'var(--radius-xl)',
        height: 'calc(100vh - 3rem)',
        position: 'fixed',
        left: 0,
        top: 0,
        display: 'flex',
        flexDirection: 'column',
        padding: '2rem 1.25rem',
        zIndex: 50,
        border: '1px solid var(--glass-border)',
      }}
    >
      {/* logo */}
      <div style={{ marginBottom: '2.5rem', padding: '0 0.5rem' }}>
        <motion.h2 
          whileHover={{ scale: 1.05 }}
          style={{ 
            fontFamily: 'var(--font-display)', 
            color: 'var(--accent)', 
            fontSize: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <span style={{ fontSize: '1.8rem' }}>🧠</span>
          <span style={{ fontWeight: 800, letterSpacing: '-0.02em' }}>MindBridge</span>
        </motion.h2>
        <p style={{ fontSize: '0.8rem', opacity: 0.7, marginTop: '0.2rem' }}>
          Zenith Edition
        </p>
      </div>

      {/* nav */}
      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {NAV.map(({ to, label, icon }) => {
          const isActive = location.pathname === to || (to !== '/' && location.pathname.startsWith(to))
          
          return (
            <NavLink
              key={to}
              to={to}
              style={{ textDecoration: 'none' }}
            >
              <motion.div
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
                style={{
                  display:       'flex',
                  alignItems:    'center',
                  gap:           '1rem',
                  padding:       '0.8rem 1.2rem',
                  borderRadius:  'var(--radius-md)',
                  fontSize:       '0.95rem',
                  fontWeight:     isActive ? 600 : 500,
                  color:          isActive ? 'var(--accent)' : 'var(--text)',
                  background:     isActive ? 'var(--accent-soft)' : 'transparent',
                  transition:     'background 0.2s ease',
                  border: isActive ? '1px solid var(--accent)' : '1px solid transparent',
                }}
              >
                <span style={{ fontSize: '1.2rem' }}>{icon}</span>
                <span style={{ flex: 1 }}>{label}</span>
                
                {topItem === to && !isActive && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    title="Frequently used"
                    style={{ color: 'var(--accent)', display: 'flex' }}
                  >
                    <Sparkles size={14} />
                  </motion.div>
                )}

                {isActive && (
                  <motion.div 
                    layoutId="active-indicator"
                    className="active-indicator"
                    style={{
                      marginLeft: 'auto',
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      background: 'var(--accent)',
                    }}
                  />
                )}
              </motion.div>
            </NavLink>
          )
        })}
      </nav>

      {/* footer */}
      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {user && (
          <div className="zenith-glass" style={{
            padding: '1rem',
            borderRadius: 'var(--radius-lg)',
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid var(--glass-border)',
          }}>
            <div style={{ fontSize: '0.75rem', opacity: 0.6, marginBottom: '0.2rem' }}>Logged in as</div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{user.username}</div>
          </div>
        )}

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', justifyContent: 'space-between' }}>
          <ThemeToggle />
          <button
            onClick={handleLogout}
            className="zenith-btn-ghost"
            style={{
              padding: '0.6rem 1rem',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.85rem',
              flex: 1,
              textAlign: 'center',
            }}
          >
            Log Out
          </button>
        </div>
      </div>
    </motion.aside>
  )
}
