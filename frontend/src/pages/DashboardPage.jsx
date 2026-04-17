import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement,
  LineElement, Filler, Tooltip, Legend,
  ArcElement,
} from 'chart.js'
import { Line, Doughnut } from 'react-chartjs-2'
import axios from 'axios'
import { useAuth } from '../hooks/useAuth'

ChartJS.register(
  CategoryScale, LinearScale, PointElement,
  LineElement, Filler, Tooltip, Legend, ArcElement
)

const EMOTION_COLORS = {
  neutral:    '#94a3b8',
  anxiety:    '#f59e42',
  stress:     '#60c8a0',
  depression: '#e05c7a',
}

const SHORTCUTS = [
  { to: '/chat',            icon: '💬', label: 'Start Chat',     desc: 'Talk to MindBridge' },
  { to: '/journal',         icon: '📓', label: 'Write Journal',  desc: 'Express your thoughts' },
  { to: '/tools/breathing', icon: '🌬️', label: 'Breathe',        desc: 'Calm your nervous system' },
  { to: '/crisis',          icon: '🆘', label: 'Crisis Help',    desc: 'Immediate support' },
]

export default function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [history, setHistory]   = useState([])
  const [summary, setSummary]   = useState({})
  const [loadErr, setLoadErr]   = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [h, s] = await Promise.all([
          axios.get('/api/mood/history?limit=20'),
          axios.get('/api/mood/summary'),
        ])
        setHistory(h.data.history)
        setSummary(s.data.summary)
      } catch {
        setLoadErr(true)
      }
    }
    fetchData()
  }, [])

  // ── line chart ─────────────────────────────────────────────────────────────
  const lineData = {
    labels: history.map(h => {
      const d = new Date(h.timestamp)
      return `${d.getMonth()+1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`
    }),
    datasets: [{
      label:           'Mood Score',
      data:            history.map(h => h.score),
      borderColor:     '#7c9cff',
      backgroundColor: 'rgba(124,156,255,0.1)',
      fill:            true,
      tension:         0.4,
      pointBackgroundColor: history.map(h => EMOTION_COLORS[h.emotion] || '#7c9cff'),
      pointRadius:     5,
    }],
  }

  const lineOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => {
            const item = history[ctx.dataIndex]
            if (!item) return ''
            return ` ${item.emotion} (${(item.confidence*100).toFixed(0)}%)`
          }
        }
      }
    },
    scales: {
      y: {
        min: 0, max: 3,
        ticks: {
          color: '#64748b',
          callback: (v) => ['Neutral','Anxiety','Stress','Depression'][v] || v,
        },
        grid: { color: '#2a2f42' },
      },
      x: { ticks: { color: '#64748b', maxTicksLimit: 8 }, grid: { display: false } },
    },
  }

  // ── donut chart ───────────────────────────────────────────────────────────
  const emotions    = Object.keys(summary)
  const donutData   = {
    labels: emotions.map(e => e.charAt(0).toUpperCase() + e.slice(1)),
    datasets: [{
      data:            emotions.map(e => summary[e]),
      backgroundColor: emotions.map(e => EMOTION_COLORS[e] || '#7c9cff'),
      borderWidth:     0,
    }],
  }
  const donutOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: '#94a3b8', padding: 16, font: { size: 12 } },
      },
    },
    cutout: '68%',
  }

  const totalSessions = Object.values(summary).reduce((a, b) => a + b, 0)
  const dominantMood  = emotions.sort((a, b) => (summary[b] || 0) - (summary[a] || 0))[0] || 'neutral'

  return (
    <div className="fade-up">
      {/* greeting */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem' }}>
          Hey, {user?.username || 'there'} 👋
        </h1>
        <p style={{ marginTop: '0.4rem' }}>Here's how you've been doing.</p>
      </div>

      {/* stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {[
          { label: 'Total Sessions', value: totalSessions || 0, icon: '💬' },
          { label: 'Dominant Mood',  value: dominantMood ? dominantMood.charAt(0).toUpperCase()+dominantMood.slice(1) : '—', icon: EMOTION_COLORS[dominantMood] ? '😌' : '—' },
          { label: 'Journal Entries', value: '—', icon: '📓' },
        ].map(s => (
          <div key={s.label} className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1.8rem' }}>{s.icon}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, marginTop: '0.4rem' }}>{s.value}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="card">
          <h3 style={{ marginBottom: '1rem' }}>Mood Timeline</h3>
          {history.length > 0
            ? <Line data={lineData} options={lineOptions} />
            : <p style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-muted)' }}>
                No data yet — start chatting to track your mood!
              </p>
          }
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <h3 style={{ marginBottom: '1rem', alignSelf: 'flex-start' }}>Mood Breakdown</h3>
          {emotions.length > 0
            ? <Doughnut data={donutData} options={donutOptions} />
            : <p style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-muted)' }}>
                No data yet
              </p>
          }
        </div>
      </div>

      {/* shortcuts */}
      <h3 style={{ marginBottom: '1rem' }}>Quick Actions</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem' }}>
        {SHORTCUTS.map(s => (
          <button key={s.to} onClick={() => navigate(s.to)}
            style={{
              background:   'var(--bg-card)',
              border:       '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)',
              padding:      '1.25rem',
              cursor:       'pointer',
              textAlign:    'left',
              transition:   'border-color 0.2s, transform 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)';  e.currentTarget.style.transform = 'translateY(0)'   }}
          >
            <div style={{ fontSize: '1.8rem', marginBottom: '0.6rem' }}>{s.icon}</div>
            <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text)' }}>{s.label}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{s.desc}</div>
          </button>
        ))}
      </div>
    </div>
  )
}
