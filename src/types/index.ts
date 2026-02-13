// Task Tiers
export type TaskTier = 'deep_sea' | 'shallow_water' | 'creative';

// Task Levels
export type TaskLevel = 1 | 2 | 3;

// Task Status
export type TaskStatus = 'backlog' | 'arena' | 'in_progress' | 'completed';

// Operating Modes
export type OperatingMode = 'easy' | 'medium' | 'hard' | 'extreme';

// App States
export type AppState = 'idle' | 'prep' | 'set' | 'ignition' | 'monk_mode' | 'audit' | 'settlement';

// Task Interface
export interface Task {
  id: string;
  title: string;
  description?: string; // Optional task description
  tier: TaskTier;
  level: TaskLevel;
  estimatedTime: number; // in hours
  actualTime: number; // in hours
  status: TaskStatus;
  dueDate?: Date; // Optional due date
  powUrl?: string;
  powSummary?: string;
  powFilePath?: string;
  spEarned: number;
  createdAt: Date;
  completedAt?: Date;
}

// Session Interface
export interface Session {
  id: string;
  date: Date;
  mode: OperatingMode;
  dailyQuota: number;
  totalSpEarned: number;
  quotaMet: boolean;
  penaltyApplied: number;
}

// Timer State Interface
export interface TimerState {
  taskId: string | null;
  startedAt: Date | null;
  pausedAt: Date | null;
  totalPausedSeconds: number;
  isActive: boolean;
  isPaused: boolean;
  isDivineHelp: boolean;
}

// Leisure Purchase Interface
export interface LeisurePurchase {
  id: string;
  spSpent: number;
  minutesPurchased: number;
  purchasedAt: Date;
  expiresAt: Date;
}

// User Stats Interface
export interface UserStats {
  spBankBalance: number;
  totalHoursStudied: number;
  totalTasksCompleted: number;
  currentStreak: number;
  preferredMode: OperatingMode;
}

// SP Rates Configuration
export interface SPRates {
  deep_sea: {
    1: { hourly: number; completion: number };
    2: { hourly: number; completion: number };
    3: { hourly: number; completion: number };
  };
  shallow_water: {
    1: { hourly: number; completion: number };
    2: { hourly: number; completion: number };
    3: { hourly: number; completion: number };
  };
  creative: {
    1: { hourly: number; completion: number };
    2: { hourly: number; completion: number };
    3: { hourly: number; completion: number };
  };
}

// Mode Configuration
export interface ModeConfig {
  leisureCostPerHour: number;
  dailyQuota: number;
  exchangeRatio: string;
}

// Mode Configurations Map
export interface ModeConfigs {
  easy: ModeConfig;
  medium: ModeConfig;
  hard: ModeConfig;
  extreme: ModeConfig;
}
