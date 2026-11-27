import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Activity, X, ShieldCheck, AlertCircle, Bell, Smartphone } from 'lucide-react';

interface PermissionPromptProps {
  isOpen: boolean;
  onGrant: () => void;
  onDismiss: () => void;
  motionStatus: 'prompt' | 'granted' | 'denied' | 'unsupported' | string;
  notificationStatus?: NotificationPermission | 'unsupported';
  isSupported?: boolean;
}

export const PermissionPrompt: React.FC<PermissionPromptProps> = ({
  isOpen,
  onGrant,
  onDismiss,
  motionStatus,
  notificationStatus = 'default',
  isSupported = true,
}) => {
  if (!isOpen) return null;

  const isMotionUnsupported = motionStatus === 'unsupported' || !isSupported;
  const isDenied = motionStatus === 'denied';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center p-4 bg-[#7a1f3d]/30 backdrop-blur-[2px]">
        <motion.div
          initial={{ y: 40, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 40, opacity: 0, scale: 0.96 }}
          transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          className="relative w-full max-w-sm bg-[#fdf6f3] rounded-[26px] p-5 shadow-2xl border border-[#f6dbe3] flex flex-col items-center text-center"
        >
          {/* Close button */}
          <button
            id="close-permission-prompt-btn"
            onClick={onDismiss}
            aria-label="Close"
            className="absolute top-3.5 right-3.5 w-7 h-7 rounded-full bg-[#fbe6ec] text-[#97294f] flex items-center justify-center hover:bg-[#f6dbe3] transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>

          {/* Icon */}
          <div className="w-12 h-12 rounded-full bg-[#fbe6ec] flex items-center justify-center text-[#97294f] mb-2.5">
            {isMotionUnsupported ? (
              <Bell className="w-6 h-6 text-[#97294f]" />
            ) : (
              <Activity className="w-6 h-6 text-[#97294f]" />
            )}
          </div>

          {/* Headline & Description */}
          {isMotionUnsupported ? (
            <>
              <div className="text-[11px] font-medium text-[#97294f] uppercase tracking-wider mb-1">
                Permissions & Notifications
              </div>
              <h3 className="font-serif-display text-xl font-medium text-[#7a1f3d] tracking-tight">
                Daily Walk Notifications
              </h3>
              <p className="text-xs text-[#b06b83] mt-2 max-w-xs leading-relaxed">
                Allow Soza to send you 1 gentle motivational push notification per day. Motion step sensors require a mobile smartphone.
              </p>
              <div className="w-full my-3 p-3 rounded-[18px] bg-[#fbe6ec] flex flex-col gap-2 text-left border border-[#f6dbe3]">
                <div className="flex items-start gap-2 text-xs text-[#7a1f3d]">
                  <Bell className="w-4 h-4 text-[#97294f] shrink-0 mt-0.5" />
                  <span>1 daily sequential push reminder (quiet hours respected)</span>
                </div>
                <div className="flex items-start gap-2 text-xs text-[#7a1f3d]">
                  <Smartphone className="w-4 h-4 text-[#97294f] shrink-0 mt-0.5" />
                  <span>Open on mobile Chrome or Safari to count real footsteps</span>
                </div>
              </div>
              <button
                id="unsupported-grant-btn"
                onClick={onGrant}
                className="w-full py-2.5 rounded-full bg-[#97294f] text-[#fdf6f3] text-sm font-normal hover:opacity-95 active:scale-[0.99] transition-all shadow-sm"
              >
                Allow Push Notifications 🔔
              </button>
              <button
                onClick={onDismiss}
                className="w-full py-1.5 text-xs text-[#b06b83] hover:text-[#7a1f3d] transition-colors mt-1"
              >
                Maybe Later
              </button>
            </>
          ) : isDenied ? (
            <>
              <div className="text-[11px] font-medium text-[#97294f] uppercase tracking-wider mb-1">
                Sensor & Notification Access
              </div>
              <h3 className="font-serif-display text-xl font-medium text-[#7a1f3d] tracking-tight">
                Permissions Restricted
              </h3>
              <p className="text-xs text-[#b06b83] mt-2 max-w-xs leading-relaxed">
                Motion sensor or notification access was restricted. Please allow permissions in your browser settings so Soza can count steps and deliver your 1 daily walk reminder.
              </p>
              <div className="w-full my-3.5 p-3 rounded-[18px] bg-[#fbe6ec] flex flex-col gap-2 text-left">
                <div className="flex items-center gap-2 text-xs text-[#7a1f3d]">
                  <ShieldCheck className="w-4 h-4 text-[#97294f] shrink-0" />
                  <span>Tap the site settings icon in the browser address bar</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-[#7a1f3d]">
                  <ShieldCheck className="w-4 h-4 text-[#97294f] shrink-0" />
                  <span>Enable Motion Sensors and Notifications</span>
                </div>
              </div>
              <button
                id="retry-permission-btn"
                onClick={onGrant}
                className="w-full py-2.5 rounded-full bg-[#97294f] text-[#fdf6f3] text-sm font-normal hover:opacity-95 active:scale-[0.99] transition-all"
              >
                Try Enabling Again 🌸
              </button>
              <button
                onClick={onDismiss}
                className="w-full py-1.5 text-xs text-[#b06b83] hover:text-[#7a1f3d] transition-colors mt-1"
              >
                Dismiss
              </button>
            </>
          ) : (
            <>
              <div className="text-[11px] font-medium text-[#97294f] uppercase tracking-wider mb-1">
                First-Time Setup
              </div>
              <h3 className="font-serif-display text-xl font-medium text-[#7a1f3d] tracking-tight">
                Enable Step & Push Permissions
              </h3>
              <p className="text-xs text-[#b06b83] mt-2 max-w-xs leading-relaxed">
                Soza needs motion sensor access to count your walking steps, and notification permission to send you 1 gentle daily reminder.
              </p>

              <div className="w-full my-3.5 p-3 rounded-[18px] bg-[#fbe6ec] flex flex-col gap-2 text-left border border-[#f6dbe3]">
                <div className="flex items-center gap-2.5 text-xs text-[#7a1f3d]">
                  <ShieldCheck className="w-4 h-4 text-[#97294f] shrink-0" />
                  <span>Real-time footstep cadence & accelerometer detection</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-[#7a1f3d]">
                  <Bell className="w-4 h-4 text-[#97294f] shrink-0" />
                  <span>1 gentle daily walk notification (DND respected)</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-[#7a1f3d]">
                  <ShieldCheck className="w-4 h-4 text-[#97294f] shrink-0" />
                  <span>Private & battery-efficient on-device processing</span>
                </div>
              </div>

              <div className="w-full flex flex-col gap-2">
                <button
                  id="grant-motion-permission-btn"
                  onClick={onGrant}
                  className="w-full py-2.5 rounded-full bg-[#97294f] text-[#fdf6f3] text-sm font-normal hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2 shadow-sm"
                >
                  <span>Allow Permissions 🌸</span>
                </button>
                <button
                  id="maybe-later-permission-btn"
                  onClick={onDismiss}
                  className="w-full py-1.5 text-xs text-[#b06b83] hover:text-[#7a1f3d] transition-colors"
                >
                  Maybe Later
                </button>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
