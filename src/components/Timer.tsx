'use client';

import { useEffect, useState, useRef } from 'react';
import { formatTimer } from '@/lib/utils';

interface TimerProps {
  isActive: boolean;
  isPaused: boolean;
  onTick?: (seconds: number) => void;
  initialSeconds?: number;
  startTime?: Date | null;
  totalPausedSeconds?: number;
}

export function Timer({
  isActive,
  isPaused,
  onTick,
  initialSeconds = 0,
  startTime = null,
  totalPausedSeconds = 0
}: TimerProps) {
  const [seconds, setSeconds] = useState(initialSeconds);
  const lastTickRef = useRef(seconds);

  useEffect(() => {
    setSeconds(initialSeconds);
  }, [initialSeconds]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isActive && !isPaused && startTime) {
      // Calculate elapsed time based on system time
      // Note: We calculate ONLY the time since this session started
      // Any previous accumulated time is handled by the store when starting the timer
      const calculateElapsedSeconds = () => {
        const now = Date.now();
        const start = new Date(startTime).getTime();
        const elapsed = Math.floor((now - start) / 1000) - totalPausedSeconds;
        return Math.max(0, elapsed);
      };

      // Update immediately
      const newSeconds = calculateElapsedSeconds();
      setSeconds(newSeconds);

      // Update every second based on system time
      interval = setInterval(() => {
        const newSeconds = calculateElapsedSeconds();
        setSeconds(newSeconds);
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, isPaused, startTime, totalPausedSeconds]);

  // Separate effect for onTick callback to avoid setState during render
  useEffect(() => {
    // Only call onTick when seconds actually changes
    if (isActive && !isPaused && seconds !== lastTickRef.current) {
      lastTickRef.current = seconds;
      onTick?.(seconds);
    }
  }, [seconds, isActive, isPaused, onTick]);

  return (
    <div className="timer-display text-6xl font-bold text-white tracking-wider" suppressHydrationWarning>
      {formatTimer(seconds)}
    </div>
  );
}

interface CountdownTimerProps {
  targetSeconds: number;
  currentSeconds: number;
  onComplete?: () => void;
}

export function CountdownTimer({ targetSeconds, currentSeconds, onComplete }: CountdownTimerProps) {
  const remaining = Math.max(0, targetSeconds - currentSeconds);
  const progress = (currentSeconds / targetSeconds) * 100;

  useEffect(() => {
    if (remaining === 0 && onComplete) {
      onComplete();
    }
  }, [remaining, onComplete]);

  const isOvertime = currentSeconds > targetSeconds;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className={`timer-display text-5xl font-bold ${isOvertime ? 'text-red-400' : 'text-white'}`}>
        {isOvertime ? '+' : ''}{formatTimer(Math.abs(remaining))}
      </div>
      <div className="w-full max-w-xs progress-bar">
        <div
          className={`progress-fill ${isOvertime ? 'bg-gradient-to-r from-red-500 to-orange-500' : ''}`}
          style={{ width: `${Math.min(100, progress)}%` }}
        />
      </div>
      {isOvertime && (
        <p className="text-red-400 text-sm">Overtime - Hourly rate reduced</p>
      )}
    </div>
  );
}
