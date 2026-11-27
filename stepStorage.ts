import { DayHistory, UserSettings, HourlyStep, StreakRecord, Milestone } from '../types';

const STORAGE_KEY_TODAY = 'soza_today_steps';
const STORAGE_KEY_TODAY_HOURLY = 'soza_today_hourly';
const STORAGE_KEY_HISTORY = 'soza_step_history';
const STORAGE_KEY_SETTINGS = 'soza_user_settings';
const STORAGE_KEY_STREAKS = 'soza_streaks_log';
const STORAGE_KEY_DARK_MODE = 'soza_dark_mode';

export const DEFAULT_NUDGES: string[] = [
  'Accha ji? Nahi chaloge?',
  'Aap ghumne chaloge?',
  'Kya kar rahe ho? Chalo na',
  'Yeh baatein batayi nahi jati 🙈',
  '5km... remember?',
  'Nahi chalna? Kya yaar',
];

export const DEFAULT_SETTINGS: UserSettings = {
  userName: '',
  dailyGoal: 10000,
  strideLengthMeters: 0.76,
  weightKg: 58,
  theme: 'blush',
  darkMode: false,
  notifications: {
    enabled: true,
    nudges: [...DEFAULT_NUDGES],
    frequency: 'once',
    dndEnabled: true,
    dndStart: '22:00',
    dndEnd: '08:00',
  },
  dayRating: 0,
  remarks: '',
  bestStreak: 0,
  hasRequestedPermissions: false,
};

export function getHourLabel(hour: number): string {
  if (hour === 0) return '12 AM';
  if (hour < 12) return `${hour} AM`;
  if (hour === 12) return '12 PM';
  return `${hour - 12} PM`;
}

// Generate realistic hourly step distribution matching a total
export function generateHourlyDistribution(totalSteps: number, currentHour = 23): HourlyStep[] {
  if (totalSteps <= 0) {
    const empty: HourlyStep[] = [];
    for (let h = 0; h < 24; h++) {
      empty.push({ hour: h, label: getHourLabel(h), steps: 0 });
    }
    return empty;
  }

  // Typical daily weights by hour (0 to 23)
  const weights = [
    5, 2, 0, 0, 0, 10,       // 0 - 5 AM (sleep)
    40, 90, 180, 110, 60, 50, // 6 - 11 AM (morning prep, walk peak at 8 AM)
    140, 80, 60, 70, 100, 160, // 12 - 5 PM (lunch stroll, afternoon)
    240, 180, 90, 50, 20, 10,  // 6 - 11 PM (evening stroll peak at 6 PM)
  ];

  // Zero out hours in future of currentHour
  const activeWeights = weights.map((w, h) => (h <= currentHour ? w : 0));
  const sumWeights = activeWeights.reduce((a, b) => a + b, 0) || 1;

  let remaining = totalSteps;
  const result: HourlyStep[] = [];

  for (let h = 0; h < 24; h++) {
    const label = getHourLabel(h);
    if (h > currentHour) {
      result.push({ hour: h, label, steps: 0 });
      continue;
    }
    const portion = Math.round((activeWeights[h] / sumWeights) * totalSteps);
    const steps = Math.min(portion, remaining);
    remaining -= steps;
    result.push({ hour: h, label, steps });
  }

  // Add any rounding remainder to current hour or peak hour
  if (remaining > 0 && result[currentHour]) {
    result[currentHour].steps += remaining;
  }

  return result;
}

export function calculateDistanceKm(steps: number, strideMeters = 0.76): number {
  return parseFloat(((steps * strideMeters) / 1000).toFixed(2));
}

export function calculateCalories(steps: number, weightKg = 58): number {
  const distanceKm = (steps * 0.76) / 1000;
  const kcal = distanceKm * weightKg * 0.73;
  return Math.round(kcal);
}

export function toTitleCase(str: string): string {
  return str.replace(/\b\w+/g, (txt) => txt.charAt(0).toUpperCase() + txt.slice(1).toLowerCase());
}

export function getTodayDateStr(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDate(date: Date): { displayDate: string; shortDate: string; dateStr: string } {
  const dateStr = getTodayDateStr(date);
  const options: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'short' };
  const displayDate = toTitleCase(date.toLocaleDateString('en-US', options));
  const shortDate = toTitleCase(date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' }));
  return { displayDate, shortDate, dateStr };
}

const STORAGE_KEY_TODAY_DATE = 'soza_today_date';

function archivePastDay(pastDateStr: string): void {
  try {
    const pastSteps = parseInt(localStorage.getItem(STORAGE_KEY_TODAY) || '0', 10);
    if (pastSteps <= 0) return;

    let history: DayHistory[] = [];
    const stored = localStorage.getItem(STORAGE_KEY_HISTORY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) history = parsed;
      } catch {
        history = [];
      }
    }
    if (history.some((h) => h.date === pastDateStr)) return;

    const dateObj = new Date(pastDateStr + 'T12:00:00');
    const { displayDate, shortDate } = formatDate(dateObj);
    const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
    const settings = loadSettings();
    const goal = settings.dailyGoal || 10000;

    let hourly: HourlyStep[] = [];
    try {
      hourly = JSON.parse(localStorage.getItem(STORAGE_KEY_TODAY_HOURLY) || '[]');
    } catch {
      hourly = generateHourlyDistribution(pastSteps, 23);
    }

    const newRecord: DayHistory = {
      date: pastDateStr,
      displayDate,
      shortDate,
      dayName,
      steps: pastSteps,
      goal,
      distanceKm: calculateDistanceKm(pastSteps, settings.strideLengthMeters),
      caloriesKcal: calculateCalories(pastSteps, settings.weightKg),
      reachedGoal: pastSteps >= goal,
      hourlySteps: hourly,
      activeMinutes: Math.round(pastSteps / 105),
    };

    saveHistory([newRecord, ...history]);
  } catch (e) {
    console.error('Failed to archive past day', e);
  }
}

const STORAGE_KEY_LEGACY_MIGRATED = 'soza_local_migrated_v1';

export function loadSettings(): UserSettings {
  try {
    const stored = localStorage.getItem(STORAGE_KEY_SETTINGS);
    const isMigrated = localStorage.getItem(STORAGE_KEY_LEGACY_MIGRATED) === 'true';

    if (stored) {
      const parsed = JSON.parse(stored);

      // One-time cleanup for legacy pre-local builds that hardcoded 'Rimjhim' / 12-day streak.
      // Once migrated (or on any newly installed device), any user-entered name is always preserved.
      let cleanUserName = typeof parsed.userName === 'string' ? parsed.userName : '';
      let cleanBestStreak = typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0;

      if (!isMigrated) {
        if (cleanUserName === 'Rimjhim') {
          cleanUserName = '';
        }
        if (cleanBestStreak === 12 && !cleanUserName) {
          cleanBestStreak = 0;
        }
        localStorage.setItem(STORAGE_KEY_LEGACY_MIGRATED, 'true');
        localStorage.setItem(
          STORAGE_KEY_SETTINGS,
          JSON.stringify({
            ...parsed,
            userName: cleanUserName,
            bestStreak: cleanBestStreak,
          })
        );
      }

      const storedNudges: string[] = parsed.notifications?.nudges || [];
      const hasOldNudges = storedNudges.some((n: string) =>
        n.includes('Every gentle step') ||
        n.includes('Small steps') ||
        n.includes('One foot') ||
        n.includes('Still here') ||
        n.includes('No rush') ||
        n.includes('Itna aaram') ||
        n.includes('Time for a sweet') ||
        n.includes('10-minute walk') ||
        n.includes('shoes miss') ||
        n.includes('flower')
      );

      const nudges = hasOldNudges || storedNudges.length === 0
        ? [...DEFAULT_NUDGES]
        : storedNudges;

      const storedDarkMode = localStorage.getItem(STORAGE_KEY_DARK_MODE);
      const isDarkMode = storedDarkMode !== null ? storedDarkMode === 'true' : Boolean(parsed.darkMode);

      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        userName: cleanUserName,
        bestStreak: cleanBestStreak,
        darkMode: isDarkMode,
        notifications: {
          ...DEFAULT_SETTINGS.notifications,
          ...(parsed.notifications || {}),
          nudges,
        },
      };
    } else if (!isMigrated) {
      // Fresh install on a new device: mark migrated immediately so any name entered later is kept
      localStorage.setItem(STORAGE_KEY_LEGACY_MIGRATED, 'true');
    }
  } catch (e) {
    console.error('Failed to load settings', e);
  }
  return {
    ...DEFAULT_SETTINGS,
    darkMode: loadDarkMode(),
  };
}

export function loadDarkMode(): boolean {
  try {
    const val = localStorage.getItem(STORAGE_KEY_DARK_MODE);
    if (val !== null) {
      return val === 'true';
    }
    const settingsRaw = localStorage.getItem(STORAGE_KEY_SETTINGS);
    if (settingsRaw) {
      const parsed = JSON.parse(settingsRaw);
      if (typeof parsed.darkMode === 'boolean') {
        return parsed.darkMode;
      }
    }
  } catch (e) {
    console.error('Failed to load dark mode', e);
  }
  return false;
}

export function saveDarkMode(isDark: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY_DARK_MODE, isDark ? 'true' : 'false');
  } catch (e) {
    console.error('Failed to save dark mode', e);
  }
}

export function saveSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY_LEGACY_MIGRATED, 'true');
    localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
    if (typeof settings.darkMode === 'boolean') {
      localStorage.setItem(STORAGE_KEY_DARK_MODE, settings.darkMode ? 'true' : 'false');
    }
  } catch (e) {
    console.error('Failed to save settings', e);
  }
}

export function loadHistory(_goal: number): DayHistory[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY_HISTORY);
    if (stored !== null) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        // Detect legacy pre-seeded mock history (14 items starting with 10420, 11150)
        const isLegacyMock = parsed.length === 14 && parsed[0]?.steps === 10420 && parsed[1]?.steps === 11150;
        if (!isLegacyMock) {
          return parsed;
        }
      }
    }
  } catch (e) {
    console.error('Failed to load history', e);
  }
  // Brand new devices/browsers start fresh with empty history
  saveHistory([]);
  return [];
}

export function saveHistory(history: DayHistory[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history));
  } catch (e) {
    console.error('Failed to save history', e);
  }
}

export function resetAllData(): {
  todaySteps: number;
  todayHourly: HourlyStep[];
  history: DayHistory[];
  streaksLog: StreakRecord[];
} {
  const emptyHourly: HourlyStep[] = [];
  for (let h = 0; h < 24; h++) {
    emptyHourly.push({ hour: h, label: getHourLabel(h), steps: 0 });
  }

  try {
    localStorage.setItem(STORAGE_KEY_TODAY, '0');
    localStorage.setItem(STORAGE_KEY_TODAY_DATE, getTodayDateStr());
    localStorage.setItem(STORAGE_KEY_TODAY_HOURLY, JSON.stringify(emptyHourly));
    localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEY_STREAKS, JSON.stringify([]));
    localStorage.removeItem('soza_last_gps_anchor');
  } catch (e) {
    console.error('Failed to clear storage', e);
  }

  return {
    todaySteps: 0,
    todayHourly: emptyHourly,
    history: [],
    streaksLog: [],
  };
}

export function checkAndRolloverDay(dailyGoal: number): {
  rolledOver: boolean;
  todaySteps: number;
  todayHourly: HourlyStep[];
  history: DayHistory[];
} | null {
  const todayStr = getTodayDateStr();
  try {
    const savedDate = localStorage.getItem(STORAGE_KEY_TODAY_DATE);
    if (savedDate && savedDate !== todayStr) {
      archivePastDay(savedDate);
      localStorage.setItem(STORAGE_KEY_TODAY_DATE, todayStr);
      localStorage.setItem(STORAGE_KEY_TODAY, '0');
      const emptyHourly = generateHourlyDistribution(0, 23);
      saveTodayHourly(emptyHourly);
      return {
        rolledOver: true,
        todaySteps: 0,
        todayHourly: emptyHourly,
        history: loadHistory(dailyGoal),
      };
    }
  } catch (e) {
    console.error('Failed to rollover day', e);
  }
  return null;
}

export function loadTodaySteps(): number {
  const todayStr = getTodayDateStr();
  try {
    const savedDate = localStorage.getItem(STORAGE_KEY_TODAY_DATE);
    if (savedDate && savedDate !== todayStr) {
      // Day has changed! Archive yesterday's steps if any, and reset today to 0
      archivePastDay(savedDate);
      localStorage.setItem(STORAGE_KEY_TODAY_DATE, todayStr);
      localStorage.setItem(STORAGE_KEY_TODAY, '0');
      const emptyHourly = generateHourlyDistribution(0, 23);
      saveTodayHourly(emptyHourly);
      return 0;
    }
    if (!savedDate) {
      localStorage.setItem(STORAGE_KEY_TODAY_DATE, todayStr);
    }
    const stored = localStorage.getItem(STORAGE_KEY_TODAY);
    if (stored !== null) {
      const val = parseInt(stored, 10);
      if (!isNaN(val)) return val;
    }
  } catch (e) {
    console.error('Failed to load today steps', e);
  }
  return 0;
}

export function saveTodaySteps(steps: number): void {
  try {
    localStorage.setItem(STORAGE_KEY_TODAY, steps.toString());
    localStorage.setItem(STORAGE_KEY_TODAY_DATE, getTodayDateStr());
  } catch (e) {
    console.error('Failed to save today steps', e);
  }
}

export function loadTodayHourly(totalSteps: number): HourlyStep[] {
  const now = new Date();
  const currentHour = now.getHours();

  try {
    const stored = localStorage.getItem(STORAGE_KEY_TODAY_HOURLY);
    if (stored) {
      const parsed: HourlyStep[] = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length === 24) {
        // Adjust to match totalSteps if they differed
        const sum = parsed.reduce((a, b) => a + b.steps, 0);
        if (sum === totalSteps) return parsed;
      }
    }
  } catch (e) {
    console.error('Failed to load hourly', e);
  }
  const fresh = generateHourlyDistribution(totalSteps, currentHour);
  saveTodayHourly(fresh);
  return fresh;
}

export function saveTodayHourly(hourly: HourlyStep[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_TODAY_HOURLY, JSON.stringify(hourly));
  } catch (e) {
    console.error('Failed to save hourly', e);
  }
}

export function addStepsToCurrentHour(added: number, currentHourly: HourlyStep[]): HourlyStep[] {
  const currentHour = new Date().getHours();
  const updated = currentHourly.map((item) => {
    if (item.hour === currentHour) {
      return { ...item, steps: item.steps + added };
    }
    return item;
  });
  saveTodayHourly(updated);
  return updated;
}

export function calculateStreak(todaySteps: number, goal: number, history: DayHistory[]): number {
  let streak = 0;
  if (todaySteps >= goal) streak += 1;

  for (const day of history) {
    if (day.reachedGoal) {
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
}

export function loadPastStreaks(_currentStreak: number): StreakRecord[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY_STREAKS);
    if (stored !== null) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        // Detect legacy mock streaks (e.g. sample streak-1 with '12 Sep')
        const isLegacyMock = parsed.some((s) => s.id === 'streak-1' && s.startDate === '12 Sep');
        if (!isLegacyMock) return parsed;
      }
    }
  } catch (e) {
    console.error('Failed to load streaks', e);
  }

  // Brand new device starts with no mock streaks
  return [];
}

export function getMilestones(todaySteps: number, totalAllSteps: number, currentStreak: number, bestStreak: number): Milestone[] {
  const totalKm = calculateDistanceKm(totalAllSteps);

  return [
    {
      id: 'm1',
      title: 'First 10,000-Step Day',
      description: 'Reached the daily gold standard of 10k steps',
      icon: '🌸',
      unlocked: todaySteps >= 10000 || totalAllSteps >= 10000,
      progress: Math.min(todaySteps, 10000),
      maxProgress: 10000,
      unlockedAt: (todaySteps >= 10000 || totalAllSteps >= 10000) ? 'Unlocked' : undefined,
    },
    {
      id: 'm2',
      title: '7-Day Streak',
      description: 'Maintained a 7-day consecutive streak hitting your goal',
      icon: '😳',
      unlocked: bestStreak >= 7 || currentStreak >= 7,
      progress: Math.min(Math.max(currentStreak, bestStreak), 7),
      maxProgress: 7,
      unlockedAt: (bestStreak >= 7 || currentStreak >= 7) ? 'Unlocked' : undefined,
    },
    {
      id: 'm3',
      title: '50 Km Journey',
      description: 'Walked over 50 kilometers in total wellness steps',
      icon: '🩰',
      unlocked: totalKm >= 50,
      progress: Math.min(Math.round(totalKm), 50),
      maxProgress: 50,
      unlockedAt: totalKm >= 50 ? 'Unlocked' : undefined,
    },
    {
      id: 'm4',
      title: 'Centurion Walker',
      description: 'Accumulated 100,000 total lifetime steps',
      icon: '🌷',
      unlocked: totalAllSteps >= 100000,
      progress: Math.min(totalAllSteps, 100000),
      maxProgress: 100000,
      unlockedAt: totalAllSteps >= 100000 ? 'Unlocked' : undefined,
    },
    {
      id: 'm5',
      title: 'Sunset Stroll Habit',
      description: 'Logged walking activity during the golden evening hours',
      icon: '🌇',
      unlocked: todaySteps >= 3000,
      progress: Math.min(todaySteps, 3000),
      maxProgress: 3000,
      unlockedAt: todaySteps >= 3000 ? 'Unlocked' : undefined,
    },
  ];
}
