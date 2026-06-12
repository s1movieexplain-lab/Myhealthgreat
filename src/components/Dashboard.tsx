/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Heart, Activity, Droplet, Moon, Dumbbell, Scale, 
  Brain, Plus, Sparkles, Smile, Star, Flame, Trophy,
  BrainCircuit, RefreshCw, CheckCircle2, ChevronRight, X, AlertCircle, Undo2
} from 'lucide-react';
import { HealthMetrics, UserProfile, HealthStatusType } from '../types';
import { MOTIVATIONAL_QUOTES } from '../data';

interface DashboardProps {
  metrics: HealthMetrics;
  profile: UserProfile;
  setMetrics: React.Dispatch<React.SetStateAction<HealthMetrics>>;
  healthScore: number;
  streak: number;
  unlockedBadgeCount: number;
  isDarkMode: boolean;
  onRefreshScore: () => void;
}

const MOODS = [
  { emoji: '😊', label: 'Happy', color: 'text-emerald-500 bg-emerald-500/10' },
  { emoji: '🧘', label: 'Relaxed', color: 'text-sky-500 bg-sky-500/10' },
  { emoji: '⚡', label: 'Energetic', color: 'text-amber-500 bg-amber-500/10' },
  { emoji: '😴', label: 'Tired', color: 'text-indigo-500 bg-indigo-500/10' },
  { emoji: '😞', label: 'Sad', color: 'text-rose-500 bg-rose-500/10' },
];

export default function Dashboard({
  metrics,
  profile,
  setMetrics,
  healthScore,
  streak,
  unlockedBadgeCount,
  isDarkMode,
  onRefreshScore
}: DashboardProps) {
  // Metric update state
  const [editingCard, setEditingCard] = useState<string | null>(null);
  const [tempValue, setTempValue] = useState<string>('');
  const [quoteIdx, setQuoteIdx] = useState<number>(0);

  // Water logging history and custom bottle size states
  const [waterLogHistory, setWaterLogHistory] = useState<number[]>(() => {
    const saved = localStorage.getItem('hc_water_history');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [];
  });
  const [customWater, setCustomWater] = useState<string>('330');

  useEffect(() => {
    localStorage.setItem('hc_water_history', JSON.stringify(waterLogHistory));
  }, [waterLogHistory]);

  // AI suggestion state
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiSuggestion, setAiSuggestion] = useState<string>('');
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    // Select daily quote index based on the day of year or random
    const day = new Date().getDate();
    setQuoteIdx(day % MOTIVATIONAL_QUOTES.length);
  }, []);

  const getScoreStatusText = (score: number): { tag: HealthStatusType; color: string; desc: string } => {
    if (score >= 90) return { tag: 'Excellent', color: 'text-emerald-500 border-emerald-500/20 bg-emerald-500/5', desc: 'Outstanding job! Keep maintaining this peak style.' };
    if (score >= 75) return { tag: 'Good', color: 'text-teal-500 border-teal-500/20 bg-teal-500/5', desc: 'Strong performance on most daily goals today!' };
    if (score >= 50) return { tag: 'Average', color: 'text-amber-500 border-amber-500/20 bg-amber-500/5', desc: 'A stable balance. Check water or sleep to boost your status.' };
    return { tag: 'Needs Improvement', color: 'text-rose-500 border-rose-500/20 bg-rose-500/5', desc: 'Prioritize basic sleep, exercise, and hydration today.' };
  };

  const status = getScoreStatusText(healthScore);

  const openLogModal = (metricKey: string, currentVal: number) => {
    setEditingCard(metricKey);
    setTempValue(currentVal.toString());
  };

  const saveMetric = () => {
    if (!editingCard) return;
    const num = parseFloat(tempValue);
    if (!isNaN(num) && num >= 0) {
      setMetrics(prev => {
        const updated = { ...prev, [editingCard]: num };
        return updated;
      });
    }
    setEditingCard(null);
    onRefreshScore();
  };

  // Quick helper to add water
  const quickLogWater = (amount: number) => {
    setMetrics(prev => ({
      ...prev,
      waterIntake: prev.waterIntake + amount
    }));
    setWaterLogHistory(prev => [...prev, amount]);
    setTimeout(onRefreshScore, 100);
  };

  const undoLastWater = () => {
    if (waterLogHistory.length === 0) return;
    const lastAmount = waterLogHistory[waterLogHistory.length - 1];
    setWaterLogHistory(prev => prev.slice(0, -1));
    setMetrics(prev => ({
      ...prev,
      waterIntake: Math.max(0, prev.waterIntake - lastAmount)
    }));
    setTimeout(onRefreshScore, 100);
  };

  // Quick helper for exercise
  const quickLogExercise = (mins: number) => {
    setMetrics(prev => ({
      ...prev,
      exerciseDuration: prev.exerciseDuration + mins
    }));
    setTimeout(onRefreshScore, 100);
  };

  // Trigger Gemini AI advisor suggestions
  const fetchAdvice = async () => {
    setAiLoading(true);
    setAiError(null);
    setAiSuggestion('');

    try {
      const response = await fetch('/api/gemini/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile,
          metrics,
          historySummary: `Current Health Quality Score is ${healthScore}/100. Perfect goals reached for water and exercise count. Habit streak active at ${streak} days.`
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Server failed to deliver suggestions.');
      }

      setAiSuggestion(data.suggestion);
      // Award premium badge if unlocked/triggering
      const storedBadges = localStorage.getItem('hc_badges');
      if (storedBadges) {
        try {
          const parsed = JSON.parse(storedBadges);
          const aiBadge = parsed.find((b: any) => b.id === 'b-6');
          if (aiBadge && !aiBadge.isUnlocked) {
            aiBadge.isUnlocked = true;
            aiBadge.unlockedAt = new Date().toISOString();
            localStorage.setItem('hc_badges', JSON.stringify(parsed));
          }
        } catch (err) {}
      }
    } catch (err: any) {
      console.error(err);
      setAiError(err.message || 'Could not connect. Ensure server is active and API key has been added.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6 pt-2 pb-12 animate-fade-in" id="dashboard-viewport">
      {/* Upper Welcome Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 py-2" id="dashboard-header">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight" id="dashboard-greeting-title">
            Stay Fit, <span className="bg-gradient-to-r from-emerald-500 to-teal-500 bg-clip-text text-transparent">{profile.name || 'Champion'}</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1 dark:text-slate-400">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })} • Today's Wellness Canvas
          </p>
        </div>

        {/* Streaks and Badges mini highlights */}
        <div className="flex items-center gap-3 bg-white/50 dark:bg-slate-900/50 border border-slate-200/50 dark:border-slate-800/50 p-2 px-4 rounded-2xl backdrop-blur-md" id="dashboard-status-stats">
          <div className="flex items-center gap-1.5" title="Daily habit building streak">
            <Flame className="w-5 h-5 text-amber-500 fill-amber-500" />
            <span className="font-bold text-slate-800 dark:text-slate-100">{streak}</span>
            <span className="text-xs text-slate-400">Streak</span>
          </div>
          <div className="w-1 h-5 bg-slate-200 dark:bg-slate-800"></div>
          <div className="flex items-center gap-1.5" title="Unlocked health achievements">
            <Trophy className="w-5 h-5 text-violet-500 fill-violet-500/20" />
            <span className="font-bold text-slate-800 dark:text-slate-100">{unlockedBadgeCount}</span>
            <span className="text-xs text-slate-400">Badges</span>
          </div>
        </div>
      </div>

      {/* Motivational Quote Banner */}
      <div className="bg-slate-150/70 dark:bg-slate-900/60 border border-slate-200/50 p-4 rounded-2xl flex items-start gap-3 transition-all hover:scale-[1.01]" id="motivation-banner">
        <Sparkles className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
        <div>
          <p className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Daily Quote</p>
          <p className="text-sm italic font-medium text-slate-700 dark:text-slate-200" id="motivation-quote">
            "{MOTIVATIONAL_QUOTES[quoteIdx]}"
          </p>
        </div>
      </div>

      {/* Central Health Circular Score Ring & Warning Status block */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="score-block-section">
        <div className="lg:col-span-1 bg-white/75 dark:bg-slate-900/75 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-6 flex flex-col items-center text-center justify-center relative backdrop-blur-md shadow-sm" id="health-quality-gauge">
          <div className="absolute top-4 right-4">
            <button 
              onClick={onRefreshScore}
              className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition" 
              title="Recalculate Quality Score"
              id="recalculate-score-btn"
            >
              <RefreshCw className="w-4 h-4 text-emerald-500" />
            </button>
          </div>

          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4">Daily Quality Score</p>
          
          <div className="relative flex items-center justify-center" id="score-circular-canvas">
            {/* SVG circle track */}
            <svg className="w-36 h-36 transform -rotate-90">
              <circle 
                cx="72" 
                cy="72" 
                r="64" 
                className="stroke-slate-100 dark:stroke-slate-800 fill-none" 
                strokeWidth="10"
              />
              <circle 
                cx="72" 
                cy="72" 
                r="64" 
                className="stroke-emerald-500 fill-none transition-all duration-1000 ease-out-sine" 
                strokeWidth="10"
                strokeDasharray={402}
                strokeDashoffset={402 - (402 * healthScore) / 100}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-4xl font-extrabold text-slate-800 dark:text-white">{healthScore}</span>
              <span className="text-xs font-medium text-slate-400">out of 100</span>
            </div>
          </div>

          <div className={`mt-5 px-3 py-1 rounded-full border text-xs font-bold leading-none ${status.color}`} id="score-tag">
            {status.tag}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2.5 max-w-[200px]" id="score-status-desc">
            {status.desc}
          </p>
        </div>

        {/* Dynamic Warning card/Shortcuts */}
        <div className="lg:col-span-2 bg-white/75 dark:bg-slate-900/75 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-6 backdrop-blur-md shadow-sm flex flex-col justify-between" id="metric-shortcuts-panel">
          <div>
            <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <CheckCircle2 className="text-emerald-500 w-5 h-5" /> Quick Progress Check & Logs
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">Quickly key-in water intake or log exercise to boost daily status</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4" id="quick-log-actions-container">
            {/* Quick Water Widget */}
            <div className="border border-slate-200/50 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-950/20 p-4 rounded-2xl flex flex-col justify-between gap-3">
              <div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Droplet className="w-5 h-5 text-indigo-500 fill-indigo-500/10" />
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Quick Water</span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-xs text-slate-500 font-bold">{metrics.waterIntake} / {metrics.waterGoal} ml</span>
                    {waterLogHistory.length > 0 && (
                      <button 
                        onClick={undoLastWater}
                        className="text-[10px] text-rose-500 dark:text-rose-400 hover:text-rose-600 dark:hover:text-rose-300 flex items-center gap-0.5 font-bold transition mt-0.5 cursor-pointer"
                        title="Undo last water log"
                        id="undo-water-btn"
                      >
                        <Undo2 className="w-2.5 h-2.5" /> Undo last ({waterLogHistory[waterLogHistory.length - 1]}ml)
                      </button>
                    )}
                  </div>
                </div>
                {/* Horizontal progress bar */}
                <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden mt-3">
                  <div 
                    className="bg-indigo-500 h-full rounded-full transition-all duration-300"
                    style={{ width: `${Math.min((metrics.waterIntake / metrics.waterGoal) * 100, 100)}%` }}
                  ></div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex gap-2">
                  <button 
                    onClick={() => quickLogWater(250)}
                    className="flex-1 py-1.5 px-2 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/30 dark:hover:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                    id="add-glass-btn"
                  >
                    <Plus className="w-3.5 h-3.5" /> +250ml Glass
                  </button>
                  <button 
                    onClick={() => quickLogWater(500)}
                    className="flex-1 py-1.5 px-2 bg-indigo-600 hover:bg-indigo-700 text-white dark:bg-indigo-600 dark:hover:bg-indigo-500 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                    id="add-bottle-btn"
                  >
                    <Plus className="w-3.5 h-3.5" /> +500ml Bottle
                  </button>
                </div>

                {/* Custom Bottle Size input */}
                <div className="flex gap-2 items-center pt-0.5">
                  <div className="relative flex-1">
                    <input 
                      type="number"
                      value={customWater}
                      onChange={(e) => setCustomWater(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-1 px-3 pr-8 text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      placeholder="Custom ml"
                      min="1"
                      id="custom-water-input"
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">ml</span>
                  </div>
                  <button 
                    onClick={() => {
                      const val = parseInt(customWater, 10);
                      if (val > 0) {
                        quickLogWater(val);
                      }
                    }}
                    className="py-1 px-3 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/30 dark:hover:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 border border-indigo-200/40 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 shrink-0 cursor-pointer"
                    id="add-custom-water-btn"
                  >
                    <Plus className="w-3.5 h-3.5" /> + Custom
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Exercise Widget */}
            <div className="border border-slate-200/50 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-950/20 p-4 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Dumbbell className="w-5 h-5 text-emerald-500" />
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Daily Gym Workout</span>
                  </div>
                  <span className="text-xs text-slate-400">{metrics.exerciseDuration} / {metrics.exerciseGoal} mins</span>
                </div>
                {/* Horizontal Progress */}
                <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden mt-3">
                  <div 
                    className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                    style={{ width: `${Math.min((metrics.exerciseDuration / metrics.exerciseGoal) * 100, 100)}%` }}
                  ></div>
                </div>
              </div>

              <div className="flex gap-2 mt-4 mt-auto">
                <button 
                  onClick={() => quickLogExercise(15)}
                  className="flex-1 py-1.5 px-2 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/30 dark:hover:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1"
                  id="log-quick-walk-btn"
                >
                  <Plus className="w-3.5 h-3.5" /> +15 mins
                </button>
                <button 
                  onClick={() => quickLogExercise(30)}
                  className="flex-1 py-1.5 px-2 bg-emerald-600 hover:bg-emerald-700 text-white dark:bg-emerald-600 dark:hover:bg-emerald-500 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1"
                  id="log-full-gym-btn"
                >
                  <Plus className="w-3.5 h-3.5" /> +30 mins
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between border-t border-slate-100 dark:border-slate-800/80 pt-3" id="daily-vitals-status">
            <span className="text-xs text-slate-400">Current Vitals:</span>
            <div className="flex gap-4">
              <div className="flex items-center gap-1">
                <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500/20" />
                <span className="text-xs font-bold" id="quick-vital-bpm">{metrics.heartRate > 0 ? `${metrics.heartRate} BPM` : 'No BPM Data'}</span>
              </div>
              <div className="flex items-center gap-1">
                <Activity className="w-3.5 h-3.5 text-sky-500" />
                <span className="text-xs font-bold" id="quick-vital-spo2">{metrics.spo2 > 0 ? `${metrics.spo2}% SpO2` : 'No SpO2 Data'}</span>
              </div>
              <div className="flex items-center gap-1">
                <Scale className="w-3.5 h-3.5 text-amber-500" />
                <span className="text-xs font-bold" id="quick-vital-weight">{metrics.weight > 0 ? `${metrics.weight} kg` : 'No Weight Data'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Comprehensive Vitals Cards Grid */}
      <div id="vitals-dashboard-grid">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-3" id="vitals-header-title">Vitals & Personal Metrics (Click to Edit)</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="vitals-cards-container">
          {/* Card: Heart Rate */}
          <div 
            onClick={() => openLogModal('heartRate', metrics.heartRate)}
            className="group cursor-pointer bg-white/70 dark:bg-slate-900/70 hover:bg-white dark:hover:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 hover:border-rose-500/30 p-4 rounded-2xl backdrop-blur-md shadow-sm transition duration-300"
            id="card-heart-rate"
          >
            <div className="flex justify-between items-start">
              <div className="bg-rose-50 dark:bg-rose-950/20 p-2 rounded-xl text-rose-500 group-hover:scale-110 transition shrink-0">
                <Heart className="w-5 h-5 fill-rose-500/10" />
              </div>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Resting BPM</span>
            </div>
            <div className="mt-4">
              <span className="text-2xl font-extrabold text-slate-800 dark:text-white" id="stat-bpm-val">
                {metrics.heartRate > 0 ? metrics.heartRate : '--'}
              </span>
              <span className="text-xs text-slate-400 ml-1">BPM</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1.5 flex items-center justify-between">
              <span>Goal: 60 - 80</span>
              <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition" />
            </p>
          </div>

          {/* Card: SpO2 */}
          <div 
            onClick={() => openLogModal('spo2', metrics.spo2)}
            className="group cursor-pointer bg-white/70 dark:bg-slate-900/70 hover:bg-white dark:hover:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 hover:border-sky-500/30 p-4 rounded-2xl backdrop-blur-md shadow-sm transition duration-300"
            id="card-spo2"
          >
            <div className="flex justify-between items-start">
              <div className="bg-sky-50 dark:bg-sky-950/20 p-2 rounded-xl text-sky-500 group-hover:scale-110 transition shrink-0">
                <Activity className="w-5 h-5" />
              </div>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Blood Oxygen</span>
            </div>
            <div className="mt-4">
              <span className="text-2xl font-extrabold text-slate-800 dark:text-white" id="stat-spo2-val">
                {metrics.spo2 > 0 ? metrics.spo2 : '--'}
              </span>
              <span className="text-xs text-slate-400 ml-1">%</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1.5 flex items-center justify-between">
              <span>Goal: 95% +</span>
              <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition" />
            </p>
          </div>

          {/* Card: Sleep */}
          <div 
            onClick={() => openLogModal('sleepHours', metrics.sleepHours)}
            className="group cursor-pointer bg-white/70 dark:bg-slate-900/70 hover:bg-white dark:hover:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 hover:border-indigo-500/30 p-4 rounded-2xl backdrop-blur-md shadow-sm transition duration-300"
            id="card-sleep"
          >
            <div className="flex justify-between items-start">
              <div className="bg-indigo-50 dark:bg-indigo-950/20 p-2 rounded-xl text-indigo-500 group-hover:scale-110 transition shrink-0">
                <Moon className="w-5 h-5" />
              </div>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Sleep logged</span>
            </div>
            <div className="mt-4">
              <span className="text-2xl font-extrabold text-slate-800 dark:text-white" id="stat-sleep-val">
                {metrics.sleepHours}
              </span>
              <span className="text-xs text-slate-400 ml-1">hours</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1.5 flex items-center justify-between">
              <span>Goal: {metrics.sleepGoal} hrs</span>
              <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition" />
            </p>
          </div>

          {/* Card: Weight */}
          <div 
            onClick={() => openLogModal('weight', metrics.weight)}
            className="group cursor-pointer bg-white/70 dark:bg-slate-900/70 hover:bg-white dark:hover:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 hover:border-amber-500/30 p-4 rounded-2xl backdrop-blur-md shadow-sm transition duration-300"
            id="card-weight"
          >
            <div className="flex justify-between items-start">
              <div className="bg-amber-50 dark:bg-amber-950/20 p-2 rounded-xl text-amber-500 group-hover:scale-110 transition shrink-0">
                <Scale className="w-5 h-5" />
              </div>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Body Weight</span>
            </div>
            <div className="mt-4">
              <span className="text-2xl font-extrabold text-slate-800 dark:text-white" id="stat-weight-val">
                {metrics.weight > 0 ? metrics.weight : '--'}
              </span>
              <span className="text-xs text-slate-400 ml-1">kg</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1.5 flex items-center justify-between">
              <span>Last Sync</span>
              <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition" />
            </p>
          </div>
        </div>
      </div>

      {/* Mood Selector \& Stress controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="mood-stress-wellness">
        {/* Mood select box */}
        <div className="bg-white/75 dark:bg-slate-900/75 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-5 backdrop-blur-md shadow-sm" id="mood-tracker">
          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-3 flex items-center gap-1.5">
            <Smile className="w-4 h-4 text-emerald-500" /> Today's Mental Mood Check
          </h4>
          <p className="text-xs text-slate-400 mb-3">Checking your psychological states helps AI compute tailored care guidelines.</p>
          <div className="flex flex-wrap justify-between items-center gap-2 mt-5" id="mood-emojis-row">
            {MOODS.map((m) => (
              <button
                key={m.label}
                onClick={() => {
                  setMetrics(p => ({ ...p, mood: `${m.emoji} ${m.label}` }));
                  // Award mood badge instantly
                  const storedBadges = localStorage.getItem('hc_badges');
                  if (storedBadges) {
                    try {
                      const parsed = JSON.parse(storedBadges);
                      const moodBadge = parsed.find((b: any) => b.id === 'b-5');
                      if (moodBadge && !moodBadge.isUnlocked) {
                        moodBadge.isUnlocked = true;
                        moodBadge.unlockedAt = new Date().toISOString();
                        localStorage.setItem('hc_badges', JSON.stringify(parsed));
                      }
                    } catch (err) {}
                  }
                  setTimeout(onRefreshScore, 100);
                }}
                className={`flex-1 py-3 px-1.5 rounded-2xl border text-center transition-all ${
                  metrics.mood === `${m.emoji} ${m.label}`
                    ? 'border-emerald-500 bg-emerald-500/10 scale-105 shadow-sm'
                    : 'border-slate-200/50 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-950/20 hover:scale-[1.03]'
                }`}
                id={`mood-btn-${m.label.toLowerCase()}`}
              >
                <span className="text-2xl block">{m.emoji}</span>
                <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-1 block">{m.label}</span>
              </button>
            ))}
          </div>
          {metrics.mood && (
            <p className="text-xs text-center font-bold text-emerald-600 dark:text-emerald-400 mt-3" id="mood-selected-indicator">
              Selected Mood: {metrics.mood}
            </p>
          )}
        </div>

        {/* Stress slider box */}
        <div className="bg-white/75 dark:bg-slate-900/75 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-5 backdrop-blur-md shadow-sm flex flex-col justify-between" id="stress-tracker">
          <div>
            <div className="flex justify-between items-center mb-1">
              <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <Brain className="w-4 h-4 text-violet-500" /> Current Stress Level
              </h4>
              <span className="text-xs text-slate-400">Score: {metrics.stressLevel} / 10</span>
            </div>
            <p className="text-xs text-slate-400 mb-4">Drag to log, keeping stressors minimal helps lower resting heart rates.</p>
          </div>

          <div className="px-2 py-4" id="stress-slider-controls">
            <input 
              type="range"
              min="1"
              max="10"
              step="1"
              value={metrics.stressLevel}
              onChange={(e) => {
                const val = parseInt(e.target.value);
                setMetrics(p => ({ ...p, stressLevel: val }));
                // Trigger badges checking with direct updates
                if (val <= 3) {
                  const storedBadges = localStorage.getItem('hc_badges');
                  if (storedBadges) {
                    try {
                      const parsed = JSON.parse(storedBadges);
                      const mb = parsed.find((b: any) => b.id === 'b-4');
                      if (mb && !mb.isUnlocked) {
                        mb.isUnlocked = true;
                        mb.unlockedAt = new Date().toISOString();
                        localStorage.setItem('hc_badges', JSON.stringify(parsed));
                      }
                    } catch (err) {}
                  }
                }
                setTimeout(onRefreshScore, 100);
              }}
              className="w-full accent-emerald-500 h-2 bg-slate-200 dark:bg-slate-800 rounded-lg cursor-pointer"
              id="stress-slider-input"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-bold mt-2.5">
              <span>Serene (1)</span>
              <span>Moderate (5)</span>
              <span>Extreme Stress (10)</span>
            </div>
          </div>

          <div className={`mt-2 p-2.5 rounded-xl text-center text-xs font-semibold ${
            metrics.stressLevel <= 3 
              ? 'text-emerald-700 bg-emerald-500/10 dark:text-emerald-400' 
              : metrics.stressLevel <= 7 
                ? 'text-amber-700 bg-amber-500/10 dark:text-amber-400' 
                : 'text-rose-700 bg-rose-500/10 dark:text-rose-400'
          }`} id="stress-rating-label">
            {metrics.stressLevel <= 3 ? 'Calm & Restorative State' : metrics.stressLevel <= 7 ? 'Light/Moderate Anxiety' : 'Requires Imminent Wellness Break!'}
          </div>
        </div>
      </div>

      {/* AI SUGGESTIONS SECTION (Gemini Integration) */}
      <div 
        className="bg-slate-900/5 dark:bg-slate-800/10 border border-slate-200/80 dark:border-slate-800/80 p-6 rounded-3xl flex flex-col md:flex-row gap-6 relative shadow-sm"
        id="gemini-ai-advisor-panel"
      >
        <div className="md:w-1/3 space-y-3">
          <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase shadow-sm">
            <BrainCircuit className="w-3.5 h-3.5" /> Google Gemini Powered
          </div>
          <h3 className="text-xl font-black text-slate-800 dark:text-white tracking-tight leading-tight">
            Tailored AI Wellness & Habit Suggestion Advisor
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Generate expert recommendations by linking your current vital stats, hydration, and moods with professional medical/well-being goals.
          </p>
          <button
            onClick={fetchAdvice}
            disabled={aiLoading}
            className="w-full mt-2 py-3 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:from-slate-400 disabled:to-slate-500 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-2 transform active:scale-95 transition shadow-md cursor-pointer"
            id="generate-ai-suggestions-btn"
          >
            {aiLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" /> Analyzing stats...
              </>
            ) : (
              <>
                <BrainCircuit className="w-4 h-4" /> Synthesize AI Wellness Report
              </>
            )}
          </button>
        </div>

        <div className="flex-1 border-l border-slate-200/50 dark:border-slate-800/50 md:pl-6 min-h-[160px] flex flex-col justify-center">
          {aiLoading && (
            <div className="flex flex-col items-center justify-center space-y-3 text-center py-6" id="ai-loading-mask">
              <div className="relative">
                <BrainCircuit className="w-12 h-12 text-emerald-500 animate-pulse" />
                <div className="absolute inset-0 border border-emerald-500 rounded-full animate-ping opacity-25"></div>
              </div>
              <p className="text-sm font-bold text-slate-700 dark:text-slate-300">Consulting Google Gemini Brain...</p>
              <p className="text-xs text-slate-400">Synthesizing heart indices, hydration goals, and custom sleep parameters.</p>
            </div>
          )}

          {!aiLoading && !aiSuggestion && !aiError && (
            <div className="text-center py-8 text-slate-400 flex flex-col items-center" id="ai-empty-prompt">
              <Sparkles className="w-10 h-10 text-emerald-500/40 mb-2 animate-bounce-slow" />
              <p className="text-sm font-semibold">Ready to draft custom health plans</p>
              <p className="text-xs text-slate-400 max-w-sm mt-1">Click the button on the left to securely trigger AI advice mapping clinical metrics to habit logs.</p>
            </div>
          )}

          {!aiLoading && aiError && (
            <div className="bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 p-4 rounded-2xl text-rose-700 dark:text-rose-400 mb-3 flex items-start gap-2.5 text-xs" id="ai-error-box">
              <AlertCircle className="w-4.5 h-4.5 shrink-0" />
              <div>
                <p className="font-bold">Advice Generation Failed</p>
                <p className="mt-0.5">{aiError}</p>
                <p className="mt-2 text-slate-400 text-[10px]">Ensure your GEMINI_API_KEY environment variable is configured in the Secrets panel.</p>
              </div>
            </div>
          )}

          {!aiLoading && aiSuggestion && (
            <div className="bg-white/80 dark:bg-slate-950/40 border border-slate-200/40 dark:border-slate-800/40 p-4 rounded-2xl max-h-[300px] overflow-y-auto custom-scrollbar" id="ai-suggestion-box">
              <div className="flex items-center gap-2 mb-3 border-b border-slate-100 dark:border-slate-800/50 pb-2">
                <Trophy className="w-4.5 h-4.5 text-amber-500 fill-amber-500/10" />
                <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200">Gemini Clinical Lifestyle Advise</span>
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap space-y-2 prose dark:prose-invert prose-xs" id="ai-rendered-suggestion">
                {aiSuggestion}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sliding Glass Drawer Modal for Editing metric value */}
      {editingCard && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in" id="edit-metric-modal">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-sm w-full p-6 shadow-2xl relative">
            <button 
              onClick={() => setEditingCard(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 transition"
              id="close-metric-modal"
            >
              <X className="w-5 h-5" />
            </button>

            <h4 className="text-lg font-bold text-slate-800 dark:text-white capitalize mb-1" id="metric-modal-title">
              Update {editingCard.replace(/([A-Z])/g, ' $1')}
            </h4>
            <p className="text-xs text-slate-400 mb-4">Enter accurate today's stats measurements to refresh health score.</p>

            <div className="space-y-4" id="modal-input-field">
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                  New Measure Value
                </label>
                <div className="relative flex items-center">
                  <input 
                    type="number"
                    step="any"
                    value={tempValue}
                    onChange={(e) => setTempValue(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 px-4 focus:ring-2 focus:ring-emerald-500 text-slate-800 dark:text-white font-bold"
                    placeholder="Enter value"
                    autoFocus
                    id="metric-number-input"
                  />
                  <span className="absolute right-4 text-xs font-bold text-slate-400">
                    {editingCard === 'heartRate' ? 'BPM' : editingCard === 'spo2' ? '%' : editingCard === 'sleepHours' ? 'Hours' : editingCard === 'weight' ? 'kg' : ''}
                  </span>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setEditingCard(null)}
                  className="flex-1 py-3 px-4 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-bold text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-950/20 transition"
                  id="cancel-metric-modal"
                >
                  Close
                </button>
                <button
                  onClick={saveMetric}
                  className="flex-1 py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-xs font-bold transition flex justify-center items-center gap-1.5 shadow-md"
                  id="submit-metric-modal"
                >
                  Save Measure
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
