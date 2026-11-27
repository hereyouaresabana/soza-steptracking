import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Sparkles, Flower2, Heart, Check } from 'lucide-react';
import { DayHistory } from '../types';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: DayHistory[];
  onUpdateDaySteps?: (dateStr: string, newSteps: number) => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  isOpen,
  onClose,
  history,
  onUpdateDaySteps,
}) => {
  if (!isOpen) return null;

  // Calculate average steps of past days
  const totalSteps = history.reduce((acc, curr) => acc + curr.steps, 0);
  const avgSteps = history.length > 0 ? Math.round(totalSteps / history.length) : 0;
  const daysGoalMet = history.filter((d) => d.reachedGoal).length;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#7a1f3d]/25 backdrop-blur-[2px]">
        {/* Backdrop click */}
        <div
          className="absolute inset-0"
          onClick={onClose}
          aria-label="close modal"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ y: 60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 60, opacity: 0 }}
          transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          className="relative w-full max-w-md bg-[#fdf6f3] rounded-t-[28px] sm:rounded-[24px] p-5 sm:p-6 shadow-xl max-h-[88vh] flex flex-col z-10"
        >
          {/* Top handle bar */}
          <div className="w-12 h-1 bg-[#f6dbe3] rounded-full mx-auto mb-3 sm:hidden" />

          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-[#f6dbe3]/80">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#fbe6ec] flex items-center justify-center text-[#97294f]">
                <Flower2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-serif-display text-xl font-medium text-[#7a1f3d] leading-none">
                  datewise history
                </h3>
                <p className="text-xs text-[#b06b83] font-normal mt-1">
                  your daily walks and gentle milestones
                </p>
              </div>
            </div>

            <button
              id="close-history-btn"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-[#fbe6ec] flex items-center justify-center text-[#97294f] hover:bg-[#f6dbe3] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Mini Summary Banner */}
          <div className="my-3.5 p-3 rounded-[18px] bg-[#fbe6ec] flex items-center justify-between text-xs text-[#7a1f3d]">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#97294f]" />
              <span>
                <strong>{avgSteps.toLocaleString()}</strong> daily average
              </span>
            </div>
            <div className="flex items-center gap-1.5 bg-[#fdf6f3] px-2.5 py-1 rounded-full text-[11px] text-[#97294f] font-normal">
              <Heart className="w-3 h-3 fill-[#97294f]/20" />
              <span>{daysGoalMet} of {history.length} goals hit</span>
            </div>
          </div>

          {/* Scrollable list of days */}
          <div className="overflow-y-auto space-y-2.5 pr-1 flex-1 pb-2">
            {history.map((day) => {
              const percent = Math.min(Math.round((day.steps / day.goal) * 100), 100);

              return (
                <div
                  key={day.date}
                  id={`history-item-${day.date}`}
                  className="bg-[#fbe6ec] rounded-[18px] p-3.5 flex flex-col gap-2 transition-transform hover:scale-[1.01]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-baseline gap-2">
                      <span className="text-sm font-medium text-[#7a1f3d] capitalize">
                        {day.dayName}
                      </span>
                      <span className="text-xs text-[#b06b83]">
                        {day.shortDate}
                      </span>
                    </div>

                    {day.reachedGoal ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#fdf6f3] text-[11px] text-[#97294f] font-normal">
                        <Check className="w-3 h-3 text-[#97294f]" />
                        goal reached 🌸
                      </span>
                    ) : (
                      <span className="text-[11px] text-[#b06b83]">
                        {percent}% completed
                      </span>
                    )}
                  </div>

                  <div className="flex items-end justify-between mt-0.5">
                    <div>
                      <div className="font-serif-display text-xl font-medium text-[#7a1f3d] tracking-tight leading-none">
                        {day.steps.toLocaleString()}
                        <span className="text-xs font-normal text-[#b06b83] ml-1.5 font-sans">
                          steps
                        </span>
                      </div>
                      <div className="text-xs text-[#b06b83] font-normal mt-1">
                        {day.distanceKm} km • {day.caloriesKcal} kcal
                      </div>
                    </div>

                    {/* Mini progress bar */}
                    <div className="w-24 bg-[#f6dbe3] h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-[#97294f] h-full rounded-full transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom dismiss button */}
          <div className="pt-3 border-t border-[#f6dbe3]/60 mt-1">
            <button
              id="history-done-btn"
              onClick={onClose}
              className="w-full py-2.5 rounded-full bg-[#97294f] text-[#fdf6f3] text-sm font-normal tracking-wide hover:opacity-95 active:scale-[0.99] transition-all"
            >
              back to today
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
