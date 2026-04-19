import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Wind, Activity, Timer, Zap, Info } from 'lucide-react'

/**
 * PATTERNS - Technically precise breathing techniques.
 */
const PATTERNS = [
  { 
    name: 'Box Breathing',        
    durations: [4, 4, 4, 4], 
    labels: ['Inhale', 'Hold', 'Exhale', 'Hold'],
    colors: ['#00F5D4', '#3B82F6', '#6366F1', '#34D399'],
    desc: 'Used by Navy SEALs for rapid stress control and mental clarity.' 
  },
  { 
    name: '4-7-8 Relaxation',    
    durations: [4, 7, 8, 0], 
    labels: ['Inhale', 'Hold', 'Exhale', ''],
    colors: ['#00F5D4', '#8B5CF6', '#EC4899', 'transparent'],
    desc: 'A natural tranquilizer for the nervous system; best for sleep and anxiety.' 
  },
  { 
    name: 'Deep Calm',           
    durations: [5, 2, 6, 2], 
    labels: ['Inhale', 'Hold', 'Exhale', 'Hold'],
    colors: ['#00F5D4', '#2DD4BF', '#059669', '#14B8A6'],
    desc: 'Gentle pattern designed for everyday mindfulness and focus.' 
  },
]

export default function BreathingPage() {
  const [patternIdx, setPatternIdx] = useState(0)
  const [running,    setRunning]    = useState(false)
  const [phase,      setPhase]      = useState(0) // 0: inhale, 1: hold, 2: exhale, 3: hold
  const [timeLeft,   setTimeLeft]   = useState(0)
  const [cycles,     setCycles]     = useState(0)
  
  const timerRef = useRef(null)
  const currentPattern = PATTERNS[patternIdx]
  
  // Clean initialization
  useEffect(() => {
    if (!running) {
      setTimeLeft(currentPattern.durations[0])
      setPhase(0)
    }
  }, [patternIdx, running])

  // Single Source of Truth Timer
  useEffect(() => {
    if (!running) return;

    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev > 1) return prev - 1;

        // Phase Transition Logic
        let nextPhase = (phase + 1) % 4;
        // Skip zero-duration phases (like the second hold in 4-7-8)
        while (currentPattern.durations[nextPhase] === 0) {
          nextPhase = (nextPhase + 1) % 4;
        }

        if (nextPhase === 0) setCycles(c => c + 1);
        setPhase(nextPhase);
        return currentPattern.durations[nextPhase];
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [running, phase, patternIdx]); // Restart interval on phase/pattern change for precision

  const phaseLabel = currentPattern.labels[phase]
  const phaseColor = currentPattern.colors[phase]

  const handleToggle = () => {
    if (running) {
      setRunning(false)
      setCycles(0)
    } else {
      setRunning(true)
    }
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-5xl mx-auto flex flex-col gap-10"
    >
      <header className="text-center">
        <h1 className="text-4xl font-bold mb-2">Neural Reset</h1>
        <p className="text-lg text-[var(--text-muted)] max-w-2xl mx-auto">
          Synchronize your breath with biological rhythms to instantly quiet the nervous system.
        </p>
      </header>

      {/* Selector */}
      <div className="flex justify-center gap-4">
        {PATTERNS.map((p, i) => (
          <button
            key={p.name}
            onClick={() => { setPatternIdx(i); setRunning(false); }}
            className={`px-6 py-3 rounded-2xl border transition-all ${
              i === patternIdx 
                ? 'bg-[var(--accent)] text-black border-[var(--accent)] shadow-lg' 
                : 'bg-white/5 border-white/10 text-[var(--text-muted)] hover:bg-white/10'
            }`}
          >
            <div className="font-bold">{p.name}</div>
            <div className="text-xs opacity-70">{p.durations.filter(d => d > 0).join(' - ')} Ratio</div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
        
        {/* Main Exercise Area */}
        <div className="lg:col-span-2 zenith-card zenith-glass flex flex-col items-center py-16">
          
          <div className="relative w-80 h-80 flex items-center justify-center">
            
            {/* The Breathing Bloom - Organic Expansion */}
            <AnimatePresence>
              <motion.div
                key={phase}
                initial={false}
                animate={{
                  scale: (phase === 0 || phase === 1) ? 1.6 : 0.8,
                  opacity: running ? 0.3 : 0.05,
                  backgroundColor: phaseColor
                }}
                transition={{
                  duration: currentPattern.durations[phase] || 1,
                  ease: "easeInOut"
                }}
                className="absolute inset-0 rounded-full blur-3xl"
              />
            </AnimatePresence>

            {/* Core Guide */}
            <motion.div
              animate={{
                scale: (phase === 0 || phase === 1) ? 1.3 : 1.0,
                borderColor: phaseColor,
                boxShadow: `0 0 60px ${phaseColor}44`
              }}
              transition={{
                duration: currentPattern.durations[phase] || 1,
                ease: "easeInOut"
              }}
              className="relative z-10 w-48 h-48 rounded-full border-4 flex flex-col items-center justify-center bg-[var(--bg-card)]/40 backdrop-blur-xl"
            >
              <div className="text-6xl font-black" style={{ color: phaseColor }}>
                {timeLeft}
              </div>
              <div className="text-xs uppercase tracking-widest font-bold opacity-50">Seconds</div>
            </motion.div>
          </div>

          <div className="mt-12 text-center">
            <motion.div
              key={phaseLabel}
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="text-3xl font-black uppercase tracking-tighter mb-2"
              style={{ color: phaseColor }}
            >
              {running ? phaseLabel : 'Ready?'}
            </motion.div>
            <p className="text-[var(--text-muted)] max-w-sm mb-8">{currentPattern.desc}</p>

            <div className="flex flex-col items-center gap-4">
              <button 
                onClick={handleToggle}
                className={`zenith-btn ${running ? 'zenith-btn-ghost text-red-400' : 'zenith-btn-primary'} px-12 py-4 text-lg`}
              >
                {running ? 'End Session' : 'Start Neural Reset'}
              </button>
              
              {running && (
                <div className="flex items-center gap-2 text-[var(--accent)] font-bold">
                  <Activity size={16} />
                  <span>Cycle {cycles + 1} Stabilization</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Benefits Sidebar */}
        <div className="flex flex-col gap-6">
          <div className="zenith-card zenith-glass p-8">
            <h3 className="flex items-center gap-2 mb-6 font-bold text-xl">
              <Zap size={20} className="text-[var(--accent)]" /> Why this works
            </h3>
            <div className="space-y-6">
              <div className="group">
                <div className="text-sm font-bold mb-1 group-hover:text-[var(--accent)] transition-colors">Vagus Nerve Stimulation</div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  Controlled exhalation triggers the parasympathetic nervous system, lowering your heart rate instantly.
                </p>
              </div>
              <div className="group">
                <div className="text-sm font-bold mb-1 group-hover:text-[var(--accent)] transition-colors">Cortisol Reduction</div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  Sustained patterns like the 4-7-8 reduce blood pressure and clear metabolic waste from the brain.
                </p>
              </div>
              <div className="group">
                <div className="text-sm font-bold mb-1 group-hover:text-[var(--accent)] transition-colors">Emotional Sovereignty</div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  Moving from automatic to conscious breathing puts you back in the driver's seat of your emotions.
                </p>
              </div>
            </div>
          </div>

          <div className="zenith-card bg-[var(--accent-soft)]/20 border-[var(--accent)]/30 p-6 flex items-start gap-4">
            <Info className="text-[var(--accent)] shrink-0" size={20} />
            <p className="text-sm italic opacity-80">
              Tip: Keep your shoulders relaxed and focus on the air entering through your nostrils.
            </p>
          </div>
        </div>

      </div>
    </motion.div>
  )
}
