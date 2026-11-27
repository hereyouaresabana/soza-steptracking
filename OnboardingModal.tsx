import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Flower2, Sparkles, ArrowRight } from 'lucide-react';
import { SozaLogo } from './SozaLogo';

interface OnboardingModalProps {
  onSaveName: (name: string) => void;
  initialName?: string;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  onSaveName,
  initialName = '',
}) => {
  const [name, setName] = useState(initialName);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSaveName(name.trim());
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#7a1f3d]/30 backdrop-blur-[3px]">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="w-full max-w-sm bg-[#fdf6f3] rounded-[24px] p-6 shadow-xl flex flex-col items-center text-center relative border border-[#f6dbe3]"
      >
        <SozaLogo size={76} showCaption={false} className="mb-2" />

        <div className="flex items-center gap-1.5 text-xs text-[#97294f] mb-1">
          <Flower2 className="w-3.5 h-3.5" />
          <span>Welcome To Soza</span>
        </div>

        <h2 className="font-serif-display text-2xl font-medium text-[#7a1f3d] tracking-tight">
          What Should We Call You?
        </h2>

        <p className="text-xs text-[#b06b83] font-normal mt-1.5 max-w-xs leading-relaxed">
          Soza greets you every morning with gentle encouragement and your daily walk rhythm
        </p>

        <form onSubmit={handleSubmit} className="w-full mt-5 flex flex-col gap-3">
          <input
            id="onboarding-name-input"
            type="text"
            placeholder="Enter Your First Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            className="w-full px-4 py-3 rounded-full bg-[#fbe6ec] text-[#7a1f3d] placeholder-[#b06b83]/60 text-sm font-normal outline-none border border-[#f6dbe3] focus:border-[#97294f] text-center"
          />

          <button
            id="onboarding-continue-btn"
            type="submit"
            disabled={!name.trim()}
            className="w-full py-3 rounded-full bg-[#97294f] text-[#fdf6f3] text-sm font-normal flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.99] transition-all disabled:opacity-50"
          >
            <span>Continue To Soza</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </motion.div>
    </div>
  );
};
