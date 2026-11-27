export interface HourlyStep {
  hour: number; // 0 - 23
  label: string; // e.g. "8 am", "2 pm"
  steps: number;
}

export interface DayHistory {
  date: string; // YYYY-MM-DD
  displayDate: string; // e.g. "Tuesday, 16 Sep"
  shortDate: string; // e.g. "16 Sep"
  dayName: string; // e.g. "Today", "Yesterday", "Mon"
  steps: number;
  goal: number;
  distanceKm: number;
  caloriesKcal: number;
  reachedGoal: boolean;
  hourlySteps: HourlyStep[];
  activeMinutes?: number;
}

export interface StreakRecord {
  id: string;
  days: number;
  startDate: string;
  endDate: string;
  isBest?: boolean;
  isCurrent?: boolean;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progress: number;
  maxProgress: number;
  unlockedAt?: string;
}

export interface NotificationConfig {
  enabled: boolean;
  nudges: string[];
  frequency: 'once' | 'few' | 'inactive';
  dndEnabled: boolean;
  dndStart: string; // e.g. "22:00"
  dndEnd: string; // e.g. "08:00"
}

export type ThemeId = 'blush' | 'peach' | 'lavender' | 'sakura';

export interface ThemeColors {
  id: ThemeId;
  name: string;
  bg: string;
  card: string;
  cardSubtle: string;
  primary: string;
  secondary: string;
  ringProgress: string;
  ringTrack: string;
  buttonBg: string;
  buttonText: string;
}

export interface UserSettings {
  userName: string;
  dailyGoal: number;
  strideLengthMeters: number; // default ~0.76m
  weightKg: number; // default ~58kg
  theme: ThemeId;
  darkMode?: boolean;
  notifications: NotificationConfig;
  dayRating?: number; // 1 to 5 star rating for the walk
  remarks?: string;
  bestStreak: number;
  hasRequestedPermissions?: boolean;
}
