import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement,
  LineElement, Filler, Tooltip, Legend,
  ArcElement,
} from 'chart.js'
import { Line, Doughnut } from 'react-chartjs-2'
import axios from 'axios'
import { useAuth } from '../hooks/useAuth'
import { useActivityTracker } from '../hooks/useActivityTracker'
import SuggestionsPanel from '../components/dashboard/SuggestionsPanel'
import { Zap } from 'lucide-react'

ChartJS.register(
  CategoryScale, LinearScale, PointElement,
  LineElement, Filler, Tooltip, Legend, ArcElement
)

const EMOTION_COLORS = {
  neutral:    '#94a3b8',
  anxiety:    '#f59e42',
  stress:     '#10b981',
  depression: '#ef4444',
}

const SHORTCUTS = [
  { to: '/chat',            icon: '💬', label: 'Start Chat',     desc: 'Talk to AI' },
  { to: '/journal',         icon: '📓', label: 'Write Journal',  desc: 'Express ideas' },
  { to: '/play',            icon: '🎮', label: 'Arcade',         desc: 'Zenith Games' },
  { to: '/tools/breathing', icon: '🌬️', label: 'Breathe',        desc: 'Calm down' },
  { to: '/crisis',          icon: '🆘', label: 'Support',        desc: 'Get help' },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2
    }
  }
}

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { duration: 0.5, ease: [0.23, 1, 0.32, 1] } }
}

export default function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { getSuggestions } = useActivityTracker()
  const [history, setHistory]   = useState([])
  const [summary, setSummary]   = useState({})
  const [loadErr, setLoadErr]   = useState(false)
  const [lastActive, setLastActive] = useState(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [h, s, suggestions] = await Promise.all([
          axios.get('/api/mood/history?limit=20'),
          axios.get('/api/mood/summary'),
          getSuggestions()
        ])
        setHistory(h.data.history || [])
        setSummary(s.data.summary || {})
        setLastActive(suggestions.last_active)
      } catch {
        setLoadErr(true)
      }
    }
    fetchData()
  }, [])

  const emotions = summary ? Object.keys(summary) : []
  const totalSessions = summary ? Object.values(summary).reduce((a, b) => a + b, 0) : 0
  const dominantMood = (emotions && emotions.length > 0) 
    ? emotions.sort((a, b) => (summary[b] || 0) - (summary[a] || 0))[0] 
    : 'neutral'

  // ── charts ────────────────────────────────────────────────────────────────
  const lineData = {
    labels: history.map(h => {
      const d = new Date(h.timestamp)
      return `${d.getMonth()+1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`
    }),
    datasets: [{
      label: 'Mood Flow',
      data: history.map(h => h.score),
      borderColor: '#00F5D4',
      backgroundColor: 'rgba(0, 245, 212, 0.05)',
      fill: true,
      tension: 0.4,
      pointBackgroundColor: history.map(h => EMOTION_COLORS[h.emotion] || '#00F5D4'),
      pointRadius: 4,
      pointHoverRadius: 6,
    }],
  }

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        titleFont: { family: 'Outfit', size: 13 },
        bodyFont: { family: 'Inter', size: 12 },
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: (ctx) => {
            const item = history[ctx.dataIndex]
            return item ? ` ${item.emotion} (${(item.confidence*100).toFixed(0)}%)` : ''
          }
        }
      }
    },
    scales: {
      y: {
        min: 0, max: 3,
        ticks: {
          color: '#94a3b8',
          font: { size: 11 },
          callback: (v) => ['Neutral','Anxiety','Stress','Depression'][v] || v,
        },
        grid: { color: 'rgba(148, 163, 184, 0.05)' },
      },
      x: { 
        ticks: { color: '#94a3b8', font: { size: 10 }, maxTicksLimit: 6 }, 
        grid: { display: false } 
      },
    },
  }

  const donutData = {
    labels: emotions.map(e => e.charAt(0).toUpperCase() + e.slice(1)),
    datasets: [{
      data: emotions.map(e => summary[e]),
      backgroundColor: emotions.map(e => EMOTION_COLORS[e] || '#00F5D4'),
      hoverOffset: 10,
      borderWidth: 0,
    }],
  }

  const donutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: '#94a3b8', padding: 20, font: { family: 'Inter', size: 11 } },
      },
    },
    cutout: '75%',
  }

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}
    >
      {/* header */}
      <motion.header variants={itemVariants} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ marginBottom: '0.5rem' }}>
            Welcome back, <span style={{ color: 'var(--accent)' }}>{user?.username || 'Soul'}</span>
          </h1>
          <p style={{ fontSize: '1.1rem' }}>How are you feeling in this moment?</p>
        </div>
        
        {lastActive && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate(lastActive.type === 'page_view' ? lastActive.item : '/play')}
            className="zenith-btn zenith-btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem 1.5rem' }}
          >
            <Zap size={18} />
            <span>
              Resume: {
                lastActive.item === '/dashboard' 
                  ? 'Dashboard' 
                  : lastActive.item.replace('/','').charAt(0).toUpperCase() + lastActive.item.replace('/','').slice(1)
              }
            </span>
          </motion.button>
        )}
      </motion.header>

      {/* suggestions */}
      <motion.section variants={itemVariants}>
        <SuggestionsPanel />
      </motion.section>

      {/* bento grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(12, 1fr)',
        gridAutoRows: 'minmax(120px, auto)',
        gap: '1.5rem',
      }}>
        
        {/* large mood card */}
        <motion.div variants={itemVariants} className="zenith-card zenith-glass" style={{
          gridColumn: 'span 8',
          gridRow: 'span 3',
          display: 'flex',
          flexDirection: 'column',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <span style={{ color: 'var(--accent)' }}>✦</span> Mood Journey
            </h3>
            <div className="badge badge-neutral">Last 7 Days</div>
          </div>
          <div style={{ flex: 1, minHeight: '300px' }}>
            {history.length > 0
              ? <Line data={lineData} options={lineOptions} />
              : <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                  Start chatting to visualize your journey
                </div>
            }
          </div>
        </motion.div>

        {/* mood breakdown donut */}
        <motion.div variants={itemVariants} className="zenith-card zenith-glass" style={{
          gridColumn: 'span 4',
          gridRow: 'span 3',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}>
          <h3 style={{ alignSelf: 'flex-start', marginBottom: '2rem' }}>Emotional Balance</h3>
          <div style={{ width: '100%', flex: 1, position: 'relative' }}>
            {emotions.length > 0 ? (
              <>
                <Doughnut data={donutData} options={donutOptions} />
                <div style={{
                  position: 'absolute',
                  top: '44%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  textAlign: 'center',
                  pointerEvents: 'none',
                }}>
                  <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text)' }}>
                    {totalSessions}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                    Checks
                  </div>
                </div>
              </>
            ) : (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                No records yet
              </div>
            )}
          </div>
        </motion.div>

        {/* shortcuts grid */}
        <motion.div variants={itemVariants} style={{
          gridColumn: 'span 12',
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '1.5rem',
        }}>
          {SHORTCUTS.map((s, idx) => (
            <motion.button
              key={s.to}
              whileHover={{ y: -5, borderColor: 'var(--accent)' }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate(s.to)}
              className="zenith-card zenith-glass"
              style={{
                textAlign: 'left',
                padding: '1.5rem',
                cursor: 'pointer',
                border: '1px solid var(--glass-border)',
                background: 'rgba(255, 255, 255, 0.03)',
              }}
            >
              <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>{s.icon}</div>
              <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text)' }}>{s.label}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>{s.desc}</div>
            </motion.button>
          ))}
        </motion.div>

        {/* small stat cards */}
        <motion.div variants={itemVariants} className="zenith-card zenith-glass" style={{ gridColumn: 'span 4', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ fontSize: '2.5rem', padding: '0.75rem', background: 'var(--accent-soft)', borderRadius: '1rem' }}>🎭</div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Main State</div>
            <div style={{ fontSize: '1.2rem', fontWeight: 800 }}>{dominantMood.toUpperCase()}</div>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="zenith-card zenith-glass" style={{ gridColumn: 'span 4', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ fontSize: '2.5rem', padding: '0.75rem', background: 'rgba(0, 163, 142, 0.1)', borderRadius: '1rem' }}>📈</div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Progress</div>
            <div style={{ fontSize: '1.2rem', fontWeight: 800 }}>STABLE</div>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="zenith-card zenith-glass" style={{ gridColumn: 'span 4', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ fontSize: '2.5rem', padding: '0.75rem', background: 'rgba(245, 158, 66, 0.1)', borderRadius: '1rem' }}>✨</div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Daily Goal</div>
            <div style={{ fontSize: '1.2rem', fontWeight: 800 }}>75% DONE</div>
          </div>
        </motion.div>

      </div>
    </motion.div>
  )
}
