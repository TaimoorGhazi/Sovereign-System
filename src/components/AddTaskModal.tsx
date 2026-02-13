'use client';

import { useState } from 'react';
import { TaskTier, TaskLevel } from '@/types';
import { TIER_NAMES, LEVEL_DESCRIPTIONS, SP_RATES } from '@/lib/constants';
import { calculateExpectedSP } from '@/lib/utils';
import { X, Plus, Zap } from 'lucide-react';

interface AddTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (title: string, tier: TaskTier, level: TaskLevel, estimatedTime: number, description?: string, dueDate?: Date) => void;
}

export function AddTaskModal({ isOpen, onClose, onAdd }: AddTaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [tier, setTier] = useState<TaskTier>('deep_sea');
  const [level, setLevel] = useState<TaskLevel>(1);
  const [estimatedTime, setEstimatedTime] = useState(1);

  if (!isOpen) return null;

  const expectedSP = calculateExpectedSP(tier, level, estimatedTime);
  const rates = SP_RATES[tier][level];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const parsedDueDate = dueDate ? new Date(dueDate) : undefined;

    onAdd(
      title.trim(),
      tier,
      level,
      estimatedTime,
      description.trim() || undefined,
      parsedDueDate
    );

    setTitle('');
    setDescription('');
    setDueDate('');
    setTier('deep_sea');
    setLevel(1);
    setEstimatedTime(1);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-zinc-900 border border-zinc-700 rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Add New Task</h2>
          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">
              Task Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done?"
              className="input w-full"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">
              Description <span className="text-xs text-zinc-500">(Optional)</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add more details about this task..."
              className="input w-full min-h-[80px] resize-none"
              rows={3}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">
              Due Date <span className="text-xs text-zinc-500">(Optional)</span>
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="input w-full"
              min={new Date().toISOString().split('T')[0]}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">
              Tier (Cognitive Load)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['deep_sea', 'shallow_water', 'creative'] as TaskTier[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTier(t)}
                  className={`p-3 rounded-lg border text-sm font-medium transition-all ${
                    tier === t
                      ? t === 'deep_sea'
                        ? 'tier-deep-sea'
                        : t === 'shallow_water'
                        ? 'tier-shallow-water'
                        : 'tier-creative'
                      : 'border-zinc-700 text-zinc-400 hover:border-zinc-600'
                  }`}
                >
                  {TIER_NAMES[t]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">
              Level (Intensity)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {([1, 2, 3] as TaskLevel[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLevel(l)}
                  className={`p-3 rounded-lg border text-sm font-medium transition-all ${
                    level === l
                      ? 'bg-blue-600/20 border-blue-500 text-blue-400'
                      : 'border-zinc-700 text-zinc-400 hover:border-zinc-600'
                  }`}
                >
                  Level {l}
                  <span className="block text-xs opacity-70">{LEVEL_DESCRIPTIONS[l]}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">
              Estimated Time (hours)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="0.5"
                max="8"
                step="0.5"
                value={estimatedTime}
                onChange={(e) => setEstimatedTime(parseFloat(e.target.value))}
                className="flex-1 accent-blue-500"
              />
              <span className="w-16 text-center font-mono text-white">
                {estimatedTime}h
              </span>
            </div>
          </div>

          <div className="bg-zinc-800 rounded-lg p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-zinc-400">Hourly Rate:</span>
              <span className="text-amber-400 font-medium">{rates.hourly} SP/hr</span>
            </div>
            <div className="flex items-center justify-between text-sm mt-2">
              <span className="text-zinc-400">Completion Bonus:</span>
              <span className="text-amber-400 font-medium">+{rates.completion} SP</span>
            </div>
            <div className="border-t border-zinc-700 mt-3 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-zinc-300 font-medium">Expected Total:</span>
                <div className="flex items-center gap-1 text-amber-400 font-bold">
                  <Zap size={16} />
                  <span>{expectedSP} SP</span>
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={!title.trim()}
            className="w-full btn-primary flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus size={20} />
            Add Task
          </button>
        </form>
      </div>
    </div>
  );
}
