import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Focus } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SPEED = 150;
const SPEED_INCREMENT = 2;
const MIN_SPEED = 60;

export default function GlassSnake({ best, onNewBest }) {
  const [snake, setSnake] = useState([{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }]);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [direction, setDirection] = useState({ x: 0, y: -1 });
  const [gameState, setGameState] = useState('START'); // START, PLAYING, GAME_OVER
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(best || 0);
  const [powerUpCharge, setPowerUpCharge] = useState(0);
  const [focusMode, setFocusMode] = useState(false);
  
  const nextDirection = useRef({ x: 0, y: -1 });

  const moveSnake = useCallback(() => {
    setSnake((prevSnake) => {
      const newHead = {
        x: prevSnake[0].x + nextDirection.current.x,
        y: prevSnake[0].y + nextDirection.current.y,
      };

      // Collision Check
      if (
        newHead.x < 0 || newHead.x >= GRID_SIZE ||
        newHead.y < 0 || newHead.y >= GRID_SIZE ||
        (prevSnake.some(s => s.x === newHead.x && s.y === newHead.y) && !focusMode)
      ) {
        setGameState('GAME_OVER');
        if (score > highScore) {
          setHighScore(score);
          onNewBest(score);
        }
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Food check
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => s + 10);
        setPowerUpCharge(c => Math.min(100, c + 20));
        generateFood(newSnake);
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [food, score, highScore, focusMode]);

  useEffect(() => {
    if (gameState === 'PLAYING') {
      const interval = setInterval(moveSnake, Math.max(MIN_SPEED, INITIAL_SPEED - (score / 10 * SPEED_INCREMENT)));
      return () => clearInterval(interval);
    }
  }, [gameState, moveSnake, score]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      switch (e.key) {
        case 'ArrowUp': if (direction.y !== 1) nextDirection.current = { x: 0, y: -1 }; break;
        case 'ArrowDown': if (direction.y !== -1) nextDirection.current = { x: 0, y: 1 }; break;
        case 'ArrowLeft': if (direction.x !== 1) nextDirection.current = { x: -1, y: 0 }; break;
        case 'ArrowRight': if (direction.x !== -1) nextDirection.current = { x: 1, y: 0 }; break;
      }
      setDirection(nextDirection.current);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  useEffect(() => {
    setHighScore(best);
  }, [best]);

  const generateFood = (currentSnake) => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      if (!currentSnake.some(s => s.x === newFood.x && s.y === newFood.y)) break;
    }
    setFood(newFood);
  };

  const activateFocus = () => {
    if (powerUpCharge >= 100 && gameState === 'PLAYING') {
      setFocusMode(true);
      setPowerUpCharge(0);
      setTimeout(() => setFocusMode(false), 5000);
    }
  };

  const startGame = () => {
    setSnake([{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }]);
    setFood({ x: 5, y: 5 });
    setDirection({ x: 0, y: -1 });
    nextDirection.current = { x: 0, y: -1 };
    setScore(0);
    setPowerUpCharge(0);
    setFocusMode(false);
    setGameState('PLAYING');
  };

  return (
    <div className="zenith-card zenith-glass" style={{ width: '100%', height: '100%', display: 'flex', gap: '2rem', padding: '2rem' }}>
      <div style={{ flex: 1, position: 'relative', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--glass-border)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`, height: '100%', aspectRatio: '1/1' }}>
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
            const x = i % GRID_SIZE;
            const y = Math.floor(i / GRID_SIZE);
            const isSnake = snake.some(s => s.x === x && s.y === y);
            const isHead = snake[0].x === x && snake[0].y === y;
            const isFood = food.x === x && food.y === y;

            return (
              <div key={i} style={{ border: '0.5px solid rgba(255,255,255,0.02)', position: 'relative' }}>
                {isSnake && (
                  <motion.div 
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1, backgroundColor: isHead ? '#A855F7' : (focusMode ? '#D8B4FE' : 'rgba(168, 85, 247, 0.4)') }}
                    style={{ position: 'absolute', inset: '2px', borderRadius: isHead ? '4px' : '2px', boxShadow: isHead ? '0 0 10px #A855F7' : 'none' }}
                  />
                )}
                {isFood && (
                  <motion.div 
                    animate={{ scale: [1, 1.2, 1], opacity: [0.7, 1, 0.7] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    style={{ position: 'absolute', inset: '4px', background: '#00F5D4', borderRadius: '50%', boxShadow: '0 0 15px #00F5D4' }}
                  />
                )}
              </div>
            );
          })}
        </div>

        <AnimatePresence>
          {gameState !== 'PLAYING' && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ position: 'absolute', inset: 0, background: 'rgba(7, 11, 20, 0.6)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', borderRadius: 'inherit' }}
            >
              <div>
                <h2>{gameState === 'START' ? 'Glass Serpent' : 'Cycle Complete'}</h2>
                <p style={{ color: 'var(--text-muted)' }}>Use Arrow Keys to guide your focus.</p>
                <button onClick={startGame} className="zenith-btn zenith-btn-primary" style={{ marginTop: '1.5rem' }}>
                  {gameState === 'START' ? 'Initiate Flow' : 'Begin Again'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div style={{ width: '240px', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Current Flow</div>
          <div style={{ fontSize: '3rem', fontWeight: 800 }}>{score}</div>
          <div style={{ fontSize: '0.9rem', opacity: 0.6 }}>High Record: {highScore}</div>
        </div>

        <div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>ZEN FOCUS CHARGE</div>
          <div style={{ height: '200px', width: '20px', background: 'rgba(255,255,255,0.05)', borderRadius: '99px', position: 'relative', overflow: 'hidden' }}>
            <motion.div 
              animate={{ height: `${powerUpCharge}%` }}
              style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'var(--accent)', boxShadow: '0 0 20px var(--accent)' }}
            />
          </div>
          <button 
            onClick={activateFocus}
            className={`zenith-btn ${powerUpCharge >= 100 ? 'zenith-btn-primary' : 'zenith-btn-ghost'} ${focusMode ? 'pulse' : ''}`}
            style={{ marginTop: '1.5rem', width: '100%', opacity: powerUpCharge >= 100 || focusMode ? 1 : 0.4 }}
          >
            <Focus size={18} /> {focusMode ? 'FOCUS ACTIVE' : 'Zen Focus'}
          </button>
          {focusMode && <p style={{ fontSize: '0.75rem', color: 'var(--accent)', marginTop: '0.5rem' }}>Spectral movement active: You can pass through yourself!</p>}
        </div>
      </div>
    </div>
  );
}
