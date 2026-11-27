import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { SozaLogo } from './SozaLogo';

interface GreetingSplashProps {
  userName: string;
  streak?: number;
  onDismiss: () => void;
  isDark?: boolean;
}

export const GreetingSplash: React.FC<GreetingSplashProps> = ({
  userName,
  streak = 0,
  onDismiss,
  isDark = false,
}) => {
  // Animation sequence: wait for Z-road logo sketch animation to complete
  const [logoDrawn, setLogoDrawn] = useState<boolean>(false);

  // Fallback safety timeout so greeting always shows even if SVG event is missed
  useEffect(() => {
    const timer = setTimeout(() => {
      setLogoDrawn(true);
    }, 1150);
    return () => clearTimeout(timer);
  }, []);

  // Default to 'Beautiful' if user has no saved name
  const displayName = userName && userName.trim().length > 0 ? userName.trim() : 'Beautiful';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      onClick={onDismiss}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center p-8 cursor-pointer select-none transition-colors ${
        isDark ? 'bg-[#1d0813] text-[#fae8ef]' : 'bg-[#fdf6f3] text-[#7a1f3d]'
      }`}
    >
      <div className="flex flex-col items-center text-center max-w-sm px-4">
        {/* App Logo with animated road drawing sequence */}
        <div className="relative">
          <SozaLogo
            size={96}
            animateDraw={true}
            onDrawComplete={() => setLogoDrawn(true)}
            isDark={isDark}
          />
        </div>

        {/* Clean greeting animation without any rotating nudge line */}
        {logoDrawn && (
          <div className="mt-8 flex flex-col items-center">
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className={`font-serif-display text-2xl sm:text-3xl font-medium tracking-tight leading-snug ${
                isDark ? 'text-[#fae8ef]' : 'text-[#7a1f3d]'
              }`}
            >
              <span>Hello</span>{' '}
              <span
                id="splash-user-name"
                className={`font-handwriting text-3xl sm:text-4xl font-semibold italic inline-block px-1 align-baseline tracking-normal ${
                  isDark ? 'text-[#ec678e]' : 'text-[#97294f]'
                }`}
              >
                {displayName}
              </span>
            </motion.div>

            {streak > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.4 }}
                className={`mt-3 px-3 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1 border ${
                  isDark
                    ? 'bg-[#301020] border-[#541c35] text-[#ec678e]'
                    : 'bg-[#fbe6ec] border-[#f6dbe3] text-[#97294f]'
                }`}
              >
                <span>Day {streak} Streak</span>
                <span>🌸</span>
              </motion.div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};
