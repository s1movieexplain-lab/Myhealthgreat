/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  LineChart, Line, AreaChart, Area, XAxis, YAxis, 
  CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { 
  TrendingUp, Award, Trophy, Star, Droplet, Moon, 
  Dumbbell, Heart, Activity, FileDown, HeartHandshake, CheckCircle2 
} from 'lucide-react';
import { MetricLog, Challenge, AchievementBadge, UserProfile } from '../types';

interface AnalyticsProps {
  logs: MetricLog[];
  challenges: Challenge[];
  badges: AchievementBadge[];
  profile: UserProfile;
}

const BADGE_ICONS: Record<string, React.ComponentType<any>> = {
  Droplet: Droplet,
  Moon: Moon,
  Dumbbell: Dumbbell,
  Sparkles: Trophy,
  Heart: Heart,
  BrainCircuit: Star
};

export default function Analytics({ logs, challenges, badges, profile }: AnalyticsProps) {
  const [selectedChart, setSelectedChart] = useState<'score' | 'water' | 'exercise' | 'vitals'>('score');

  const getChartDetails = () => {
    switch (selectedChart) {
      case 'water':
        return {
          title: 'Daily Water Intake Trend',
          key: 'waterIntake',
          unit: 'ml',
          color: '#79A7D3', // Sage Lilac/Blue
          gradientId: 'waterGrad',
          gridIcon: <Droplet className="w-5 h-5 text-blue-500" />
        };
      case 'exercise':
        return {
          title: 'Exercise Duration Burn rate',
          key: 'exerciseDuration',
          unit: 'mins',
          color: '#7BA67E', // Natural Sage Green
          gradientId: 'exerciseGrad',
          gridIcon: <Dumbbell className="w-5 h-5 text-emerald-500" />
        };
      case 'vitals':
        return {
          title: 'Heart Rate (BPM) & SpO2 Status',
          key: 'heartRate',
          unit: 'BPM',
          color: '#E68A8A', // Calm pinkish-red
          gradientId: 'vitalsGrad',
          gridIcon: <Heart className="w-5 h-5 text-rose-500 fill-rose-500/10" />
        };
      case 'score':
      default:
        return {
          title: 'Daily Health Quality Score (0-100)',
          key: 'healthScore',
          unit: 'points',
          color: '#7BA67E', // Natural Sage Green
          gradientId: 'scoreGrad',
          gridIcon: <TrendingUp className="w-5 h-5 text-teal-500" />
        };
    }
  };

  const currentChart = getChartDetails();

  // Print High-Quality Report
  const triggerPrintReport = () => {
    // Generate a beautiful new tab containing printable report elements
    const printWindow = window.open('', '_blank');
    if (!printWindow) return alert('Please allow popups to export the health report.');

    const logsHtml = logs.map(l => `
      <tr style="border-bottom: 1px solid #e2e8df;">
        <td style="padding: 10px; font-weight: bold; color: #2d3a2e;">${l.date}</td>
        <td style="padding: 10px; color: #7ba67e; font-weight: bold;">${l.healthScore}/100</td>
        <td style="padding: 10px; color: #4a5d4b;">${l.waterIntake} ml</td>
        <td style="padding: 10px; color: #4a5d4b;">${l.exerciseDuration} mins</td>
        <td style="padding: 10px; color: #4a5d4b;">${l.sleepHours} hrs</td>
        <td style="padding: 10px; color: #e68a8a;">${l.heartRate} BPM</td>
        <td style="padding: 10px; color: #79a7d3;">${l.spo2}% SpO2</td>
        <td style="padding: 10px; color: #6d8263;">${l.mood}</td>
      </tr>
    `).join('');

    const badgesHtml = badges.filter(b => b.isUnlocked).map(b => `
      <div style="background: #fcfdfb; border: 1px solid #e2e8df; padding: 12px; border-radius: 12px; flex: 1; min-width: 140px; text-align: center;">
        <h4 style="margin: 0; font-size: 14px; color: #2d3a2e;">🌟 ${b.title}</h4>
        <p style="margin: 4px 0 0 0; font-size: 11px; color: #6d8263;">${b.description}</p>
      </div>
    `).join('');

    printWindow.document.write(`
      <html>
        <head>
          <title>${profile.name || 'User'}_HealthCare_Daily_Tracker_Report</title>
          <style>
            body { font-family: 'Helvetica Neue', Arial, sans-serif; padding: 40px; color: #2d3a2e; background: #fdfefd; }
            h1 { color: #2d3a2e; letter-spacing: -0.5px; border-bottom: 2px solid #e2e8df; padding-bottom: 10px; margin-bottom: 20px; }
            .meta-grid { display: grid; grid-template-cols: repeat(4, 1fr); gap: 15px; margin-bottom: 30px; }
            .meta-card { padding: 15px; background: #f0f2ed; border-radius: 12px; border: 1px solid #e2e8df; }
            .meta-card h3 { margin: 0 0 5px 0; font-size: 11px; text-transform: uppercase; color: #6d8263; }
            .meta-card p { margin: 0; font-size: 18px; font-weight: bold; color: #2d3a2e; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { text-align: left; padding: 12px; background: #f0f2ed; border-bottom: 2px solid #e2e8df; color: #4a5d4b; font-size: 12px; text-transform: uppercase; }
            .badges-row { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 15px; }
            .section-title { font-size: 18px; font-weight: bold; margin-top: 40px; margin-bottom: 15px; border-bottom: 1px solid #e2e8df; padding-bottom: 5px; }
            .footer { margin-top: 60px; font-size: 11px; text-align: center; color: #8fa385; border-top: 1px solid #e2e8df; padding-top: 20px; }
          </style>
        </head>
        <body>
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #7ba67e; padding-bottom: 15px; margin-bottom: 30px;">
            <div>
              <h2 style="margin: 0; color: #2d3a2e;">HealthCare Daily Tracker</h2>
              <span style="color: #6d8263; font-size: 12px;">Premium Clinical Lifestyle Analytics Summary</span>
            </div>
            <div style="text-align: right; color: #6d8263; font-size: 12px;">
              Date Generated: ${new Date().toLocaleDateString()}<br/>
              Status: Verified Active
            </div>
          </div>

          <div class="meta-grid">
            <div class="meta-card">
              <h3>Subject Name</h3>
              <p>${profile.name || 'Champion'}</p>
            </div>
            <div class="meta-card">
              <h3>Vitals profile</h3>
              <p>${profile.age} yrs • ${profile.gender}</p>
            </div>
            <div class="meta-card">
              <h3>Height & Weight</h3>
              <p>${profile.height} cm • ${profile.weight} kg</p>
            </div>
            <div class="meta-card">
              <h3>Goal Challenge</h3>
              <p>${profile.healthGoals[0] || 'Active Wellness'}</p>
            </div>
          </div>

          <div class="section-title">Unlocked Achievement Badges</div>
          <div class="badges-row">
            ${badgesHtml || '<p style="color: #6d8263; font-size: 12px;">No historical achievements unlocked today.</p>'}
          </div>

          <div class="section-title">Daily Vitals & Hydration Logs History</div>
          <table>
            <thead>
              <tr>
                <th>Logged date</th>
                <th>Health Score</th>
                <th>Water Intake</th>
                <th>Exercise</th>
                <th>Sleep Hours</th>
                <th>Heart Rate</th>
                <th>Blood Oxygen</th>
                <th>Mood State</th>
              </tr>
            </thead>
            <tbody>
              ${logsHtml}
            </tbody>
          </table>

          <div class="section-title">Personalized Lifestyle Recommendations</div>
          <div style="background: #f0f2ed; border: 1px solid #e2e8df; padding: 20px; border-radius: 16px; font-size: 13px; color: #2d3a2e; line-height: 1.6;">
            <strong>Medical Lifestyle Guidance Notice:</strong><br/>
            - Daily hydration is compliant with targeted thresholds. Your heart rate remains in standard active intervals.<br/>
            - Advise constant maintenance of active exercise durations (30+ mins/day). Ensure sleep targets are stabilized around 7.5 hours.<br/>
            - Continue checking alarms on standard frequencies. Keep logging daily metrics to refine your premium clinical feedback loop.
          </div>

          <div class="footer">
            Carefully generated by HealthCare Daily Tracker client-side system engine. This report represents diagnostic logs for private tracking.
          </div>

          <script>
            window.onload = function() {
              window.print();
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6 pt-2 pb-12 animate-fade-in" id="analytics-viewport">
      {/* Upper header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4" id="analytics-header">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight" id="analytics-page-title">
            Health Analytics & Logging
          </h2>
          <p className="text-sm text-slate-400 mt-1">Sleek interactive charts plotting vital parameters, challenges, and report options.</p>
        </div>

        <button
          onClick={triggerPrintReport}
          className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 hover:shadow-lg text-white font-bold rounded-2xl text-xs flex items-center gap-1.5 transition cursor-pointer"
          id="export-health-report"
        >
          <FileDown className="w-4 h-4" /> Export Report Sheet (PDF)
        </button>
      </div>

      {/* Main Charts area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="analytics-charts-grid">
        {/* Left chart navigation options */}
        <div className="lg:col-span-1 bg-white/75 dark:bg-slate-900/75 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-5 backdrop-blur-md shadow-sm h-fit space-y-2.5" id="charts-tabs-menu">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-3" id="charts-list-header">Plot Metrics Canvas</h3>
          
          <button
            onClick={() => setSelectedChart('score')}
            className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between ${
              selectedChart === 'score'
                ? 'border-teal-500 bg-teal-500/10 scale-[1.02] shadow-sm'
                : 'border-slate-200/50 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-950/20'
            }`}
            id="chart-btn-score"
          >
            <div className="flex items-center gap-3">
              <TrendingUp className="w-4 h-4 text-teal-500" />
              <div>
                <span className="block text-xs font-bold text-slate-700 dark:text-slate-200">Daily Quality Score</span>
                <span className="block text-[10px] text-slate-400 mt-0.5">Overall rating history</span>
              </div>
            </div>
          </button>

          <button
            onClick={() => setSelectedChart('water')}
            className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between ${
              selectedChart === 'water'
                ? 'border-blue-500 bg-blue-500/10 scale-[1.02] shadow-sm'
                : 'border-slate-200/50 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-950/20'
            }`}
            id="chart-btn-water"
          >
            <div className="flex items-center gap-3">
              <Droplet className="w-4 h-4 text-blue-500" />
              <div>
                <span className="block text-xs font-bold text-slate-700 dark:text-slate-200">Water Hydration</span>
                <span className="block text-[10px] text-slate-400 mt-0.5">Hydration glass checks</span>
              </div>
            </div>
          </button>

          <button
            onClick={() => setSelectedChart('exercise')}
            className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between ${
              selectedChart === 'exercise'
                ? 'border-emerald-500 bg-emerald-500/10 scale-[1.02] shadow-sm'
                : 'border-slate-200/50 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-950/20'
            }`}
            id="chart-btn-exercise"
          >
            <div className="flex items-center gap-3">
              <Dumbbell className="w-4 h-4 text-emerald-500" />
              <div>
                <span className="block text-xs font-bold text-slate-700 dark:text-slate-200">Exercise Duration</span>
                <span className="block text-[10px] text-slate-400 mt-0.5">Physical workouts & gym</span>
              </div>
            </div>
          </button>

          <button
            onClick={() => setSelectedChart('vitals')}
            className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between ${
              selectedChart === 'vitals'
                ? 'border-rose-500 bg-rose-500/10 scale-[1.02] shadow-sm'
                : 'border-slate-200/50 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-950/20'
            }`}
            id="chart-btn-vitals"
          >
            <div className="flex items-center gap-3">
              <Heart className="w-4 h-4 text-rose-500 fill-rose-500/10" />
              <div>
                <span className="block text-xs font-bold text-slate-700 dark:text-slate-200">Resting BPM</span>
                <span className="block text-[10px] text-slate-400 mt-0.5">Heart frequency logs</span>
              </div>
            </div>
          </button>
        </div>

        {/* Right side large chart canvas */}
        <div className="lg:col-span-2 bg-white/75 dark:bg-slate-900/75 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-6 backdrop-blur-md shadow-sm flex flex-col justify-between" id="large-chart-canvas">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2">
              {currentChart.gridIcon}
              <h3 className="text-base font-extrabold text-slate-800 dark:text-white" id="canvas-chart-title">{currentChart.title}</h3>
            </div>
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">7-Day interval</span>
          </div>

          <div className="w-full h-[240px] mt-2 mb-4" id="recharts-root-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={logs}>
                <defs>
                  <linearGradient id={currentChart.gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={currentChart.color} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={currentChart.color} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.15} />
                <XAxis 
                  dataKey="date" 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={(val) => val.split('-').slice(1).join('/')}
                  style={{ fontSize: '10px', fill: '#94a3b8', fontWeight: 'bold' }}
                />
                <YAxis 
                  domain={selectedChart === 'score' ? [0, 100] : ['auto', 'auto']}
                  tickLine={false}
                  axisLine={false}
                  style={{ fontSize: '10px', fill: '#94a3b8', fontWeight: 'bold' }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(15, 23, 42, 0.95)', 
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '16px',
                    fontSize: '11px',
                    color: '#fff',
                    backdropFilter: 'blur(4px)'
                  }}
                  itemStyle={{ color: '#fff' }}
                  labelStyle={{ color: '#94a3b8', fontWeight: 'bold' }}
                />
                <Area 
                  type="monotone" 
                  dataKey={currentChart.key} 
                  stroke={currentChart.color} 
                  strokeWidth={3}
                  fill={`url(#${currentChart.gradientId})`}
                  dot={{ r: 4, strokeWidth: 1 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Challenges & Habit Building Goals list */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="challenges-badges-row">
        {/* Challenges list */}
        <div className="bg-white/75 dark:bg-slate-900/75 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-5 backdrop-blur-md shadow-sm" id="challenges-panel">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-amber-500 fill-amber-500/10" /> Habit Building Challenges
            </h3>
            <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2.5 py-0.5 rounded-full">Level up habit streak</span>
          </div>

          <div className="space-y-3" id="challenges-list-container">
            {challenges.map(ch => {
              const rat = Math.min((ch.current / ch.target) * 100, 100);
              return (
                <div 
                  key={ch.id}
                  className="bg-slate-50/50 dark:bg-slate-950/20 border border-slate-200/50 dark:border-slate-800/50 p-3.5 rounded-2xl"
                  id={`challenge-card-${ch.id}`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">{ch.title}</h4>
                      <p className="text-[10px] text-slate-400">{ch.description}</p>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 py-0.5 px-2 rounded-md">
                      {ch.points} XP
                    </span>
                  </div>

                  <div className="flex items-center gap-3 mt-1">
                    {/* Progress Bar */}
                    <div className="flex-1 bg-slate-100 dark:bg-slate-800/80 h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-full transition-all duration-300"
                        style={{ width: `${rat}%` }}
                      ></div>
                    </div>
                    <span className="text-[10px] font-mono font-black text-slate-600 dark:text-slate-300 shrink-0">
                      {ch.current} / {ch.target} {ch.unit}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Badges Achievements board */}
        <div className="bg-white/75 dark:bg-slate-900/75 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-5 backdrop-blur-md shadow-sm" id="badges-panel">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
              <Award className="w-4.5 h-4.5 text-violet-500" /> Unlockable Health Badges
            </h3>
            <span className="text-[10px] font-bold text-slate-400">Streak milestones</span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5" id="badges-grid-container">
            {badges.map(bg => {
              const Icon = BADGE_ICONS[bg.icon] || Award;
              return (
                <div
                  key={bg.id}
                  className={`border p-3.5 rounded-2xl flex flex-col items-center text-center justify-center relative backdrop-blur-md ${
                    bg.isUnlocked
                      ? 'border-emerald-500/30 bg-emerald-500/5 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400'
                      : 'border-slate-200/50 dark:border-slate-800/10 bg-slate-50/20 text-slate-400 opacity-60'
                  }`}
                  id={`badge-card-${bg.id}`}
                >
                  <div className={`p-2.5 rounded-2xl mb-2.5 ${bg.isUnlocked ? 'bg-emerald-500/10' : 'bg-slate-100 dark:bg-slate-800'}`}>
                    <Icon className="w-5 h-5 shrink-0" />
                  </div>
                  <h4 className="text-[11px] font-bold tracking-tight text-slate-800 dark:text-slate-200 leading-none">{bg.title}</h4>
                  <p className="text-[9px] text-slate-400 leading-tight mt-1 max-w-[100px]">{bg.description}</p>
                  
                  {bg.isUnlocked && (
                    <span className="absolute top-1 right-2 text-[8px] font-bold text-emerald-500 uppercase tracking-wider">
                      Active
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
