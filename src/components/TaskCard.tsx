'use client';

import { Task } from '@/types';
import { TIER_NAMES, TIER_BG_COLORS, LEVEL_DESCRIPTIONS } from '@/lib/constants';
import { calculateExpectedSP, formatHours } from '@/lib/utils';
import { Clock, Zap, ArrowRight, Trash2, X, Calendar } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  onMoveToArena?: () => void;
  onRemoveFromArena?: () => void;
  onDelete?: () => void;
  onStart?: () => void;
  onClick?: () => void;
  showActions?: boolean;
  isArena?: boolean;
}

export function TaskCard({
  task,
  onMoveToArena,
  onRemoveFromArena,
  onDelete,
  onStart,
  onClick,
  showActions = true,
  isArena = false,
}: TaskCardProps) {
  const expectedSP = calculateExpectedSP(task.tier, task.level, task.estimatedTime);
  const tierBgClass = TIER_BG_COLORS[task.tier] || '';

  // Calculate due date urgency
  const getDueDateInfo = () => {
    if (!task.dueDate) return null;

    const now = new Date();
    const due = new Date(task.dueDate);
    const daysUntilDue = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    let urgencyColor = 'text-zinc-400';
    let urgencyBg = 'bg-zinc-800';

    if (daysUntilDue < 0) {
      urgencyColor = 'text-red-400';
      urgencyBg = 'bg-red-500/10';
    } else if (daysUntilDue === 0) {
      urgencyColor = 'text-orange-400';
      urgencyBg = 'bg-orange-500/10';
    } else if (daysUntilDue <= 3) {
      urgencyColor = 'text-yellow-400';
      urgencyBg = 'bg-yellow-500/10';
    } else if (daysUntilDue <= 7) {
      urgencyColor = 'text-blue-400';
      urgencyBg = 'bg-blue-500/10';
    }

    return {
      daysUntilDue,
      urgencyColor,
      urgencyBg,
      formattedDate: due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    };
  };

  const dueDateInfo = getDueDateInfo();

  return (
    <div
      className={`card card-hover group ${isArena ? 'border-blue-500/50' : ''} ${onClick ? 'cursor-pointer' : ''}`}
      onClick={onClick}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-white truncate">{task.title}</h3>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <span className={`px-2 py-0.5 rounded text-xs font-medium ${tierBgClass}`}>
              {TIER_NAMES[task.tier]}
            </span>
            <span className="px-2 py-0.5 rounded text-xs font-medium bg-zinc-700 text-zinc-300">
              Level {task.level} - {LEVEL_DESCRIPTIONS[task.level]}
            </span>
            {dueDateInfo && (
              <span className={`px-2 py-0.5 rounded text-xs font-medium flex items-center gap-1 ${dueDateInfo.urgencyBg} ${dueDateInfo.urgencyColor}`}>
                <Calendar size={12} />
                {dueDateInfo.formattedDate}
                {dueDateInfo.daysUntilDue < 0 && ' (Overdue)'}
                {dueDateInfo.daysUntilDue === 0 && ' (Today)'}
                {dueDateInfo.daysUntilDue === 1 && ' (Tomorrow)'}
              </span>
            )}
          </div>
        </div>

        {showActions && (
          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
            {isArena ? (
              <button
                onClick={onRemoveFromArena}
                className="p-2 text-zinc-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                title="Remove from Arena"
              >
                <X size={18} />
              </button>
            ) : (
              <>
                <button
                  onClick={onMoveToArena}
                  className="p-2 text-zinc-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                  title="Move to Arena"
                >
                  <ArrowRight size={18} />
                </button>
                <button
                  onClick={onDelete}
                  className="p-2 text-zinc-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                  title="Delete task"
                >
                  <Trash2 size={18} />
                </button>
              </>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-4 mt-4 text-sm text-zinc-400">
        <div className="flex items-center gap-1">
          <Clock size={14} />
          <span>{formatHours(task.estimatedTime)}</span>
        </div>
        <div className="flex items-center gap-1 text-amber-400">
          <Zap size={14} />
          <span>{expectedSP} SP</span>
        </div>
      </div>

      {isArena && onStart && (
        <button
          onClick={onStart}
          className="mt-4 w-full btn-primary flex items-center justify-center gap-2"
        >
          <Zap size={18} />
          Start Task
        </button>
      )}
    </div>
  );
}
