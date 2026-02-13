import { Task, TaskTier, TaskLevel, OperatingMode } from '@/types';
import { SP_RATES, MODE_CONFIGS, EFFICIENCY_THRESHOLD } from './constants';

/**
 * Calculate SP earned for a task based on time worked
 * Applies efficiency penalty if actual time exceeds 1.5x estimated time
 */
export function calculateSPEarned(
  tier: TaskTier,
  level: TaskLevel,
  estimatedTime: number,
  actualTime: number,
  isCompleted: boolean
): number {
  const rates = SP_RATES[tier][level];

  // Check if efficiency penalty applies
  const efficiencyThreshold = estimatedTime * EFFICIENCY_THRESHOLD;
  const isOverTime = actualTime > efficiencyThreshold;

  let hourlyEarnings = 0;

  if (isOverTime) {
    // Hourly rate drops to 0 after threshold
    hourlyEarnings = rates.hourly * efficiencyThreshold;
  } else {
    hourlyEarnings = rates.hourly * actualTime;
  }

  // Completion bonus only if task is completed
  const completionBonus = isCompleted ? rates.completion : 0;

  return Math.round(hourlyEarnings + completionBonus);
}

/**
 * Calculate expected SP for a task at full efficiency
 */
export function calculateExpectedSP(
  tier: TaskTier,
  level: TaskLevel,
  estimatedTime: number
): number {
  const rates = SP_RATES[tier][level];
  return Math.round(rates.hourly * estimatedTime + rates.completion);
}

/**
 * Get daily quota for a mode
 */
export function getDailyQuota(mode: OperatingMode): number {
  return MODE_CONFIGS[mode].dailyQuota;
}

/**
 * Get leisure cost per hour for a mode
 */
export function getLeisureCost(mode: OperatingMode): number {
  return MODE_CONFIGS[mode].leisureCostPerHour;
}

/**
 * Calculate total expected SP for arena tasks
 */
export function calculateTotalExpectedSP(tasks: Task[]): number {
  return tasks.reduce((total, task) => {
    return total + calculateExpectedSP(task.tier, task.level, task.estimatedTime);
  }, 0);
}

/**
 * Calculate quota penalty (deficit)
 */
export function calculateQuotaPenalty(earnedSP: number, quota: number): number {
  const deficit = quota - earnedSP;
  return deficit > 0 ? deficit : 0;
}

/**
 * Format hours to display string (e.g., "2h 30m")
 */
export function formatHours(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);

  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

/**
 * Format seconds to timer display (e.g., "02:34:15")
 */
export function formatTimer(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

/**
 * Calculate seconds from hours
 */
export function hoursToSeconds(hours: number): number {
  return Math.round(hours * 3600);
}

/**
 * Calculate hours from seconds
 */
export function secondsToHours(seconds: number): number {
  return seconds / 3600;
}

/**
 * Get a random motivational quote
 */
export function getRandomQuote(quotes: string[]): string {
  return quotes[Math.floor(Math.random() * quotes.length)];
}

/**
 * Check if tasks meet daily quota
 */
export function tasksMeetQuota(tasks: Task[], mode: OperatingMode): boolean {
  const expectedSP = calculateTotalExpectedSP(tasks);
  const quota = getDailyQuota(mode);
  return expectedSP >= quota;
}

/**
 * Calculate real-time SP being earned (for ticker)
 */
export function calculateRealTimeSP(
  tier: TaskTier,
  level: TaskLevel,
  estimatedTime: number,
  currentSeconds: number
): number {
  const rates = SP_RATES[tier][level];
  const currentHours = secondsToHours(currentSeconds);
  const efficiencyThreshold = estimatedTime * EFFICIENCY_THRESHOLD;

  if (currentHours > efficiencyThreshold) {
    // Capped at threshold
    return Math.round(rates.hourly * efficiencyThreshold);
  }

  return Math.round(rates.hourly * currentHours);
}
