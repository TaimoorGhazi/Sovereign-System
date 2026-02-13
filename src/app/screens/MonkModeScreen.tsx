'use client';

import { useState, useEffect, useRef } from 'react';
import { useSovereignStore } from '@/store/sovereign-store';
import { Timer, SPCounter, POWModal } from '@/components';
import { TIER_NAMES } from '@/lib/constants';
import { calculateRealTimeSP, hoursToSeconds, formatHours, secondsToHours } from '@/lib/utils';
import { Task } from '@/types';
import {
  BookOpen,
  Pause,
  Play,
  CheckCircle,
  ArrowRight,
  AlertTriangle,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface IgnitionScreenProps {
  arenaTasks: Task[];
  onIgnite: (task: Task) => void;
  onBack: () => void;
}

function IgnitionScreen({ arenaTasks, onIgnite, onBack }: IgnitionScreenProps) {
  const [isHolding, setIsHolding] = useState(false);
  const [progress, setProgress] = useState(1); // Start at 100% filled
  const [isAnimating, setIsAnimating] = useState(false);
  const [hasIgnited, setHasIgnited] = useState(false);
  const animationRef = useRef<NodeJS.Timeout | null>(null);
  const holdTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const ignitionTask = arenaTasks[0];

  // Debug logging
  useEffect(() => {
    console.log('=== IGNITION DEBUG ===');
    console.log('arenaTasks:', arenaTasks);
    console.log('ignitionTask:', ignitionTask);
    console.log('isHolding:', isHolding);
    console.log('progress:', progress);
    console.log('isAnimating:', isAnimating);
    console.log('hasIgnited:', hasIgnited);
    console.log('=== END DEBUG ===');
  }, [arenaTasks, ignitionTask, isHolding, progress, isAnimating, hasIgnited]);

  // Handle hold start
  const handlePointerDown = () => {
    console.log('handlePointerDown called');
    console.log('ignitionTask:', ignitionTask);
    console.log('hasIgnited:', hasIgnited);
    console.log('isAnimating:', isAnimating);
    
    if (ignitionTask && !hasIgnited && !isAnimating) {
      console.log('Starting hold process...');
      setIsHolding(true);
      setIsAnimating(true);
      
      // Start animation
      const startTime = Date.now();
      const duration = 3000;
      
      const animate = () => {
        const elapsed = Date.now() - startTime;
        const newProgress = Math.max(0, 1 - (elapsed / duration));
        setProgress(newProgress);
        
        if (newProgress > 0) {
          animationRef.current = setTimeout(animate, 16);
        }
      };
      
      animate();
      
      // Set up ignition timeout
      holdTimeoutRef.current = setTimeout(() => {
        console.log('Hold timeout complete - igniting!');
        setHasIgnited(true);
        setIsHolding(false);
        setIsAnimating(false);
        onIgnite(ignitionTask);
      }, duration);
    } else {
      console.log('NOT starting hold - conditions not met');
    }
  };

  // Handle hold end
  const handlePointerUp = () => {
    console.log('handlePointerUp called');
    console.log('isAnimating:', isAnimating);
    console.log('hasIgnited:', hasIgnited);
    
    if (isAnimating && !hasIgnited) {
      console.log('Cancelling hold...');
      setIsHolding(false);
      setIsAnimating(false);
      setProgress(1); // Reset to 100%
      
      // Clear timeout and animation
      if (holdTimeoutRef.current) {
        clearTimeout(holdTimeoutRef.current);
        holdTimeoutRef.current = null;
      }
      if (animationRef.current) {
        clearTimeout(animationRef.current);
        animationRef.current = null;
      }
    }
  };

  const handlePointerLeave = () => {
    console.log('handlePointerLeave called');
    handlePointerUp(); // Same logic as pointer up
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) clearTimeout(animationRef.current);
      if (holdTimeoutRef.current) clearTimeout(holdTimeoutRef.current);
    };
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a]">
      <div className="text-center max-w-md w-full px-6">
        <div className="mb-6 text-zinc-500 uppercase tracking-[0.3em] text-xs">
          Ignition Protocol
        </div>
        {ignitionTask ? (
          <>
            <h1 className="text-3xl font-bold text-white mb-2">{ignitionTask.title}</h1>
            <p className="text-zinc-500 mb-8">Estimated: {formatHours(ignitionTask.estimatedTime)}</p>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-white mb-2">No Arena Tasks</h1>
            <p className="text-zinc-500 mb-8">Return to Prep to select tasks.</p>
          </>
        )}

        <div className="relative mx-auto mb-6 h-32 w-32">
          <div className="absolute inset-0 rounded-full border border-zinc-700" />
          <div
            className="absolute inset-1 rounded-full border-4 border-blue-500 transition-all"
            style={{ clipPath: `inset(${(1 - progress) * 100}% 0 0 0)` }}
          />
          <div className="absolute inset-0 flex items-center justify-center text-sm text-blue-300 tracking-wider">
            {progress === 1 ? 'INITIATED' : 'IGNITING'}
          </div>
        </div>

        <button
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerLeave}
          disabled={!ignitionTask || hasIgnited}
          className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${
            ignitionTask && !hasIgnited
              ? 'bg-blue-600 hover:bg-blue-500 text-white'
              : 'bg-zinc-700 text-zinc-400 cursor-not-allowed'
          }`}
        >
          {hasIgnited ? 'IGNITED' : 'Hold to Ignite'}
        </button>

        <button
          onClick={onBack}
          className="mt-4 w-full py-3 rounded-xl border border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-500 transition-colors"
        >
          Return to Prep
        </button>
      </div>
    </div>
  );
}

export function MonkModeScreen() {
  const {
    tasks,
    appState,
    activeTaskId,
    timerState,
    elapsedSeconds,
    isHydrated,
    updateElapsedSeconds,
    pauseTimer,
    resumeTimer,
    toggleDivineHelp,
    completeTask,
    getArenaTasks,
    startTask,
    startTimer,
    switchTask,
    setAppState,
  } = useSovereignStore();

  const [showPOWModal, setShowPOWModal] = useState(false);
  const [showCloseConfirmation, setShowCloseConfirmation] = useState(false);

  const activeTask = tasks.find((t) => t.id === activeTaskId);
  const arenaTasks = getArenaTasks();
  const remainingTasks = arenaTasks.filter((t) => t.id !== activeTaskId);

  // Debug logging for task states
  useEffect(() => {
    console.log('=== MONK MODE DEBUG ===');
    console.log('tasks:', tasks.map(t => ({ id: t.id, title: t.title, status: t.status })));
    console.log('activeTaskId:', activeTaskId);
    console.log('activeTask:', activeTask);
    console.log('arenaTasks:', arenaTasks.map(t => ({ id: t.id, title: t.title, status: t.status })));
    console.log('remainingTasks:', remainingTasks.map(t => ({ id: t.id, title: t.title, status: t.status })));
    console.log('appState:', appState);
    console.log('=== END DEBUG ===');
  }, [tasks, activeTaskId, activeTask, arenaTasks, remainingTasks, appState]);

  const handleTick = (seconds: number) => {
    // Only update if the seconds value has actually changed to prevent unnecessary re-renders
    if (seconds !== elapsedSeconds) {
      updateElapsedSeconds(seconds);
    }
  };

  // Calculate real-time SP
  const currentSP = activeTask
    ? calculateRealTimeSP(
        activeTask.tier,
        activeTask.level,
        activeTask.estimatedTime,
        elapsedSeconds
      )
    : 0;

  // Check if over time limit
  const estimatedSeconds = activeTask ? hoursToSeconds(activeTask.estimatedTime) : 0;
  const efficiencyThreshold = estimatedSeconds * 1.5;
  const isOvertime = elapsedSeconds > efficiencyThreshold;
  const isApproachingLimit = elapsedSeconds > estimatedSeconds && !isOvertime;

  const handleDivineHelp = () => {
    toggleDivineHelp();
  };

  const handleComplete = () => {
    setShowPOWModal(true);
  };

  const handlePOWComplete = (powUrl: string, powSummary: string) => {
    if (activeTaskId) {
      completeTask(activeTaskId, powUrl, powSummary);
    }
    setShowPOWModal(false);

    // Check if there are more tasks
    const nextTask = remainingTasks.find((t) => t.id !== activeTaskId);
    if (nextTask) {
      startTask(nextTask.id);
      startTimer(nextTask.id);
    } else {
      // All tasks complete - go to settlement
      setAppState('settlement');
    }
  };

  const handleClose = () => {
    // Show confirmation dialog before closing
    setShowCloseConfirmation(true);
  };

  const confirmClose = () => {
    // Close session - reset task and timer
    const store = useSovereignStore.getState();
    if (activeTaskId) {
      // Mark task as back in arena with actualTime reset to 0
      store.updateTask(activeTaskId, { status: 'arena', actualTime: 0 });
      store.stopTimer();
    }
    store.endSessionWithoutPenalty();
    setShowCloseConfirmation(false);
  };

  const handleSwitchTask = (taskId: string) => {
    if (taskId === activeTaskId) return;
    switchTask(taskId);
  };

  if (appState === 'ignition') {
    return (
      <IgnitionScreen
        arenaTasks={arenaTasks}
        onIgnite={(task) => {
          console.log('IgnitionScreen onIgnite called with task:', task);
          startTask(task.id);
          startTimer(task.id);
          setAppState('monk_mode');
        }}
        onBack={() => setAppState('prep')}
      />
    );
  }

  if (!activeTask) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-zinc-500 mb-4">No active task found</p>
          <button onClick={() => setAppState('prep')} className="btn-primary">
            Return to Prep
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0a]">
      {/* Minimal Header */}
      <header className="p-6 flex items-center justify-between">
        <div className="opacity-50">
          <span className="text-xs text-zinc-500 uppercase tracking-wider">Monk Mode</span>
        </div>
        <SPCounter amount={currentSP} animated />
      </header>

      {/* Main Focus Area */}
      <main className="flex-1 flex flex-col items-center justify-center p-8">
        {/* Task Info */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
              activeTask.tier === 'deep_sea'
                ? 'tier-deep-sea'
                : activeTask.tier === 'shallow_water'
                ? 'tier-shallow-water'
                : 'tier-creative'
            }`}>
              {TIER_NAMES[activeTask.tier]}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-zinc-800 text-zinc-300">
              Level {activeTask.level}
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mt-4">
            {activeTask.title}
          </h1>
          <p className="text-zinc-500 mt-2">
            Estimated: {formatHours(activeTask.estimatedTime)}
          </p>
        </div>

        {/* Timer */}
        <div className="mb-8">
          {isHydrated && (
            <Timer
              isActive={timerState.isActive}
              isPaused={timerState.isPaused}
              onTick={handleTick}
              initialSeconds={elapsedSeconds}
              startTime={timerState.startedAt}
              totalPausedSeconds={timerState.totalPausedSeconds}
            />
          )}
        </div>

        {/* Status Indicator */}
        {isOvertime && (
          <div className="flex items-center gap-2 text-red-400 mb-6 animate-pulse">
            <AlertTriangle size={20} />
            <span>Overtime! Hourly rate reduced to 0</span>
          </div>
        )}
        {isApproachingLimit && !isOvertime && (
          <div className="flex items-center gap-2 text-amber-400 mb-6">
            <AlertTriangle size={20} />
            <span>Approaching time limit</span>
          </div>
        )}

        {/* Control Buttons */}
        <div className="flex items-center gap-4 mb-8">
          {timerState.isPaused ? (
            <button
              onClick={resumeTimer}
              className="p-4 bg-green-600 hover:bg-green-500 text-white rounded-full transition-colors"
              title="Resume"
            >
              <Play size={32} />
            </button>
          ) : (
            <button
              onClick={pauseTimer}
              className="p-4 bg-zinc-700 hover:bg-zinc-600 text-white rounded-full transition-colors"
              title="Pause"
            >
              <Pause size={32} />
            </button>
          )}

          <button
              onClick={handleComplete}
              className="px-8 py-4 bg-green-600 hover:bg-green-500 text-white font-semibold rounded-xl flex items-center gap-2 transition-colors"
            >
              <CheckCircle size={24} />
              Complete Task
            </button>
        </div>

        {/* Secondary Actions */}
        <div className="flex items-center gap-4">
          <button
            onClick={handleDivineHelp}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              timerState.isDivineHelp
                ? 'bg-purple-600 text-white'
                : 'bg-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-700'
            }`}
          >
            {timerState.isDivineHelp ? <VolumeX size={18} /> : <Volume2 size={18} />}
            <BookOpen size={18} />
            <span>{timerState.isDivineHelp ? 'Exit Divine Help' : 'Divine Help'}</span>
          </button>

          <button
            onClick={handleClose}
            className="flex items-center gap-2 px-4 py-2 bg-zinc-800 text-zinc-400 hover:text-amber-400 hover:bg-zinc-700 rounded-lg transition-colors"
          >
            <ArrowRight size={18} />
            <span>Close</span>
          </button>
        </div>

        {remainingTasks.length > 0 && (
          <div className="mt-8 w-full max-w-2xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-zinc-500 uppercase tracking-wider">Switch Task</span>
              <span className="text-xs text-zinc-600">{remainingTasks.length} available</span>
            </div>
            <div className="space-y-3">
              {remainingTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between bg-zinc-900/60 border border-zinc-800 rounded-xl p-4"
                >
                  <div className="min-w-0">
                    <div className="text-white font-medium truncate">{task.title}</div>
                    <div className="flex items-center gap-2 mt-2 text-xs text-zinc-500">
                      <span className={`px-2 py-0.5 rounded-full ${
                        task.tier === 'deep_sea'
                          ? 'tier-deep-sea'
                          : task.tier === 'shallow_water'
                          ? 'tier-shallow-water'
                          : 'tier-creative'
                      }`}>
                        {TIER_NAMES[task.tier]}
                      </span>
                      <span>Level {task.level}</span>
                      <span>Elapsed {formatHours(task.actualTime)}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleSwitchTask(task.id)}
                    className="px-4 py-2 rounded-lg bg-zinc-800 text-zinc-300 hover:bg-blue-600 hover:text-white transition-colors"
                  >
                    Switch
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Close Confirmation Modal */}
      {showCloseConfirmation && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 max-w-md w-full">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="text-amber-400" size={32} />
              <h2 className="text-2xl font-bold text-white">Close Session?</h2>
            </div>
            <p className="text-zinc-400 mb-6">
              If you close now, your progress will be lost and the timer will reset to zero. You'll start from the beginning in your next session.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowCloseConfirmation(false)}
                className="flex-1 px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-medium rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmClose}
                className="flex-1 px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-medium rounded-xl transition-colors"
              >
                Close Session
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POW Modal */}
      {showPOWModal && (
        <POWModal
          isOpen={showPOWModal}
          task={activeTask}
          elapsedSeconds={elapsedSeconds}
          onComplete={handlePOWComplete}
          onCancel={() => setShowPOWModal(false)}
        />
      )}
    </div>
  );
}