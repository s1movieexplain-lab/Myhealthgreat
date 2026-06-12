/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Bell, Plus, Trash2, Calendar, Music, Clock, 
  Check, CheckCircle2, AlertTriangle, Play, RefreshCw, X, Info
} from 'lucide-react';
import { Reminder, NotificationLogItem } from '../types';

interface RemindersProps {
  reminders: Reminder[];
  setReminders: React.Dispatch<React.SetStateAction<Reminder[]>>;
  notificationLog: NotificationLogItem[];
  setNotificationLog: React.Dispatch<React.SetStateAction<NotificationLogItem[]>>;
  onCompleteReminder: (id: string) => void;
  onSnoozeReminder: (id: string) => void;
  onRefreshScore: () => void;
}

const CATEGORIES = ['Health', 'Fitness', 'Personal Care', 'Grooming', 'Lifestyle', 'Custom'] as const;
const SOUNDS = ['Zen Harp', 'Calm Bell', 'Chime', 'Synth Pulse', 'Soft Beep'] as const;
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

export default function Reminders({
  reminders,
  setReminders,
  notificationLog,
  setNotificationLog,
  onCompleteReminder,
  onSnoozeReminder,
  onRefreshScore
}: RemindersProps) {
  const [activeTab, setActiveTab] = useState<string>('all');
  const [showBuilder, setShowBuilder] = useState<boolean>(false);
  const [notificationSoundPlaying, setNotificationSoundPlaying] = useState<string | null>(null);

  // New Reminder Form State
  const [title, setTitle] = useState<string>('');
  const [category, setCategory] = useState<typeof CATEGORIES[number]>('Health');
  const [time, setTime] = useState<string>('08:00');
  const [frequency, setFrequency] = useState<'Daily' | 'Weekly' | 'Monthly' | 'Single'>('Daily');
  const [sound, setSound] = useState<typeof SOUNDS[number]>('Chime');
  const [repeatDays, setRepeatDays] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);

  const createReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newReminder: Reminder = {
      id: `rem-${Date.now()}`,
      title,
      category,
      time,
      frequency,
      sound,
      repeatDays: frequency === 'Daily' ? [...WEEKDAYS] : repeatDays,
      completedDates: [],
      snoozedTimes: 0,
      isActive: true
    };

    setReminders(prev => [newReminder, ...prev]);
    setShowBuilder(false);
    onRefreshScore();

    // Reset Form state
    setTitle('');
    setCategory('Health');
    setTime('08:00');
    setFrequency('Daily');
    setSound('Chime');
    setRepeatDays(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);

    // Mock immediate notification alert
    addMockTriggerLog(newReminder);
  };

  const deleteReminder = (id: string) => {
    setReminders(prev => prev.filter(r => r.id !== id));
    setTimeout(onRefreshScore, 100);
  };

  const toggleActive = (id: string) => {
    setReminders(prev => prev.map(r => r.id === id ? { ...r, isActive: !r.isActive } : r));
    setTimeout(onRefreshScore, 100);
  };

  const toggleWeekday = (day: string) => {
    if (repeatDays.includes(day)) {
      setRepeatDays(prev => prev.filter(d => d !== day));
    } else {
      setRepeatDays(prev => [...prev, day]);
    }
  };

  const previewSound = (soundName: string) => {
    if (notificationSoundPlaying === soundName) {
      setNotificationSoundPlaying(null);
      return;
    }
    setNotificationSoundPlaying(soundName);
    
    // Play a friendly simulated web frequency chime
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (soundName === 'Calm Bell') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(240, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 1.2);
        osc.start();
        osc.stop(audioCtx.currentTime + 1.2);
      } else if (soundName === 'Chime') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        // double note
        osc.frequency.setValueAtTime(554, audioCtx.currentTime + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.8);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.8);
      } else if (soundName === 'Zen Harp') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(329.63, audioCtx.currentTime); // E4
        gain.gain.setValueAtTime(0.25, audioCtx.currentTime);
        osc.frequency.setValueAtTime(392.00, audioCtx.currentTime + 0.1); // G4
        osc.frequency.setValueAtTime(523.25, audioCtx.currentTime + 0.2); // C5
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 1.5);
        osc.start();
        osc.stop(audioCtx.currentTime + 1.5);
      } else if (soundName === 'Synth Pulse') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(600, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.0, audioCtx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.15, audioCtx.currentTime + 0.2);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.6);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.6);
      } else { // Soft Beep
        osc.type = 'square';
        osc.frequency.setValueAtTime(800, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
      }
    } catch (e) {}

    setTimeout(() => {
      setNotificationSoundPlaying(null);
    }, 1200);
  };

  const addMockTriggerLog = (rem: Reminder) => {
    // Generate a fresh notification alert card instantly to simulate full notifications
    const newLogItem: NotificationLogItem = {
      id: `notify-${Date.now()}`,
      reminderId: rem.id,
      reminderTitle: rem.title,
      category: rem.category,
      triggerTime: rem.time,
      status: 'Pending'
    };
    setNotificationLog(prev => [newLogItem, ...prev]);
  };

  const simulateAlarmTrigger = () => {
    // Pick any active reminder and force log a pending notification
    const activeOnes = reminders.filter(r => r.isActive);
    if (activeOnes.length === 0) return;
    const randomRem = activeOnes[Math.floor(Math.random() * activeOnes.length)];
    addMockTriggerLog(randomRem);
    // Play preview audio signal
    previewSound(randomRem.sound);
  };

  const filteredReminders = activeTab === 'all' 
    ? reminders 
    : reminders.filter(r => r.category.toLowerCase() === activeTab.toLowerCase());

  return (
    <div className="space-y-6 pt-2 pb-12 animate-fade-in" id="reminders-viewport">
      {/* Upper header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4" id="reminders-header">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight" id="reminders-page-title">
            Smart Reminders & Alarms
          </h2>
          <p className="text-sm text-slate-400 mt-1">Configured defaults and personal tasks with customized Zen audio chimers.</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={simulateAlarmTrigger}
            className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/50 dark:border-slate-800/50 font-bold rounded-2xl text-xs flex items-center gap-1.5 transition cursor-pointer"
            title="Simulate timer countdown reaching alarm value"
            id="simulate-alarm-btn"
          >
            <RefreshCw className="w-3.5 h-3.5 text-emerald-500 animate-spin-slow" /> Trigger Live Alarm
          </button>
          
          <button
            onClick={() => setShowBuilder(true)}
            className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 hover:shadow-lg text-white font-bold rounded-2xl text-xs flex items-center gap-1.5 transition cursor-pointer"
            id="open-reminder-builder-btn"
          >
            <Plus className="w-4 h-4" /> Custom Builder
          </button>
        </div>
      </div>

      {/* Category Tabs Scroll row */}
      <div className="flex overflow-x-auto gap-2 pb-2 scrollbar-none border-b border-slate-100 dark:border-slate-800/80" id="category-tabs-strip">
        <button 
          onClick={() => setActiveTab('all')}
          className={`py-2 px-4 rounded-xl text-xs font-bold shrink-0 transition ${
            activeTab === 'all' 
              ? 'bg-slate-800 dark:bg-slate-100 text-white dark:text-slate-900 shadow-sm' 
              : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'
          }`}
          id="tab-cat-all"
        >
          All Reminders
        </button>
        {CATEGORIES.map(cat => (
          <button 
            key={cat}
            onClick={() => setActiveTab(cat)}
            className={`py-2 px-4 rounded-xl text-xs font-bold shrink-0 transition ${
              activeTab === cat 
                ? 'bg-slate-800 dark:bg-slate-100 text-white dark:text-slate-900 shadow-sm' 
                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'
            }`}
            id={`tab-cat-${cat.toLowerCase().replace(/\s+/g, '-')}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Live Alarm Pending Alerts Area */}
      {notificationLog.some(n => n.status === 'Pending') && (
        <div className="space-y-3" id="live-alarms-panel">
          <h3 className="text-sm font-bold text-slate-800 dark:text-rose-400 animate-pulse flex items-center gap-2">
            <Bell className="w-4 h-4 text-rose-500 animate-bounce" /> ACTIVE ALARM INCOMING!
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="incoming-alarms-container">
            {notificationLog.filter(n => n.status === 'Pending').map((item) => {
              const originReminder = reminders.find(r => r.id === item.reminderId);
              return (
                <div 
                  key={item.id}
                  className="bg-gradient-to-br from-rose-500/10 to-transparent border border-rose-500/30 p-5 rounded-2xl flex items-start justify-between backdrop-blur-md relative overflow-hidden"
                  id={`alarm-incoming-${item.id}`}
                >
                  <div className="absolute top-0 right-0 h-1 bg-rose-500 animate-[progress_5s_linear_infinite]" style={{ width: '100%' }}></div>
                  <div className="space-y-2">
                    <span className="text-[9px] uppercase font-bold tracking-wider bg-rose-500 text-white px-2 py-0.5 rounded-full inline-block">
                      {item.category} Alarm
                    </span>
                    <h4 className="text-base font-extrabold text-slate-800 dark:text-white">{item.reminderTitle}</h4>
                    <p className="text-xs text-slate-400 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-rose-500" /> Scheduled Time: {item.triggerTime} • Tone: {originReminder?.sound || 'Chime'}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 shrink-0 self-center">
                    <button 
                      onClick={() => onCompleteReminder(item.id)}
                      className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1 transition shadow-sm cursor-pointer"
                      id={`alarm-complete-btn-${item.id}`}
                    >
                      <Check className="w-3.5 h-3.5" /> Check Complete
                    </button>
                    <button 
                      onClick={() => onSnoozeReminder(item.id)}
                      className="py-1.5 px-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl flex items-center justify-center gap-1 transition cursor-pointer"
                      id={`alarm-snooze-btn-${item.id}`}
                    >
                      <Clock className="w-3.5 h-3.5 text-slate-400" /> Snooze 9m
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Reminder Cards grid list */}
      <div id="reminders-cards-grid">
        {filteredReminders.length === 0 ? (
          <div className="text-center py-12 text-slate-400 flex flex-col items-center border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl" id="reminders-empty-state">
            <Bell className="w-12 h-12 text-slate-300 dark:text-slate-700 mb-2" />
            <p className="text-sm font-bold/80">No active alarms in this category</p>
            <p className="text-xs text-slate-400 mt-1">Create one using custom reminder builder on the top right.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="reminders-container">
            {filteredReminders.map(rem => (
              <div 
                key={rem.id}
                className={`bg-white/70 dark:bg-slate-900/70 border rounded-2xl p-4 flex flex-col justify-between backdrop-blur-md transition-all ${
                  rem.isActive ? 'border-slate-200/60 dark:border-slate-800/60 hover:scale-[1.01]' : 'border-slate-200/30 dark:border-slate-800/30 opacity-60'
                }`}
                id={`reminder-card-${rem.id}`}
              >
                <div>
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                      {rem.category}
                    </span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={rem.isActive} 
                        onChange={() => toggleActive(rem.id)}
                        className="sr-only peer"
                      />
                      <div className="w-8 h-4 bg-slate-200 dark:bg-slate-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-emerald-500"></div>
                    </label>
                  </div>

                  <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 mt-3" id={`rem-title-${rem.id}`}>{rem.title}</h3>
                  
                  <div className="flex items-center gap-4 text-xs text-slate-400 mt-3">
                    <span className="flex items-center gap-1 font-bold text-slate-600 dark:text-slate-300">
                      <Clock className="w-3.5 h-3.5 text-slate-500" /> {rem.time}
                    </span>
                    <span className="text-[10px]">
                      {rem.frequency}
                    </span>
                  </div>

                  {rem.repeatDays.length < 7 && (
                    <div className="flex gap-1 mt-2 flex-wrap">
                      {WEEKDAYS.map(d => (
                        <span 
                          key={d} 
                          className={`text-[9px] px-1.5 py-0.5 font-bold rounded-md ${
                            rem.repeatDays.includes(d) ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-100 text-slate-400 dark:bg-slate-950/20'
                          }`}
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80 pt-3 mt-4">
                  <button 
                    onClick={() => previewSound(rem.sound)}
                    className="flex items-center gap-1 text-[10px] text-indigo-500 hover:text-indigo-600 font-bold"
                    id={`preview-sound-btn-${rem.id}`}
                  >
                    <Music className={`w-3.5 h-3.5 ${notificationSoundPlaying === rem.sound ? 'animate-bounce' : ''}`} /> {rem.sound}
                  </button>

                  <button 
                    onClick={() => deleteReminder(rem.id)}
                    className="text-slate-400 hover:text-rose-500 transition p-1 rounded-lg"
                    id={`delete-rem-btn-${rem.id}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Missed Task Audit Logs Tracker */}
      <div className="bg-slate-500/5 border border-slate-200/50 dark:border-slate-800/50 p-5 rounded-3xl" id="missed-reminders-panel">
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-2">
          <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500" /> Alarm Trigger Logs & Tracking
        </h3>
        <p className="text-xs text-slate-400 mb-4">Historically records alarm triggers and smart snoozed counts during habits building.</p>

        {notificationLog.length === 0 ? (
          <div className="text-center py-4 text-xs text-slate-400" id="empty-triggers-status">
            No alarms triggered today yet.
          </div>
        ) : (
          <div className="space-y-2 max-h-[160px] overflow-y-auto custom-scrollbar" id="triggers-log-list">
            {notificationLog.map(log => (
              <div 
                key={log.id} 
                className={`py-2 px-3 rounded-xl flex items-center justify-between text-xs border ${
                  log.status === 'Completed' 
                    ? 'bg-emerald-500/5 border-emerald-500/10 text-emerald-600 dark:text-emerald-400' 
                    : log.status === 'Snoozed' 
                      ? 'bg-amber-500/5 border-amber-500/10 text-amber-600 dark:text-amber-400' 
                      : 'bg-slate-50 dark:bg-slate-950/20 border-slate-200/50 dark:border-slate-800/10 text-slate-600 dark:text-slate-400'
                }`}
                id={`trigger-log-item-${log.id}`}
              >
                <div className="flex items-center gap-2">
                  <span className={`w-1.5 h-1.5 rounded-full ${log.status === 'Completed' ? 'bg-emerald-500' : log.status === 'Snoozed' ? 'bg-amber-500' : 'bg-slate-400'}`}></span>
                  <span className="font-bold">{log.reminderTitle}</span>
                  <span className="text-[10px] text-slate-400 shrink-0">({log.category})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-400 font-mono">{log.triggerTime}</span>
                  <span className="font-bold font-mono text-[10px] uppercase px-1.5 py-0.5 rounded bg-white dark:bg-slate-950/40 border border-slate-200/50 dark:border-slate-800/50">{log.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Dynamic Builder Slider/Drawer Form */}
      {showBuilder && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in" id="builder-modal">
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl relative">
            <button 
              onClick={() => setShowBuilder(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 transition"
              id="close-builder-modal"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-1" id="builder-modal-title">Custom Reminders Builder</h3>
            <p className="text-xs text-slate-400 mb-4">Complete details to automatically seed custom habit triggers into scheduling engines.</p>

            <form onSubmit={createReminder} className="space-y-4" id="builder-form">
              {/* Reminder Title */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Reminder Title</label>
                <input 
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-slate-800 dark:text-white text-xs"
                  placeholder="e.g. Doctor Checkup, Skin Hydration, Walk"
                  id="builder-title-input"
                />
              </div>

              {/* Category \& Sound */}
              <div className="grid grid-cols-2 gap-3" id="builder-grid-fields">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-slate-800 dark:text-white text-xs"
                    id="builder-category-select"
                  >
                    {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Alert Sound</label>
                  <select
                    value={sound}
                    onChange={(e) => setSound(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-slate-800 dark:text-white text-xs"
                    id="builder-sound-select"
                  >
                    {SOUNDS.map(snd => <option key={snd} value={snd}>{snd}</option>)}
                  </select>
                </div>
              </div>

              {/* Time \& Frequency */}
              <div className="grid grid-cols-2 gap-3" id="builder-grid-fields-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Alarm Time (clock)</label>
                  <input 
                    type="time"
                    required
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-slate-800 dark:text-white text-xs"
                    id="builder-time-input"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Frequency</label>
                  <select
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-slate-800 dark:text-white text-xs"
                    id="builder-frequency-select"
                  >
                    <option value="Daily">Daily Alarm</option>
                    <option value="Weekly font-bold">Weekly Alarm</option>
                    <option value="Monthly">Monthly Alarm</option>
                    <option value="Single">Single Alert</option>
                  </select>
                </div>
              </div>

              {/* Repeat Days Selection */}
              {frequency !== 'Daily' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Repeat Days</label>
                  <div className="flex gap-1.5 justify-between" id="weekdays-select-box">
                    {WEEKDAYS.map(day => (
                      <button
                        type="button"
                        key={day}
                        onClick={() => toggleWeekday(day)}
                        className={`w-9 h-9 rounded-xl text-xs font-bold transition ${
                          repeatDays.includes(day) 
                            ? 'bg-emerald-500 text-white' 
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-500 dark:bg-slate-800 dark:hover:bg-slate-700'
                        }`}
                        id={`weekday-btn-${day.toLowerCase()}`}
                      >
                        {day[0]}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Footer */}
              <div className="flex gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setShowBuilder(false)}
                  className="flex-1 py-3 px-4 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-950/30 transition"
                  id="cancel-builder-form"
                >
                  Close Box
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition flex justify-center items-center gap-1 hover:shadow-md cursor-pointer"
                  id="submit-builder-form"
                >
                  Create Alarm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
