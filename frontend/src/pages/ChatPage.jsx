import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const EMOTION_CONFIG = {
  neutral:    { color: 'var(--neutral)',    icon: '😌', label: 'Neutral'    },
  anxiety:    { color: 'var(--anxiety)',    icon: '😰', label: 'Anxiety'    },
  stress:     { color: 'var(--stress)',     icon: '😤', label: 'Stress'     },
  depression: { color: 'var(--depression)', icon: '😔', label: 'Depression' },
  sadness:    { color: '#5b8bed',           icon: '😢', label: 'Sadness'    },
}

function Message({ msg }) {
  const isUser = msg.role === 'user'
  const cfg = EMOTION_CONFIG[msg.emotion] || null

  return (
    <div style={{
      display:       'flex',
      justifyContent: isUser ? 'flex-end' : 'flex-start',
      marginBottom:  '1rem',
      animation:     'fadeUp 0.3s ease both',
    }}>
      {!isUser && (
        <div style={{
          width: '32px', height: '32px', borderRadius: '50%',
          background: 'var(--bg-elevated)',
          border: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1rem', marginRight: '0.6rem', flexShrink: 0, marginTop: '4px',
        }}>
          🧠
        </div>
      )}

      <div style={{ maxWidth: '75%' }}>
        <div style={{
          background:    isUser ? 'var(--accent-soft)' : 'var(--bg-elevated)',
          border:        `1px solid ${isUser ? 'transparent' : 'var(--border)'}`,
          borderRadius:  isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
          padding:       '0.75rem 1rem',
          color:         'var(--text)',
          fontSize:      '0.92rem',
          lineHeight:    1.6,
        }}>
          {msg.text}
        </div>

        {/* emotion badge */}
        {!isUser && cfg && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.3rem', paddingLeft: '0.4rem' }}>
            <span style={{ fontSize: '0.75rem', color: cfg.color }}>
              {cfg.icon} Detected: {cfg.label}
            </span>
            {msg.confidence && (
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                ({(msg.confidence * 100).toFixed(0)}%)
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function NavigationPrompt({ emotion, route, onNavigate }) {
  if (!route) return null
  const cfg = EMOTION_CONFIG[emotion] || EMOTION_CONFIG['neutral']
  const labels = {
    '/tools/breathing': '🌬️ Open Breathing Exercise',
    '/journal':         '📓 Open Journal',
    '/crisis':          '🆘 View Crisis Resources',
  }
  return (
    <div style={{
      background:   `rgba(${emotion === 'anxiety' ? '245,158,66' : emotion === 'stress' ? '96,200,160' : '224,92,122'},0.08)`,
      border:       `1px solid ${cfg.color}33`,
      borderRadius: 'var(--radius)',
      padding:      '0.75rem 1rem',
      marginBottom: '1rem',
      display:      'flex',
      alignItems:   'center',
      justifyContent: 'space-between',
      gap:          '1rem',
    }}>
      <span style={{ fontSize: '0.85rem', color: cfg.color }}>
        Based on your message, I think this tool might help right now:
      </span>
      <button className="btn btn-ghost" style={{ flexShrink: 0, fontSize: '0.8rem' }} onClick={onNavigate}>
        {labels[route] || 'Open Tool'}
      </button>
    </div>
  )
}

export default function ChatPage() {
  const [messages, setMessages] = useState([
    { id: 0, role: 'bot', text: "Hi, I'm MindBridge. I'm here to listen and support you. How are you feeling today?", emotion: 'neutral' }
  ])
  const [input,      setInput]      = useState('')
  const [loading,    setLoading]    = useState(false)
  const [navPrompt,  setNavPrompt]  = useState(null)
  const [isCrisis,   setIsCrisis]   = useState(false)
  const bottomRef = useRef(null)
  const navigate  = useNavigate()

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async () => {
    const text = input.trim()
    if (!text || loading) return

    const userMsg = { id: Date.now(), role: 'user', text }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)
    setNavPrompt(null)

    try {
      const { data } = await axios.post('/api/chat', { message: text })
      const botMsg = {
        id:         Date.now() + 1,
        role:       'bot',
        text:       data.reply,
        emotion:    data.emotion,
        confidence: data.confidence,
      }
      setMessages(prev => [...prev, botMsg])
      setIsCrisis(data.is_crisis)

      if (data.route) {
        setNavPrompt({ emotion: data.emotion, route: data.route })
      }
    } catch {
      setMessages(prev => [...prev, {
        id:   Date.now() + 1,
        role: 'bot',
        text: 'Sorry, I had trouble connecting. Please try again.',
      }])
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
  }

  return (
    <div className="fade-up" style={{ height: 'calc(100vh - 4rem)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2>Chat with MindBridge</h2>
        <p style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>
          Your conversations are private and encrypted.
        </p>
      </div>

      {/* crisis banner */}
      {isCrisis && (
        <div style={{
          background:   'rgba(224,92,122,0.1)',
          border:       '1px solid var(--depression)',
          borderRadius: 'var(--radius)',
          padding:      '0.75rem 1rem',
          marginBottom: '1rem',
          display:      'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <span style={{ color: 'var(--depression)', fontSize: '0.85rem' }}>
            🆘 Crisis resources are available for you
          </span>
          <button className="btn" style={{ background: 'var(--depression)', color: '#fff', fontSize: '0.8rem' }}
            onClick={() => navigate('/crisis')}>
            View Now
          </button>
        </div>
      )}

      {/* messages */}
      <div style={{
        flex: 1, overflowY: 'auto', padding: '0.5rem 0',
        display: 'flex', flexDirection: 'column',
      }}>
        {messages.map(msg => <Message key={msg.id} msg={msg} />)}
        {loading && (
          <div style={{ display: 'flex', gap: '0.4rem', padding: '0.5rem 0 0.5rem 2.6rem' }}>
            {[0, 1, 2].map(i => (
              <div key={i} style={{
                width: '8px', height: '8px', borderRadius: '50%',
                background: 'var(--accent)',
                animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`,
              }} />
            ))}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* nav prompt */}
      {navPrompt && (
        <NavigationPrompt
          emotion={navPrompt.emotion}
          route={navPrompt.route}
          onNavigate={() => navigate(navPrompt.route)}
        />
      )}

      {/* input */}
      <div style={{
        display:    'flex', gap: '0.75rem', alignItems: 'flex-end',
        paddingTop: '1rem', borderTop: '1px solid var(--border)',
      }}>
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Share what's on your mind…"
          rows={2}
          style={{ flex: 1, maxHeight: '120px' }}
        />
        <button
          className="btn btn-primary"
          onClick={send}
          disabled={loading || !input.trim()}
          style={{ padding: '0.75rem 1.25rem', flexShrink: 0 }}
        >
          Send
        </button>
      </div>
      <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.5rem', textAlign: 'center' }}>
        Press Enter to send • Shift+Enter for new line
      </p>
    </div>
  )
}
