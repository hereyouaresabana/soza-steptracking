import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Sparkles, Heart, Flower2, Smartphone, Check } from 'lucide-react';
import { SozaLogo } from './SozaLogo';

interface HomeScreenWidgetProps {
  isOpen: boolean;
  onClose: () => void;
  steps: number;
  goal: number;
  distanceKm: number;
  streak: number;
}

export const HomeScreenWidget: React.FC<HomeScreenWidgetProps> = ({
  isOpen,
  onClose,
  steps,
  goal,
  distanceKm,
  streak,
}) => {
  const [widgetSize, setWidgetSize] = useState<'small' | 'medium'>('small');

  if (!isOpen) return null;

  const percent = Math.min(Math.round((steps / goal) * 100), 100);
  const strokeDash = 2 * Math.PI * 26;
  const strokeOffset = strokeDash - (percent / 100) * strokeDash;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#7a1f3d]/30 backdrop-blur-[3px]">
        <div className="absolute inset-0" onClick={onClose} />

        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative w-full max-w-sm bg-[#fdf6f3] rounded-[26px] p-5 shadow-2xl border border-[#f6dbe3] z-10 flex flex-col items-center"
        >
          {/* Header */}
          <div className="w-full flex items-center justify-between pb-3 border-b border-[#f6dbe3]">
            <div className="flex items-center gap-1.5">
              <Smartphone className="w-4 h-4 text-[#97294f]" />
              <h3 className="font-serif-display text-base font-medium text-[#7a1f3d]">
                Home Screen Widget
              </h3>
            </div>
            <button
              onClick={onClose}
              className="w-7 h-7 rounded-full bg-[#fbe6ec] text-[#97294f] flex items-center justify-center hover:bg-[#f6dbe3]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-xs text-[#b06b83] font-normal my-2 text-center">
            Glance at today's steps and progress without needing to open the app
          </p>

          {/* Size switcher */}
          <div className="flex gap-1 bg-[#fbe6ec] p-0.5 rounded-full text-xs my-2">
            <button
              onClick={() => setWidgetSize('small')}
              className={`px-3 py-1 rounded-full transition-all ${
                widgetSize === 'small'
                  ? 'bg-[#97294f] text-[#fdf6f3]'
                  : 'text-[#7a1f3d]'
              }`}
            >
              Small 2x2 Widget
            </button>
            <button
              onClick={() => setWidgetSize('medium')}
              className={`px-3 py-1 rounded-full transition-all ${
                widgetSize === 'medium'
                  ? 'bg-[#97294f] text-[#fdf6f3]'
                  : 'text-[#7a1f3d]'
              }`}
            >
              Medium 4x2 Widget
            </button>
          </div>

          {/* Phone Screen Wallpaper Simulation Frame */}
          <div className="w-full my-3 p-4 rounded-[22px] bg-gradient-to-b from-[#fde8ef] to-[#f9e1e8] border border-[#f6dbe3] flex flex-col items-center justify-center min-h-[190px] shadow-inner relative overflow-hidden">
            {/* Phone status bar clock */}
            <div className="w-full flex justify-between items-center text-[10px] text-[#7a1f3d]/70 mb-3 px-1">
              <span>9:41</span>
              <span>5G 100%</span>
            </div>

            {/* The Actual Home Screen Widget */}
            {widgetSize === 'small' ? (
              /* Small 2x2 Widget */
              <div
                id="soza-home-screen-widget-small"
                className="w-36 h-36 rounded-[22px] bg-[#fbe6ec] p-3 shadow-md flex flex-col justify-between border border-[#f6dbe3] relative group"
              >
                {/* Top row */}
                <div className="flex items-center justify-between">
                  <SozaLogo size={26} showCaption={false} />
                  <div className="flex items-center gap-0.5 text-[10px] text-[#97294f] font-medium bg-[#fdf6f3] px-1.5 py-0.5 rounded-full">
                    <span>{streak}d</span>
                    <span>🌸</span>
                  </div>
                </div>

                {/* Center: Mini Ring + Step count */}
                <div className="flex items-center gap-2 my-auto">
                  <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
                    <svg className="w-12 h-12 transform -rotate-90">
                      <circle
                        cx="24"
                        cy="24"
                        r="20"
                        stroke="#f6dbe3"
                        strokeWidth="4"
                        fill="transparent"
                      />
                      <circle
                        cx="24"
                        cy="24"
                        r="20"
                        stroke="#97294f"
                        strokeWidth="4"
                        fill="transparent"
                        strokeLinecap="round"
                        strokeDasharray={2 * Math.PI * 20}
                        strokeDashoffset={2 * Math.PI * 20 - (percent / 100) * (2 * Math.PI * 20)}
                      />
                    </svg>
                    <span className="absolute text-[9px] font-medium text-[#7a1f3d]">
                      {percent}%
                    </span>
                  </div>

                  <div className="min-w-0">
                    <div className="font-serif-display text-base font-semibold text-[#7a1f3d] leading-none truncate">
                      {steps.toLocaleString()}
                    </div>
                    <div className="text-[9px] text-[#b06b83] leading-none mt-1">
                      Steps Today
                    </div>
                  </div>
                </div>

                {/* Bottom line */}
                <div className="flex items-center justify-between text-[9px] text-[#b06b83] border-t border-[#f6dbe3]/60 pt-1">
                  <span>{distanceKm.toFixed(1)} km</span>
                  <span>{goal.toLocaleString()} Goal</span>
                </div>
              </div>
            ) : (
              /* Medium 4x2 Widget */
              <div
                id="soza-home-screen-widget-medium"
                className="w-full max-w-[280px] h-32 rounded-[22px] bg-[#fbe6ec] p-3.5 shadow-md flex items-center justify-between border border-[#f6dbe3]"
              >
                {/* Left side info */}
                <div className="flex flex-col justify-between h-full">
                  <div className="flex items-center gap-1.5">
                    <SozaLogo size={28} showCaption={false} />
                    <span className="font-serif-display text-xs font-medium text-[#7a1f3d]">
                      Soza
                    </span>
                  </div>

                  <div>
                    <div className="font-serif-display text-2xl font-medium text-[#7a1f3d] leading-none">
                      {steps.toLocaleString()}
                    </div>
                    <div className="text-[10px] text-[#b06b83] mt-0.5">
                      Steps Of {goal.toLocaleString()} Goal
                    </div>
                  </div>

                  <div className="text-[10px] text-[#97294f] font-normal italic">
                    Seedha jaana tha
                  </div>
                </div>

                {/* Right side ring */}
                <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
                  <svg className="w-16 h-16 transform -rotate-90">
                    <circle
                      cx="32"
                      cy="32"
                      r="26"
                      stroke="#f6dbe3"
                      strokeWidth="5"
                      fill="transparent"
                    />
                    <circle
                      cx="32"
                      cy="32"
                      r="26"
                      stroke="#97294f"
                      strokeWidth="5"
                      fill="transparent"
                      strokeLinecap="round"
                      strokeDasharray={strokeDash}
                      strokeDashoffset={strokeOffset}
                    />
                  </svg>
                  <div className="absolute text-center flex flex-col items-center">
                    <span className="text-[11px] font-medium text-[#7a1f3d]">
                      {percent}%
                    </span>
                    <span className="text-[8px] text-[#b06b83]">Goal</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="w-full flex items-center justify-center gap-1 text-[11px] text-[#b06b83] mt-1">
            <Check className="w-3 h-3 text-[#97294f]" />
            <span>Auto-updates in real-time as steps are logged</span>
          </div>

          <button
            onClick={onClose}
            className="w-full mt-4 py-2.5 rounded-full bg-[#97294f] text-[#fdf6f3] text-xs font-normal hover:opacity-95"
          >
            Done
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
