import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Clock, Sparkles, TrendingUp, Flower2, Footprints } from 'lucide-react';
import { HourlyStep } from '../types';
import { toTitleCase } from '../utils/stepStorage';

interface StepTimelinePageProps {
  onBack: () => void;
  totalSteps: number;
  goal: number;
  hourlySteps: HourlyStep[];
  dateLabel?: string;
}

export const StepTimelinePage: React.FC<StepTimelinePageProps> = ({
  onBack,
  totalSteps,
  goal,
  hourlySteps,
  dateLabel = "Today's Hourly Rhythm",
}) => {
  const [selectedHour, setSelectedHour] = useState<number | null>(() => {
    return new Date().getHours();
  });

  const maxStepsInHour = Math.max(...hourlySteps.map((h) => h.steps), 100);
  const activeHoursCount = hourlySteps.filter((h) => h.steps > 0).length;
  const activeMinutes = Math.round(totalSteps / 100); // approx 100 steps/min

  // Find peak hour
  let peakHour = hourlySteps[0];
  for (const h of hourlySteps) {
    if (h.steps > (peakHour?.steps || 0)) {
      peakHour = h;
    }
  }

  // Selected hour details
  const selectedData = selectedHour !== null ? hourlySteps.find((h) => h.hour === selectedHour) : peakHour;

  // Day period totals
  const morningSteps = hourlySteps.slice(6, 12).reduce((acc, h) => acc + h.steps, 0);
  const afternoonSteps = hourlySteps.slice(12, 18).reduce((acc, h) => acc + h.steps, 0);
  const eveningNightSteps = hourlySteps.slice(18, 24).reduce((acc, h) => acc + h.steps, 0) +
    hourlySteps.slice(0, 6).reduce((acc, h) => acc + h.steps, 0);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="w-full min-h-screen bg-[#fdf6f3] text-[#7a1f3d] flex flex-col p-4 sm:p-6"
    >
      <div className="w-full max-w-sm mx-auto flex flex-col flex-1 gap-4">
        {/* Navigation Bar */}
        <div className="flex items-center justify-between pb-2 border-b border-[#f6dbe3]/60">
          <button
            id="back-from-timeline-btn"
            onClick={onBack}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#fbe6ec] text-xs text-[#7a1f3d] hover:bg-[#f6dbe3] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back To Today</span>
          </button>

          <span className="text-xs text-[#b06b83] font-normal">
            Digital Wellness Breakdown
          </span>
        </div>

        {/* Digital Wellbeing Style Metric Header */}
        <div className="bg-[#fbe6ec] rounded-[22px] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#b06b83]">{toTitleCase(dateLabel)}</span>
            <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#fdf6f3] text-[#97294f]">
              {Math.round((totalSteps / goal) * 100)}% Of {goal.toLocaleString()} Goal
            </span>
          </div>

          <div className="mt-2 flex items-baseline gap-2">
            <h1 className="font-serif-display text-4xl font-medium text-[#7a1f3d] tracking-tight">
              {totalSteps.toLocaleString()}
            </h1>
            <span className="text-sm font-normal text-[#b06b83]">Steps Taken</span>
          </div>

          <div className="mt-2.5 flex items-center gap-4 text-xs text-[#b06b83]">
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#97294f]" />
              <span>{Math.floor(activeMinutes / 60)}h {activeMinutes % 60}m Active Walk</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#97294f]" />
              <span>{activeHoursCount} Active Hours</span>
            </div>
          </div>
        </div>

        {/* Hourly Breakdown Chart Container (Digital Wellbeing style) */}
        <div className="bg-[#fbe6ec] rounded-[22px] p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5 text-xs text-[#7a1f3d] font-medium">
              <TrendingUp className="w-3.5 h-3.5 text-[#97294f]" />
              <span>Hourly Step Timeline</span>
            </div>

            {selectedData && (
              <span className="text-xs text-[#97294f] bg-[#fdf6f3] px-2.5 py-0.5 rounded-full font-normal">
                {selectedData.label}: <strong>{selectedData.steps.toLocaleString()}</strong> Steps
              </span>
            )}
          </div>

          {/* 24-Hour Bar Graph */}
          <div className="h-44 w-full flex items-end justify-between gap-1 pt-4 pb-1 border-b border-[#f6dbe3]">
            {hourlySteps.map((item) => {
              const heightPercent = maxStepsInHour > 0 ? (item.steps / maxStepsInHour) * 100 : 0;
              const isSelected = selectedHour === item.hour;

              return (
                <div
                  key={item.hour}
                  onClick={() => setSelectedHour(item.hour)}
                  className="flex-1 h-full flex flex-col justify-end items-center group cursor-pointer relative"
                  title={`${item.label}: ${item.steps} Steps`}
                >
                  {/* Tooltip on hover */}
                  <div className="absolute -top-7 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none bg-[#7a1f3d] text-[#fdf6f3] text-[10px] px-1.5 py-0.5 rounded-md whitespace-nowrap z-20">
                    {item.steps}
                  </div>

                  {/* The Bar */}
                  <div
                    style={{ height: `${Math.max(heightPercent, 4)}%` }}
                    className={`w-full max-w-[9px] rounded-t-full transition-all duration-300 ${
                      isSelected
                        ? 'bg-[#97294f]'
                        : item.steps > 0
                        ? 'bg-[#d889a2] group-hover:bg-[#97294f]'
                        : 'bg-[#f6dbe3]/60'
                    }`}
                  />
                </div>
              );
            })}
          </div>

          {/* X-Axis labels for 24-hour phone style */}
          <div className="flex justify-between text-[10px] text-[#b06b83] pt-2 px-1">
            <span>12 AM</span>
            <span>6 AM</span>
            <span>12 PM</span>
            <span>6 PM</span>
            <span>11 PM</span>
          </div>

          {/* Peak Insight Note */}
          {peakHour && peakHour.steps > 0 && (
            <div className="mt-4 p-3 rounded-[16px] bg-[#fdf6f3] flex items-center justify-between text-xs text-[#7a1f3d]">
              <div className="flex items-center gap-2">
                <Flower2 className="w-4 h-4 text-[#97294f]" />
                <span>
                  Peak Stroll At <strong>{peakHour.label}</strong> ({peakHour.steps.toLocaleString()} Steps)
                </span>
              </div>
              <span className="text-[11px] text-[#b06b83]">Most Active</span>
            </div>
          )}
        </div>

        {/* Day-Part Breakdown Cards */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-[#fbe6ec] rounded-[18px] p-3">
            <div className="text-[11px] text-[#b06b83]">Morning</div>
            <div className="font-serif-display text-base font-medium text-[#7a1f3d] mt-1">
              {morningSteps.toLocaleString()}
            </div>
            <div className="text-[10px] text-[#b06b83] mt-0.5">6 AM – 12 PM</div>
          </div>

          <div className="bg-[#fbe6ec] rounded-[18px] p-3">
            <div className="text-[11px] text-[#b06b83]">Afternoon</div>
            <div className="font-serif-display text-base font-medium text-[#7a1f3d] mt-1">
              {afternoonSteps.toLocaleString()}
            </div>
            <div className="text-[10px] text-[#b06b83] mt-0.5">12 PM – 6 PM</div>
          </div>

          <div className="bg-[#fbe6ec] rounded-[18px] p-3">
            <div className="text-[11px] text-[#b06b83]">Evening</div>
            <div className="font-serif-display text-base font-medium text-[#7a1f3d] mt-1">
              {eveningNightSteps.toLocaleString()}
            </div>
            <div className="text-[10px] text-[#b06b83] mt-0.5">6 PM – 12 AM</div>
          </div>
        </div>

        {/* Detailed Hourly Log List */}
        <div className="bg-[#fbe6ec] rounded-[22px] p-4 flex flex-col mb-4">
          <div className="text-xs font-medium text-[#7a1f3d] mb-2.5 flex items-center gap-1.5">
            <Footprints className="w-3.5 h-3.5 text-[#97294f]" />
            <span>Active Hours Log</span>
          </div>

          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {hourlySteps
              .filter((h) => h.steps > 0)
              .reverse()
              .map((h) => (
                <div
                  key={h.hour}
                  className="flex items-center justify-between p-2 rounded-[14px] bg-[#fdf6f3] text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#97294f]" />
                    <span className="font-medium text-[#7a1f3d]">{h.label}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-serif-display font-medium text-[#7a1f3d]">
                      {h.steps.toLocaleString()} Steps
                    </span>
                    <span className="text-[10px] text-[#b06b83]">
                      {(h.steps * 0.00076).toFixed(2)} km
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
