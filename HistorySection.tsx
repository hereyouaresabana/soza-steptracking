import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Award,
  Flower2,
  Heart,
  Sparkles,
} from 'lucide-react';
import { DayHistory, StreakRecord, Milestone } from '../types';
import { toTitleCase } from '../utils/stepStorage';

interface HistorySectionProps {
  onBack: () => void;
  history: DayHistory[];
  currentStreak: number;
  bestStreak: number;
  streaksLog: StreakRecord[];
  milestones: Milestone[];
  goal: number;
  onTriggerStreakMilestone?: () => void;
}

export const HistorySection: React.FC<HistorySectionProps> = ({
  onBack,
  history,
  currentStreak,
  bestStreak,
  streaksLog,
  milestones,
  goal,
  onTriggerStreakMilestone,
}) => {
  const [activeTab, setActiveTab] = useState<'trends' | 'daily' | 'badges'>('trends');
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);
  const [trendRange, setTrendRange] = useState<'week' | 'month'>('week');

  const selectedDay = history[selectedDayIndex] || history[0];

  // Trend data
  const trendDays = trendRange === 'week' ? history.slice(0, 7).reverse() : [...history].reverse();
  const maxTrendSteps = Math.max(...trendDays.map((d) => d.steps), goal + 1000);
  const avgTrendSteps = trendDays.length > 0 ? Math.round(trendDays.reduce((a, b) => a + b.steps, 0) / trendDays.length) : 0;
  const totalTrendKm = trendDays.reduce((a, b) => a + b.distanceKm, 0).toFixed(1);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="w-full min-h-screen bg-[#fdf6f3] text-[#7a1f3d] flex flex-col p-4 sm:p-6"
    >
      <div className="w-full max-w-sm mx-auto flex flex-col flex-1 gap-3.5">
        {/* Top Bar */}
        <div className="flex items-center justify-between pb-2 border-b border-[#f6dbe3]/60">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#fbe6ec] text-xs text-[#7a1f3d] hover:bg-[#f6dbe3] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>

          <h2 className="font-serif-display text-base font-medium text-[#7a1f3d]">
            Step History & Patterns
          </h2>
        </div>

        {/* Tab Pills */}
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#fbe6ec] rounded-full text-xs">
          <button
            onClick={() => setActiveTab('trends')}
            className={`py-1.5 rounded-full transition-all text-center ${
              activeTab === 'trends'
                ? 'bg-[#97294f] text-[#fdf6f3]'
                : 'text-[#7a1f3d] hover:bg-[#fdf6f3]/60'
            }`}
          >
            Trends
          </button>
          <button
            onClick={() => setActiveTab('daily')}
            className={`py-1.5 rounded-full transition-all text-center ${
              activeTab === 'daily'
                ? 'bg-[#97294f] text-[#fdf6f3]'
                : 'text-[#7a1f3d] hover:bg-[#fdf6f3]/60'
            }`}
          >
            Daily Breakdown
          </button>
          <button
            onClick={() => setActiveTab('badges')}
            className={`py-1.5 rounded-full transition-all text-center ${
              activeTab === 'badges'
                ? 'bg-[#97294f] text-[#fdf6f3]'
                : 'text-[#7a1f3d] hover:bg-[#fdf6f3]/60'
            }`}
          >
            Streaks & Badges
          </button>
        </div>

        {/* TAB 1: TRENDS VIEW */}
        {activeTab === 'trends' && (
          <div className="flex flex-col gap-3">
            {/* Range Toggle */}
            <div className="flex items-center justify-between px-1">
              <span className="text-xs text-[#b06b83]">
                {trendRange === 'week' ? 'Past 7 Days Pattern' : 'Past 14 Days Pattern'}
              </span>
              <div className="flex gap-1 bg-[#fbe6ec] p-0.5 rounded-full text-[11px]">
                <button
                  onClick={() => setTrendRange('week')}
                  className={`px-3 py-0.5 rounded-full ${
                    trendRange === 'week' ? 'bg-[#97294f] text-[#fdf6f3]' : 'text-[#7a1f3d]'
                  }`}
                >
                  Week
                </button>
                <button
                  onClick={() => setTrendRange('month')}
                  className={`px-3 py-0.5 rounded-full ${
                    trendRange === 'month' ? 'bg-[#97294f] text-[#fdf6f3]' : 'text-[#7a1f3d]'
                  }`}
                >
                  Month
                </button>
              </div>
            </div>

            {trendDays.length === 0 ? (
              <div className="bg-[#fbe6ec] rounded-[22px] p-6 flex flex-col items-center justify-center text-center gap-2">
                <Flower2 className="w-6 h-6 text-[#97294f]" />
                <p className="text-xs font-medium text-[#7a1f3d]">No Past Step Patterns Yet</p>
                <p className="text-[11px] text-[#b06b83] leading-relaxed max-w-[240px]">
                  Daily step averages, weekly patterns, and consistency trends will record locally on this device as you walk.
                </p>
              </div>
            ) : (
              <>
                {/* Trend Graph Card */}
                <div className="bg-[#fbe6ec] rounded-[22px] p-5 flex flex-col">
                  <div className="flex items-baseline justify-between mb-4">
                    <div>
                      <div className="font-serif-display text-3xl font-medium text-[#7a1f3d] tracking-tight">
                        {avgTrendSteps.toLocaleString()}
                      </div>
                      <div className="text-xs text-[#b06b83]">Daily Average Steps</div>
                    </div>

                    <div className="text-right">
                      <div className="text-xs font-medium text-[#97294f]">{totalTrendKm} km</div>
                      <div className="text-[11px] text-[#b06b83]">Total Distance</div>
                    </div>
                  </div>

                  {/* Bar Graph */}
                  <div className="h-44 w-full flex items-end justify-between gap-1.5 pt-4 pb-1 border-b border-[#f6dbe3] relative">
                    {/* Goal dashed reference line */}
                    <div
                      style={{ bottom: `${(goal / maxTrendSteps) * 100}%` }}
                      className="absolute left-0 right-0 border-b border-dashed border-[#97294f]/50 pointer-events-none z-10 flex items-center justify-end"
                    >
                      <span className="text-[9px] bg-[#fbe6ec] text-[#97294f] px-1 -translate-y-2">
                        Goal ({goal >= 1000 ? `${(goal / 1000).toLocaleString()}k` : goal.toLocaleString()})
                      </span>
                    </div>

                    {trendDays.map((d) => {
                      const heightPercent = (d.steps / maxTrendSteps) * 100;
                      const isHit = d.steps >= goal;

                      return (
                        <div
                          key={d.date}
                          className="flex-1 h-full flex flex-col justify-end items-center group cursor-pointer relative"
                        >
                          {/* Tooltip */}
                          <div className="absolute -top-7 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none bg-[#7a1f3d] text-[#fdf6f3] text-[10px] px-1.5 py-0.5 rounded-md whitespace-nowrap z-20">
                            {d.steps.toLocaleString()}
                          </div>

                          <div
                            style={{ height: `${Math.max(heightPercent, 6)}%` }}
                            className={`w-full max-w-[14px] rounded-t-full transition-all duration-300 ${
                              isHit ? 'bg-[#97294f]' : 'bg-[#d889a2]'
                            }`}
                          />
                        </div>
                      );
                    })}
                  </div>

                  {/* Day Labels */}
                  <div className="flex justify-between text-[10px] text-[#b06b83] pt-2 px-1">
                    {trendDays.map((d) => (
                      <span key={d.date}>
                        {toTitleCase(d.dayName.slice(0, 3))}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Consistency Summary */}
                <div className="bg-[#fbe6ec] rounded-[18px] p-4 flex items-center justify-between text-xs text-[#7a1f3d]">
                  <div className="flex items-center gap-2">
                    <Flower2 className="w-4 h-4 text-[#97294f]" />
                    <span>
                      Goal Hit On <strong>{trendDays.filter((d) => d.reachedGoal).length}</strong> Of {trendDays.length} Days
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-[#fdf6f3] text-[#97294f] text-[11px]">
                    {trendDays.length > 0 ? Math.round((trendDays.filter((d) => d.reachedGoal).length / trendDays.length) * 100) : 0}% Consistency
                  </span>
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 2: DAILY BREAKDOWN */}
        {activeTab === 'daily' && (
          <div className="flex flex-col gap-3">
            {history.length === 0 ? (
              <div className="bg-[#fbe6ec] rounded-[22px] p-6 flex flex-col items-center justify-center text-center gap-2">
                <Flower2 className="w-6 h-6 text-[#97294f]" />
                <p className="text-xs font-medium text-[#7a1f3d]">No Past Days Logged Yet</p>
                <p className="text-[11px] text-[#b06b83] leading-relaxed max-w-[240px]">
                  Daily hourly step charts for past dates will appear here after your first completed day.
                </p>
              </div>
            ) : (
              <>
                {/* Day Selector horizontal scroll */}
                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                  {history.map((day, idx) => (
                    <button
                      key={day.date}
                      onClick={() => setSelectedDayIndex(idx)}
                      className={`px-3 py-1.5 rounded-[16px] text-xs whitespace-nowrap transition-all flex flex-col items-center ${
                        selectedDayIndex === idx
                          ? 'bg-[#97294f] text-[#fdf6f3]'
                          : 'bg-[#fbe6ec] text-[#7a1f3d] hover:bg-[#f6dbe3]'
                      }`}
                    >
                      <span className="font-medium">{toTitleCase(day.dayName)}</span>
                      <span className="text-[10px] opacity-80">{toTitleCase(day.shortDate)}</span>
                    </button>
                  ))}
                </div>

                {/* Digital Wellbeing Style Hourly Chart for Selected Day */}
                {selectedDay && (
                  <div className="bg-[#fbe6ec] rounded-[22px] p-5 flex flex-col">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-[#b06b83]">
                        {toTitleCase(selectedDay.displayDate)}
                      </span>
                      {selectedDay.reachedGoal ? (
                        <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#fdf6f3] text-[#97294f]">
                          Goal Completed 🌸
                        </span>
                      ) : (
                        <span className="text-[11px] text-[#b06b83]">
                          {Math.round((selectedDay.steps / goal) * 100)}% Of Goal
                        </span>
                      )}
                    </div>

                    <div className="mt-2 flex items-baseline gap-2">
                      <div className="font-serif-display text-3xl font-medium text-[#7a1f3d] tracking-tight">
                        {selectedDay.steps.toLocaleString()}
                      </div>
                      <span className="text-xs text-[#b06b83]">Steps Taken</span>
                    </div>

                    <div className="mt-1 text-xs text-[#b06b83]">
                      {selectedDay.distanceKm} km • {selectedDay.caloriesKcal} kcal Burned
                    </div>

                    {/* Hourly Digital Wellbeing style chart */}
                    <div className="h-36 w-full flex items-end justify-between gap-1 pt-4 pb-1 border-b border-[#f6dbe3] mt-2">
                      {(selectedDay.hourlySteps || []).map((h) => {
                        const maxH = Math.max(...(selectedDay.hourlySteps || []).map((x) => x.steps), 100);
                        const hPercent = (h.steps / maxH) * 100;
                        return (
                          <div
                            key={h.hour}
                            className="flex-1 h-full flex flex-col justify-end items-center group relative"
                            title={`${h.label}: ${h.steps} Steps`}
                          >
                            <div
                              style={{ height: `${Math.max(hPercent, 4)}%` }}
                              className={`w-full max-w-[8px] rounded-t-full ${
                                h.steps > 0 ? 'bg-[#97294f]' : 'bg-[#f6dbe3]/60'
                              }`}
                            />
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex justify-between text-[10px] text-[#b06b83] pt-2 px-1">
                      <span>12 AM</span>
                      <span>6 AM</span>
                      <span>12 PM</span>
                      <span>6 PM</span>
                      <span>11 PM</span>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* TAB 3: STREAKS & MILESTONE BADGES */}
        {activeTab === 'badges' && (
          <div className="flex flex-col gap-3">
            {/* Best Streak Banner */}
            <div className="bg-[#fbe6ec] rounded-[22px] p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#fdf6f3] flex items-center justify-center text-xl">
                  🌸
                </div>
                <div>
                  <div className="text-[11px] text-[#b06b83]">Best Streak Achieved</div>
                  <div className="font-serif-display text-2xl font-medium text-[#7a1f3d] leading-none mt-0.5">
                    {bestStreak} Days
                  </div>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[11px] px-2.5 py-1 rounded-full bg-[#97294f] text-[#fdf6f3]">
                  {currentStreak}d Current
                </span>
              </div>
            </div>

            {/* Past Streaks Log */}
            <div className="bg-[#fbe6ec] rounded-[22px] p-4 flex flex-col">
              <div className="text-xs font-medium text-[#7a1f3d] mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#97294f]" />
                <span>Streak Log History</span>
              </div>

              {streaksLog.length === 0 ? (
                <p className="text-xs text-[#b06b83] italic py-2 text-center">
                  No completed streaks yet. Hit your goal on consecutive days to record your streaks here!
                </p>
              ) : (
                <div className="space-y-1.5">
                  {streaksLog.map((s) => (
                    <div
                      key={s.id}
                      onClick={() => {
                        if (s.days >= 7 && onTriggerStreakMilestone) {
                          onTriggerStreakMilestone();
                        }
                      }}
                      className={`flex items-center justify-between p-2.5 rounded-[14px] bg-[#fdf6f3] text-xs text-[#7a1f3d] transition-transform ${
                        s.days >= 7 ? 'cursor-pointer hover:scale-[1.01] active:scale-[0.99]' : ''
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Heart className="w-3.5 h-3.5 text-[#97294f] fill-[#97294f]/20" />
                        <span className="font-medium">
                          {s.days} Days In A Row
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[#b06b83] text-[11px]">
                        <span>{toTitleCase(s.startDate)} – {toTitleCase(s.endDate)}</span>
                        {s.isBest && (
                          <span className="px-2 py-0.5 rounded-full bg-[#fbe6ec] text-[#97294f]">
                            Best
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Milestone Badges View */}
            <div className="bg-[#fbe6ec] rounded-[22px] p-4 flex flex-col">
              <div className="text-xs font-medium text-[#7a1f3d] mb-2.5 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-[#97294f]" />
                <span>Wellness Milestone Badges</span>
              </div>

              <div className="grid grid-cols-1 gap-2">
                {milestones.map((m) => (
                  <div
                    key={m.id}
                    onClick={() => {
                      if (m.id === 'm2' && onTriggerStreakMilestone) {
                        onTriggerStreakMilestone();
                      }
                    }}
                    className={`p-3 rounded-[16px] flex items-center gap-3 transition-all ${
                      m.id === 'm2' ? 'cursor-pointer hover:scale-[1.01] active:scale-[0.99]' : ''
                    } ${
                      m.unlocked ? 'bg-[#fdf6f3]' : 'bg-[#fdf6f3]/50 opacity-70'
                    }`}
                  >
                    <div className="text-2xl w-9 h-9 rounded-full bg-[#fbe6ec] flex items-center justify-center shrink-0">
                      {m.icon}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-medium text-[#7a1f3d] truncate">
                          {toTitleCase(m.title)}
                        </h4>
                        {m.unlocked ? (
                          <span className="text-[10px] text-[#97294f] font-medium bg-[#fbe6ec] px-2 py-0.5 rounded-full">
                            Unlocked 🌸
                          </span>
                        ) : (
                          <span className="text-[10px] text-[#b06b83]">
                            {m.progress}/{m.maxProgress}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#b06b83] mt-0.5 leading-snug">
                        {m.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};
