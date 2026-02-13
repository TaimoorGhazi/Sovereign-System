import { SPRates, ModeConfigs } from '@/types';

// SP Rates per Tier and Level
export const SP_RATES: SPRates = {
  deep_sea: {
    1: { hourly: 15, completion: 30 },
    2: { hourly: 20, completion: 50 },
    3: { hourly: 30, completion: 80 },
  },
  shallow_water: {
    1: { hourly: 5, completion: 10 },
    2: { hourly: 10, completion: 20 },
    3: { hourly: 15, completion: 35 },
  },
  creative: {
    1: { hourly: 0, completion: 0 },
    2: { hourly: 0, completion: 0 },
    3: { hourly: 0, completion: 0 },
  },
};

// Mode Configurations
export const MODE_CONFIGS: ModeConfigs = {
  easy: {
    leisureCostPerHour: 50,
    dailyQuota: 50,
    exchangeRatio: '1:1',
  },
  medium: {
    leisureCostPerHour: 75,
    dailyQuota: 100,
    exchangeRatio: '3:2',
  },
  hard: {
    leisureCostPerHour: 100,
    dailyQuota: 150,
    exchangeRatio: '2:1',
  },
  extreme: {
    leisureCostPerHour: 150,
    dailyQuota: 200,
    exchangeRatio: '3:1',
  },
};

// Efficiency penalty threshold (1.5x estimated time)
export const EFFICIENCY_THRESHOLD = 1.5;

// Tier display names
export const TIER_NAMES: Record<string, string> = {
  deep_sea: 'Deep Sea',
  shallow_water: 'Shallow Water',
  creative: 'Creative Flow',
};

// Tier colors
export const TIER_COLORS: Record<string, string> = {
  deep_sea: 'text-blue-400',
  shallow_water: 'text-cyan-400',
  creative: 'text-purple-400',
};

// Tier background colors
export const TIER_BG_COLORS: Record<string, string> = {
  deep_sea: 'bg-blue-500/20 border-blue-500/50',
  shallow_water: 'bg-cyan-500/20 border-cyan-500/50',
  creative: 'bg-purple-500/20 border-purple-500/50',
};

// Level descriptions
export const LEVEL_DESCRIPTIONS: Record<number, string> = {
  1: 'Standard',
  2: 'Challenging',
  3: 'Intense',
};

// Motivational quotes for the welcome screen
export const MOTIVATIONAL_QUOTES = [
  "You are the architect of your own empire.",
  "Every hour invested is a brick in your legacy.",
  "The work you do today shapes the life you live tomorrow.",
  "Discipline is choosing between what you want now and what you want most.",
  "Your future self is watching you right now through memories.",
  "The pain of discipline weighs ounces. The pain of regret weighs tons.",
  "What you do today matters. What you do every day matters.",
  "Success is the sum of small efforts, repeated day in and day out.",
  "The secret of getting ahead is getting started.",
  "Don't watch the clock; do what it does. Keep going.",
];

// Light trigger prompts
export const LIGHT_TRIGGERS = [
  "This is for your family's future.",
  "You are building something that will outlast you.",
  "Every task completed is proof of your capability.",
  "This is your empire. Build it.",
  "Your legacy is being written right now.",
];
