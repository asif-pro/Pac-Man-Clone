import React, { useEffect } from 'react';
import { useGameEngine } from '../game/hooks/useGameEngine';

interface CanvasProps {
  width: number;
  height: number;
  className?: string;
}

const Canvas: React.FC<CanvasProps> = ({ width, height, className }) => {
  const { canvasRef, gameState, restartGame, unlockAudio, toggleMute, isMuted } = useGameEngine();

  useEffect(() => {
    const unlock = () => {
      unlockAudio();
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('mousedown', unlock);
    };
    window.addEventListener('keydown', unlock);
    window.addEventListener('mousedown', unlock);
    return () => {
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('mousedown', unlock);
    };
  }, [unlockAudio]);

  return (
    <div className="game-wrapper">
      <div className="ui-overlay">
        <div className="score-board">
          <div className="score-item">
            <span>SCORE</span>
            <span className="value">{gameState.score}</span>
          </div>
          <div className="score-item">
            <span>HIGH SCORE</span>
            <span className="value">{gameState.highScore}</span>
          </div>
        </div>
        <div className="stats-board">
          <div className="score-item">
            <span>LIVES</span>
            <span className="value">{gameState.lives}</span>
          </div>
          <button className="mute-btn" onClick={(e) => { e.currentTarget.blur(); toggleMute(); }}>
            {isMuted ? '🔇' : '🔊'}
          </button>
        </div>
      </div>

      {gameState.status !== 'PLAYING' && (
        <div className="game-over-overlay">
          <h2>{gameState.status === 'WIN' ? 'YOU WIN!' : 'GAME OVER'}</h2>
          <button className="restart-btn" onClick={restartGame}>PLAY AGAIN</button>
        </div>
      )}

      <canvas ref={canvasRef} width={width} height={height} className={className} />
    </div>
  );
};

export default Canvas;
