import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Bell,
  Palette,
  Moon,
  Sun,
  Check,
  Star,
  Heart,
  RotateCcw,
  AlertTriangle,
  Activity,
  Smartphone,
  AlertCircle,
  Download,
} from 'lucide-react';
import { UserSettings, ThemeId } from '../types';
import { THEMES } from '../utils/themes';
import { usePWAInstall } from '../utils/usePWAInstall';
import {
  requestNotificationPermission,
  sendTestDailyNotification,
  getNotificationPermissionStatus,
} from '../utils/notificationService';

interface SettingsSectionProps {
  onBack: () => void;
  settings: UserSettings;
  onSaveSettings: (updated: UserSettings) => void;
  onTriggerTestNudge?: (message: string) => void;
  onResetData?: () => void;
  motionStatus?: string;
  isSupported?: boolean;
  activeSensorApi?: string;
  onRequestPermissions?: () => void;
  onSimulateStep?: () => void;
  debugMode?: boolean;
  onToggleDebugMode?: () => void;
  isDark?: boolean;
  onToggleDarkMode?: () => void;
}

const RATING_LABELS: Record<number, string> = {
  0: "Tap A Star To Rate Today's Walk",
  1: 'Gentle Pace 🌸',
  2: 'Steady Steps ✨',
  3: 'Refreshing Walk 🌷',
  4: 'Energized & Glowing 💖',
  5: 'Pure Bliss & Joy! 🌟',
};

export const SettingsSection: React.FC<SettingsSectionProps> = ({
  onBack,
  settings,
  onSaveSettings,
  onTriggerTestNudge,
  onResetData,
  motionStatus = 'prompt',
  isSupported = true,
  activeSensorApi = 'none',
  onRequestPermissions,
  onSimulateStep,
  debugMode = false,
  onToggleDebugMode,
  isDark = false,
  onToggleDarkMode,
}) => {
  const [formData, setFormData] = useState<UserSettings>(settings);
  const [goalInput, setGoalInput] = useState<string>(
    formData.dailyGoal ? formData.dailyGoal.toString() : ''
  );
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState<boolean>(false);
  const [resetSuccess, setResetSuccess] = useState<boolean>(false);
  const [stepTestCount, setStepTestCount] = useState<number>(0);
  const [testNotificationFeedback, setTestNotificationFeedback] = useState<string | null>(null);
  const [notificationPerm, setNotificationPerm] = useState<string>(getNotificationPermissionStatus());
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState<boolean>(false);

  const currentIsDark = typeof formData.darkMode === 'boolean' ? formData.darkMode : isDark;

  const update = (partial: Partial<UserSettings>) => {
    const updated = { ...formData, ...partial };
    setFormData(updated);
    onSaveSettings(updated);
  };

  const handleGoalPreset = (presetGoal: number) => {
    setGoalInput(presetGoal.toString());
    update({ dailyGoal: presetGoal });
  };

  const handleGoalChange = (raw: string) => {
    setGoalInput(raw);
    if (raw.trim() === '') {
      return;
    }
    const val = parseInt(raw, 10);
    if (!isNaN(val)) {
      update({ dailyGoal: val });
    }
  };

  const handleGoalBlur = () => {
    const trimmed = goalInput.trim();
    if (trimmed === '') {
      setGoalInput(formData.dailyGoal.toString());
      return;
    }
    const val = parseInt(trimmed, 10);
    if (!isNaN(val)) {
      setGoalInput(val.toString());
      update({ dailyGoal: val });
    } else {
      setGoalInput(formData.dailyGoal.toString());
    }
  };

  const handleGoalKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      (e.target as HTMLInputElement).blur();
    }
  };

  const handleToggleNotifications = async () => {
    const nextState = !formData.notifications.enabled;
    update({
      notifications: {
        ...formData.notifications,
        enabled: nextState,
        frequency: 'once',
      },
    });

    if (nextState) {
      const perm = await requestNotificationPermission();
      setNotificationPerm(perm);
      if (perm === 'granted') {
        const res = await sendTestDailyNotification();
        if (res.success) {
          setTestNotificationFeedback('Test push notification sent! 🔔');
          setTimeout(() => setTestNotificationFeedback(null), 3500);
        }
      }
    }
  };

  const handleSendTestNotification = async () => {
    const res = await sendTestDailyNotification();
    setNotificationPerm(getNotificationPermissionStatus());
    if (res.success) {
      setTestNotificationFeedback('Push notification delivered! 🔔');
    } else {
      setTestNotificationFeedback(res.error || 'Notification blocked by browser permissions');
    }
    setTimeout(() => setTestNotificationFeedback(null), 4000);
  };

  const handleToggleDnd = () => {
    update({
      notifications: {
        ...formData.notifications,
        dndEnabled: !formData.notifications.dndEnabled,
      },
    });
  };

  const handleThemeChange = (themeId: ThemeId) => {
    update({ theme: themeId });
  };

  const handleRatingSelect = (starIndex: number) => {
    const nextRating = formData.dayRating === starIndex ? 0 : starIndex;
    update({ dayRating: nextRating });
  };

  const currentRating = hoverRating !== null ? hoverRating : formData.dayRating || 0;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="w-full min-h-screen bg-[#fdf6f3] text-[#7a1f3d] flex flex-col p-4 sm:p-6"
    >
      <div className="w-full max-w-sm mx-auto flex flex-col flex-1 gap-4">
        {/* Top Bar */}
        <div className="flex items-center justify-between pb-2 border-b border-[#f6dbe3]/60">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#fbe6ec] text-xs text-[#7a1f3d] hover:bg-[#f6dbe3] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>

          <h2 className="font-serif-display text-base font-medium text-[#7a1f3d]">
            Settings & Preferences
          </h2>
        </div>

        {/* User Name Card */}
        <div className="bg-[#fbe6ec] rounded-[22px] p-4 flex flex-col gap-2">
          <label className="text-xs font-medium text-[#7a1f3d]">
            Your Preferred Name
          </label>
          <input
            id="settings-user-name-input"
            type="text"
            value={formData.userName}
            onChange={(e) => update({ userName: e.target.value })}
            placeholder="Enter Your Name"
            className="w-full px-3.5 py-2 rounded-full bg-[#fdf6f3] text-xs text-[#7a1f3d] outline-none border border-[#f6dbe3] focus:border-[#97294f]"
          />
          <p className="text-[11px] text-[#b06b83]">
            Greeting:{' '}
            <span className="font-medium text-[#97294f]">
              Hello {formData.userName.trim() ? formData.userName.trim() : 'Beautiful'}
            </span>
          </p>
        </div>

        {/* 1. Custom Step Goal Input */}
        <div className="bg-[#fbe6ec] rounded-[22px] p-4 flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-[#7a1f3d]">
              Custom Daily Step Goal
            </label>
            <span className="text-xs text-[#97294f] font-medium">
              {formData.dailyGoal.toLocaleString()} Steps
            </span>
          </div>

          <input
            id="settings-custom-goal-input"
            type="number"
            value={goalInput}
            onFocus={(e) => e.target.select()}
            onChange={(e) => handleGoalChange(e.target.value)}
            onBlur={handleGoalBlur}
            onKeyDown={handleGoalKeyDown}
            placeholder="Enter Your Daily Goal (e.g. 10000)"
            className="w-full px-3.5 py-2 rounded-full bg-[#fdf6f3] text-xs text-[#7a1f3d] outline-none border border-[#f6dbe3] focus:border-[#97294f]"
          />

          {/* Quick Presets */}
          <div className="grid grid-cols-4 gap-1.5 pt-1">
            {[6000, 8000, 10000, 12000].map((preset) => (
              <button
                key={preset}
                onClick={() => handleGoalPreset(preset)}
                className={`py-1 rounded-full text-[11px] transition-all ${
                  formData.dailyGoal === preset
                    ? 'bg-[#97294f] text-[#fdf6f3]'
                    : 'bg-[#fdf6f3] text-[#7a1f3d] hover:bg-[#f6dbe3]'
                }`}
              >
                {preset / 1000}k
              </button>
            ))}
          </div>
        </div>

        {/* Motion Sensor & Accelerometer Status Card */}
        <div className="bg-[#fbe6ec] rounded-[22px] p-4 flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#7a1f3d]">
              <Activity className="w-3.5 h-3.5 text-[#97294f]" />
              <span>Motion Sensor & Accelerometer</span>
            </div>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                !isSupported || motionStatus === 'unsupported'
                  ? 'bg-[#f6dbe3] text-[#7a1f3d]'
                  : motionStatus === 'granted'
                  ? 'bg-[#e8f5e9] text-[#2e7d32]'
                  : 'bg-[#fff3e0] text-[#e65100]'
              }`}
            >
              {!isSupported || motionStatus === 'unsupported'
                ? 'Not Supported'
                : motionStatus === 'granted'
                ? 'Active'
                : 'Permission Needed'}
            </span>
          </div>

          <p className="text-[11px] text-[#b06b83] leading-relaxed">
            {!isSupported || motionStatus === 'unsupported'
              ? 'This device/browser does not have an accelerometer. Please open Soza on a mobile phone (Chrome or Safari) to count steps automatically.'
              : motionStatus === 'granted'
              ? 'Rhythm-validated step detection active via DeviceMotion (10.5–25 m/s² peaks, 3-step rhythm, ≤300 °/s rotation).'
              : 'Permission is needed to access DeviceMotion sensors and detect your footsteps in real time.'}
          </p>

          <div className="flex items-center gap-2 pt-1">
            {motionStatus !== 'granted' && isSupported && motionStatus !== 'unsupported' && onRequestPermissions && (
              <button
                type="button"
                onClick={onRequestPermissions}
                className="flex-1 py-1.5 px-3 rounded-full bg-[#97294f] text-[#fdf6f3] text-xs font-normal hover:opacity-95 transition-all"
              >
                Enable Motion Sensor 🚶
              </button>
            )}

            {onSimulateStep && (
              <button
                type="button"
                id="test-sensor-step-btn"
                onClick={() => {
                  onSimulateStep();
                  setStepTestCount((c) => c + 1);
                }}
                className="py-1.5 px-3 rounded-full bg-[#fdf6f3] text-[#7a1f3d] border border-[#f6dbe3] text-xs hover:bg-[#f6dbe3] transition-all flex items-center gap-1"
              >
                <span>Test 1 Step</span>
                {stepTestCount > 0 && (
                  <span className="text-[10px] bg-[#97294f] text-[#fdf6f3] rounded-full px-1.5">
                    +{stepTestCount}
                  </span>
                )}
              </button>
            )}
          </div>

          {onToggleDebugMode && (
            <div className="pt-2 mt-1 border-t border-[#f6dbe3]/80 flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-[11px] font-medium text-[#7a1f3d]">
                  Console Step Debug Logs
                </span>
                <span className="text-[10px] text-[#b06b83]">
                  Also logs each peak and rejection reason to browser console
                </span>
              </div>
              <button
                id="toggle-step-debug-btn"
                type="button"
                onClick={onToggleDebugMode}
                aria-label="Toggle On-Screen Step Debug Panel"
                className={`w-10 h-5 rounded-full transition-colors relative p-0.5 ${
                  debugMode ? 'bg-[#97294f]' : 'bg-[#f6dbe3]'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-[#fdf6f3] transition-transform ${
                    debugMode ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          )}
        </div>

        {/* Install App Card (improves background tracking, offline access & daily reminders) */}
        {!isInstalled && (isInstallable || isIOS) && (
          <div className="bg-[#fbe6ec] rounded-[22px] p-4 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#7a1f3d]">
                <Smartphone className="w-3.5 h-3.5 text-[#97294f]" />
                <span>Install Soza on Home Screen</span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#fdf6f3] text-[#97294f] font-medium">
                App Mode
              </span>
            </div>
            <p className="text-[11px] text-[#b06b83] leading-relaxed">
              Installing Soza lets it run offline, recover background walks cleanly, and deliver daily reminders reliably.
            </p>
            {isInstallable ? (
              <button
                id="install-pwa-btn"
                type="button"
                onClick={install}
                className="w-full py-2 rounded-full bg-[#97294f] text-[#fdf6f3] text-xs font-normal flex items-center justify-center gap-1.5 hover:opacity-95 active:scale-[0.99] transition-all"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Install Soza App</span>
              </button>
            ) : (
              <>
                <button
                  id="install-ios-guide-btn"
                  type="button"
                  onClick={() => setShowIOSGuide((v) => !v)}
                  className="w-full py-2 rounded-full bg-[#97294f] text-[#fdf6f3] text-xs font-normal flex items-center justify-center gap-1.5 hover:opacity-95 transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Add to iPhone Home Screen</span>
                </button>
                {showIOSGuide && (
                  <div className="text-[11px] text-[#7a1f3d] bg-[#fdf6f3] rounded-[14px] p-3 border border-[#f6dbe3] leading-relaxed">
                    1. Tap the <strong>Share</strong> button in Safari&apos;s bottom bar.
                    <br />
                    2. Scroll down and tap <strong>Add to Home Screen</strong>.
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* 2. Motivational Notifications Toggle & Test */}
        <div className="bg-[#fbe6ec] rounded-[22px] p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-medium text-[#7a1f3d]">
              <Bell className="w-3.5 h-3.5 text-[#97294f]" />
              <span>Allow Motivational Notifications</span>
            </div>
            <button
              id="toggle-notifications-btn"
              onClick={handleToggleNotifications}
              className={`w-10 h-5 rounded-full transition-colors relative p-0.5 ${
                formData.notifications.enabled ? 'bg-[#97294f]' : 'bg-[#f6dbe3]'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-[#fdf6f3] transition-transform ${
                  formData.notifications.enabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Test Push Notification button */}
          {formData.notifications.enabled && (
            <div className="pt-2 border-t border-[#f6dbe3]/80 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-[#b06b83]">
                  Status: {notificationPerm === 'granted' ? 'Allowed 🌸' : 'Permission needed'}
                </span>
                <button
                  id="send-test-push-btn"
                  onClick={handleSendTestNotification}
                  className="px-3 py-1 rounded-full bg-[#fdf6f3] text-[#97294f] text-[11px] font-normal hover:bg-[#f6dbe3] transition-colors border border-[#f6dbe3] active:scale-95"
                >
                  Send Test Push 🔔
                </button>
              </div>

              {testNotificationFeedback && (
                <div className="text-[11px] text-[#97294f] bg-[#fdf6f3] px-2.5 py-1.5 rounded-xl border border-[#f6dbe3] flex items-center gap-1.5">
                  <Check className="w-3 h-3 text-[#97294f] shrink-0" />
                  <span>{testNotificationFeedback}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 3. Do Not Disturb (DND) */}
        <div className="bg-[#fbe6ec] rounded-[22px] p-4 flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#7a1f3d]">
              <Moon className="w-3.5 h-3.5 text-[#97294f]" />
              <span>Do Not Disturb</span>
            </div>
            <button
              onClick={handleToggleDnd}
              className={`w-10 h-5 rounded-full transition-colors relative p-0.5 ${
                formData.notifications.dndEnabled ? 'bg-[#97294f]' : 'bg-[#f6dbe3]'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-[#fdf6f3] transition-transform ${
                  formData.notifications.dndEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {formData.notifications.dndEnabled && (
            <div className="flex items-center justify-between gap-3 pt-2 text-xs">
              <div className="flex-1 flex flex-col gap-1">
                <span className="text-[11px] text-[#b06b83]">Quiet From</span>
                <input
                  type="time"
                  value={formData.notifications.dndStart}
                  onChange={(e) =>
                    update({
                      notifications: {
                        ...formData.notifications,
                        dndStart: e.target.value,
                      },
                    })
                  }
                  className="px-2.5 py-1 rounded-full bg-[#fdf6f3] text-xs text-[#7a1f3d] outline-none border border-[#f6dbe3]"
                />
              </div>

              <div className="flex-1 flex flex-col gap-1">
                <span className="text-[11px] text-[#b06b83]">Quiet Until</span>
                <input
                  type="time"
                  value={formData.notifications.dndEnd}
                  onChange={(e) =>
                    update({
                      notifications: {
                        ...formData.notifications,
                        dndEnd: e.target.value,
                      },
                    })
                  }
                  className="px-2.5 py-1 rounded-full bg-[#fdf6f3] text-xs text-[#7a1f3d] outline-none border border-[#f6dbe3]"
                />
              </div>
            </div>
          )}
        </div>

        {/* Dark Mode Toggle Card */}
        <div className="bg-[#fbe6ec] rounded-[22px] p-4 flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-medium text-[#7a1f3d]">
              {currentIsDark ? (
                <Moon className="w-3.5 h-3.5 text-[#97294f]" />
              ) : (
                <Sun className="w-3.5 h-3.5 text-[#97294f]" />
              )}
              <span>Dark Theme (Velvet Rose & Maroon)</span>
            </div>
            <button
              id="settings-dark-mode-toggle"
              type="button"
              onClick={() => {
                const nextDark = !currentIsDark;
                update({ darkMode: nextDark });
                if (onToggleDarkMode) {
                  onToggleDarkMode();
                }
              }}
              className={`w-10 h-5 rounded-full transition-colors relative p-0.5 ${
                currentIsDark ? 'bg-[#97294f]' : 'bg-[#f6dbe3]'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-[#fdf6f3] transition-transform ${
                  currentIsDark ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
          <p className="text-[11px] text-[#b06b83]">
            {currentIsDark
              ? 'On-brand deep rose and maroon dark palette active.'
              : 'Switch to a soothing dark maroon theme that stays consistent with the pink brand palette.'}
          </p>
        </div>

        {/* 5. Color Theme Picker */}
        <div className="bg-[#fbe6ec] rounded-[22px] p-4 flex flex-col gap-2.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#7a1f3d]">
            <Palette className="w-3.5 h-3.5 text-[#97294f]" />
            <span>Color Theme Presets</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(THEMES) as ThemeId[]).map((tid) => {
              const t = THEMES[tid];
              const isSelected = formData.theme === tid;

              return (
                <button
                  key={tid}
                  onClick={() => handleThemeChange(tid)}
                  className={`p-2.5 rounded-[16px] text-left flex items-center justify-between border transition-all ${
                    isSelected
                      ? 'border-[#97294f] bg-[#fdf6f3]'
                      : 'border-transparent bg-[#fdf6f3]/60 hover:bg-[#fdf6f3]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-4 h-4 rounded-full border border-[#f6dbe3]"
                      style={{ backgroundColor: t.ringProgress }}
                    />
                    <span className="text-xs text-[#7a1f3d] capitalize">
                      {t.name}
                    </span>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#97294f]" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* 6. Rating System (Replaced Remarks Section - Clean, No Badges) */}
        <div className="bg-[#fbe6ec] rounded-[22px] p-4 flex flex-col items-center text-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#7a1f3d]">
            <Star className="w-3.5 h-3.5 text-[#97294f] fill-[#97294f]" />
            <span>Daily Walk Rating</span>
          </div>

          <p className="text-[11px] text-[#b06b83]">
            How did your steps and movement feel today?
          </p>

          {/* 5-Star Interactive Rating */}
          <div className="flex items-center justify-center gap-2 py-1">
            {[1, 2, 3, 4, 5].map((star) => {
              const isFilled = star <= currentRating;
              return (
                <button
                  key={star}
                  type="button"
                  onClick={() => handleRatingSelect(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(null)}
                  className="p-1 rounded-full transition-transform hover:scale-115 active:scale-95 focus:outline-none"
                  title={`Rate ${star} Star${star > 1 ? 's' : ''}`}
                >
                  <Star
                    className={`w-6 h-6 transition-colors ${
                      isFilled
                        ? 'text-[#97294f] fill-[#97294f]'
                        : 'text-[#d889a2] fill-transparent'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <span className="text-xs font-medium text-[#97294f] transition-all min-h-[1.25rem]">
            {RATING_LABELS[currentRating] || RATING_LABELS[0]}
          </span>
        </div>

        {/* 7. Reset Data Option (Clear step history, streaks, and progress with confirmation prompt) */}
        <div className="bg-[#fbe6ec] rounded-[22px] p-4 flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#7a1f3d]">
              <RotateCcw className="w-3.5 h-3.5 text-[#97294f]" />
              <span>Reset Data</span>
            </div>
            {resetSuccess && (
              <span className="text-[10px] text-[#97294f] font-medium bg-[#fdf6f3] px-2 py-0.5 rounded-full animate-pulse">
                Data Reset Successfully 🌸
              </span>
            )}
          </div>

          <p className="text-[11px] text-[#b06b83] leading-relaxed">
            Clear all recorded steps, past datewise history, and streak records back to zero.
          </p>

          <button
            type="button"
            onClick={() => setShowResetConfirm(true)}
            className="w-full py-2.5 rounded-full bg-[#fdf6f3] text-[#97294f] border border-[#f6dbe3] text-xs font-medium flex items-center justify-center gap-1.5 hover:bg-[#97294f] hover:text-[#fdf6f3] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All Data</span>
          </button>
        </div>

        {/* Required Footer Message */}
        <div className="pt-2 pb-6 flex flex-col items-center justify-center text-center">
          <p className="text-xs text-[#7a1f3d] font-serif-display font-medium tracking-wide flex items-center justify-center gap-1">
            <span>Made With</span>
            <span className="text-[#97294f]">💗</span>
          </p>
          <span className="text-[10px] text-[#b06b83] mt-0.5">
            Soza • Version 1.2
          </span>
        </div>
      </div>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#7a1f3d]/30 backdrop-blur-[2px]">
          <div className="absolute inset-0" onClick={() => setShowResetConfirm(false)} />
          <div className="relative w-full max-w-xs bg-[#fdf6f3] rounded-[24px] p-5 shadow-2xl border border-[#f6dbe3] z-10 flex flex-col items-center text-center">
            <div className="w-11 h-11 rounded-full bg-[#fbe6ec] text-[#97294f] flex items-center justify-center mb-3">
              <AlertTriangle className="w-5 h-5" />
            </div>

            <h4 className="font-serif-display text-base font-medium text-[#7a1f3d]">
              Reset All Step Data?
            </h4>

            <p className="text-xs text-[#b06b83] mt-1.5 leading-relaxed">
              This will clear today's steps, past datewise history, and streak records back to zero. This action cannot be undone.
            </p>

            <div className="w-full flex flex-col gap-2 mt-4">
              <button
                type="button"
                onClick={() => {
                  if (onResetData) {
                    onResetData();
                  }
                  setShowResetConfirm(false);
                  setResetSuccess(true);
                  setTimeout(() => setResetSuccess(false), 3000);
                }}
                className="w-full py-2.5 rounded-full bg-[#97294f] text-[#fdf6f3] text-xs font-medium hover:opacity-95 transition-opacity"
              >
                Yes, Reset Everything
              </button>

              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="w-full py-2 rounded-full bg-[#fbe6ec] text-[#7a1f3d] text-xs font-normal hover:bg-[#f6dbe3] transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};
