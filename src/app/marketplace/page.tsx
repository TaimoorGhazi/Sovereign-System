'use client';

import { useState, useEffect } from 'react';
import { useSovereignStore } from '@/store/sovereign-store';
import { SPCounter, ModeBadge } from '@/components';
import { MODE_CONFIGS } from '@/lib/constants';
import { formatTimer } from '@/lib/utils';
import {
  ShoppingBag,
  ArrowLeft,
  Clock,
  Tv,
  Coffee,
  Gamepad2,
  Music,
  Film,
  AlertTriangle,
  CheckCircle,
} from 'lucide-react';
import Link from 'next/link';

interface LeisureOption {
  id: string;
  name: string;
  icon: typeof Tv;
  minutes: number;
  description: string;
}

const leisureOptions: LeisureOption[] = [
  { id: 'quick', name: 'Quick Break', icon: Coffee, minutes: 15, description: 'A short breather' },
  { id: 'short', name: 'Short Session', icon: Music, minutes: 30, description: 'Listen to music or relax' },
  { id: 'medium', name: 'Medium Session', icon: Gamepad2, minutes: 60, description: 'Gaming or casual activity' },
  { id: 'long', name: 'Movie Time', icon: Film, minutes: 120, description: 'Watch a full movie' },
];

export default function MarketplacePage() {
  const {
    userStats,
    currentMode,
    purchaseLeisure,
    getActiveLeisure,
    leisurePurchases,
  } = useSovereignStore();

  const [activeLeisure, setActiveLeisure] = useState<ReturnType<typeof getActiveLeisure>>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(0);

  useEffect(() => {
    const checkActiveLeisure = () => {
      const leisure = getActiveLeisure();
      setActiveLeisure(leisure);
      if (leisure) {
        const remaining = Math.max(
          0,
          Math.floor((new Date(leisure.expiresAt).getTime() - Date.now()) / 1000)
        );
        setRemainingSeconds(remaining);
      }
    };

    checkActiveLeisure();
    const interval = setInterval(checkActiveLeisure, 1000);
    return () => clearInterval(interval);
  }, [getActiveLeisure]);

  const costPerHour = MODE_CONFIGS[currentMode].leisureCostPerHour;
  const isBankrupt = userStats.spBankBalance <= 0;

  const calculateCost = (minutes: number) => {
    return Math.round((minutes / 60) * costPerHour);
  };

  const handlePurchase = (minutes: number) => {
    const success = purchaseLeisure(minutes);
    if (success) {
      const leisure = getActiveLeisure();
      setActiveLeisure(leisure);
    }
  };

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
            <ShoppingBag className="text-purple-400" size={24} />
            <h1 className="text-xl font-bold text-white">Marketplace</h1>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <SPCounter amount={userStats.spBankBalance} />
          <ModeBadge mode={currentMode} />
        </div>
      </header>

      <main className="flex-1 p-8">
        <div className="max-w-4xl mx-auto">
          {/* Active Leisure */}
          {activeLeisure && remainingSeconds > 0 && (
            <div className="mb-8 p-6 bg-green-500/10 border border-green-500/30 rounded-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CheckCircle className="text-green-400" size={24} />
                  <div>
                    <h3 className="font-semibold text-green-400">Leisure Active!</h3>
                    <p className="text-green-300/70 text-sm">Enjoy your earned break</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-green-400/70 uppercase tracking-wider">Time Remaining</p>
                  <p className="text-3xl font-bold text-green-400 timer-display">
                    {formatTimer(remainingSeconds)}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Bankruptcy Warning */}
          {isBankrupt && (
            <div className="mb-8 p-6 bg-red-500/10 border border-red-500/30 rounded-xl">
              <div className="flex items-center gap-3">
                <AlertTriangle className="text-red-400" size={24} />
                <div>
                  <h3 className="font-semibold text-red-400">Bank Empty</h3>
                  <p className="text-red-300/70 text-sm">
                    Complete a Deep Sea task to unlock leisure purchases
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Exchange Rate Info */}
          <div className="mb-8 p-4 bg-zinc-900 border border-zinc-800 rounded-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-zinc-400">
                <Clock size={18} />
                <span>Current Exchange Rate</span>
              </div>
              <div className="text-amber-400 font-semibold">
                {costPerHour} SP per hour
              </div>
            </div>
          </div>

          {/* Leisure Options */}
          <h2 className="text-lg font-semibold text-white mb-4">Purchase Leisure Time</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {leisureOptions.map((option) => {
              const cost = calculateCost(option.minutes);
              const canAfford = userStats.spBankBalance >= cost;
              const Icon = option.icon;

              return (
                <div
                  key={option.id}
                  className={`card ${!canAfford || isBankrupt ? 'opacity-50' : 'card-hover'}`}
                >
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-purple-500/20 rounded-xl">
                      <Icon className="text-purple-400" size={24} />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-white">{option.name}</h3>
                      <p className="text-zinc-500 text-sm">{option.description}</p>
                      <div className="flex items-center gap-4 mt-3">
                        <div className="flex items-center gap-1 text-zinc-400">
                          <Clock size={14} />
                          <span className="text-sm">{option.minutes} min</span>
                        </div>
                        <div className="flex items-center gap-1 text-amber-400">
                          <span className="text-sm font-semibold">{cost} SP</span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handlePurchase(option.minutes)}
                      disabled={!canAfford || isBankrupt}
                      className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Buy
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Recent Purchases */}
          {leisurePurchases.length > 0 && (
            <div className="mt-12">
              <h2 className="text-lg font-semibold text-white mb-4">Recent Purchases</h2>
              <div className="space-y-2">
                {leisurePurchases.slice(-5).reverse().map((purchase) => (
                  <div
                    key={purchase.id}
                    className="flex items-center justify-between p-4 bg-zinc-900 border border-zinc-800 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <Tv size={18} className="text-zinc-500" />
                      <span className="text-zinc-300">{purchase.minutesPurchased} minutes</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-amber-400">-{purchase.spSpent} SP</span>
                      <span className="text-zinc-500 text-sm">
                        {new Date(purchase.purchasedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
