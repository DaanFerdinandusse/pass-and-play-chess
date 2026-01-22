import { useState, useRef, useEffect, useCallback } from 'react';
import type { TimeControl } from '../types';

interface ClockState {
  white: number; // Remaining time in milliseconds
  black: number; // Remaining time in milliseconds
}

interface UseChessClockReturn {
  timeRemaining: ClockState;
  isRunning: boolean;
  isPaused: boolean;
  activePlayer: 'w' | 'b' | null;
  start: (player: 'w' | 'b') => void;
  switchTurn: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  reset: (timeControl: TimeControl) => void;
}

export function useChessClock(
  initialTimeControl: TimeControl,
  onTimeout: (player: 'w' | 'b') => void
): UseChessClockReturn {
  const [timeRemaining, setTimeRemaining] = useState<ClockState>({
    white: initialTimeControl.initialTime,
    black: initialTimeControl.initialTime,
  });
  const [activePlayer, setActivePlayer] = useState<'w' | 'b' | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef<number | null>(null);
  const lastTickRef = useRef<number>(0);
  const timeControlRef = useRef<TimeControl>(initialTimeControl);
  const activePlayerRef = useRef<'w' | 'b' | null>(null);

  // Stop the clock
  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setActivePlayer(null);
  }, []);

  // Handle timeout
  const checkTimeout = useCallback((time: ClockState, player: 'w' | 'b') => {
    const playerTime = player === 'w' ? time.white : time.black;
    if (playerTime <= 0) {
      stop();
      onTimeout(player);
      return true;
    }
    return false;
  }, [stop, onTimeout]);

  // Update ref when activePlayer changes
  useEffect(() => {
    activePlayerRef.current = activePlayer;
  }, [activePlayer]);

  // Clock tick function - uses ref to always have current activePlayer
  const tick = useCallback(() => {
    const now = Date.now();
    const elapsed = now - lastTickRef.current;
    lastTickRef.current = now;

    setTimeRemaining(prev => {
      const currentPlayer = activePlayerRef.current;
      if (!currentPlayer) return prev;

      const newTime = { ...prev };
      if (currentPlayer === 'w') {
        newTime.white = Math.max(0, prev.white - elapsed);
      } else {
        newTime.black = Math.max(0, prev.black - elapsed);
      }

      // Check for timeout
      checkTimeout(newTime, currentPlayer);

      return newTime;
    });
  }, [checkTimeout]);

  // Start/restart clock for a player
  const start = useCallback((player: 'w' | 'b') => {
    stop();
    setActivePlayer(player);
    setIsPaused(false);
    lastTickRef.current = Date.now();
    intervalRef.current = window.setInterval(tick, 100); // Update every 100ms
  }, [stop, tick]);

  // Switch to other player (with increment)
  const switchTurn = useCallback(() => {
    if (!activePlayer) return;

    // Add increment to the player who just moved
    setTimeRemaining(prev => {
      const newTime = { ...prev };
      if (activePlayer === 'w') {
        newTime.white += timeControlRef.current.increment;
      } else {
        newTime.black += timeControlRef.current.increment;
      }
      return newTime;
    });

    // Switch to other player
    const nextPlayer = activePlayer === 'w' ? 'b' : 'w';
    start(nextPlayer);
  }, [activePlayer, start]);

  // Pause the clock
  const pause = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsPaused(true);
  }, []);

  // Resume the clock
  const resume = useCallback(() => {
    if (activePlayer && isPaused) {
      setIsPaused(false);
      lastTickRef.current = Date.now();
      intervalRef.current = window.setInterval(tick, 100);
    }
  }, [activePlayer, isPaused, tick]);

  // Reset clocks with new time control
  const reset = useCallback((timeControl: TimeControl) => {
    stop();
    timeControlRef.current = timeControl;
    setTimeRemaining({
      white: timeControl.initialTime,
      black: timeControl.initialTime,
    });
    setIsPaused(false);
  }, [stop]);

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return {
    timeRemaining,
    isRunning: activePlayer !== null && !isPaused,
    isPaused,
    activePlayer,
    start,
    switchTurn,
    pause,
    resume,
    stop,
    reset,
  };
}