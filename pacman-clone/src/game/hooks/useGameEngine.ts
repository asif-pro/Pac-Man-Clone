import { useEffect, useRef, useState, useCallback } from 'react';
import { GameEngine, type GameState } from '../engine/GameEngine';

export const useGameEngine = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const [gameState, setGameState] = useState<GameState>({
    score: 0,
    highScore: 0,
    lives: 3,
    fps: 0,
    status: 'PLAYING',
  });
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext('2d');
    if (!context) return;

    if (!engineRef.current) {
      engineRef.current = new GameEngine();
      engineRef.current.onGameStateChange = (state) => {
        setGameState(state);
      };
    }

    engineRef.current.start(context);

    return () => {
      if (engineRef.current) {
        engineRef.current.stop();
      }
    };
  }, []);

  const restartGame = useCallback(() => {
    if (engineRef.current) {
      engineRef.current.restartGame();
    }
  }, []);

  const unlockAudio = useCallback(() => {
    if (engineRef.current) {
      engineRef.current.audioSystem.unlock();
    }
  }, []);

  const toggleMute = useCallback(() => {
    if (engineRef.current) {
      const muted = engineRef.current.audioSystem.toggleMute();
      setIsMuted(muted);
    }
  }, []);

  return { canvasRef, gameState, restartGame, unlockAudio, toggleMute, isMuted };
};
