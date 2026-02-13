'use client';

import { useState } from 'react';
import { Task } from '@/types';
import { calculateSPEarned, secondsToHours, formatHours } from '@/lib/utils';
import { Trophy, Link, FileText, CheckCircle } from 'lucide-react';

interface POWModalProps {
  isOpen: boolean;
  task: Task | null;
  elapsedSeconds: number;
  onComplete: (powUrl: string, powSummary: string) => void;
  onCancel: () => void;
}

export function POWModal({ isOpen, task, elapsedSeconds, onComplete, onCancel }: POWModalProps) {
  const [powUrl, setPowUrl] = useState('');
  const [powSummary, setPowSummary] = useState('');

  if (!isOpen || !task) return null;

  const actualTime = secondsToHours(elapsedSeconds);
  const spEarned = calculateSPEarned(task.tier, task.level, task.estimatedTime, actualTime, true);
  const isOvertime = actualTime > task.estimatedTime * 1.5;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!powSummary.trim()) return;
    onComplete(powUrl.trim(), powSummary.trim());
    setPowUrl('');
    setPowSummary('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
      <div className="relative bg-zinc-900 border border-zinc-700 rounded-2xl p-6 w-full max-w-lg mx-4 shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-green-500/20 rounded-xl">
            <Trophy className="text-green-400" size={28} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Task Completed!</h2>
            <p className="text-zinc-400 text-sm">Submit your Proof of Work</p>
          </div>
        </div>

        <div className="bg-zinc-800 rounded-xl p-4 mb-6">
          <h3 className="font-semibold text-white mb-3">{task.title}</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-zinc-500">Estimated:</span>
              <span className="ml-2 text-white">{formatHours(task.estimatedTime)}</span>
            </div>
            <div>
              <span className="text-zinc-500">Actual:</span>
              <span className={`ml-2 ${isOvertime ? 'text-red-400' : 'text-green-400'}`}>
                {formatHours(actualTime)}
              </span>
            </div>
          </div>
          {isOvertime && (
            <p className="text-red-400 text-xs mt-2">
              Exceeded time limit - hourly bonus reduced
            </p>
          )}
          <div className="border-t border-zinc-700 mt-3 pt-3 flex items-center justify-between">
            <span className="text-zinc-400">SP Earned:</span>
            <span className="text-2xl font-bold text-amber-400">+{spEarned} SP</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-zinc-400 mb-2">
              <Link size={16} />
              Proof URL (Optional)
            </label>
            <input
              type="url"
              value={powUrl}
              onChange={(e) => setPowUrl(e.target.value)}
              placeholder="GitHub commit, file link, etc."
              className="input w-full"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-zinc-400 mb-2">
              <FileText size={16} />
              Summary (Required)
            </label>
            <textarea
              value={powSummary}
              onChange={(e) => setPowSummary(e.target.value)}
              placeholder="What did you accomplish? One sentence is enough."
              className="input w-full h-24 resize-none"
              required
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 btn-secondary"
            >
              Continue Working
            </button>
            <button
              type="submit"
              disabled={!powSummary.trim()}
              className="flex-1 btn-success flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <CheckCircle size={18} />
              Claim SP
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
