import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Copy, Check, Share2, Sparkles, Heart } from 'lucide-react';
import { SozaLogo } from './SozaLogo';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  steps: number;
  goal: number;
  distanceKm: number;
  caloriesKcal: number;
  streak: number;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  steps,
  goal,
  distanceKm,
  caloriesKcal,
  streak,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const isGoalReached = steps >= goal;
  const percent = Math.round((steps / goal) * 100);

  const shareText = `🌸 Soza Step Tracker\n` +
    `Today: ${steps.toLocaleString()} steps (${percent}% of daily goal)\n` +
    `Distance: ${distanceKm.toFixed(1)} km | Calories: ${Math.round(caloriesKcal)} kcal\n` +
    `Streak: ${streak} days in a row\n` +
    `"Seedha jaana tha" ✨`;

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2400);
      }
    } catch (e) {
      console.error('Failed to copy', e);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My Soza Steps Today',
          text: shareText,
        });
      } catch (err) {
        // User cancelled or share failed
      }
    } else {
      handleCopy();
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#7a1f3d]/25 backdrop-blur-[2px]">
        {/* Backdrop */}
        <div
          className="absolute inset-0"
          onClick={onClose}
          aria-label="close modal"
        />

        <motion.div
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.92, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative w-full max-w-sm bg-[#fdf6f3] rounded-[24px] p-5 shadow-xl flex flex-col z-10"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-[#f6dbe3]">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#97294f]" />
              <h3 className="font-serif-display text-lg font-medium text-[#7a1f3d]">
                Share Today's Steps
              </h3>
            </div>
            <button
              onClick={onClose}
              className="w-7 h-7 rounded-full bg-[#fbe6ec] flex items-center justify-center text-[#97294f] hover:bg-[#f6dbe3] transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Pretty Share Card Graphic */}
          <div
            id="shareable-step-card"
            className="my-4 p-5 rounded-[20px] bg-[#fbe6ec] border border-[#f6dbe3] flex flex-col items-center text-center relative overflow-hidden"
          >
            {/* Soft decorative elements */}
            <div className="absolute top-2.5 right-3 text-xs opacity-60">🌸</div>
            <div className="absolute bottom-2.5 left-3 text-xs opacity-60">✨</div>

            {/* Logo */}
            <SozaLogo size={58} showCaption={false} className="mb-2" />

            <div className="text-[11px] text-[#97294f] font-medium tracking-wide">
              Seedha jaana tha
            </div>

            {/* Steps display */}
            <div className="my-2.5">
              <div className="font-serif-display text-3xl font-medium text-[#7a1f3d] tracking-tight">
                {steps.toLocaleString()}
              </div>
              <div className="text-xs text-[#b06b83]">
                Steps Logged Today
              </div>
            </div>

            {/* Stats chips */}
            <div className="w-full flex items-center justify-center gap-2 mt-1">
              <div className="px-2.5 py-1 rounded-full bg-[#fdf6f3] text-[11px] text-[#7a1f3d]">
                {distanceKm.toFixed(1)} km
              </div>
              <div className="px-2.5 py-1 rounded-full bg-[#fdf6f3] text-[11px] text-[#7a1f3d]">
                {Math.round(caloriesKcal)} kcal
              </div>
              <div className="px-2.5 py-1 rounded-full bg-[#fdf6f3] text-[11px] text-[#97294f] flex items-center gap-1">
                <Heart className="w-2.5 h-2.5 fill-[#97294f]" />
                <span>{streak}d Streak</span>
              </div>
            </div>

            <p className="mt-3 text-[10px] text-[#b06b83] italic">
              Go straight....maybe.
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col gap-2">
            <button
              id="copy-summary-btn"
              onClick={handleCopy}
              className="w-full py-2.5 rounded-full bg-[#97294f] text-[#fdf6f3] text-sm font-normal flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.99] transition-all"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#fdf6f3]" />
                  <span>Copied Summary To Clipboard! 🌸</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[#fdf6f3]" />
                  <span>Copy Steps Summary</span>
                </>
              )}
            </button>

            {typeof navigator !== 'undefined' && 'share' in navigator && (
              <button
                id="native-share-btn"
                onClick={handleNativeShare}
                className="w-full py-2.5 rounded-full bg-[#fbe6ec] text-[#7a1f3d] text-sm font-normal flex items-center justify-center gap-2 hover:bg-[#f6dbe3] active:scale-[0.99] transition-all"
              >
                <Share2 className="w-4 h-4 text-[#7a1f3d]" />
                <span>Share To Apps</span>
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
