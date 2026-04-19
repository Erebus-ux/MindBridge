import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield } from 'lucide-react';

const LANE_WIDTH = 120;
const INITIAL_SPEED = 5;
const SPEED_INC = 0.001;

export default function NeonRunner({ best, onNewBest }) {
  const [lane, setLane] = useState(1); // 0, 1, 2
  const [gameState, setGameState] = useState('START');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(best || 0);
  const [obstacles, setObstacles] = useState([]);
  const [powerUpCharge, setPowerUpCharge] = useState(0);
  const [shieldActive, setShieldActive] = useState(false);
  
  const gameActive = useRef(false);
  const scoreRef = useRef(0);
  const speed = useRef(INITIAL_SPEED);
  const frameId = useRef(0);

  const spawnObstacle = useCallback(() => {
    const l = Math.floor(Math.random() * 3);
    setObstacles(prev => [...prev, { id: Date.now(), lane: l, y: -100 }]);
  }, []);

  const gameLoop = useCallback(() => {
    if (!gameActive.current) return;

    speed.current += SPEED_INC;
    setScore(s => {
      scoreRef.current = s + 1;
      if (scoreRef.current % 50 === 0) setPowerUpCharge(c => Math.min(100, c + 10));
      return scoreRef.current;
    });

    setObstacles(prev => {
      const moved = prev.map(o => ({ ...o, y: o.y + speed.current }));
      
      // Collision detection
      const playerY = 400; // Fixed player position
      const collision = moved.find(o => o.y > playerY - 40 && o.y < playerY + 40 && o.lane === lane);
      
      if (collision) {
        if (shieldActive) {
          setShieldActive(false);
          return moved.filter(o => o.id !== collision.id);
        } else {
          endGame();
          return moved;
        }
      }

      return moved.filter(o => o.y < 600);
    });

    if (Math.random() < 0.02 * (speed.current / INITIAL_SPEED)) spawnObstacle();

    frameId.current = requestAnimationFrame(gameLoop);
  }, [lane, shieldActive, spawnObstacle]);

  useEffect(() => {
    if (gameState === 'PLAYING') {
      gameActive.current = true;
      frameId.current = requestAnimationFrame(gameLoop);
      return () => {
        gameActive.current = false;
        cancelAnimationFrame(frameId.current);
      };
    }
  }, [gameState, gameLoop]);

  useEffect(() => {
    const handleKeys = (e) => {
      if (e.key === 'ArrowLeft') setLane(l => Math.max(0, l - 1));
      if (e.key === 'ArrowRight') setLane(l => Math.min(2, l + 1));
    };
    window.addEventListener('keydown', handleKeys);
    return () => window.removeEventListener('keydown', handleKeys);
  }, []);

  useEffect(() => {
    setHighScore(best);
  }, [best]);

  const startGame = () => {
    setScore(0);
    scoreRef.current = 0;
    speed.current = INITIAL_SPEED;
    setObstacles([]);
    setLane(1);
    setPowerUpCharge(0);
    setShieldActive(false);
    setGameState('PLAYING');
  };

  const endGame = () => {
    setGameState('GAME_OVER');
    gameActive.current = false;
    if (scoreRef.current > highScore) {
      setHighScore(scoreRef.current);
      onNewBest(scoreRef.current);
    }
  };

  const activateShield = () => {
    if (powerUpCharge >= 100 && gameState === 'PLAYING') {
      setShieldActive(true);
      setPowerUpCharge(0);
    }
  };

  return (
    <div className="zenith-card zenith-glass" style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
      <div style={{ flex: 1, position: 'relative', display: 'flex', justifyContent: 'center' }}>
        {/* Track */}
        <div style={{ width: LANE_WIDTH * 3, height: '100%', position: 'relative', background: 'rgba(255,255,255,0.01)', borderLeft: '1px solid var(--glass-border)', borderRight: '1px solid var(--glass-border)' }}>
          {[0, 1, 2].map(l => (
            <div key={l} style={{ position: 'absolute', left: l * LANE_WIDTH, top: 0, bottom: 0, width: '1px', background: 'var(--glass-border)' }} />
          ))}

          {/* Player */}
          <motion.div 
            animate={{ x: lane * LANE_WIDTH + (LANE_WIDTH / 2) - 30 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            style={{ 
              position: 'absolute', top: '400px', width: '60px', height: '80px', 
              background: shieldActive ? 'rgba(59, 130, 246, 0.2)' : 'rgba(255,255,255,0.1)', 
              borderRadius: '12px', border: `2px solid ${shieldActive ? '#3B82F6' : 'rgba(255,255,255,0.4)'}`,
              boxShadow: shieldActive ? '0 0 20px #3B82F6' : '0 0 10px rgba(255,255,255,0.1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}
          >
            <div style={{ width: '20px', height: '20px', background: 'var(--accent)', borderRadius: '50%', boxShadow: '0 0 15px var(--accent)' }} />
          </motion.div>

          {/* Obstacles */}
          {obstacles.map(o => (
            <div 
              key={o.id}
              style={{ 
                position: 'absolute', left: o.lane * LANE_WIDTH + (LANE_WIDTH / 2) - 20, top: o.y,
                width: '40px', height: '40px', background: 'var(--depression)', borderRadius: '8px',
                boxShadow: '0 0 15px var(--depression)', opacity: 0.8
              }}
            />
          ))}
        </div>

        {/* HUD */}
        <div style={{ position: 'absolute', top: '2rem', left: '2rem' }}>
          <div style={{ fontSize: '3rem', fontWeight: 800 }}>{score}</div>
          <div style={{ color: 'var(--text-muted)' }}>BEST: {highScore}</div>
        </div>

        <div style={{ position: 'absolute', top: '2rem', right: '2rem', textAlign: 'right' }}>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} style={{ width: '30px', height: '10px', background: i < powerUpCharge / 20 ? '#3B82F6' : 'rgba(255,255,255,0.05)', borderRadius: '2px' }} />
            ))}
          </div>
          <button 
            onClick={activateShield}
            className={`zenith-btn ${powerUpCharge >= 100 ? 'zenith-btn-primary' : 'zenith-btn-ghost'} ${shieldActive ? 'pulse' : ''}`}
            style={{ opacity: powerUpCharge >= 100 || shieldActive ? 1 : 0.4 }}
          >
            <Shield size={18} /> {shieldActive ? 'SHIELD ACTIVE' : 'Shield of Calm'}
          </button>
        </div>

        {/* Overlays */}
        <AnimatePresence>
          {gameState !== 'PLAYING' && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ position: 'absolute', inset: 0, background: 'rgba(7, 11, 20, 0.6)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}
            >
              <div>
                <h2>{gameState === 'START' ? 'Neon Runner' : 'Focus Lost'}</h2>
                <p style={{ color: 'var(--text-muted)' }}>Use Left/Right arrows to dodge spikes.</p>
                <button onClick={startGame} className="zenith-btn zenith-btn-primary" style={{ marginTop: '1.5rem' }}>
                  {gameState === 'START' ? 'Enter Tunnel' : 'Try Again'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
