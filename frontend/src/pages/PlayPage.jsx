import { motion, AnimatePresence } from 'framer-motion'
import React, { useState, useEffect } from 'react'
import { LayoutGrid, Gamepad2, MousePointer2, Trophy, X, ChevronRight } from 'lucide-react'
import GlassSnake from '../components/games/GlassSnake'
import NeonRunner from '../components/games/NeonRunner'
import Zen2048 from '../components/games/Zen2048'
import { useActivityTracker } from '../hooks/useActivityTracker'

const GAMES = [
  {
    id: '2048',
    title: 'Zen 2048',
    desc: 'Merge your thoughts to reach peak clarity. A classic puzzle reimagined for focus.',
    icon: <LayoutGrid size={32} />,
    component: Zen2048,
    color: '#00F5D4'
  },
  {
    id: 'snake',
    title: 'Glass Serpent',
    desc: 'Grow your bioluminescent trail in a fractal glass grid.',
    icon: <Gamepad2 size={32} />,
    component: GlassSnake,
    color: '#A855F7'
  },
  {
    id: 'runner',
    title: 'Neon Runner',
    desc: 'Dodge data-spikes in a high-speed glass tunnel.',
    icon: <MousePointer2 size={32} />,
    component: NeonRunner,
    color: '#3B82F6'
  }
]

export default function PlayPage() {
  const [activeGame, setActiveGame] = useState(null)
  const [highScores, setHighScores] = useState({})
  const { logGamePlay, saveHighScore, getHighScores } = useActivityTracker()

  useEffect(() => {
    getHighScores().then(setHighScores)
  }, [])

  const handleLaunch = (gameId) => {
    setActiveGame(gameId)
    logGamePlay(gameId)
  }

  const handleNewBest = async (gameId, score) => {
    const newBest = await saveHighScore(gameId, score)
    if (newBest) {
      setHighScores(prev => ({ ...prev, [gameId]: newBest }))
    }
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  }

  if (activeGame) {
    const activeGameData = GAMES.find(g => g.id === activeGame)
    const GameComp = activeGameData.component
    
    return (
      <div style={{ height: 'calc(100vh - 6rem)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <button 
            onClick={() => setActiveGame(null)}
            className="zenith-btn-ghost"
            style={{ width: 'fit-content' }}
          >
            ← Back to Lounge
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Playing:</span>
            <span style={{ fontWeight: 700, color: activeGameData.color }}>{activeGameData.title}</span>
          </div>
        </div>

        <div style={{ flex: 1, position: 'relative' }}>
          <GameComp 
            best={highScores[activeGame] || 0} 
            onNewBest={(score) => handleNewBest(activeGame, score)} 
          />
        </div>

        {/* Floating Game Dock */}
        <motion.div 
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          style={{
            position: 'fixed',
            bottom: '2rem',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(16px)',
            padding: '0.75rem 1.5rem',
            borderRadius: '99px',
            border: '1px solid var(--glass-border)',
            display: 'flex',
            gap: '1rem',
            alignItems: 'center',
            zIndex: 100,
            boxShadow: '0 10px 40px rgba(0,0,0,0.5)'
          }}
        >
          <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', opacity: 0.5, letterSpacing: '0.1em', marginRight: '0.5rem' }}>Jump to</span>
          {GAMES.map(game => (
            <motion.button
              key={game.id}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleLaunch(game.id)}
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                background: activeGame === game.id ? game.color : 'rgba(255,255,255,0.05)',
                color: activeGame === game.id ? 'black' : game.color,
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'background 0.3s, color 0.3s',
              }}
              title={game.title}
            >
              {React.cloneElement(game.icon, { size: 20 })}
            </motion.button>
          ))}
          <div style={{ width: '1px', height: '20px', background: 'var(--glass-border)', margin: '0 0.5rem' }} />
          <button 
            onClick={() => setActiveGame(null)}
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
          >
            <X size={20} />
          </button>
        </motion.div>
      </div>
    )
  }

  return (
    <motion.div 
      initial="hidden" 
      animate="visible" 
      variants={containerVariants}
      style={{ maxWidth: '1200px', margin: '0 auto' }}
    >
      <header style={{ marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Zenith Arcade</h1>
        <p style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}> Classic focus tools reimagined for your peace of mind. </p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem' }}>
        {GAMES.map(game => (
          <motion.div 
            key={game.id}
            variants={itemVariants}
            whileHover={{ y: -10 }}
            className="zenith-card zenith-glass"
            style={{ 
              padding: '2.5rem', 
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.5rem',
              textAlign: 'center'
            }}
            onClick={() => handleLaunch(game.id)}
          >
            <div style={{ 
              width: '80px', 
              height: '80px', 
              borderRadius: '20px', 
              background: `${game.color}20`, 
              color: game.color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto',
              position: 'relative'
            }}>
              {game.icon}
              {highScores[game.id] > 0 && (
                <div style={{
                  position: 'absolute',
                  top: '-5px',
                  right: '-5px',
                  background: 'var(--accent)',
                  color: 'black',
                  fontSize: '0.65rem',
                  padding: '2px 6px',
                  borderRadius: '10px',
                  fontWeight: 800
                }}>
                  {highScores[game.id]}
                </div>
              )}
            </div>
            <div>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '0.75rem' }}>{game.title}</h2>
              <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>{game.desc}</p>
            </div>
            <button className="zenith-btn zenith-btn-primary" style={{ marginTop: 'auto' }}>
              Launch
            </button>
          </motion.div>
        ))}
      </div>

      <motion.div 
        variants={itemVariants}
        className="zenith-card zenith-glass"
        style={{ marginTop: '4rem', display: 'flex', alignItems: 'center', gap: '2rem', padding: '2rem' }}
      >
        <div style={{ color: 'var(--accent)' }}><Trophy size={48} /></div>
        <div>
          <h3 style={{ fontSize: '1.2rem' }}>Cloud Records</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Your high scores are now synced with your MindBridge account, so you can track your mental clarity milestones across devices.
          </p>
        </div>
      </motion.div>
    </motion.div>
  )
}
