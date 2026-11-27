import React, { useState } from 'react';
import { Plus, Play, Pause, RotateCcw } from 'lucide-react';

interface StepLoggerProps {
  onAddSteps: (steps: number) => void;
  onResetToday: () => void;
  isSimulating: boolean;
  onToggleSimulation: () => void;
}

export const StepLogger: React.FC<StepLoggerProps> = ({
  onAddSteps,
  onResetToday,
  isSimulating,
  onToggleSimulation,
}) => {
  const [customInput, setCustomInput] = useState('');
  const [showCustom, setShowCustom] = useState(false);

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(customInput, 10);
    if (!isNaN(val) && val > 0) {
      onAddSteps(val);
      setCustomInput('');
      setShowCustom(false);
    }
  };

  return (
    <div className="w-full bg-[#fbe6ec] rounded-[18px] p-3.5 my-2">
      <div className="flex items-center justify-between mb-2.5">
        <span className="text-xs font-medium text-[#7a1f3d]">
          Record Steps
        </span>

        {/* Live Stroll Toggle */}
        <button
          id="toggle-walk-simulation"
          onClick={onToggleSimulation}
          className={`px-3 py-1 rounded-full text-xs flex items-center gap-1.5 transition-colors ${
            isSimulating
              ? 'bg-[#97294f] text-[#fdf6f3]'
              : 'bg-[#fdf6f3] text-[#7a1f3d] hover:bg-[#f6dbe3]'
          }`}
        >
          {isSimulating ? (
            <>
              <Pause className="w-3 h-3" />
              <span>Walking...</span>
            </>
          ) : (
            <>
              <Play className="w-3 h-3 fill-[#7a1f3d]" />
              <span>Stroll Simulator</span>
            </>
          )}
        </button>
      </div>

      {/* Quick Add Pills */}
      <div className="grid grid-cols-3 gap-2">
        <button
          id="add-250-steps"
          onClick={() => onAddSteps(250)}
          className="py-1.5 px-2 rounded-full bg-[#fdf6f3] text-[#7a1f3d] text-xs hover:bg-[#f6dbe3] active:scale-95 transition-all text-center"
        >
          +250 Stroll
        </button>
        <button
          id="add-1000-steps"
          onClick={() => onAddSteps(1000)}
          className="py-1.5 px-2 rounded-full bg-[#fdf6f3] text-[#7a1f3d] text-xs hover:bg-[#f6dbe3] active:scale-95 transition-all text-center"
        >
          +1,000 Walk
        </button>
        <button
          id="toggle-custom-input"
          onClick={() => setShowCustom(!showCustom)}
          className="py-1.5 px-2 rounded-full bg-[#fdf6f3] text-[#7a1f3d] text-xs hover:bg-[#f6dbe3] active:scale-95 transition-all text-center flex items-center justify-center gap-1"
        >
          <Plus className="w-3 h-3" />
          <span>Custom</span>
        </button>
      </div>

      {/* Expandable custom input */}
      {showCustom && (
        <form onSubmit={handleCustomSubmit} className="mt-2.5 flex items-center gap-2">
          <input
            id="custom-steps-input"
            type="number"
            placeholder="e.g. 1500"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            className="flex-1 bg-[#fdf6f3] text-[#7a1f3d] placeholder-[#b06b83]/60 px-3 py-1.5 rounded-full text-xs outline-none border border-[#f6dbe3] focus:border-[#97294f]"
          />
          <button
            type="submit"
            className="px-3.5 py-1.5 bg-[#97294f] text-[#fdf6f3] text-xs rounded-full hover:opacity-95"
          >
            Add
          </button>
          <button
            type="button"
            onClick={onResetToday}
            title="Reset to 0"
            className="p-1.5 bg-[#fdf6f3] text-[#b06b83] hover:text-[#7a1f3d] rounded-full"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </form>
      )}
    </div>
  );
};
