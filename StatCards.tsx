import React from 'react';
import { Heart, Sparkles, Flower2 } from 'lucide-react';

interface StatCardsProps {
  goal: number;
  distanceKm: number;
  caloriesKcal: number;
  onGoalClick?: () => void;
  isDark?: boolean;
}

export const StatCards: React.FC<StatCardsProps> = ({
  goal,
  distanceKm,
  caloriesKcal,
  onGoalClick,
  isDark = false,
}) => {
  const cardClass = isDark
    ? 'bg-[#301020] border border-[#541c35] text-[#fae8ef]'
    : 'bg-[#fbe6ec] border border-transparent text-[#7a1f3d]';

  const iconCircleClass = isDark
    ? 'bg-[#42172b] text-[#ec678e]'
    : 'bg-[#fdf6f3] text-[#97294f]';

  const labelClass = isDark ? 'text-[#d48ca5]' : 'text-[#b06b83]';
  const numClass = isDark ? 'text-[#fae8ef]' : 'text-[#7a1f3d]';

  return (
    <div className="w-full grid grid-cols-3 gap-2.5">
      {/* Goal Card */}
      <div
        id="stat-card-goal"
        onClick={onGoalClick}
        className={`${cardClass} rounded-[18px] p-3 flex flex-col items-center justify-between text-center transition-all ${
          onGoalClick ? 'cursor-pointer hover:scale-[1.02] active:scale-[0.98]' : ''
        }`}
      >
        <div className={`w-7 h-7 rounded-full flex items-center justify-center mb-1.5 ${iconCircleClass}`}>
          <Flower2 className="w-3.5 h-3.5" />
        </div>
        <div className={`font-serif-display text-lg font-medium tracking-tight leading-tight ${numClass}`}>
          {goal.toLocaleString()}
        </div>
        <div className={`text-[11px] font-normal mt-0.5 leading-none ${labelClass}`}>
          Daily Goal
        </div>
      </div>

      {/* Distance Card */}
      <div
        id="stat-card-distance"
        className={`${cardClass} rounded-[18px] p-3 flex flex-col items-center justify-between text-center transition-colors`}
      >
        <div className={`w-7 h-7 rounded-full flex items-center justify-center mb-1.5 ${iconCircleClass}`}>
          <Sparkles className="w-3.5 h-3.5" />
        </div>
        <div className={`font-serif-display text-lg font-medium tracking-tight leading-tight ${numClass}`}>
          {distanceKm.toFixed(1)} <span className={`text-xs font-normal ${labelClass}`}>km</span>
        </div>
        <div className={`text-[11px] font-normal mt-0.5 leading-none ${labelClass}`}>
          Distance
        </div>
      </div>

      {/* Calories Burned Card */}
      <div
        id="stat-card-calories"
        className={`${cardClass} rounded-[18px] p-3 flex flex-col items-center justify-between text-center transition-colors`}
      >
        <div className={`w-7 h-7 rounded-full flex items-center justify-center mb-1.5 ${iconCircleClass}`}>
          <Heart className="w-3.5 h-3.5 fill-current opacity-80" />
        </div>
        <div className={`font-serif-display text-lg font-medium tracking-tight leading-tight ${numClass}`}>
          {Math.round(caloriesKcal)} <span className={`text-xs font-normal ${labelClass}`}>kcal</span>
        </div>
        <div className={`text-[11px] font-normal mt-0.5 leading-none ${labelClass}`}>
          Calories Burned
        </div>
      </div>
    </div>
  );
};
