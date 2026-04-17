import { useState, useEffect, useRef } from 'react'

const PATTERNS = [
  { name: 'Box Breathing',        inhale: 4, hold1: 4, exhale: 4, hold2: 4, desc: 'Used by Navy SEALs for stress control' },
  { name: '4-7-8 Relaxation',    inhale: 4, hold1: 7, exhale: 8, hold2: 0, desc: 'Dr. Weil\'s technique for anxiety relief' },
  { name: 'Deep Calm',           inhale: 5, hold1: 2, exhale: 6, hold2: 2, desc: 'Gentle pattern for everyday stress' },
]

const PHASES = ['Inhale', 'Hold', 'Exhale', 'Hold']
const PHASE_COLORS = {
  'Inhale': '#7c9cff',
  'Hold':   '#f59e42',
  'Exhale': '#60c8a0',
}

export default function BreathingPage() {
  const [patternIdx, setPatternIdx] = useState(0)
  const [running,    setRunning]    = useState(false)
  const [phase,      setPhase]      = useState(0)   // 0=inhale,1=hold,2=exhale,3=hold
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
  }

  useEffect(() => {
    setTimeLeft(durations[0])
    setPhase(0)
  }, [patternIdx])

  useEffect(() => {
    if (!running) { clearInterval(timerRef.current); return }

    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev > 1) return prev - 1

        // advance phase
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

  const circleScale = phase === 0
    ? 1 + (1 - timeLeft / durations[0]) * 0.35     // growing
    : phase === 2
    ? 1.35 - (1 - timeLeft / durations[2]) * 0.35  // shrinking
    : phase === 1 ? 1.35 : 1.0                      // held

  const phaseLabel = PHASES[phase]
  const phaseColor = PHASE_COLORS[phaseLabel] || '#94a3b8'

  return (
    <div className="fade-up" style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h2>Breathing Exercise</h2>
        <p style={{ marginTop: '0.3rem', fontSize: '0.85rem' }}>
          Controlled breathing activates the parasympathetic nervous system, reducing anxiety and stress.
        </p>
      </div>

      {/* pattern selector */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', marginBottom: '2rem' }}>
        {PATTERNS.map((p, i) => (
          <button key={i} onClick={() => { stop(); setPatternIdx(i) }}
            style={{
              background:   i === patternIdx ? 'rgba(124,156,255,0.1)' : 'var(--bg-card)',
              border:       `1px solid ${i === patternIdx ? 'var(--accent)' : 'var(--border)'}`,
              borderRadius: 'var(--radius)',
              padding:      '0.75rem',
              cursor:       'pointer',
              textAlign:    'left',
              transition:   'all 0.2s',
            }}>
            <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text)' }}>{p.name}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
              {p.inhale}-{p.hold1}-{p.exhale}{p.hold2 > 0 ? `-${p.hold2}` : ''}
            </div>
          </button>
        ))}
      </div>

      {/* breathing circle */}
      <div className="card" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
        <div style={{ position: 'relative', display: 'inline-block', marginBottom: '2rem' }}>
          {/* outer ring */}
          <div style={{
            width:        '200px', height: '200px',
            borderRadius: '50%',
            border:       `2px solid ${phaseColor}33`,
            display:      'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {/* main circle */}
            <div style={{
              width:        '140px', height: '140px',
              borderRadius: '50%',
              background:   `radial-gradient(circle, ${phaseColor}33 0%, ${phaseColor}11 100%)`,
              border:       `2px solid ${phaseColor}`,
              transform:    `scale(${circleScale})`,
              transition:   'transform 1s ease-in-out',
              display:      'flex', alignItems: 'center', justifyContent: 'center',
              flexDirection:'column',
            }}>
              <span style={{ fontSize: '2rem', fontWeight: 700, color: phaseColor }}>{timeLeft}</span>
              <span style={{ fontSize: '0.75rem', color: phaseColor, marginTop: '0.15rem' }}>sec</span>
            </div>
          </div>
        </div>

        {/* phase label */}
        <div style={{ marginBottom: '0.5rem' }}>
          <span style={{
            fontSize:   '1.3rem',
            fontWeight: 600,
            color:      phaseColor,
            fontFamily: 'var(--font-display)',
          }}>
            {running ? phaseLabel : 'Ready'}
          </span>
        </div>
        <p style={{ fontSize: '0.82rem', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>
          {pattern.desc}
        </p>
        {running && (
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Cycle {cycles + 1}
          </p>
        )}

        {/* controls */}
        <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          {!running
            ? <button className="btn btn-primary" onClick={start} style={{ padding: '0.75rem 2rem' }}>
                ▶ Start
              </button>
            : <button className="btn btn-ghost" onClick={stop} style={{ padding: '0.75rem 2rem' }}>
                ■ Stop
              </button>
          }
        </div>
      </div>

      {/* instructions */}
      <div className="card" style={{ marginTop: '1.5rem' }}>
        <h3 style={{ marginBottom: '0.75rem' }}>How to Use</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {[
            ['Inhale', 'Breathe in slowly through your nose', 'var(--accent)'],
            ['Hold',   'Hold your breath gently',             'var(--anxiety)'],
            ['Exhale', 'Breathe out slowly through your mouth','var(--stress)'],
          ].map(([label, desc, color]) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ width: '60px', fontSize: '0.78rem', fontWeight: 600, color }}>{label}</span>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
