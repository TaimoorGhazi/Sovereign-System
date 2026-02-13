'use client';

import { useState, useMemo } from 'react';
import { useSovereignStore } from '@/store/sovereign-store';
import { SPCounter, TaskCard, AddTaskModal, ModeSelector, ModeBadge, TaskDetailModal } from '@/components';
import { MODE_CONFIGS } from '@/lib/constants';
import { calculateTotalExpectedSP } from '@/lib/utils';
import { TaskTier, TaskLevel, Task } from '@/types';
import {
  Plus,
  Zap,
  Target,
  ArrowLeft,
  ChevronRight,
  AlertTriangle,
  CheckCircle,
  Swords,
  Filter
} from 'lucide-react';

export function PrepScreen() {
  const {
    userStats,
    currentMode,
    setCurrentMode,
    addTask,
    updateTask,
    deleteTask,
    moveToArena,
    removeFromArena,
    getArenaTasks,
    getBacklogTasks,
    setAppState,
  } = useSovereignStore();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [showModeSelector, setShowModeSelector] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [tierFilter, setTierFilter] = useState<TaskTier | 'all'>('all');
  const [levelFilter, setLevelFilter] = useState<TaskLevel | 'all'>('all');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const hasActiveFilters = tierFilter !== 'all' || levelFilter !== 'all';

  const arenaTasks = getArenaTasks();
  const backlogTasks = getBacklogTasks();

  // Filter and sort backlog tasks
  const filteredBacklogTasks = useMemo(() => {
    let filtered = backlogTasks.filter((task) => {
      const matchesTier = tierFilter === 'all' || task.tier === tierFilter;
      const matchesLevel = levelFilter === 'all' || task.level === levelFilter;
      return matchesTier && matchesLevel;
    });

    // Sort by due date: tasks with due dates first, sorted by urgency
    filtered.sort((a, b) => {
      // Tasks without due dates go to the bottom
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;

      // Sort by due date (earlier dates first)
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    });

    return filtered;
  }, [backlogTasks, tierFilter, levelFilter]);

  const expectedSP = calculateTotalExpectedSP(arenaTasks);
  const dailyQuota = MODE_CONFIGS[currentMode].dailyQuota;
  const meetsQuota = expectedSP >= dailyQuota;
  const canStart = arenaTasks.length > 0;

  const handleStartSession = () => {
    if (arenaTasks.length === 0) return;
    setAppState('ignition');
  };

  const handleBack = () => {
    setAppState('idle');
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* Header */}
      <header className="flex-shrink-0 flex items-center justify-between p-6 border-b border-zinc-800">
        <div className="flex items-center gap-4">
          <button
            onClick={handleBack}
            className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-white">Prepare Your Arena</h1>
            <p className="text-xs text-zinc-500">Select up to 3 tasks for your session</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <SPCounter amount={userStats.spBankBalance} />
          <button
            onClick={() => setShowModeSelector(!showModeSelector)}
            className="flex items-center gap-2"
          >
            <ModeBadge mode={currentMode} />
            <ChevronRight size={16} className={`text-zinc-500 transition-transform ${showModeSelector ? 'rotate-90' : ''}`} />
          </button>
        </div>
      </header>

      {/* Mode Selector Dropdown */}
      {showModeSelector && (
        <div className="flex-shrink-0 p-6 border-b border-zinc-800 bg-zinc-900/50">
          <h3 className="text-sm font-medium text-zinc-400 mb-4">Select Difficulty Mode</h3>
          <ModeSelector currentMode={currentMode} onModeChange={(mode) => {
            setCurrentMode(mode);
            setShowModeSelector(false);
          }} />
        </div>
      )}

      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Backlog Section */}
        <div className="flex-1 flex flex-col border-r border-zinc-800 min-h-0 overflow-hidden">
          {/* Backlog Header - Fixed */}
          <div className="flex-shrink-0 flex items-center justify-between p-6 pb-4">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-semibold text-white">Backlog</h2>
              <span className="text-sm text-zinc-500">
                {hasActiveFilters ? `${filteredBacklogTasks.length}/${backlogTasks.length}` : `(${backlogTasks.length})`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                  showFilters || hasActiveFilters
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-400'
                }`}
                title="Toggle filters"
              >
                <Filter size={18} className={showFilters || hasActiveFilters ? 'text-white' : 'text-zinc-400'} />
                <span className="text-sm font-medium">Filter</span>
              </button>
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="btn-secondary flex items-center gap-2"
              >
                <Plus size={18} />
                Add Task
              </button>
            </div>
          </div>

          {/* Filter Bar - Fixed */}
          {showFilters && (
          <div className="flex-shrink-0 flex items-center gap-3 px-6 pb-4 flex-wrap">
            <div className="flex items-center gap-1 text-zinc-400">
              <span className="text-sm font-medium">Filter:</span>
            </div>
            
            {/* Tier Filters */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => setTierFilter('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  tierFilter === 'all'
                    ? 'bg-zinc-700 text-white'
                    : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-300'
                }`}
              >
                All Tiers
              </button>
              <button
                onClick={() => setTierFilter('deep_sea')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  tierFilter === 'deep_sea'
                    ? 'bg-blue-600 text-white'
                    : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-300'
                }`}
              >
                Deep Sea
              </button>
              <button
                onClick={() => setTierFilter('shallow_water')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  tierFilter === 'shallow_water'
                    ? 'bg-cyan-600 text-white'
                    : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-300'
                }`}
              >
                Shallow Water
              </button>
              <button
                onClick={() => setTierFilter('creative')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  tierFilter === 'creative'
                    ? 'bg-purple-600 text-white'
                    : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-300'
                }`}
              >
                Creative
              </button>
            </div>

            <div className="w-px h-6 bg-zinc-700" />

            {/* Level Filters */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => setLevelFilter('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  levelFilter === 'all'
                    ? 'bg-zinc-700 text-white'
                    : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-300'
                }`}
              >
                All Levels
              </button>
              <button
                onClick={() => setLevelFilter(1)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  levelFilter === 1
                    ? 'bg-green-600 text-white'
                    : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-300'
                }`}
              >
                L1
              </button>
              <button
                onClick={() => setLevelFilter(2)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  levelFilter === 2
                    ? 'bg-amber-600 text-white'
                    : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-300'
                }`}
              >
                L2
              </button>
              <button
                onClick={() => setLevelFilter(3)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  levelFilter === 3
                    ? 'bg-red-600 text-white'
                    : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-300'
                }`}
              >
                L3
              </button>
            </div>
          </div>
          )}

          {/* Scrollable Task List */}
          <div className="flex-1 overflow-y-auto px-6 pb-6">
          {backlogTasks.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="text-zinc-600" size={32} />
              </div>
              <p className="text-zinc-500 mb-4">No tasks in your backlog</p>
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="btn-primary flex items-center gap-2 mx-auto"
              >
                <Plus size={18} />
                Add Your First Task
              </button>
            </div>
          ) : filteredBacklogTasks.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <Filter className="text-zinc-600" size={32} />
              </div>
              <p className="text-zinc-500 mb-4">No tasks match your filters</p>
              <button
                onClick={() => { setTierFilter('all'); setLevelFilter('all'); }}
                className="btn-secondary flex items-center gap-2 mx-auto"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredBacklogTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onClick={() => setSelectedTask(task)}
                  onMoveToArena={() => moveToArena(task.id)}
                  onDelete={() => deleteTask(task.id)}
                />
              ))}
            </div>
          )}
          </div>
        </div>

        {/* Arena Section - Fixed, no scroll */}
        <div className="w-[400px] bg-zinc-900/30 flex flex-col flex-shrink-0 overflow-hidden">
          <div className="flex items-center gap-2 p-6 pb-4">
            <Swords size={20} className="text-blue-400" />
            <h2 className="text-lg font-semibold text-white">Arena</h2>
            <span className="text-sm text-zinc-500">({arenaTasks.length}/3)</span>
          </div>

          {/* Arena Slots - No scrolling needed, max 3 items */}
          <div className="space-y-3 px-6 flex-1">
            {arenaTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onRemoveFromArena={() => removeFromArena(task.id)}
                isArena
                showActions
              />
            ))}

            {/* Empty Slots */}
            {Array.from({ length: 3 - arenaTasks.length }).map((_, i) => (
              <div
                key={i}
                className="border-2 border-dashed border-zinc-700 rounded-xl p-6 flex items-center justify-center text-zinc-600"
              >
                <p className="text-sm">Empty Slot</p>
              </div>
            ))}
          </div>

          {/* Arena Summary - Fixed at bottom */}
          <div className="flex-shrink-0 p-6 pt-4 border-t border-zinc-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-zinc-400">Expected SP:</span>
              <div className="flex items-center gap-1 text-amber-400 font-bold">
                <Zap size={16} />
                <span>{expectedSP} SP</span>
              </div>
            </div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-zinc-400">Daily Quota:</span>
              <span className="text-zinc-300">{dailyQuota} SP</span>
            </div>

            {/* Quota Status */}
            <div className={`flex items-center gap-2 p-3 rounded-lg mb-4 ${
              meetsQuota
                ? 'bg-green-500/10 border border-green-500/30'
                : 'bg-amber-500/10 border border-amber-500/30'
            }`}>
              {meetsQuota ? (
                <>
                  <CheckCircle size={18} className="text-green-400" />
                  <span className="text-green-400 text-sm">Quota requirements met!</span>
                </>
              ) : (
                <>
                  <AlertTriangle size={18} className="text-amber-400" />
                  <span className="text-amber-400 text-sm">
                    Need {dailyQuota - expectedSP} more SP to meet quota
                  </span>
                </>
              )}
            </div>

            {/* Start Button */}
            <button
              onClick={handleStartSession}
              disabled={!canStart}
              className="w-full ignition-btn py-4 bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-700 disabled:cursor-not-allowed text-white font-bold text-lg rounded-xl transition-all flex items-center justify-center gap-3"
            >
              <Zap size={24} />
              Enter Monk Mode
            </button>
          </div>
        </div>
      </div>

      <AddTaskModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={addTask}
      />

      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          isOpen={!!selectedTask}
          onClose={() => setSelectedTask(null)}
          onUpdateDescription={(taskId, description) => {
            updateTask(taskId, { description });
            setSelectedTask({ ...selectedTask, description });
          }}
        />
      )}
    </div>
  );
}
