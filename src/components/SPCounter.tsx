'use client';

import { Coins } from 'lucide-react';

interface SPCounterProps {
  amount: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  animated?: boolean;
}

export function SPCounter({
  amount,
  size = 'md',
  showLabel = true,
  animated = false
}: SPCounterProps) {
  const sizeClasses = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-4xl',
  };

  const iconSizes = {
    sm: 16,
    md: 20,
    lg: 28,
  };

  return (
    <div className={`flex items-center gap-2 ${animated ? 'sp-counter' : ''}`}>
      <Coins className="text-amber-400" size={iconSizes[size]} />
      <span className={`font-bold text-amber-400 timer-display ${sizeClasses[size]}`}>
        {amount.toLocaleString()}
      </span>
      {showLabel && <span className="text-zinc-500 text-sm">SP</span>}
    </div>
  );
}
