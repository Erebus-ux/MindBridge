import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Zap, Gamepad2, MessageSquare, Book, Wind, ChevronRight } from 'lucide-react'
import { useActivityTracker } from '../../hooks/useActivityTracker'

const ICON_MAP = {
  '/chat': <MessageSquare size={20} />,
  '/journal': <Book size={20} />,
  '/tools/breathing': <Wind size={20} />,
  '2048': <Gamepad2 size={20} />,
  'snake': <Gamepad2 size={20} />,
  'runner': <Gamepad2 size={20} />,
}

const TITLE_MAP = {
  '/chat': 'AI Counseling',
  '/journal': 'Mood Journal',
  '/tools/breathing': 'Breathing Exercise',
  '2048': 'Zen 2048',
  'snake': 'Glass Serpent',
  'runner': 'Neon Runner',
}

export default function SuggestionsPanel() {
  const { getSuggestions } = useActivityTracker()
  const [data, setData] = useState({ suggestions: [], last_active: null })
  const navigate = useNavigate()

  useEffect(() => {
    getSuggestions().then(setData)
  }, [])

  if (data.suggestions.length === 0) return null

  const handleAction = (item, type) => {
    if (type === 'page_view') navigate(item)
    else navigate('/play') // For games, navigate to play page and let it handle auto-select (future improvement)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Zap size={20} style={{ color: 'var(--accent)' }} />
        <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Personalized for You</h3>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
        {data.suggestions.slice(0, 3).map((s, i) => (
          <motion.div
            key={i}
            whileHover={{ y: -5, background: 'rgba(255,255,255,0.05)' }}
            onClick={() => handleAction(s.item, s.type)}
            className="zenith-glass"
            style={{
              padding: '1.25rem',
              borderRadius: 'var(--radius-lg)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              border: '1px solid var(--glass-border)',
            }}
          >
            <div style={{ 
              width: '40px', 
              height: '40px', 
              borderRadius: '12px', 
              background: 'var(--accent-soft)', 
              color: 'var(--accent)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {ICON_MAP[s.item] || <ChevronRight size={20} />}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{TITLE_MAP[s.item] || s.item}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Based on your recent activity</div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
