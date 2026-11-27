import React from 'react';
import { motion } from 'motion/react';

interface SozaLogoProps {
  size?: number;
  className?: string;
  animateDraw?: boolean;
  onDrawComplete?: () => void;
  isDark?: boolean;
}

export const SozaLogo: React.FC<SozaLogoProps> = ({
  size = 84,
  className = '',
  animateDraw = false,
  onDrawComplete,
  isDark = false,
}) => {
  const roadColor = isDark ? '#ec678e' : '#97294f';
  const sparkleColor = isDark ? '#f48fb1' : '#97294f';
  const sparkleSubtle = isDark ? '#d48ca5' : '#b06b83';
  const flowerCenter = isDark ? '#fce4ec' : '#7a1f3d';
  const flowerPetal = isDark ? '#f48fb1' : '#f8c3d3';

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      {/* App Icon Container with Soft Drop Shadow */}
      <div
        id="soza-app-icon"
        style={{ width: size, height: size }}
        className={`relative rounded-[22px] flex items-center justify-center p-2.5 transition-transform hover:scale-105 duration-300 border ${
          isDark
            ? 'bg-[#301020] border-[#541c35] shadow-[0_12px_28px_-6px_rgba(0,0,0,0.5),0_4px_10px_rgba(236,103,142,0.12)]'
            : 'bg-[#fbe6ec] border-[#f6dbe3] shadow-[0_12px_28px_-6px_rgba(151,41,79,0.22),0_4px_10px_rgba(151,41,79,0.08)]'
        }`}
      >
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full overflow-visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Subtle soft inner border/contour */}
          <rect
            x="2"
            y="2"
            width="96"
            height="96"
            rx="20"
            fill={isDark ? '#301020' : '#fbe6ec'}
            stroke={isDark ? '#541c35' : '#f6dbe3'}
            strokeWidth="1.5"
          />

          {animateDraw ? (
            <>
              {/* Animated Z-shaped Road Base */}
              <motion.path
                d="M 22 26 L 72 26 L 28 72 L 68 72"
                stroke={roadColor}
                strokeWidth="15"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0.8 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.95, ease: [0.25, 0.1, 0.25, 1] }}
              />

              {/* Road Arrow Tip at the end */}
              <motion.path
                d="M 66 62 L 80 72 L 66 82 Z"
                fill={roadColor}
                strokeLinejoin="round"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.25, delay: 0.88, ease: 'easeOut' }}
                style={{ transformOrigin: '73px 72px' }}
              />

              {/* White dashed centerline down the road - traces like sketched */}
              <motion.path
                d="M 24 26 L 70 26 L 30 72 L 68 72"
                stroke="#ffffff"
                strokeWidth="2.4"
                strokeDasharray="4 4"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.95 }}
                transition={{ duration: 1.05, delay: 0.1, ease: [0.25, 0.1, 0.25, 1] }}
                onAnimationComplete={() => {
                  onDrawComplete?.();
                }}
              />

              {/* Sparkle 1: Top Right */}
              <motion.g
                transform="translate(77, 16) scale(0.9)"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 0.9, opacity: 1 }}
                transition={{ duration: 0.3, delay: 1.0, ease: 'backOut' }}
              >
                <path
                  d="M 0 -7 Q 0 0 7 0 Q 0 0 0 7 Q 0 0 -7 0 Q 0 0 0 -7 Z"
                  fill={sparkleColor}
                />
              </motion.g>

              {/* Sparkle 2: Lower Left */}
              <motion.g
                transform="translate(16, 52) scale(0.65)"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 0.65, opacity: 1 }}
                transition={{ duration: 0.3, delay: 1.08, ease: 'backOut' }}
              >
                <path
                  d="M 0 -6 Q 0 0 6 0 Q 0 0 0 6 Q 0 0 -6 0 Q 0 0 0 -6 Z"
                  fill={sparkleSubtle}
                />
              </motion.g>

              {/* Flower 1: Beside upper turn */}
              <motion.g
                transform="translate(38, 14)"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.32, delay: 0.95, ease: 'backOut' }}
              >
                <path
                  d="M -2 4 C -7 6 -6 12 0 8 C 4 6 2 3 -2 4 Z"
                  fill="#8da38c"
                />
                <circle cx="0" cy="-4" r="3.2" fill={flowerPetal} />
                <circle cx="3.8" cy="-1.2" r="3.2" fill={flowerPetal} />
                <circle cx="2.4" cy="3.2" r="3.2" fill={flowerPetal} />
                <circle cx="-2.4" cy="3.2" r="3.2" fill={flowerPetal} />
                <circle cx="-3.8" cy="-1.2" r="3.2" fill={flowerPetal} />
                <circle cx="0" cy="0.5" r="2.2" fill={flowerCenter} />
              </motion.g>

              {/* Flower 2: Near bottom path */}
              <motion.g
                transform="translate(24, 82) scale(0.85)"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 0.85, opacity: 1 }}
                transition={{ duration: 0.32, delay: 1.12, ease: 'backOut' }}
              >
                <path
                  d="M 2 -4 C 7 -6 8 -11 1 -8 C -3 -6 -1 -3 2 -4 Z"
                  fill="#8da38c"
                />
                <circle cx="0" cy="-3.6" r="3" fill={flowerPetal} />
                <circle cx="3.4" cy="-1" r="3" fill={flowerPetal} />
                <circle cx="2" cy="3" r="3" fill={flowerPetal} />
                <circle cx="-2" cy="3" r="3" fill={flowerPetal} />
                <circle cx="-3.4" cy="-1" r="3" fill={flowerPetal} />
                <circle cx="0" cy="0.4" r="2" fill={flowerCenter} />
              </motion.g>
            </>
          ) : (
            <>
              {/* Static Z-shaped Road Base */}
              <path
                d="M 22 26 L 72 26 L 28 72 L 68 72"
                stroke={roadColor}
                strokeWidth="15"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Road Arrow Tip at the end */}
              <path
                d="M 66 62 L 80 72 L 66 82 Z"
                fill={roadColor}
                strokeLinejoin="round"
              />

              {/* White dashed centerline down the road */}
              <path
                d="M 24 26 L 70 26 L 30 72 L 68 72"
                stroke="#ffffff"
                strokeWidth="2.4"
                strokeDasharray="4 4"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.95"
              />

              {/* Sparkle 1: Top Right */}
              <g transform="translate(77, 16) scale(0.9)">
                <path
                  d="M 0 -7 Q 0 0 7 0 Q 0 0 0 7 Q 0 0 -7 0 Q 0 0 0 -7 Z"
                  fill={sparkleColor}
                />
              </g>

              {/* Sparkle 2: Lower Left */}
              <g transform="translate(16, 52) scale(0.65)">
                <path
                  d="M 0 -6 Q 0 0 6 0 Q 0 0 0 6 Q 0 0 -6 0 Q 0 0 0 -6 Z"
                  fill={sparkleSubtle}
                />
              </g>

              {/* Flower 1: Beside upper turn */}
              <g transform="translate(38, 14)">
                <path
                  d="M -2 4 C -7 6 -6 12 0 8 C 4 6 2 3 -2 4 Z"
                  fill="#8da38c"
                />
                <circle cx="0" cy="-4" r="3.2" fill={flowerPetal} />
                <circle cx="3.8" cy="-1.2" r="3.2" fill={flowerPetal} />
                <circle cx="2.4" cy="3.2" r="3.2" fill={flowerPetal} />
                <circle cx="-2.4" cy="3.2" r="3.2" fill={flowerPetal} />
                <circle cx="-3.8" cy="-1.2" r="3.2" fill={flowerPetal} />
                <circle cx="0" cy="0.5" r="2.2" fill={flowerCenter} />
              </g>

              {/* Flower 2: Near bottom path */}
              <g transform="translate(24, 82) scale(0.85)">
                <path
                  d="M 2 -4 C 7 -6 8 -11 1 -8 C -3 -6 -1 -3 2 -4 Z"
                  fill="#8da38c"
                />
                <circle cx="0" cy="-3.6" r="3" fill={flowerPetal} />
                <circle cx="3.4" cy="-1" r="3" fill={flowerPetal} />
                <circle cx="2" cy="3" r="3" fill={flowerPetal} />
                <circle cx="-2" cy="3" r="3" fill={flowerPetal} />
                <circle cx="-3.4" cy="-1" r="3" fill={flowerPetal} />
                <circle cx="0" cy="0.4" r="2" fill={flowerCenter} />
              </g>
            </>
          )}
        </svg>
      </div>
    </div>
  );
};
