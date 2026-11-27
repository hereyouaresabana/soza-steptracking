import React from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface SevenDayStreakOverlayProps {
  isOpen: boolean;
  onDismiss: () => void;
}

// Generate 48 floating & falling 😳 emojis distributed across the entire screen
const EMOJI_PARTICLES = Array.from({ length: 48 }).map((_, i) => {
  const isRising = i % 3 === 0;
  return {
    id: i,
    left: `${(i * 2.12 + 1.5) % 94}%`,
    // Stagger initial Y so emojis populate the screen instantly upon opening
    initialTopPercent: (i * 7.5) % 100,
    size: 24 + (i % 5) * 6,
    duration: 3.2 + (i % 5) * 0.6,
    delay: (i * 0.04) % 0.6,
    isRising,
    driftX: (i % 2 === 0 ? 1 : -1) * (16 + (i % 4) * 7),
    rotate: (i % 2 === 0 ? 1 : -1) * (18 + (i % 3) * 12),
  };
});

export const SevenDayStreakOverlay: React.FC<SevenDayStreakOverlayProps> = ({
  isOpen,
  onDismiss,
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onDismiss}
        className="fixed inset-0 z-[120] bg-[#7a1f3d]/40 backdrop-blur-[4px] flex items-center justify-center p-6 overflow-hidden cursor-pointer select-none"
      >
        {/* Falling & Floating 😳 Emojis Shower across the entire screen */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {EMOJI_PARTICLES.map((p) => (
            <motion.div
              key={p.id}
              initial={{
                top: `${p.initialTopPercent}%`,
                opacity: 0,
                rotate: 0,
                x: 0,
              }}
              animate={{
                top: p.isRising
                  ? [`${p.initialTopPercent}%`, '-15%', '115%', `${p.initialTopPercent}%`]
                  : [`${p.initialTopPercent}%`, '115%', '-15%', `${p.initialTopPercent}%`],
                opacity: [0, 1, 1, 0.8],
                rotate: [0, p.rotate, -p.rotate / 2, p.rotate],
                x: [0, p.driftX, -p.driftX / 2, 0],
              }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              style={{
                position: 'absolute',
                left: p.left,
                fontSize: `${p.size}px`,
                lineHeight: 1,
              }}
            >
              😳
            </motion.div>
          ))}
        </div>

        {/* Single line message display: 'Woh alag hi level ka banda tha' */}
        <motion.div
          initial={{ scale: 0.85, opacity: 0, y: 16 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 10 }}
          transition={{ type: 'spring', damping: 22, stiffness: 280 }}
          onClick={onDismiss}
          className="relative max-w-sm bg-[#fdf6f3] rounded-[24px] px-8 py-7 text-center shadow-2xl border border-[#f6dbe3] z-10 mx-4"
        >
          <h2 className="font-serif-display text-2xl sm:text-3xl font-medium text-[#7a1f3d] tracking-tight leading-snug">
            Woh alag hi level ka banda tha
          </h2>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
