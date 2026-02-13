'use client';

import { OperatingMode } from '@/types';
import { MODE_CONFIGS } from '@/lib/constants';
import { Shield, Flame, Zap, Skull } from 'lucide-react';

interface ModeSelectorProps {
  currentMode: OperatingMode;
  onModeChange: (mode: OperatingMode) => void;
}

const modeIcons = {
  easy: Shield,
  medium: Zap,
  hard: Flame,
  extreme: Skull,
};

const modeColors = {
  easy: 'mode-easy',
  medium: 'mode-medium',
  hard: 'mode-hard',
  extreme: 'mode-extreme',
};

const modeDescriptions = {
  easy: 'Recovery mode - 1:1 exchange',
  medium: 'Balanced - 3:2 exchange',
  hard: 'Push mode - 2:1 exchange',
  extreme: 'Maximum intensity - 3:1 exchange',
};

export function ModeSelector({ currentMode, onModeChange }: ModeSelectorProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {(['easy', 'medium', 'hard', 'extreme'] as OperatingMode[]).map((mode) => {
        const Icon = modeIcons[mode];
        const config = MODE_CONFIGS[mode];
        const isSelected = currentMode === mode;

        return (
          <button
            key={mode}
            onClick={() => onModeChange(mode)}
            className={`p-4 rounded-xl border transition-all ${
              isSelected
                ? modeColors[mode]
                : 'border-zinc-700 hover:border-zinc-600'
            }`}
          >
            <div className="flex items-center gap-3">
              <Icon size={24} className={isSelected ? '' : 'text-zinc-500'} />
              <div className="text-left">
                <div className="font-semibold capitalize">{mode}</div>
                <div className="text-xs text-zinc-500">
                  {config.dailyQuota} SP quota
                </div>
              </div>
            </div>
            <p className="text-xs text-zinc-500 mt-2 text-left">
              {modeDescriptions[mode]}
            </p>
          </button>
        );
      })}
    </div>
  );
}

export function ModeBadge({ mode }: { mode: OperatingMode }) {
  const Icon = modeIcons[mode];

  return (
    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${modeColors[mode]}`}>
      <Icon size={14} />
      <span className="capitalize">{mode}</span>
    </div>
  );
}
