import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import {
  Task,
  TaskTier,
  TaskLevel,
  TaskStatus,
  OperatingMode,
  AppState,
  TimerState,
  UserStats,
  Session,
  LeisurePurchase,
} from '@/types';
import { MODE_CONFIGS } from '@/lib/constants';
import { calculateSPEarned, secondsToHours, calculateQuotaPenalty, hoursToSeconds } from '@/lib/utils';

interface SovereignStore {
  // App State
  appState: AppState;
  setAppState: (state: AppState) => void;
  isHydrated: boolean;
  setIsHydrated: (hydrated: boolean) => void;

  // User Stats
  userStats: UserStats;
  updateSPBalance: (amount: number) => void;
  addHoursStudied: (hours: number) => void;
  incrementTasksCompleted: () => void;
  setPreferredMode: (mode: OperatingMode) => void;

  // Current Mode
  currentMode: OperatingMode;
  setCurrentMode: (mode: OperatingMode) => void;

  // Tasks
  tasks: Task[];
  addTask: (title: string, tier: TaskTier, level: TaskLevel, estimatedTime: number, description?: string, dueDate?: Date) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  moveToArena: (id: string) => void;
  removeFromArena: (id: string) => void;
  startTask: (id: string) => void;
  switchTask: (id: string) => void;
  completeTask: (id: string, powUrl: string, powSummary: string) => void;

  // Arena
  arenaTasks: Task[];
  getArenaTasks: () => Task[];
  getBacklogTasks: () => Task[];
  clearArena: () => void;

  // Timer State
  timerState: TimerState;
  activeTaskId: string | null;
  elapsedSeconds: number;
  startTimer: (taskId: string) => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  stopTimer: () => void;
  updateElapsedSeconds: (seconds: number) => void;
  toggleDivineHelp: () => void;

  // Current Session
  currentSession: Session | null;
  startSession: () => void;
  endSession: () => void;
  endSessionWithoutPenalty: () => void;

  // Leisure
  leisurePurchases: LeisurePurchase[];
  purchaseLeisure: (minutes: number) => boolean;
  getActiveLeisure: () => LeisurePurchase | null;

  // History
  completedSessions: Session[];

  // Reset
  resetDaily: () => void;
}

const initialUserStats: UserStats = {
  spBankBalance: 0,
  totalHoursStudied: 0,
  totalTasksCompleted: 0,
  currentStreak: 0,
  preferredMode: 'medium',
};

const initialTimerState: TimerState = {
  taskId: null,
  startedAt: null,
  pausedAt: null,
  totalPausedSeconds: 0,
  isActive: false,
  isPaused: false,
  isDivineHelp: false,
};

export const useSovereignStore = create<SovereignStore>()(
  persist(
    (set, get) => ({
      // App State
      appState: 'idle',
      setAppState: (state) => set({ appState: state }),
      isHydrated: false,
      setIsHydrated: (hydrated) => set({ isHydrated: hydrated }),

      // User Stats
      userStats: initialUserStats,
      updateSPBalance: (amount) =>
        set((state) => ({
          userStats: {
            ...state.userStats,
            spBankBalance: Math.max(0, state.userStats.spBankBalance + amount),
          },
        })),
      addHoursStudied: (hours) =>
        set((state) => ({
          userStats: {
            ...state.userStats,
            totalHoursStudied: state.userStats.totalHoursStudied + hours,
          },
        })),
      incrementTasksCompleted: () =>
        set((state) => ({
          userStats: {
            ...state.userStats,
            totalTasksCompleted: state.userStats.totalTasksCompleted + 1,
          },
        })),
      setPreferredMode: (mode) =>
        set((state) => ({
          userStats: { ...state.userStats, preferredMode: mode },
        })),

      // Current Mode
      currentMode: 'medium',
      setCurrentMode: (mode) => set({ currentMode: mode }),

      // Tasks
      tasks: [],
      addTask: (title, tier, level, estimatedTime, description, dueDate) =>
        set((state) => ({
          tasks: [
            ...state.tasks,
            {
              id: uuidv4(),
              title,
              description,
              tier,
              level,
              estimatedTime,
              actualTime: 0,
              status: 'backlog' as TaskStatus,
              dueDate,
              spEarned: 0,
              createdAt: new Date(),
            },
          ],
        })),
      updateTask: (id, updates) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, ...updates } : task
          ),
        })),
      deleteTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id),
        })),
      moveToArena: (id) => {
        const state = get();
        const arenaTasks = state.tasks.filter((t) => t.status === 'arena');
        if (arenaTasks.length >= 3) return; // Max 3 tasks in arena
        set({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, status: 'arena' as TaskStatus } : task
          ),
        });
      },
      removeFromArena: (id) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, status: 'backlog' as TaskStatus } : task
          ),
        })),
      startTask: (id) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, status: 'in_progress' as TaskStatus } : task
          ),
          activeTaskId: id,
        })),
      switchTask: (id) => {
        const state = get();
        if (!state.activeTaskId || state.activeTaskId === id) return;
        const activeTask = state.tasks.find((t) => t.id === state.activeTaskId);
        const nextTask = state.tasks.find((t) => t.id === id);
        if (!activeTask || !nextTask) return;

        const activeActualTime = secondsToHours(state.elapsedSeconds);
        const nextTaskPreviousSeconds = hoursToSeconds(nextTask.actualTime);

        // Adjust start time for the next task to account for its previous progress
        const adjustedStartTime = new Date(Date.now() - (nextTaskPreviousSeconds * 1000));

        set({
          tasks: state.tasks.map((task) => {
            if (task.id === activeTask.id) {
              return { ...task, status: 'arena' as TaskStatus, actualTime: activeActualTime };
            }
            if (task.id === nextTask.id) {
              return { ...task, status: 'in_progress' as TaskStatus };
            }
            return task;
          }),
          activeTaskId: nextTask.id,
          elapsedSeconds: nextTaskPreviousSeconds,
          timerState: {
            taskId: nextTask.id,
            startedAt: adjustedStartTime,
            pausedAt: null,
            totalPausedSeconds: 0,
            isActive: true,
            isPaused: false,
            isDivineHelp: false,
          },
        });
      },
      completeTask: (id, powUrl, powSummary) => {
        const state = get();
        const task = state.tasks.find((t) => t.id === id);
        if (!task) return;

        const actualTime = secondsToHours(state.elapsedSeconds);
        const spEarned = calculateSPEarned(
          task.tier,
          task.level,
          task.estimatedTime,
          actualTime,
          true
        );

        set({
          tasks: state.tasks.map((t) =>
            t.id === id
              ? {
                  ...t,
                  status: 'completed' as TaskStatus,
                  actualTime,
                  spEarned,
                  powUrl,
                  powSummary,
                  completedAt: new Date(),
                }
              : t
          ),
        });

        state.addHoursStudied(actualTime);
        state.incrementTasksCompleted();

        if (state.currentSession) {
          set({
            currentSession: {
              ...state.currentSession,
              totalSpEarned: state.currentSession.totalSpEarned + spEarned,
            },
          });
        }

        state.stopTimer();
      },

      // Arena
      arenaTasks: [],
      getArenaTasks: () => get().tasks.filter((t) => t.status === 'arena' || t.status === 'in_progress'),
      getBacklogTasks: () => get().tasks.filter((t) => t.status === 'backlog'),
      clearArena: () =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.status === 'arena' ? { ...task, status: 'backlog' as TaskStatus } : task
          ),
        })),

      // Timer State
      timerState: initialTimerState,
      activeTaskId: null,
      elapsedSeconds: 0,
      startTimer: (taskId) => {
        const state = get();
        const task = state.tasks.find((t) => t.id === taskId);
        const previousSeconds = task ? hoursToSeconds(task.actualTime) : 0;

        // Adjust start time backwards to account for previous progress
        // This way the timer will show the accumulated time correctly
        const adjustedStartTime = new Date(Date.now() - (previousSeconds * 1000));

        set({
          timerState: {
            taskId,
            startedAt: adjustedStartTime,
            pausedAt: null,
            totalPausedSeconds: 0,
            isActive: true,
            isPaused: false,
            isDivineHelp: false,
          },
          activeTaskId: taskId,
          elapsedSeconds: previousSeconds,
        });
      },
      pauseTimer: () =>
        set((state) => ({
          timerState: {
            ...state.timerState,
            pausedAt: new Date(),
            isPaused: true,
          },
        })),
      resumeTimer: () =>
        set((state) => {
          const pausedDuration = state.timerState.pausedAt
            ? Math.floor((Date.now() - new Date(state.timerState.pausedAt).getTime()) / 1000)
            : 0;
          return {
            timerState: {
              ...state.timerState,
              pausedAt: null,
              isPaused: false,
              totalPausedSeconds: state.timerState.totalPausedSeconds + pausedDuration,
            },
          };
        }),
      stopTimer: () =>
        set({
          timerState: initialTimerState,
          activeTaskId: null,
          elapsedSeconds: 0,
        }),
      updateElapsedSeconds: (seconds) => set({ elapsedSeconds: seconds }),
      toggleDivineHelp: () =>
        set((state) => {
          const isDivineHelp = !state.timerState.isDivineHelp;
          if (isDivineHelp) {
            // Entering divine help - pause timer
            return {
              timerState: {
                ...state.timerState,
                pausedAt: new Date(),
                isPaused: true,
                isDivineHelp: true,
              },
            };
          } else {
            // Exiting divine help - resume timer
            const pausedDuration = state.timerState.pausedAt
              ? Math.floor((Date.now() - new Date(state.timerState.pausedAt).getTime()) / 1000)
              : 0;
            return {
              timerState: {
                ...state.timerState,
                pausedAt: null,
                isPaused: false,
                isDivineHelp: false,
                totalPausedSeconds: state.timerState.totalPausedSeconds + pausedDuration,
              },
            };
          }
        }),

      // Current Session
      currentSession: null,
      startSession: () => {
        const state = get();
        const quota = MODE_CONFIGS[state.currentMode].dailyQuota;
        set({
          currentSession: {
            id: uuidv4(),
            date: new Date(),
            mode: state.currentMode,
            dailyQuota: quota,
            totalSpEarned: 0,
            quotaMet: false,
            penaltyApplied: 0,
          },
          appState: 'prep',
        });
      },
      endSession: () => {
        const state = get();
        if (!state.currentSession) return;

        const penalty = calculateQuotaPenalty(
          state.currentSession.totalSpEarned,
          state.currentSession.dailyQuota
        );

        const finalSession: Session = {
          ...state.currentSession,
          quotaMet: penalty === 0,
          penaltyApplied: penalty,
        };

        if (penalty > 0) {
          state.updateSPBalance(-penalty);
        } else {
          state.updateSPBalance(state.currentSession.totalSpEarned);
        }

        set({
          completedSessions: [...state.completedSessions, finalSession],
          currentSession: null,
          appState: 'idle',
        });
      },
      endSessionWithoutPenalty: () => {
        const state = get();
        if (!state.currentSession) return;

        const quotaMet = state.currentSession.totalSpEarned >= state.currentSession.dailyQuota;
        const finalSession: Session = {
          ...state.currentSession,
          quotaMet,
          penaltyApplied: 0,
        };

        if (state.currentSession.totalSpEarned > 0) {
          state.updateSPBalance(state.currentSession.totalSpEarned);
        }

        set({
          completedSessions: [...state.completedSessions, finalSession],
          currentSession: null,
          appState: 'idle',
        });
      },

      // Leisure
      leisurePurchases: [],
      purchaseLeisure: (minutes) => {
        const state = get();
        const costPerHour = MODE_CONFIGS[state.currentMode].leisureCostPerHour;
        const cost = Math.round((minutes / 60) * costPerHour);

        if (state.userStats.spBankBalance < cost) return false;

        state.updateSPBalance(-cost);
        set({
          leisurePurchases: [
            ...state.leisurePurchases,
            {
              id: uuidv4(),
              spSpent: cost,
              minutesPurchased: minutes,
              purchasedAt: new Date(),
              expiresAt: new Date(Date.now() + minutes * 60 * 1000),
            },
          ],
        });
        return true;
      },
      getActiveLeisure: () => {
        const state = get();
        const now = new Date();
        return (
          state.leisurePurchases.find(
            (p) => new Date(p.expiresAt) > now
          ) || null
        );
      },

      // History
      completedSessions: [],

      // Reset
      resetDaily: () =>
        set((state) => ({
          tasks: state.tasks.filter((t) => t.status !== 'completed'),
          currentSession: null,
          appState: 'idle',
        })),
    }),
    {
      name: 'sovereign-system-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        userStats: state.userStats,
        tasks: state.tasks,
        currentMode: state.currentMode,
        completedSessions: state.completedSessions,
        leisurePurchases: state.leisurePurchases,
        currentSession: state.currentSession,
        timerState: state.timerState,
        elapsedSeconds: state.elapsedSeconds,
        activeTaskId: state.activeTaskId,
        appState: state.appState,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setIsHydrated(true);
      },
    }
  )
);
