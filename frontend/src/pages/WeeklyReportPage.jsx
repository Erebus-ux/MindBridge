import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, Filler, Tooltip, Legend,
  ArcElement,
} from 'chart.js'
import { Line, Bar } from 'react-chartjs-2'
import axios from 'axios'
import { useAuth } from '../hooks/useAuth'

ChartJS.register(
  CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, Filler, Tooltip, Legend, ArcElement
)

const EMOTION_COLORS = {
  neutral:    '#94a3b8',
  anxiety:    '#f59e42',
  stress:     '#10b981',
  depression: '#ef4444',
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
}

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { duration: 0.5, ease: [0.23, 1, 0.32, 1] } }
}

export default function WeeklyReportPage() {
  const { user } = useAuth()
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const res = await axios.get('/api/mood/weekly-report')
        setReport(res.data)
      } catch (err) {
        console.error(err)
        setError(true)
      } finally {
        setLoading(false)
      }
    }
    fetchReport()
  }, [])

  if (loading) return (
    <div style={{ height: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div className="pulse" style={{ fontSize: '1.2rem', color: 'var(--accent)' }}>✦ Synthesizing Weekly Insights...</div>
    </div>
  )

  if (error) return (
    <div className="zenith-card zenith-glass" style={{ textAlign: 'center', padding: '3rem' }}>
      <h2>Oops! Analysis Interrupted</h2>
      <p>We couldn't generate your report right now. Please try again later.</p>
    </div>
  )

  if (!report || report.total_logs === 0) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="zenith-card zenith-glass" style={{ textAlign: 'center', padding: '5rem 2rem' }}>
        <div style={{ fontSize: '4rem', marginBottom: '1.5rem' }}>📊</div>
        <h2>Data Still Brewing</h2>
        <p style={{ maxWidth: '400px', margin: '1rem auto' }}>
          We need a bit more data from your daily chats to build a meaningful report. Keep expressing yourself!
        </p>
        <button onClick={() => window.location.href='/chat'} className="zenith-btn zenith-btn-primary" style={{ marginTop: '1.5rem' }}>Start Chatting</button>
      </motion.div>
    )
  }

  const lineData = {
    labels: report.days.map(d => new Date(d.day).toLocaleDateString(undefined, { weekday: 'short' })),
    datasets: [{
      label: 'Average Mood',
      data: report.days.map(d => d.avg_score),
      borderColor: '#00F5D4',
      backgroundColor: 'rgba(0, 245, 212, 0.05)',
      fill: true,
      tension: 0.4,
      pointBackgroundColor: '#00F5D4',
      pointRadius: 4,
    }],
  }

  const barData = {
    labels: report.days.map(d => new Date(d.day).toLocaleDateString(undefined, { weekday: 'short' })),
    datasets: [{
      label: 'Moments Captured',
      data: report.days.map(d => d.count),
      backgroundColor: 'rgba(124, 156, 255, 0.4)',
      borderRadius: 12,
      borderSkipped: false,
    }]
  }

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}
    >
      <motion.header variants={itemVariants}>
        <h1 style={{ fontSize: '2.5rem' }}>Weekly Harmony</h1>
        <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)' }}>Deep analysis of your emotional landscape from the past 7 days.</p>
      </motion.header>

      {/* Overview Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
        <motion.div variants={itemVariants} className="zenith-card zenith-glass">
          <div style={{ fontSize: '0.85rem', color: 'var(--accent)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Dominant Vibe</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>
            {report.dominant_weekly_emotion.toUpperCase()}
          </div>
        </motion.div>
        <motion.div variants={itemVariants} className="zenith-card zenith-glass">
          <div style={{ fontSize: '0.85rem', color: 'rgba(124, 156, 255, 1)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Stability Index</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{report.stability.toUpperCase()}</div>
        </motion.div>
        <motion.div variants={itemVariants} className="zenith-card zenith-glass">
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Mindful Moments</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{report.total_logs}</div>
        </motion.div>
      </div>

      {/* Trend Analysis */}
      <motion.div variants={itemVariants} className="zenith-card zenith-glass" style={{ padding: '2rem' }}>
        <h3 style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ color: 'var(--accent)' }}>📈</span> Mood Trajectory
        </h3>
        <div style={{ height: '350px' }}>
          <Line data={lineData} options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
              y: { 
                min: 0, max: 3, 
                ticks: { color: '#94a3b8', font: { size: 11 }, callback: (v) => ['Neutral','Anxiety','Stress','Depression'][v] || v },
                grid: { color: 'rgba(148, 163, 184, 0.05)' }
              },
              x: { ticks: { color: '#94a3b8', font: { size: 10 } }, grid: { display: false } }
            }
          }} />
        </div>
      </motion.div>

      {/* Secondary Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '2rem' }}>
        <motion.div variants={itemVariants} className="zenith-card zenith-glass">
          <h3 style={{ marginBottom: '2rem' }}>Check-in Volume</h3>
          <div style={{ height: '250px' }}>
            <Bar data={barData} options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { display: false } },
              scales: {
                y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148, 163, 184, 0.05)' } },
                x: { ticks: { color: '#94a3b8' }, grid: { display: false } }
              }
            }} />
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="zenith-card zenith-glass" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <h3>Deep Insight</h3>
          <div style={{ fontSize: '1.1rem', lineHeight: 1.7, color: 'var(--text)' }}>
            This week, your emotional state has been remarkably <strong>{report.stability.toLowerCase()}</strong>. 
            You've primarily experienced <strong>{report.dominant_weekly_emotion}</strong>, which suggests a consistent pattern in your environment or routine.
          </div>
          
          <div className="zenith-glass" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)', background: 'var(--accent-soft)', border: '1px solid var(--accent)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontWeight: 700, color: 'var(--accent)', marginBottom: '0.5rem' }}>
              <span>✨</span> Personal Recommendation
            </div>
            <p style={{ fontSize: '0.95rem', color: 'var(--text)' }}>
              {report.stability === 'Volatile' 
                ? "Since we've detected some mood swings, try to use the Breathing tool twice a day to anchor your nervous system."
                : "You're doing great! To maintain this balance, consider trying a deeper reflective journal entry about what's working well for you right now."
              }
            </p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}
