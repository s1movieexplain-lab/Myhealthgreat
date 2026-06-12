/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Reminder, Challenge, AchievementBadge, MetricLog } from './types';

export const MOTIVATIONAL_QUOTES = [
  "Your health is an investment, not an expense. Keep going!",
  "Small daily habits lead to major health improvements over time.",
  "Your body hears everything your mind says. Keep it positive.",
  "Hydration is key! Drink a glass of water right now.",
  "A 30-minute walk accounts for just 2% of your day. You can do it!",
  "Consistency is the secret to lifetime wellness. Keep tracking!",
  "Take a deep breath. Inhale calm, exhale stress.",
  "Sleep is the golden chain that ties health and our bodies together.",
];

export const DEFAULT_REMINDERS: Reminder[] = [
  // Health
  {
    id: 'rem-1',
    title: 'Drink Water',
    category: 'Health',
    time: '09:00',
    frequency: 'Daily',
    sound: 'Zen Harp',
    repeatDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    completedDates: [],
    snoozedTimes: 0,
    isActive: true
  },
  {
    id: 'rem-2',
    title: 'Measure BPM & SpO2',
    category: 'Health',
    time: '14:00',
    frequency: 'Daily',
    sound: 'Calm Bell',
    repeatDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    completedDates: [],
    snoozedTimes: 0,
    isActive: true
  },
  {
    id: 'rem-3',
    title: 'Take Multivitamins',
    category: 'Health',
    time: '21:00',
    frequency: 'Daily',
    sound: 'Chime',
    repeatDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    completedDates: [],
    snoozedTimes: 0,
    isActive: true
  },
  // Fitness
  {
    id: 'rem-4',
    title: 'Morning Yoga Stretch',
    category: 'Fitness',
    time: '07:30',
    frequency: 'Daily',
    sound: 'Soft Beep',
    repeatDays: ['Mon', 'Wed', 'Fri'],
    completedDates: [],
    snoozedTimes: 0,
    isActive: true
  },
  {
    id: 'rem-5',
    title: 'Active Gym Workout',
    category: 'Fitness',
    time: '18:00',
    frequency: 'Daily',
    sound: 'Synth Pulse',
    repeatDays: ['Tue', 'Thu', 'Sat'],
    completedDates: [],
    snoozedTimes: 0,
    isActive: true
  },
  // Personal Care
  {
    id: 'rem-6',
    title: 'Morning Skincare Route',
    category: 'Personal Care',
    time: '08:00',
    frequency: 'Daily',
    sound: 'Chime',
    repeatDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    completedDates: [],
    snoozedTimes: 0,
    isActive: true
  },
  {
    id: 'rem-7',
    title: 'Nourishing Face Mask',
    category: 'Personal Care',
    time: '21:30',
    frequency: 'Weekly',
    sound: 'Zen Harp',
    repeatDays: ['Sun'],
    completedDates: [],
    snoozedTimes: 0,
    isActive: true
  },
  // Grooming
  {
    id: 'rem-8',
    title: 'Beard Trim & Care',
    category: 'Grooming',
    time: '10:00',
    frequency: 'Weekly',
    sound: 'Calm Bell',
    repeatDays: ['Sat'],
    completedDates: [],
    snoozedTimes: 0,
    isActive: true
  },
  {
    id: 'rem-9',
    title: 'Salon Haircut Appointment',
    category: 'Grooming',
    time: '11:30',
    frequency: 'Monthly',
    sound: 'Chime',
    repeatDays: ['Sat'],
    completedDates: [],
    snoozedTimes: 0,
    isActive: false
  },
  // Lifestyle
  {
    id: 'rem-10',
    title: 'Ambient Evening Meditation',
    category: 'Lifestyle',
    time: '22:00',
    frequency: 'Daily',
    sound: 'Zen Harp',
    repeatDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    completedDates: [],
    snoozedTimes: 0,
    isActive: true
  },
  {
    id: 'rem-11',
    title: 'Reading 10 Pages',
    category: 'Lifestyle',
    time: '22:30',
    frequency: 'Daily',
    sound: 'Chime',
    repeatDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    completedDates: [],
    snoozedTimes: 0,
    isActive: true
  }
];

export const DEFAULT_CHALLENGES: Challenge[] = [
  {
    id: 'c-1',
    title: 'Hydro Champion',
    description: 'Log 2500ml water intake or more',
    target: 2500,
    current: 0,
    unit: 'ml',
    isUnlocked: false,
    points: 100
  },
  {
    id: 'c-2',
    title: 'Consistency Star',
    description: 'Keep your active tracker streak active for 3 days',
    target: 3,
    current: 1,
    unit: 'days',
    isUnlocked: false,
    points: 150
  },
  {
    id: 'c-3',
    title: 'Sleep Guru',
    description: 'Log exactly 8 hours of sleep or more',
    target: 8,
    current: 0,
    unit: 'hours',
    isUnlocked: false,
    points: 120
  },
  {
    id: 'c-4',
    title: 'Exercise Devotee',
    description: 'Complete 45 minutes of daily workout',
    target: 45,
    current: 0,
    unit: 'mins',
    isUnlocked: false,
    points: 180
  }
];

export const DEFAULT_BADGES: AchievementBadge[] = [
  {
    id: 'b-1',
    title: 'Hydration Hero',
    description: 'Reached daily water goal first time',
    icon: 'Droplet',
    isUnlocked: false
  },
  {
    id: 'b-2',
    title: 'Sleep Master',
    description: 'Slept 8 or more restorative hours',
    icon: 'Moon',
    isUnlocked: false
  },
  {
    id: 'b-3',
    title: 'Fitness Junkie',
    description: 'Completed full workout goal for the day',
    icon: 'Dumbbell',
    isUnlocked: false
  },
  {
    id: 'b-4',
    title: 'Stress Free Zone',
    description: 'Kept stresses to minimum level (below 3)',
    icon: 'Sparkles',
    isUnlocked: false
  },
  {
    id: 'b-5',
    title: 'Zen Devotee',
    description: 'Logged mood as Happy, Relaxed or Energetic',
    icon: 'Heart',
    isUnlocked: false
  },
  {
    id: 'b-6',
    title: 'AI Insight Enthusiast',
    description: 'Triggered Gemini Wellness AI Advisor',
    icon: 'BrainCircuit',
    isUnlocked: false
  }
];

// Seed some multi-day mock logs for the charts
export const SEED_MOCK_LOGS: MetricLog[] = [
  {
    date: '2026-06-05',
    heartRate: 72,
    spo2: 98,
    weight: 71.5,
    waterIntake: 2000,
    sleepHours: 7.2,
    exerciseDuration: 30,
    stressLevel: 4,
    mood: '😊 Happy',
    healthScore: 78
  },
  {
    date: '2026-06-06',
    heartRate: 74,
    spo2: 99,
    weight: 71.4,
    waterIntake: 2250,
    sleepHours: 6.8,
    exerciseDuration: 40,
    stressLevel: 5,
    mood: '🧘 Relaxed',
    healthScore: 82
  },
  {
    date: '2026-06-07',
    heartRate: 71,
    spo2: 98,
    weight: 71.3,
    waterIntake: 2500,
    sleepHours: 8.0,
    exerciseDuration: 45,
    stressLevel: 3,
    mood: '⚡ Energetic',
    healthScore: 92
  },
  {
    date: '2026-06-08',
    heartRate: 85,
    spo2: 97,
    weight: 71.6,
    waterIntake: 1500,
    sleepHours: 5.5,
    exerciseDuration: 15,
    stressLevel: 7,
    mood: '😴 Tired',
    healthScore: 58
  },
  {
    date: '2026-06-09',
    heartRate: 78,
    spo2: 98,
    weight: 71.4,
    waterIntake: 1800,
    sleepHours: 7.0,
    exerciseDuration: 30,
    stressLevel: 5,
    mood: '😊 Happy',
    healthScore: 71
  },
  {
    date: '2026-06-10',
    heartRate: 72,
    spo2: 99,
    weight: 71.2,
    waterIntake: 2750,
    sleepHours: 8.5,
    exerciseDuration: 50,
    stressLevel: 2,
    mood: '🧘 Relaxed',
    healthScore: 96
  }
];
