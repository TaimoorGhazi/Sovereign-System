'use client';

import { useSovereignStore } from '@/store/sovereign-store';
import { SPCounter, ModeBadge } from '@/components';
import { MODE_CONFIGS } from '@/lib/constants';
import { calculateQuotaPenalty } from '@/lib/utils';
import {
  Trophy,
  AlertTriangle,
  CheckCircle,
  ArrowRight,
  Sparkles,
  TrendingDown,
} from 'lucide-react';

export function SettlementScreen() {
  const {
    userStats,
    currentMode,
    currentSession,
    endSession,
    tasks,
  } = useSovereignStore();

  const completedTasks = tasks.filter((t) => t.status === 'completed');
  const totalEarned = currentSession?.totalSpEarned || 0;
  const dailyQuota = MODE_CONFIGS[currentMode].dailyQuota;
  const penalty = calculateQuotaPenalty(totalEarned, dailyQuota);
  const quotaMet = penalty === 0;
  const netChange = quotaMet ? totalEarned : -penalty;

  const handleEndSession = () => {
    endSession();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0a]">
      {/* Header */}
      <header className="p-6 border-b border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Trophy className="text-amber-400" size={28} />
          <h1 className="text-xl font-bold text-white">Session Settlement</h1>
        </div>
        <ModeBadge mode={currentMode} />
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-lg w-full">
          {/* Status Card */}
          <div className={`card mb-6 ${quotaMet ? 'border-green-500/50' : 'border-amber-500/50'}`}>
            <div className="flex items-center gap-4 mb-6">
              {quotaMet ? (
                <>
                  <div className="p-4 bg-green-500/20 rounded-xl">
                    <CheckCircle className="text-green-400" size={32} />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-green-400">Quota Met!</h2>
                    <p className="text-zinc-400">You’ve crushed it today.</p>
                  </div>
                </>
              ) : (
                <>
                  <div className="p-4 bg-amber-500/20 rounded-xl">
                    <AlertTriangle className="text-amber-400" size={32} />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-amber-400">Quota Not Met</h2>
                    <p className="text-zinc-400">A penalty will be applied.</p>
                  </div>
                </>
              )}
            </div>

            {/* Stats */}
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-zinc-800">
                <span className="text-zinc-400">Tasks Completed</span>
                <span className="text-white font-semibold">{completedTasks.length}</span>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-zinc-800">
                <span className="text-zinc-400">SP Earned</span>
                <span className="text-amber-400 font-bold">+{totalEarned} SP</span>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-zinc-800">
                <span className="text-zinc-400">Daily Quota</span>
                <span className="text-white">{dailyQuota} SP</span>
              </div>
              {penalty > 0 && (
                <div className="flex items-center justify-between py-3 border-b border-zinc-800">
                  <div className="flex items-center gap-2 text-red-400">
                    <TrendingDown size={18} />
                    <span>Penalty</span>
                  </div>
                  <span className="text-red-400 font-bold">-{penalty} SP</span>
                </div>
              )}
              <div className="flex items-center justify-between py-3">
                <span className="text-zinc-300 font-medium">Net Change</span>
                <span className={`text-xl font-bold ${
                  netChange >= 0 ? 'text-green-400' : 'text-red-400'
                }`}>
                  {netChange >= 0 ? '+' : ''}{netChange} SP
                </span>
              </div>
            </div>
          </div>

          {/* Bank Preview */}
          <div className="card mb-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-zinc-500 text-sm">New Bank Balance</p>
                <div className="mt-1">
                  <SPCounter
                    amount={userStats.spBankBalance + netChange}
                    size="lg"
                  />
                </div>
              </div>
              <div className="text-right">
                <p className="text-zinc-500 text-sm">Previous</p>
                <p className="text-zinc-400 mt-1">{userStats.spBankBalance} SP</p>
              </div>
            </div>
          </div>

          {/* Completed Tasks Summary */}
          {completedTasks.length > 0 && (
            <div className="card mb-6">
              <h3 className="text-sm font-medium text-zinc-400 mb-3">Completed Tasks</h3>
              <div className="space-y-2">
                {completedTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between py-2 border-b border-zinc-800 last:border-0"
                  >
                    <div className="flex items-center gap-2">
                      <CheckCircle size={16} className="text-green-400" />
                      <span className="text-white text-sm">{task.title}</span>
                    </div>
                    <span className="text-amber-400 text-sm">+{task.spEarned} SP</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Button */}
          <button
            onClick={handleEndSession}
            className="w-full btn-primary flex items-center justify-center gap-2 py-4 text-lg"
          >
            <Sparkles size={22} />
            Complete Settlement
            <ArrowRight size={22} />
          </button>

          <p className="text-center text-zinc-500 text-sm mt-4">
            Your progress has been saved. See you next session!
          </p>
        </div>
      </main>
    </div>
  );
}
