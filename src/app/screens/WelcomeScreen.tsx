'use client';

import { useState, useEffect } from 'react';
import { useSovereignStore } from '@/store/sovereign-store';
import { SPCounter } from '@/components';
import { MOTIVATIONAL_QUOTES, LIGHT_TRIGGERS } from '@/lib/constants';
import { getRandomQuote } from '@/lib/utils';
import { Sparkles, Trophy, Clock, Target, ShoppingBag } from 'lucide-react';
import Link from 'next/link';

export function WelcomeScreen() {
  const { userStats, startSession, isHydrated } = useSovereignStore();
  const [quote, setQuote] = useState('');
  const [lightTrigger, setLightTrigger] = useState('');

  useEffect(() => {
    // Use setTimeout to avoid synchronous setState in effect
    const timer = setTimeout(() => {
      setQuote(getRandomQuote(MOTIVATIONAL_QUOTES));
      setLightTrigger(getRandomQuote(LIGHT_TRIGGERS));
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500/20 rounded-lg">
            <Sparkles className="text-blue-400" size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">The Sovereign System</h1>
            <p className="text-xs text-zinc-500">Your Productivity Command Center</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <SPCounter amount={userStats.spBankBalance} />
          <Link
            href="/marketplace"
            className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
            title="Marketplace"
          >
            <ShoppingBag size={20} />
          </Link>
          <Link
            href="/legacy"
            className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
            title="Legacy Log"
          >
            <Trophy size={20} />
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="max-w-2xl mx-auto text-center">
          {/* Motivational Quote */}
          <p className="text-2xl md:text-3xl font-light text-zinc-300 mb-4 leading-relaxed">
            {!isHydrated ? (
              <span className="animate-pulse">Loading...</span>
            ) : (
              `"${quote}"`
            )}
          </p>

          {/* Light Trigger */}
          <p className="text-lg text-blue-400 mb-12">
            {!isHydrated ? '' : lightTrigger}
          </p>

          {/* Ignition Button */}
          <button
            onClick={startSession}
            className="ignition-btn group relative px-12 py-6 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xl rounded-2xl transition-all duration-300 transform hover:scale-105"
          >
            <span className="flex items-center gap-3">
              <Target size={28} />
              Begin Session
            </span>
            <div className="absolute inset-0 rounded-2xl bg-blue-400/20 blur-xl group-hover:blur-2xl transition-all" />
          </button>

          <p className="text-zinc-500 text-sm mt-6">
            Click to enter the Arena and select your tasks
          </p>
        </div>

        {/* Stats Preview */}
        <div className="grid grid-cols-3 gap-8 mt-16 max-w-lg">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 text-zinc-400 mb-1">
              <Clock size={16} />
              <span className="text-xs uppercase tracking-wide">Hours</span>
            </div>
            <p className="text-2xl font-bold text-white">
              {userStats.totalHoursStudied.toFixed(1)}
            </p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 text-zinc-400 mb-1">
              <Target size={16} />
              <span className="text-xs uppercase tracking-wide">Tasks</span>
            </div>
            <p className="text-2xl font-bold text-white">
              {userStats.totalTasksCompleted}
            </p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 text-zinc-400 mb-1">
              <Sparkles size={16} />
              <span className="text-xs uppercase tracking-wide">Streak</span>
            </div>
            <p className="text-2xl font-bold text-white">
              {userStats.currentStreak}
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="p-6 border-t border-zinc-800 text-center text-zinc-500 text-sm">
        <p>Build your empire, one task at a time.</p>
      </footer>
    </div>
  );
}
