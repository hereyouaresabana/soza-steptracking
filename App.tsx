import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Settings as SettingsIcon,
  Share2,
  Footprints,
  Activity,
  AlertCircle,
  Sun,
  Moon,
} from 'lucide-react';
import { SozaLogo } from './components/SozaLogo';
import { ProgressRing } from './components/ProgressRing';
import { StatCards } from './components/StatCards';
import { ShareModal } from './components/ShareModal';
import { GreetingSplash } from './components/GreetingSplash';
import { StepTimelinePage } from './components/StepTimelinePage';
import { HistorySection } from './components/HistorySection';
import { SettingsSection } from './components/SettingsSection';
import { GoalCelebrationOverlay } from './components/GoalCelebrationOverlay';
import { SevenDayStreakOverlay } from './components/SevenDayStreakOverlay';
import { PermissionPrompt } from './components/PermissionPrompt';
import { useStepTracker } from './utils/useStepTracker';
import {
  checkAndSendDailyNotification,
  requestNotificationPermission,
  getNotificationPermissionStatus,
  initServiceWorkerNotificationSync,
  syncConfigToServiceWorker,
} from './utils/notificationService';
import {
  loadTodaySteps,
  saveTodaySteps,
  loadTodayHourly,
  addStepsToCurrentHour,
  loadHistory,
  resetAllData,
  loadSettings,
  saveSettings,
  loadDarkMode,
  saveDarkMode,
  checkAndRolloverDay,
  DEFAULT_NUDGES,
  calculateDistanceKm,
  calculateCalories,
  calculateStreak,
  loadPastStreaks,
  getMilestones,
} from './utils/stepStorage';
import { THEMES, getActiveTheme } from './utils/themes';
import { DayHistory, UserSettings, HourlyStep, StreakRecord, Milestone } from './types';

export default function App() {
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return typeof settings.darkMode === 'boolean' ? settings.darkMode : loadDarkMode();
  });
  const [goal, setGoal] = useState<number>(() =>
    typeof settings.dailyGoal === 'number' && !isNaN(settings.dailyGoal)
      ? settings.dailyGoal
      : 10000
  );
  const [todaySteps, setTodaySteps] = useState<number>(() => loadTodaySteps());
  const [todayHourly, setTodayHourly] = useState<HourlyStep[]>(() =>
    loadTodayHourly(todaySteps)
  );
  const [history, setHistory] = useState<DayHistory[]>(() =>
    loadHistory(settings.dailyGoal)
  );

  // App Navigation View
  const [currentView, setCurrentView] = useState<'home' | 'timeline' | 'history' | 'settings'>('home');

  // Splash State
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [showPermissionPrompt, setShowPermissionPrompt] = useState<boolean>(false);

  // Modals & Overlays
  const [showShare, setShowShare] = useState<boolean>(false);
  const [showCelebration, setShowCelebration] = useState<boolean>(false);
  const [showStreakMilestone, setShowStreakMilestone] = useState<boolean>(false);

  const prevStepsRef = useRef<number>(todaySteps);
  const prevStreakRef = useRef<number>(0);

  // Register service worker for offline shell + background daily push notifications
  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then(() => {
          syncConfigToServiceWorker(settings.notifications);
        })
        .catch((err) => {
          console.log('SW registration note:', err);
        });
    }
    const unsubscribeSwSync = initServiceWorkerNotificationSync();
    return () => {
      unsubscribeSwSync();
    };
  }, []);

  // Sync dark class on document / body
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.body.style.backgroundColor = '#1d0813';
    } else {
      document.documentElement.classList.remove('dark');
      document.body.style.backgroundColor = '#fdf6f3';
    }
  }, [isDarkMode]);

  const handleToggleDarkMode = () => {
    const nextDark = !isDarkMode;
    setIsDarkMode(nextDark);
    saveDarkMode(nextDark);
    const updated = { ...settings, darkMode: nextDark };
    setSettings(updated);
    saveSettings(updated);
  };

  const handleSaveSettings = (updated: UserSettings) => {
    setSettings(updated);
    saveSettings(updated);
    if (typeof updated.darkMode === 'boolean' && updated.darkMode !== isDarkMode) {
      setIsDarkMode(updated.darkMode);
      saveDarkMode(updated.darkMode);
    }
  };

  // Real Accelerometer & Motion Sensor Step Tracker (single DeviceMotion + StepDetector pipeline)
  const {
    isSupported,
    motionPermission,
    activeSensorApi,
    stepDetectedPulse,
    debugMode,
    toggleDebugMode,
    requestPermissions,
    simulateStep,
  } = useStepTracker({
    onStepIncrement: (added) => {
      handleAddSteps(added);
    },
    strideLengthMeters: settings.strideLengthMeters || 0.76,
    autoStart: true,
  });

  // Prompt for permissions on first use after splash
  useEffect(() => {
    if (!showSplash && !settings.hasRequestedPermissions) {
      const timer = setTimeout(() => {
        setShowPermissionPrompt(true);
      }, 900);
      return () => clearTimeout(timer);
    }
  }, [showSplash, settings.hasRequestedPermissions]);

  const handleGrantPermissions = async () => {
    setShowPermissionPrompt(false);
    const updated = { ...settings, hasRequestedPermissions: true };
    handleSaveSettings(updated);

    // Request notification and motion sensor permissions
    await requestNotificationPermission();
    await requestPermissions();

    // Check and trigger today's daily notification if eligible
    checkAndSendDailyNotification(updated.notifications);
  };

  const handleDismissPermissions = () => {
    setShowPermissionPrompt(false);
    const updated = { ...settings, hasRequestedPermissions: true };
    handleSaveSettings(updated);
  };

  // Theme configuration
  const theme = getActiveTheme(settings.theme, isDarkMode);

  // Sync goal with settings
  useEffect(() => {
    setGoal(settings.dailyGoal);
  }, [settings.dailyGoal]);

  // Gentle flower-tone confetti
  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 75,
        spread: 80,
        origin: { y: 0.55 },
        colors: [theme.ringProgress, theme.card, theme.ringTrack, '#f4b5c7', theme.primary],
        shapes: ['circle'],
        scalar: 1.25,
      });
    } catch (e) {
      // safe fallback
    }
  };

  // Persist steps & trigger celebration if crossed
  useEffect(() => {
    saveTodaySteps(todaySteps);

    // If steps just crossed goal, trigger full-screen celebration
    if (prevStepsRef.current < goal && todaySteps >= goal) {
      setShowCelebration(true);
      triggerConfetti();
    }
    prevStepsRef.current = todaySteps;
  }, [todaySteps, goal]);

  const handleAddSteps = (added: number) => {
    setTodaySteps((prev) => {
      const next = prev + added;
      if (prev < goal && next >= goal) {
        setShowCelebration(true);
        triggerConfetti();
      }
      return next;
    });
    setTodayHourly((prev) => addStepsToCurrentHour(added, prev));
  };

  const handleResetAllData = () => {
    const res = resetAllData();
    setTodaySteps(0);
    setTodayHourly(res.todayHourly);
    setHistory([]);
    prevStepsRef.current = 0;
    setIsDarkMode(false);
    saveDarkMode(false);
    const updated = { ...settings, bestStreak: 0, dayRating: 0, darkMode: false };
    handleSaveSettings(updated);
  };

  // Real push notifications scheduler + overnight background day rollover check:
  // Delivers 1 notification per day (both in-app and via SW Periodic Sync), DND respected
  useEffect(() => {
    checkAndSendDailyNotification(settings.notifications);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        const rolled = checkAndRolloverDay(goal);
        if (rolled) {
          setTodaySteps(rolled.todaySteps);
          setTodayHourly(rolled.todayHourly);
          setHistory(rolled.history);
          prevStepsRef.current = 0;
        }
        checkAndSendDailyNotification(settings.notifications);
      } else {
        // Persist latest state before going into background
        saveTodaySteps(todaySteps);
        syncConfigToServiceWorker(settings.notifications);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    // Periodic check (every 60 seconds) to deliver notification once quiet hours end or day rolls over
    const interval = setInterval(() => {
      const rolled = checkAndRolloverDay(goal);
      if (rolled) {
        setTodaySteps(rolled.todaySteps);
        setTodayHourly(rolled.todayHourly);
        setHistory(rolled.history);
        prevStepsRef.current = 0;
      }
      checkAndSendDailyNotification(settings.notifications);
    }, 60 * 1000);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      clearInterval(interval);
    };
  }, [settings.notifications, goal, todaySteps]);

  const distanceKm = calculateDistanceKm(todaySteps, settings.strideLengthMeters);
  const caloriesKcal = calculateCalories(todaySteps, settings.weightKg);
  const streak = calculateStreak(todaySteps, goal, history);
  const streaksLog: StreakRecord[] = loadPastStreaks(streak);
  const totalAllSteps = history.reduce((a, b) => a + b.steps, todaySteps);
  const milestones: Milestone[] = getMilestones(
    todaySteps,
    totalAllSteps,
    streak,
    settings.bestStreak || 0
  );

  // Update best streak achieved in settings when current streak exceeds it
  useEffect(() => {
    if (streak > (settings.bestStreak || 0)) {
      handleSaveSettings({ ...settings, bestStreak: streak });
    }
  }, [streak, settings.bestStreak]);

  // Trigger 7-day streak milestone animation when reaching 7 days
  useEffect(() => {
    if (prevStreakRef.current > 0 && prevStreakRef.current < 7 && streak >= 7) {
      const timer = setTimeout(() => {
        setShowStreakMilestone(true);
      }, showCelebration ? 2400 : 400);
      return () => clearTimeout(timer);
    }
    prevStreakRef.current = streak;
  }, [streak, showCelebration]);

  // Greeting Splash Screen (shown every time app opens until single tap anywhere)
  if (showSplash) {
    return (
      <GreetingSplash
        userName={settings.userName}
        streak={streak}
        onDismiss={() => setShowSplash(false)}
        isDark={isDarkMode}
      />
    );
  }

  return (
    <>
      {/* 3. Step Timeline View (Digital Wellbeing / Screen Time style hourly breakdown) */}
      {currentView === 'timeline' && (
        <StepTimelinePage
          onBack={() => setCurrentView('home')}
          totalSteps={todaySteps}
          goal={goal}
          hourlySteps={todayHourly}
          dateLabel="Today's Hourly Walk Rhythm"
        />
      )}

      {/* 4. Full History Section (Trends, Daily Breakdown, Streaks & Milestones) */}
      {currentView === 'history' && (
        <HistorySection
          onBack={() => setCurrentView('home')}
          history={history}
          currentStreak={streak}
          bestStreak={settings.bestStreak || 12}
          streaksLog={streaksLog}
          milestones={milestones}
          goal={goal}
          onTriggerStreakMilestone={() => setShowStreakMilestone(true)}
        />
      )}

      {/* 5. Settings Section */}
      {currentView === 'settings' && (
        <SettingsSection
          onBack={() => setCurrentView('home')}
          settings={settings}
          onSaveSettings={handleSaveSettings}
          onResetData={handleResetAllData}
          motionStatus={motionPermission}
          isSupported={isSupported}
          activeSensorApi={activeSensorApi}
          onRequestPermissions={requestPermissions}
          onSimulateStep={simulateStep}
          debugMode={debugMode}
          onToggleDebugMode={toggleDebugMode}
          isDark={isDarkMode}
          onToggleDarkMode={handleToggleDarkMode}
        />
      )}

      {/* 6. Primary Home View */}
      {currentView === 'home' && (
        <div
          style={{ backgroundColor: theme.bg, color: theme.primary }}
          className="min-h-screen flex flex-col items-center justify-between p-5 sm:p-7 select-none transition-colors duration-300"
        >
          <main className="w-full max-w-sm flex flex-col flex-1 justify-between gap-3">
            {/* Top Navigation Row: Dark Mode toggle on the top-left, Settings on the top-right */}
            <header className="flex flex-col items-center pt-1 pb-1 relative">
              <div className="w-full flex items-center justify-between z-10">
                {/* Dark Mode toggle icon in the top-left corner */}
                <button
                  id="dark-mode-toggle-btn"
                  onClick={handleToggleDarkMode}
                  aria-label={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                  title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all active:scale-95 border shadow-sm ${
                    isDarkMode
                      ? 'bg-[#301020] text-[#ec678e] border-[#541c35] hover:bg-[#42172b]'
                      : 'bg-[#fbe6ec] text-[#97294f] border-[#f6dbe3] hover:bg-[#f6dbe3]'
                  }`}
                >
                  {isDarkMode ? (
                    <Sun className="w-5 h-5 text-[#ec678e]" />
                  ) : (
                    <Moon className="w-5 h-5 text-[#97294f]" />
                  )}
                </button>

                {/* Settings icon in the top-right corner */}
                <button
                  id="open-settings-btn"
                  onClick={() => setCurrentView('settings')}
                  aria-label="Settings"
                  title="Settings"
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all active:scale-95 border shadow-sm ${
                    isDarkMode
                      ? 'bg-[#301020] text-[#ec678e] border-[#541c35] hover:bg-[#42172b]'
                      : 'bg-[#fbe6ec] text-[#97294f] border-[#f6dbe3] hover:bg-[#f6dbe3]'
                  }`}
                >
                  <SettingsIcon className="w-5 h-5" />
                </button>
              </div>

              {/* Logo & Tagline centered in the header */}
              <div className="flex flex-col items-center -mt-4">
                <SozaLogo size={84} isDark={isDarkMode} />

                {/* Tagline in deep rose #97294f or soft luminous rose in dark */}
                <div
                  id="soza-tagline"
                  className={`mt-3 text-center text-sm sm:text-[15px] font-medium tracking-wide ${
                    isDarkMode ? 'text-[#ec678e]' : 'text-[#97294f]'
                  }`}
                >
                  Seedha jaana tha
                </div>

                {/* Subtle divider line below the header */}
                <div
                  className={`w-48 h-[1px] mt-4 mb-1 opacity-90 ${
                    isDarkMode ? 'bg-[#541c35]' : 'bg-[#f6dbe3]'
                  }`}
                />
              </div>
            </header>

            {/* Motion Sensor Unsupported Notice if device lacks accelerometer */}
            {(!isSupported || motionPermission === 'unsupported') && (
              <div
                id="motion-unsupported-banner"
                className={`w-full p-2.5 rounded-[18px] border text-left flex items-start gap-2.5 my-0.5 shadow-sm ${
                  isDarkMode
                    ? 'bg-[#301020] border-[#541c35] text-[#fae8ef]'
                    : 'bg-[#fbe6ec] border-[#f6dbe3] text-[#7a1f3d]'
                }`}
              >
                <AlertCircle className={`w-4 h-4 shrink-0 mt-0.5 ${isDarkMode ? 'text-[#ec678e]' : 'text-[#97294f]'}`} />
                <div className="flex-1">
                  <p className={`text-xs font-medium ${isDarkMode ? 'text-[#fae8ef]' : 'text-[#7a1f3d]'}`}>
                    Motion sensors not supported on this device
                  </p>
                  <p className={`text-[11px] mt-0.5 leading-relaxed ${isDarkMode ? 'text-[#d48ca5]' : 'text-[#b06b83]'}`}>
                    Open Soza in Chrome or Safari on a smartphone to detect real walking footsteps.
                  </p>
                </div>
              </div>
            )}

            {/* Enable Motion Sensor Pill if permission needed */}
            {isSupported && motionPermission === 'prompt' && (
              <button
                id="enable-motion-pill"
                onClick={() => setShowPermissionPrompt(true)}
                className={`w-full py-2 px-3.5 rounded-full text-xs flex items-center justify-between border transition-all my-0.5 ${
                  isDarkMode
                    ? 'bg-[#301020] text-[#ec678e] border-[#541c35] hover:bg-[#42172b]'
                    : 'bg-[#fbe6ec] text-[#97294f] border-[#f6dbe3] hover:bg-[#f6dbe3]'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5" />
                  <span>Enable Motion Sensor for Real Walking</span>
                </span>
                <span className="text-[11px] font-medium underline">Allow 🚶</span>
              </button>
            )}

            {/* Step Ring, Centered Footprint Icon directly below it, and Stat Cards */}
            <section className="w-full flex flex-col items-center">
              <ProgressRing
                steps={todaySteps}
                goal={goal}
                size={236}
                onClick={() => setCurrentView('timeline')}
                isDark={isDarkMode}
              />

              {/* Move the footprint (history) icon to sit directly under the step ring, centered in the middle of the screen, and make it slightly bigger than its current size */}
              <div className="flex items-center justify-center mt-3.5 mb-2.5">
                <button
                  id="view-history-btn"
                  onClick={() => setCurrentView('history')}
                  aria-label="View History"
                  title="View History"
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-all active:scale-95 shadow-[0_4px_14px_rgba(0,0,0,0.08)] border hover:scale-105 duration-200 ${
                    isDarkMode
                      ? 'bg-[#301020] text-[#ec678e] border-[#541c35] hover:bg-[#42172b]'
                      : 'bg-[#fbe6ec] text-[#97294f] border-[#f6dbe3] hover:bg-[#f6dbe3]'
                  }`}
                >
                  <Footprints className="w-6 h-6" />
                </button>
              </div>

              <div className="w-full mt-1">
                <StatCards
                  goal={goal}
                  distanceKm={distanceKm}
                  caloriesKcal={caloriesKcal}
                  onGoalClick={() => setCurrentView('settings')}
                  isDark={isDarkMode}
                />
              </div>
            </section>

            {/* Streak Counter Pill */}
            <div className="flex justify-center -mt-1 mb-0.5">
              <button
                id="streak-counter"
                onClick={() => {
                  if (streak >= 7) {
                    setShowStreakMilestone(true);
                  } else {
                    setCurrentView('history');
                  }
                }}
                title={streak >= 7 ? "View 7-Day Streak Celebration" : "View Streaks and History"}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-normal border transition-all hover:scale-[1.02] active:scale-[0.98] ${
                  isDarkMode
                    ? 'bg-[#301020] text-[#fae8ef] border-[#541c35] hover:bg-[#42172b]'
                    : 'bg-[#fbe6ec] text-[#7a1f3d] border-transparent hover:bg-[#f6dbe3]'
                }`}
              >
                <Sparkles className={`w-3.5 h-3.5 ${isDarkMode ? 'text-[#ec678e]' : 'text-[#97294f]'}`} />
                <span className={`font-serif-display font-medium text-sm ${isDarkMode ? 'text-[#ec678e]' : 'text-[#97294f]'}`}>
                  {streak}
                </span>
                <span className={`text-[11px] ${isDarkMode ? 'text-[#d48ca5]' : 'text-[#b06b83]'}`}>
                  {streak === 1 ? 'Day Streak' : 'Days Streak'}
                </span>
              </button>
            </div>

            {/* Live Sensor Activity Badge (when sensor is active) */}
            {motionPermission === 'granted' && (
              <div className="flex flex-col items-center justify-center -mt-0.5 mb-0.5 gap-1.5">
                <div
                  id="sensor-active-indicator"
                  className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] transition-all duration-300 ${
                    stepDetectedPulse
                      ? 'bg-[#97294f] text-[#fae8ef] scale-105 shadow-sm'
                      : isDarkMode
                      ? 'bg-[#301020] text-[#ec678e] border border-[#541c35]'
                      : 'bg-[#fbe6ec]/70 text-[#97294f] border border-[#f6dbe3]'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      stepDetectedPulse ? 'bg-[#fae8ef] animate-ping' : 'bg-[#4caf50]'
                    }`}
                  />
                  <span>
                    {stepDetectedPulse
                      ? 'Footstep Detected! 🚶'
                      : 'Motion Sensor Active'}
                  </span>
                </div>
                <p
                  className={`text-[10px] leading-snug text-center max-w-[260px] ${
                    isDarkMode ? 'text-[#d48ca5]/80' : 'text-[#b06b83]'
                  }`}
                >
                  Keep the app open while walking for accurate tracking. Background tracking is coming in a future update.
                </p>
              </div>
            )}

            {/* Bottom Actions: Share Today's Steps Button */}
            <footer className="w-full pt-1 pb-1">
              <button
                id="share-today-steps-btn"
                onClick={() => setShowShare(true)}
                className={`w-full py-3 rounded-full text-sm font-normal flex items-center justify-center gap-2 shadow-sm hover:opacity-95 active:scale-[0.99] transition-all ${
                  isDarkMode
                    ? 'bg-[#97294f] text-[#fae8ef] hover:bg-[#a8325a]'
                    : 'bg-[#97294f] text-[#fdf6f3]'
                }`}
              >
                <Share2 className="w-4 h-4 text-current" />
                <span>Share Today's Steps</span>
              </button>
            </footer>
          </main>
        </div>
      )}

      {/* Permission Request Prompt (Modal) */}
      <PermissionPrompt
        isOpen={showPermissionPrompt}
        onGrant={handleGrantPermissions}
        onDismiss={handleDismissPermissions}
        motionStatus={motionPermission}
        notificationStatus={getNotificationPermissionStatus()}
        isSupported={isSupported}
      />

      {/* Share Modal */}
      <ShareModal
        isOpen={showShare}
        onClose={() => setShowShare(false)}
        steps={todaySteps}
        goal={goal}
        distanceKm={distanceKm}
        caloriesKcal={caloriesKcal}
        streak={streak}
      />

      {/* Full Screen Goal Completed Celebration Overlay */}
      <GoalCelebrationOverlay
        isOpen={showCelebration}
        onDismiss={() => setShowCelebration(false)}
        steps={todaySteps}
        goal={goal}
        distanceKm={distanceKm}
        caloriesKcal={caloriesKcal}
      />

      {/* 7-Day Streak Milestone Celebration Overlay */}
      <SevenDayStreakOverlay
        isOpen={showStreakMilestone}
        onDismiss={() => setShowStreakMilestone(false)}
      />
    </>
  );
}
