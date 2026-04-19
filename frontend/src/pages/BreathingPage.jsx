import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Wind, Activity, Timer, Zap } from 'lucide-react'

const PATTERNS = [
  { name: 'Box Breathing',        inhale: 4, hold1: 4, exhale: 4, hold2: 4, desc: 'Used by Navy SEALs for rapid stress control' },
  { name: '4-7-8 Relaxation',    inhale: 4, hold1: 7, exhale: 8, hold2: 0, desc: 'Powerful technique for deep anxiety relief' },
  { name: 'Deep Calm',           inhale: 5, hold1: 2, exhale: 6, hold2: 2, desc: 'Gentle pattern for everyday mindfulness' },
]

const PHASES = ['Inhale', 'Hold', 'Exhale', 'Hold']
const PHASE_COLORS = {
  'Inhale': 'var(--accent)',
  'Hold':   'var(--anxiety)',
  'Exhale': 'var(--stress)',
}

export default function BreathingPage() {
  const [patternIdx, setPatternIdx] = useState(0)
  const [running,    setRunning]    = useState(false)
  const [phase,      setPhase]      = useState(0)
  const [timeLeft,   setTimeLeft]   = useState(0)
  const [cycles,     setCycles]     = useState(0)
  const timerRef = useRef(null)

  const pattern = PATTERNS[patternIdx]
  const durations = [pattern.inhale, pattern.hold1, pattern.exhale, pattern.hold2]

  const stop = () => {
    clearInterval(timerRef.current)
    setRunning(false)
    setPhase(0)
    setTimeLeft(durations[0])
  }

  const start = () => {
    setRunning(true)
    setPhase(0)
    setTimeLeft(durations[0])
    setCycles(0)
  }

  useEffect(() => {
    setTimeLeft(durations[0])
    setPhase(0)
  }, [patternIdx, durations])

  useEffect(() => {
    if (!running) { clearInterval(timerRef.current); return }

    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev > 1) return prev - 1

        setPhase(p => {
          let next = p
          do {
            next = (next + 1) % 4
          } while (durations[next] === 0)

          if (next === 0) setCycles(c => c + 1)
          setTimeLeft(durations[next])
          return next
        })
        return durations[phase]
      })
    }, 1000)

    return () => clearInterval(timerRef.current)
  }, [running, phase, durations])

  const phaseLabel = PHASES[phase]
  const phaseColor = PHASE_COLORS[phaseLabel] || 'var(--text-muted)'

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2.5rem' }}
    >
      <header style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Neural Reset</h1>
        <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)' }}>
          Align your physiology with your calm. Controlled breathing resets your neural pathways.
        </p>
      </header>

      {/* Pattern Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
        {PATTERNS.map((p, i) => (
          <motion.button 
            key={i} 
            whileHover={{ y: -5 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => { stop(); setPatternIdx(i) }}
            className={`zenith-card zenith-glass`}
            style={{
              padding: '1.5rem',
              cursor: 'pointer',
              textAlign: 'center',
              borderColor: i === patternIdx ? 'var(--accent)' : 'var(--glass-border)',
              background: i === patternIdx ? 'var(--accent-soft)' : 'rgba(255, 255, 255, 0.03)',
            }}
          >
            <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text)' }}>{p.name}</div>
            <div className="badge badge-accent" style={{ marginTop: '0.75rem' }}>
              {p.inhale} • {p.hold1} • {p.exhale} {p.hold2 > 0 ? `• ${p.hold2}` : ''}
            </div>
          </motion.button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2.5rem' }}>
        {/* Breathing Circle Container */}
        <div className="zenith-card zenith-glass" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem 2rem' }}>
          <div style={{ position: 'relative', width: '300px', height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            
            {/* Pulsating background ring */}
            <AnimatePresence>
              {running && (
                <motion.div
                  key="ring"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ 
                    scale: phase === 0 ? 1.5 : phase === 2 ? 0.8 : 1.3,
                    opacity: 0.2
                  }}
                  transition={{ duration: durations[phase], ease: "easeInOut" }}
                  style={{
                    position: 'absolute',
                    width: '100%',
                    height: '100%',
                    borderRadius: '50%',
                    background: `radial-gradient(circle, ${phaseColor} 0%, transparent 70%)`,
                    zIndex: 0
                  }}
                />
              )}
            </AnimatePresence>

            {/* Main breathing guide */}
            <motion.div
              animate={{
                scale: phase === 0 ? 1.4 : phase === 2 ? 0.9 : phase === 1 ? 1.4 : 0.9,
              }}
              transition={{ duration: durations[phase], ease: "easeInOut" }}
              style={{
                width: '180px',
                height: '180px',
                borderRadius: '50%',
                background: 'var(--glass-bg)',
                backdropFilter: 'blur(20px)',
                border: `3px solid ${phaseColor}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1,
                boxShadow: `0 0 50px ${phaseColor}33`,
              }}
            >
              <span style={{ fontSize: '3rem', fontWeight: 900, color: phaseColor }}>{timeLeft}</span>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600 }}>seconds</span>
            </motion.div>
          </div>

          <div style={{ marginTop: '3rem', textAlign: 'center' }}>
            <motion.div
              key={phaseLabel}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ fontSize: '2rem', fontWeight: 800, color: phaseColor, textTransform: 'uppercase', letterSpacing: '0.1em' }}
            >
              {running ? phaseLabel : 'Focus'}
            </motion.div>
            <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem', fontSize: '1.1rem' }}>{pattern.desc}</p>
            
            <div style={{ marginTop: '2.5rem' }}>
               {!running ? (
                 <button className="zenith-btn zenith-btn-primary" onClick={start} style={{ padding: '1rem 3rem' }}>
                   ✦ Begin Exercise
                 </button>
               ) : (
                 <button className="zenith-btn-ghost" onClick={stop} style={{ padding: '1rem 3rem', color: 'var(--depression)' }}>
                   Terminate Session
                 </button>
               )}
            </div>
            
            {running && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '1.5rem', color: 'var(--accent)', fontWeight: 600 }}>
                Stabilizing: Cycle {cycles + 1}
              </motion.div>
            )}
          </div>
        </div>

        {/* Info Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="zenith-card zenith-glass">
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <Wind size={20} className="text-accent" /> Technique
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                <div style={{ background: 'var(--accent-soft)', padding: '0.5rem', borderRadius: '8px', color: 'var(--accent)' }}>01</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Inhale Deeply</div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Fill your lungs slowly through the nose.</p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                <div style={{ background: 'var(--anxiety)', padding: '0.5rem', borderRadius: '8px', color: 'white' }}>02</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Hold Quietly</div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Suspend your breath without tension.</p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                <div style={{ background: 'var(--stress)', padding: '0.5rem', borderRadius: '8px', color: 'white' }}>03</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Release Fully</div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Exhale steadily through your mouth.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="zenith-card zenith-glass" style={{ background: 'var(--accent-soft)', border: '1px solid var(--accent)' }}>
            <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <Activity size={20} className="text-accent" /> Biological Impact
            </h3>
            <p style={{ fontSize: '0.9rem', lineHeight: 1.6 }}>
              The Vagus nerve is stimulated during deep exhalation, signaling your heart rate to slow down. This biological hack lowers cortisol levels within minutes.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
