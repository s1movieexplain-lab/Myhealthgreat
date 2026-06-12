/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface UserProfile {
  name: string;
  age: number;
  gender: string;
  height: number; // in cm
  weight: number; // in kg
  healthGoals: string[];
}

export type HealthStatusType = 'Excellent' | 'Good' | 'Average' | 'Needs Improvement';

export interface HealthMetrics {
  heartRate: number; // BPM
  spo2: number; // %
  weight: number; // kg
  waterIntake: number; // ml
  sleepHours: number; // hours
  exerciseDuration: number; // minutes
  stressLevel: number; // 1-10
  mood: string; // Emoji or description
  waterGoal: number; // ml
  exerciseGoal: number; // minutes
  sleepGoal: number; // hours
}

export interface MetricLog {
  date: string; // YYYY-MM-DD
  heartRate: number;
  spo2: number;
  weight: number;
  waterIntake: number;
  sleepHours: number;
  exerciseDuration: number;
  stressLevel: number;
  mood: string;
  healthScore: number;
}

export interface Reminder {
  id: string;
  title: string;
  category: 'Health' | 'Fitness' | 'Personal Care' | 'Grooming' | 'Lifestyle' | 'Custom';
  time: string; // HH:MM
  frequency: 'Daily' | 'Weekly' | 'Monthly' | 'Single';
  sound: string; // Chime, Calm Bell, Zen Harp, etc.
  repeatDays: string[]; // ['Mon', 'Tue', ...]
  completedDates: string[]; // YYYY-MM-DD
  snoozedTimes: number; // Count for tracking snoozes
  isActive: boolean;
}

export interface NotificationLogItem {
  id: string;
  reminderId: string;
  reminderTitle: string;
  category: string;
  triggerTime: string; // ISO string or simple time
  status: 'Pending' | 'Completed' | 'Snoozed' | 'Missed';
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  target: number;
  current: number;
  unit: string;
  isUnlocked: boolean;
  points: number;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  icon: string; // Lucide icon name
  isUnlocked: boolean;
  unlockedAt?: string;
}

export interface SessionUser {
  email: string;
  name: string;
  picture?: string;
  isGuest: boolean;
}
