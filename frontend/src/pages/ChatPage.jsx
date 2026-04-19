import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import axios from 'axios'
import { Loader2, Brain, AlertCircle, Send, Plus } from 'lucide-react'

const EMOTION_CONFIG = {
  neutral:    { color: 'var(--neutral)',    icon: '😌', label: 'Balanced'    },
  anxiety:    { color: 'var(--anxiety)',    icon: '😰', label: 'Anxious'    },
  stress:     { color: 'var(--stress)',     icon: '😤', label: 'Stressed'     },
  depression: { color: 'var(--depression)', icon: '😔', label: 'Low Mood' },
  sadness:    { color: '#5b8bed',           icon: '😢', label: 'Sad'    },
  clarifying: { color: 'var(--text-muted)', icon: '🤔', label: 'Thinking' },
}

function Message({ msg }) {
  const isUser = msg.role === 'user'
  const cfg = EMOTION_CONFIG[msg.emotion] || null

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      style={{
        display:       'flex',
        justifyContent: isUser ? 'flex-end' : 'flex-start',
        marginBottom:  '1.25rem',
      }}
    >
      {!isUser && (
        <div className="zenith-glass" style={{
          width: '36px', height: '36px', borderRadius: '12px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.2rem', marginRight: '0.75rem', flexShrink: 0,
          border: '1px solid var(--glass-border)',
        }}>
          🧠
        </div>
      )}

      <div style={{ maxWidth: '80%' }}>
        <div className={isUser ? "" : "zenith-glass"} style={{
          background:    isUser ? 'linear-gradient(135deg, var(--accent), #00d2b4)' : 'var(--glass-bg)',
          borderRadius:  isUser ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
          padding:       '1rem 1.25rem',
          color:         isUser ? 'white' : 'var(--text)',
          fontSize:      '0.95rem',
          lineHeight:    1.6,
          boxShadow:     isUser ? 'var(--shadow-sm)' : 'none',
          border:        isUser ? 'none' : '1px solid var(--glass-border)',
        }}>
          {msg.text}
        </div>

        {!isUser && cfg && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem', paddingLeft: '0.2rem' }}
          >
            <span className="badge" style={{ 
              background: 'var(--accent-soft)', 
              color: 'var(--accent)',
              fontSize: '0.7rem',
              padding: '0.1rem 0.5rem'
            }}>
              {cfg.icon} {cfg.label}
            </span>
            {msg.confidence && (
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', opacity: 0.7 }}>
                {(msg.confidence * 100).toFixed(0)}% resonance
              </span>
            )}
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}

export default function ChatPage() {
  const [messages, setMessages] = useState([
    { id: 0, role: 'bot', text: "Welcome to MindBridge. Take a deep breath. How can I support your wellbeing today?", emotion: 'neutral' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [isCrisis, setIsCrisis] = useState(false)
  const [isModelReady, setIsModelReady] = useState(false)
  const [isInitializing, setIsInitializing] = useState(true)
  
  const bottomRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    let interval;
    const checkStatus = async () => {
      try {
        const { data } = await axios.get('/api/chat/status')
        if (data.ready) {
          setIsModelReady(true)
          setIsInitializing(false)
          clearInterval(interval)
        } else {
          setIsInitializing(data.loading)
        }
      } catch (err) {
        console.error("Failed to check chat status:", err)
      }
    }
    checkStatus()
    interval = setInterval(checkStatus, 3000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const { data } = await axios.get('/api/chat/history')
        if (data && data.length > 0) setMessages(data)
      } catch (err) {
        console.error("Failed to fetch chat history:", err)
      }
    }
    fetchHistory()
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const send = async () => {
    const text = input.trim()
    if (!text || loading) return

    const userMsg = { id: Date.now(), role: 'user', text }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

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
    } catch (err) {
      console.error("Chat error:", err)
      setMessages(prev => [...prev, {
        id:   Date.now() + 1,
        role: 'bot',
        text: "I lost my connection briefly. Please try saying that again.",
      }])
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{ height: 'calc(100vh - 6rem)', display: 'flex', flexDirection: 'column' }}
    >
      <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
            <h2 style={{ fontSize: '1.8rem' }}>AI Companion</h2>
            {!isModelReady && (
              <div className="zenith-glass" style={{ 
                display: 'flex', alignItems: 'center', gap: '0.5rem', 
                fontSize: '0.75rem', color: 'var(--anxiety)', 
                padding: '4px 12px', borderRadius: '20px', border: '1px solid var(--anxiety)'
              }}>
                <Loader2 className="animate-spin" size={14} />
                Awakening Neural Core
              </div>
            )}
          </div>
          <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>Safe space for your thoughts.</p>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
           <button onClick={() => setMessages([{ id: Date.now(), role: 'bot', text: "New session started. How are you feeling now?", emotion: 'neutral' }])}
                   className="zenith-btn-ghost" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', borderRadius: '12px' }}>
             Reset Cache
           </button>
        </div>
      </header>

      {/* Main Chat Area */}
      <div className="zenith-card zenith-glass" style={{
        flex: 1, display: 'flex', flexDirection: 'column', 
        padding: '1.5rem', marginBottom: '1.5rem', overflow: 'hidden',
        border: '1px solid var(--glass-border)',
      }}>
        
        {/* Messages Scroll Area */}
        <div style={{ flex: 1, overflowY: 'auto', paddingRight: '0.5rem' }}>
          <AnimatePresence>
            {messages.map(msg => <Message key={msg.id} msg={msg} />)}
          </AnimatePresence>
          
          {loading && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }}
              style={{ display: 'flex', gap: '0.5rem', padding: '1rem 3rem' }}
            >
              {[0, 1, 2].map(i => (
                <div key={i} style={{
                  width: '6px', height: '6px', borderRadius: '50%',
                  background: 'var(--accent)',
                  animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`,
                }} />
              ))}
            </motion.div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Crisis Banner Integrated */}
        <AnimatePresence>
          {isCrisis && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              style={{
                background:   'var(--destructive)',
                borderRadius: 'var(--radius-md)',
                padding:      '1rem',
                marginTop:    '1.5rem',
                display:      'flex', justifyContent: 'space-between', alignItems: 'center',
                color:        'white',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                <AlertCircle size={20} />
                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>We're here for you. Professional help is available 24/7.</span>
              </div>
              <button 
                onClick={() => navigate('/crisis')}
                style={{ background: 'white', color: 'var(--destructive)', border: 'none', padding: '0.5rem 1rem', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}
              >
                Access Help
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Input Console */}
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <div className="zenith-glass" style={{ 
          flex: 1, display: 'flex', alignItems: 'center', 
          padding: '0.5rem 1.25rem', borderRadius: '24px',
          border: '1px solid var(--glass-border)',
          background: 'var(--glass-bg)'
        }}>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder={isModelReady ? "Whisper your thoughts..." : "Loading AI intelligence..."}
            rows={1}
            style={{ 
              flex: 1, border: 'none', background: 'transparent', 
              padding: '0.75rem 0', fontSize: '1rem', color: 'var(--text)',
              outline: 'none', resize: 'none'
            }}
          />
        </div>
        
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="zenith-btn zenith-btn-primary"
          onClick={send}
          disabled={loading || !input.trim() || !isModelReady}
          style={{ width: '54px', height: '54px', borderRadius: '50%', padding: 0 }}
        >
          {loading ? <Loader2 className="animate-spin" size={24} /> : <Send size={24} />}
        </motion.button>
      </div>
      
      <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '1rem' }}>
        Neural bridge active • Encrypted end-to-end • Your data is never sold
      </p>
    </motion.div>
  )
}
