import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, Heart } from 'lucide-react';

interface ProgressRingProps {
  steps: number;
  goal: number;
  size?: number;
  onClick?: () => void;
  isDark?: boolean;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  steps,
  goal,
  size = 248,
  onClick,
  isDark = false,
}) => {
  const strokeWidth = 9; // Thin, refined stroke - not a thick doughnut
  const center = size / 2;
  const radius = center - strokeWidth - 6;
  const circumference = 2 * Math.PI * radius;

  const percentage = Math.min(steps / Math.max(goal, 1), 1.5);
  const strokeDashoffset = circumference - Math.min(percentage, 1) * circumference;
  const isGoalReached = steps >= goal;
  const percentDisplay = Math.round((steps / Math.max(goal, 1)) * 100);

  const trackColor = isDark ? '#3d1527' : '#f6dbe3';
  const progressColor = isDark ? '#ec678e' : '#97294f';
  const heartColor = isDark ? '#ec678e' : '#97294f';

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      <div
        id="soza-circular-progress"
        onClick={onClick}
        style={{ width: size, height: size }}
        className={`relative flex items-center justify-center rounded-full transition-transform ${
          onClick ? 'cursor-pointer hover:scale-[1.02] active:scale-[0.98]' : ''
        }`}
        title="Tap to see detailed hourly step breakdown"
      >
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="transform -rotate-90"
        >
          {/* Track ring: pale pink in light, deep velvet wine in dark */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            stroke={trackColor}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeLinecap="round"
          />

          {/* Progress ring: deep rose in light, luminous rose in dark */}
          <motion.circle
            cx={center}
            cy={center}
            r={radius}
            stroke={progressColor}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>

        {/* Center Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
          {/* Large Step Count Number in soft serif font */}
          <motion.div
            key={steps}
            initial={{ scale: 0.94, opacity: 0.8 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.35 }}
            id="today-step-count"
            className={`font-serif-display text-4xl sm:text-[46px] font-medium tracking-tight leading-none mb-1 ${
              isDark ? 'text-[#fae8ef]' : 'text-[#7a1f3d]'
            }`}
          >
            {steps.toLocaleString()}
          </motion.div>

          {/* Subtitle */}
          <p className={`text-xs font-normal ${isDark ? 'text-[#d48ca5]' : 'text-[#b06b83]'}`}>
            Steps Today
          </p>

          {/* Goal progress indicator */}
          <div
            className={`mt-3 px-3 py-1 rounded-full text-[11px] flex items-center gap-1 font-normal border transition-colors ${
              isDark
                ? 'bg-[#301020] text-[#fae8ef] border-[#541c35]'
                : 'bg-[#fbe6ec] text-[#7a1f3d] border-transparent'
            }`}
          >
            {isGoalReached ? (
              <>
                <Heart className="w-3 h-3 text-[#ec678e] fill-[#ec678e]" />
                <span>Daily Goal Achieved!</span>
              </>
            ) : (
              <span>{percentDisplay}% Of {goal.toLocaleString()} Goal</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
