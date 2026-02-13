'use client';

import { useSovereignStore } from '@/store/sovereign-store';
import { SPCounter } from '@/components';
import { TIER_NAMES } from '@/lib/constants';
import { formatHours } from '@/lib/utils';
import {
  Trophy,
  ArrowLeft,
  Clock,
  Target,
  Flame,
  TrendingUp,
  Calendar,
  CheckCircle,
  Link as LinkIcon,
  FileText,
  Award,
} from 'lucide-react';
import Link from 'next/link';

export default function LegacyPage() {
  const {
    userStats,
    tasks,
    completedSessions,
  } = useSovereignStore();


  const completedTasks = tasks.filter((t) => t.status === 'completed');
  const totalSPEarned = completedTasks.reduce((sum, t) => sum + t.spEarned, 0);
  const sessionsWithQuotaMet = completedSessions.filter((s) => s.quotaMet).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0a]">
      {/* Header */}
      <header className="p-6 border-b border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
          >
            <ArrowLeft size={20} />
          </Link>
          <div className="flex items-center gap-3">
            <Trophy className="text-amber-400" size={24} />
            <h1 className="text-xl font-bold text-white">Legacy Log</h1>
          </div>
        </div>
        <SPCounter amount={userStats.spBankBalance} />
      </header>

      <main className="flex-1 p-8">
        <div className="max-w-6xl mx-auto">
          {/* Stats Overview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="card text-center">
              <Clock className="mx-auto text-blue-400 mb-2" size={32} />
              <p className="text-3xl font-bold text-white">
                {userStats.totalHoursStudied.toFixed(1)}
              </p>
              <p className="text-zinc-500 text-sm">Total Hours</p>
            </div>
            <div className="card text-center">
              <Target className="mx-auto text-green-400 mb-2" size={32} />
              <p className="text-3xl font-bold text-white">
                {userStats.totalTasksCompleted}
              </p>
              <p className="text-zinc-500 text-sm">Tasks Completed</p>
            </div>
            <div className="card text-center">
              <TrendingUp className="mx-auto text-amber-400 mb-2" size={32} />
              <p className="text-3xl font-bold text-white">
                {totalSPEarned.toLocaleString()}
              </p>
              <p className="text-zinc-500 text-sm">Total SP Earned</p>
            </div>
            <div className="card text-center">
              <Flame className="mx-auto text-orange-400 mb-2" size={32} />
              <p className="text-3xl font-bold text-white">
                {userStats.currentStreak}
              </p>
              <p className="text-zinc-500 text-sm">Current Streak</p>
            </div>
          </div>

          {/* Session Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="card">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Calendar size={20} className="text-blue-400" />
                Session History
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Total Sessions</span>
                  <span className="text-white font-semibold">{completedSessions.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Quota Met</span>
                  <span className="text-green-400 font-semibold">{sessionsWithQuotaMet}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Success Rate</span>
                  <span className="text-white font-semibold">
                    {completedSessions.length > 0
                      ? Math.round((sessionsWithQuotaMet / completedSessions.length) * 100)
                      : 0}%
                  </span>
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Award size={20} className="text-amber-400" />
                Achievements
              </h3>
              <div className="space-y-3">
                {userStats.totalTasksCompleted >= 1 && (
                  <div className="flex items-center gap-3 p-2 bg-amber-500/10 rounded-lg">
                    <CheckCircle size={18} className="text-amber-400" />
                    <span className="text-amber-300">First Task Complete</span>
                  </div>
                )}
                {userStats.totalHoursStudied >= 10 && (
                  <div className="flex items-center gap-3 p-2 bg-blue-500/10 rounded-lg">
                    <Clock size={18} className="text-blue-400" />
                    <span className="text-blue-300">10 Hours Logged</span>
                  </div>
                )}
                {userStats.totalTasksCompleted >= 10 && (
                  <div className="flex items-center gap-3 p-2 bg-green-500/10 rounded-lg">
                    <Target size={18} className="text-green-400" />
                    <span className="text-green-300">10 Tasks Crushed</span>
                  </div>
                )}
                {sessionsWithQuotaMet >= 5 && (
                  <div className="flex items-center gap-3 p-2 bg-purple-500/10 rounded-lg">
                    <Flame size={18} className="text-purple-400" />
                    <span className="text-purple-300">5 Quotas Met</span>
                  </div>
                )}
                {completedTasks.length === 0 && (
                  <p className="text-zinc-500 text-sm">Complete tasks to earn achievements!</p>
                )}
              </div>
            </div>
          </div>

          {/* Proof of Work Gallery */}
          <div className="card">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <FileText size={20} className="text-cyan-400" />
              Proof of Work Gallery
            </h3>

            {completedTasks.length === 0 ? (
              <div className="text-center py-12">
                <Trophy className="mx-auto text-zinc-700 mb-4" size={48} />
                <p className="text-zinc-500">No completed tasks yet</p>
                <p className="text-zinc-600 text-sm mt-2">
                  Your accomplishments will appear here
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[400px] overflow-y-auto">
                {completedTasks.map((task) => (
                  <div
                    key={task.id}
                    className="p-4 bg-zinc-800/50 border border-zinc-700 rounded-lg"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <CheckCircle size={16} className="text-green-400" />
                          <h4 className="font-semibold text-white truncate">{task.title}</h4>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-zinc-500 mb-2">
                          <span className={`px-2 py-0.5 rounded ${
                            task.tier === 'deep_sea'
                              ? 'tier-deep-sea'
                              : task.tier === 'shallow_water'
                              ? 'tier-shallow-water'
                              : 'tier-creative'
                          }`}>
                            {TIER_NAMES[task.tier]}
                          </span>
                          <span>Level {task.level}</span>
                          <span>{formatHours(task.actualTime)}</span>
                        </div>
                        {task.powSummary && (
                          <p className="text-zinc-400 text-sm">{task.powSummary}</p>
                        )}
                        {task.powUrl && (
                          <a
                            href={task.powUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-blue-400 text-sm mt-2 hover:underline"
                          >
                            <LinkIcon size={14} />
                            View Proof
                          </a>
                        )}
                      </div>
                      <div className="text-right">
                        <span className="text-amber-400 font-bold">+{task.spEarned} SP</span>
                        {task.completedAt && (
                          <p className="text-zinc-500 text-xs mt-1">
                            {new Date(task.completedAt).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
