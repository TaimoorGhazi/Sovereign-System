'use client';

import { useState } from 'react';
import { Task } from '@/types';
import { TIER_NAMES, TIER_BG_COLORS, LEVEL_DESCRIPTIONS } from '@/lib/constants';
import { calculateExpectedSP, formatHours } from '@/lib/utils';
import { X, Clock, Zap, Calendar, Edit2, Save } from 'lucide-react';

interface TaskDetailModalProps {
  task: Task;
  isOpen: boolean;
  onClose: () => void;
  onUpdateDescription: (taskId: string, description: string) => void;
}

export function TaskDetailModal({ task, isOpen, onClose, onUpdateDescription }: TaskDetailModalProps) {
  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [editedDescription, setEditedDescription] = useState(task.description || '');

  if (!isOpen) return null;

  const expectedSP = calculateExpectedSP(task.tier, task.level, task.estimatedTime);
  const tierBgClass = TIER_BG_COLORS[task.tier] || '';

  const handleSaveDescription = () => {
    onUpdateDescription(task.id, editedDescription);
    setIsEditingDescription(false);
  };

  const handleClose = () => {
    setIsEditingDescription(false);
    setEditedDescription(task.description || '');
    onClose();
  };

  const getDueDateInfo = () => {
    if (!task.dueDate) return null;

    const now = new Date();
    const due = new Date(task.dueDate);
    const daysUntilDue = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    let urgencyText = '';
    let urgencyColor = 'text-zinc-400';

    if (daysUntilDue < 0) {
      urgencyText = `${Math.abs(daysUntilDue)} day(s) overdue`;
      urgencyColor = 'text-red-400';
    } else if (daysUntilDue === 0) {
      urgencyText = 'Due today';
      urgencyColor = 'text-orange-400';
    } else if (daysUntilDue === 1) {
      urgencyText = 'Due tomorrow';
      urgencyColor = 'text-yellow-400';
    } else if (daysUntilDue <= 7) {
      urgencyText = `Due in ${daysUntilDue} days`;
      urgencyColor = 'text-blue-400';
    } else {
      urgencyText = `Due in ${daysUntilDue} days`;
      urgencyColor = 'text-zinc-400';
    }

    return {
      formattedDate: due.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
      urgencyText,
      urgencyColor
    };
  };

  const dueDateInfo = getDueDateInfo();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={handleClose} />
      <div className="relative bg-zinc-900 border border-zinc-700 rounded-2xl p-6 w-full max-w-2xl mx-4 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between mb-6">
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-white mb-3">{task.title}</h2>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-3 py-1 rounded text-sm font-medium ${tierBgClass}`}>
                {TIER_NAMES[task.tier]}
              </span>
              <span className="px-3 py-1 rounded text-sm font-medium bg-zinc-700 text-zinc-300">
                Level {task.level} - {LEVEL_DESCRIPTIONS[task.level]}
              </span>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Task Metrics */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-zinc-800 rounded-lg p-4">
            <div className="flex items-center gap-2 text-zinc-400 mb-1">
              <Clock size={16} />
              <span className="text-sm">Estimated Time</span>
            </div>
            <p className="text-xl font-bold text-white">{formatHours(task.estimatedTime)}</p>
          </div>
          <div className="bg-zinc-800 rounded-lg p-4">
            <div className="flex items-center gap-2 text-amber-400 mb-1">
              <Zap size={16} />
              <span className="text-sm">Expected SP</span>
            </div>
            <p className="text-xl font-bold text-amber-400">{expectedSP} SP</p>
          </div>
        </div>

        {/* Due Date */}
        {dueDateInfo && (
          <div className="mb-6">
            <div className="flex items-center gap-2 text-zinc-400 mb-2">
              <Calendar size={18} />
              <h3 className="text-sm font-medium">Due Date</h3>
            </div>
            <div className="bg-zinc-800 rounded-lg p-4">
              <p className="text-white font-medium mb-1">{dueDateInfo.formattedDate}</p>
              <p className={`text-sm font-medium ${dueDateInfo.urgencyColor}`}>
                {dueDateInfo.urgencyText}
              </p>
            </div>
          </div>
        )}

        {/* Description */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-zinc-400">Description</h3>
            {!isEditingDescription && (
              <button
                onClick={() => setIsEditingDescription(true)}
                className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors"
              >
                <Edit2 size={14} />
                Edit
              </button>
            )}
          </div>
          {isEditingDescription ? (
            <div>
              <textarea
                value={editedDescription}
                onChange={(e) => setEditedDescription(e.target.value)}
                placeholder="Add task description or progress notes..."
                className="input w-full min-h-[120px] resize-none mb-3"
                rows={5}
                autoFocus
              />
              <div className="flex items-center gap-2">
                <button
                  onClick={handleSaveDescription}
                  className="btn-primary flex items-center gap-2"
                >
                  <Save size={16} />
                  Save
                </button>
                <button
                  onClick={() => {
                    setIsEditingDescription(false);
                    setEditedDescription(task.description || '');
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-zinc-800 rounded-lg p-4">
              {task.description ? (
                <p className="text-zinc-300 whitespace-pre-wrap">{task.description}</p>
              ) : (
                <p className="text-zinc-500 italic">No description added yet</p>
              )}
            </div>
          )}
        </div>

        {/* Created Date */}
        <div className="text-xs text-zinc-500">
          Created on {new Date(task.createdAt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })}
        </div>
      </div>
    </div>
  );
}
