import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutGrid, RotateCcw, Trophy, Zap } from 'lucide-react';

const GRID_SIZE = 4;
const INITIAL_TILES = 2;

const TILE_COLORS = {
  2: 'rgba(255, 255, 255, 0.1)',
  4: 'rgba(255, 255, 255, 0.15)',
  8: 'rgba(0, 245, 212, 0.2)',
  16: 'rgba(0, 245, 212, 0.3)',
  32: 'rgba(59, 130, 246, 0.2)',
  64: 'rgba(59, 130, 246, 0.3)',
  128: 'rgba(168, 85, 247, 0.2)',
  256: 'rgba(168, 85, 247, 0.3)',
  512: 'rgba(236, 72, 153, 0.2)',
  1024: 'rgba(236, 72, 153, 0.3)',
  2048: 'rgba(255, 215, 0, 0.2)',
};

export default function Zen2048({ best, onNewBest }) {
  const [grid, setGrid] = useState([]);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(best || 0);
  const [gameState, setGameState] = useState('START'); // START, PLAYING, WON, GAME_OVER
  const tileIdCounter = useRef(0);

  const initGame = useCallback(() => {
    let newGrid = Array(GRID_SIZE * GRID_SIZE).fill(null);
    newGrid = addRandomTile(newGrid);
    newGrid = addRandomTile(newGrid);
    setGrid(newGrid);
    setScore(0);
    setGameState('PLAYING');
  }, []);

  const addRandomTile = (currentGrid) => {
    const emptyIndices = currentGrid
      .map((val, idx) => (val === null ? idx : null))
      .filter((val) => val !== null);
    
    if (emptyIndices.length === 0) return currentGrid;
    
    const randomIndex = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
    const newValue = Math.random() < 0.9 ? 2 : 4;
    const newGrid = [...currentGrid];
    newGrid[randomIndex] = { 
      value: newValue, 
      id: tileIdCounter.current++,
      mergedFrom: null 
    };
    return newGrid;
  };

  const move = useCallback((direction) => {
    if (gameState !== 'PLAYING') return;

    setGrid((prevGrid) => {
      let newGrid = [...prevGrid];
      let moved = false;
      let newScore = score;

      // Directions: 0: up, 1: right, 2: down, 3: left
      const getRow = (i) => [newGrid[i*4], newGrid[i*4+1], newGrid[i*4+2], newGrid[i*4+3]];
      const getCol = (i) => [newGrid[i], newGrid[i+4], newGrid[i+8], newGrid[i+12]];
      
      const setRow = (i, row) => {
        for(let j=0; j<4; j++) newGrid[i*4+j] = row[j];
      };
      const setCol = (i, col) => {
        for(let j=0; j<4; j++) newGrid[i+j*4] = col[j];
      };

      const processLine = (line) => {
        let newLine = line.filter(t => t !== null);
        let mergedIndices = new Set();
        
        for (let i = 0; i < newLine.length - 1; i++) {
          if (newLine[i].value === newLine[i+1].value && !mergedIndices.has(i)) {
            const val = newLine[i].value * 2;
            newScore += val;
            newLine[i] = { 
              value: val, 
              id: tileIdCounter.current++, 
              mergedFrom: [newLine[i], newLine[i+1]] 
            };
            newLine.splice(i+1, 1);
            mergedIndices.add(i);
            moved = true;
          }
        }
        
        while (newLine.length < 4) newLine.push(null);
        return newLine;
      };

      for (let i = 0; i < 4; i++) {
        let line, processed;
        if (direction === 0) { // Up
          line = getCol(i);
          processed = processLine(line);
          if (JSON.stringify(line) !== JSON.stringify(processed)) moved = true;
          setCol(i, processed);
        } else if (direction === 1) { // Right
          line = getRow(i).reverse();
          processed = processLine(line).reverse();
          if (JSON.stringify(getRow(i)) !== JSON.stringify(processed)) moved = true;
          setRow(i, processed);
        } else if (direction === 2) { // Down
          line = getCol(i).reverse();
          processed = processLine(line).reverse();
          if (JSON.stringify(getCol(i)) !== JSON.stringify(processed)) moved = true;
          setCol(i, processed);
        } else if (direction === 3) { // Left
          line = getRow(i);
          processed = processLine(line);
          if (JSON.stringify(line) !== JSON.stringify(processed)) moved = true;
          setRow(i, processed);
        }
      }

      if (moved) {
        newGrid = addRandomTile(newGrid);
        setScore(newScore);
        if (newScore > highScore) {
          setHighScore(newScore);
          onNewBest(newScore);
        }
        checkGameOver(newGrid);
      }

      return newGrid;
    });
  }, [gameState, score, highScore]);

  const checkGameOver = (currentGrid) => {
    if (currentGrid.some(t => t?.value === 2048)) {
      setGameState('WON');
      return;
    }
    if (!currentGrid.includes(null)) {
      // Check for possible moves
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 3; j++) {
          if (currentGrid[i*4+j].value === currentGrid[i*4+j+1].value) return;
          if (currentGrid[j*4+i].value === currentGrid[(j+1)*4+i].value) return;
        }
      }
      setGameState('GAME_OVER');
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowUp') move(0);
      if (e.key === 'ArrowRight') move(1);
      if (e.key === 'ArrowDown') move(2);
      if (e.key === 'ArrowLeft') move(3);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [move]);

  useEffect(() => {
    setHighScore(best);
  }, [best]);

  return (
    <div className="zenith-card zenith-glass" style={{ width: '100%', height: '100%', display: 'flex', gap: '2rem', padding: '2rem', alignItems: 'center', justifyContent: 'center' }}>
      
      {/* Game Header / Stats */}
      <div style={{ width: '280px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>Zen 2048</h2>
          <p style={{ color: 'var(--text-muted)' }}>Merge your thoughts. Reach clarity.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="zenith-card" style={{ padding: '1rem', background: 'rgba(255,255,255,0.03)' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Focus</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{score}</div>
          </div>
          <div className="zenith-card" style={{ padding: '1rem', background: 'rgba(255,255,255,0.03)' }}>
             <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Best</div>
             <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{highScore}</div>
          </div>
        </div>

        <button onClick={initGame} className="zenith-btn zenith-btn-primary" style={{ width: '100%', gap: '0.75rem' }}>
          <RotateCcw size={18} /> New Session
        </button>

        <div className="zenith-card" style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)', background: 'rgba(0, 245, 212, 0.05)', border: '1px solid rgba(0, 245, 212, 0.1)' }}>
          <Zap size={16} style={{ color: '#00F5D4', marginBottom: '0.5rem' }} />
          Use your <strong>arrow keys</strong> to slide tiles. When two tiles with the same magnitude touch, they <strong>merge into one!</strong>
        </div>
      </div>

      {/* Grid */}
      <div style={{ 
        width: '500px', height: '500px', background: 'rgba(255,255,255,0.02)', borderRadius: '24px', 
        padding: '12px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gridTemplateRows: 'repeat(4, 1fr)', 
        gap: '12px', position: 'relative', border: '1px solid var(--glass-border)', boxShadow: 'inset 0 0 40px rgba(0,0,0,0.2)'
      }}>
        {/* Background cells */}
        {Array(16).fill(null).map((_, i) => (
          <div key={i} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '12px' }} />
        ))}

        {/* Tiles */}
        <AnimatePresence>
          {grid.map((tile, idx) => tile && (
            <motion.div
              key={tile.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ 
                scale: 1, 
                opacity: 1,
                x: (idx % 4) * (110 + 12),
                y: Math.floor(idx / 4) * (110 + 12)
              }}
              exit={{ scale: 1.2, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25, mass: 1 }}
              style={{
                position: 'absolute', width: '110px', height: '110px', top: '12px', left: '12px',
                background: TILE_COLORS[tile.value] || 'rgba(255, 255, 255, 0.4)',
                borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: tile.value < 100 ? '2.5rem' : '2rem', fontWeight: 800, color: 'white',
                border: '1px solid rgba(255,255,255,0.1)',
                boxShadow: tile.value >= 8 ? `0 0 20px ${TILE_COLORS[tile.value].replace('0.2', '0.4').replace('0.3', '0.5')}` : 'none',
                textShadow: '0 2px 10px rgba(0,0,0,0.2)'
              }}
            >
              {tile.value}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Overlays */}
        <AnimatePresence>
          {gameState !== 'PLAYING' && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ position: 'absolute', inset: 0, background: 'rgba(7, 11, 20, 0.6)', backdropFilter: 'blur(12px)', borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10, textAlign: 'center' }}
            >
              <div style={{ padding: '2rem' }}>
                <div style={{ color: '#00F5D4', marginBottom: '1rem' }}>
                  {gameState === 'WON' ? <Trophy size={64} /> : <LayoutGrid size={64} />}
                </div>
                <h2 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
                  {gameState === 'START' ? 'Zen 2048' : (gameState === 'WON' ? 'Absolute Clarity' : 'Clouded Mind')}
                </h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
                   {gameState === 'START' ? 'Merge the fragments of your thoughts to find focus.' : `You reached a magnitude of ${score} focus points.`}
                </p>
                <button onClick={initGame} className="zenith-btn zenith-btn-primary" style={{ width: '100%', padding: '1.2rem' }}>
                  {gameState === 'START' ? 'Begin Session' : 'Recalibrate'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
