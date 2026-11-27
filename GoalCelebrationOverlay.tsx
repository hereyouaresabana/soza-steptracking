import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface GoalCelebrationOverlayProps {
  isOpen: boolean;
  onDismiss: () => void;
  steps?: number;
  goal?: number;
  distanceKm?: number;
  caloriesKcal?: number;
}

// 32 festive falling flower particles starting immediately
const FLOWER_PARTICLES = Array.from({ length: 32 }).map((_, i) => ({
  id: i,
  char: i % 4 === 0 ? '🌸' : i % 4 === 1 ? '🌷' : i % 4 === 2 ? '🌺' : '✨',
  left: `${(i * 3.1 + 1) % 96}%`,
  delay: (i * 0.04) % 0.6,
  duration: 1.6 + (i % 4) * 0.25,
  size: 18 + (i % 4) * 6,
}));

export const GoalCelebrationOverlay: React.FC<GoalCelebrationOverlayProps> = ({
  isOpen,
  onDismiss,
}) => {
  // Automatically dismiss after ~2.2 seconds
  useEffect(() => {
    if (!isOpen) return;

    const timer = setTimeout(() => {
      onDismiss();
    }, 2200);

    return () => clearTimeout(timer);
  }, [isOpen, onDismiss]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onDismiss}
        className="fixed inset-0 z-[100] bg-[#7a1f3d]/35 backdrop-blur-[3px] flex items-center justify-center p-6 overflow-hidden cursor-pointer select-none"
      >
        {/* Falling Flower Petals Shower Animation */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {FLOWER_PARTICLES.map((p) => (
            <motion.div
              key={p.id}
              initial={{ y: -50, opacity: 0, rotate: 0 }}
              animate={{
                y: '108vh',
                opacity: [0, 1, 1, 0.8],
                rotate: [0, 45, 180, 360],
                x: [0, p.id % 2 === 0 ? 25 : -25, 0],
              }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                repeat: Infinity,
                ease: 'linear',
              }}
              style={{
                position: 'absolute',
                left: p.left,
                fontSize: `${p.size}px`,
              }}
            >
              {p.char}
            </motion.div>
          ))}
        </div>

        {/* Clean, Minimal Celebration Card: Only 'Congratulations! You did it.' */}
        <motion.div
          initial={{ scale: 0.82, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.88, opacity: 0, y: 10 }}
          transition={{ type: 'spring', damping: 24, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          className="relative max-w-xs bg-[#fdf6f3] rounded-[24px] px-7 py-6 text-center shadow-2xl border border-[#f6dbe3] z-10"
        >
          <h2 className="font-serif-display text-2xl sm:text-3xl font-medium text-[#7a1f3d] tracking-tight leading-snug">
            Congratulations! You did it.
          </h2>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
