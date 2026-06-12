/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  Heart, Droplet, Moon, Dumbbell, Bell, 
  TrendingUp, User, Sun, Moon as MoonIcon, Sparkles, 
  Clock, Frame, ShieldCheck, Flame, Trophy 
} from 'lucide-react';
import { HealthMetrics, UserProfile, Reminder, Challenge, AchievementBadge, MetricLog, NotificationLogItem, SessionUser } from './types';
import { DEFAULT_REMINDERS, DEFAULT_CHALLENGES, DEFAULT_BADGES, SEED_MOCK_LOGS } from './data';
import Dashboard from './components/Dashboard';
import Reminders from './components/Reminders';
import Analytics from './components/Analytics';
import Profile from './components/Profile';
import Login from './components/Login';

export default function App() {
  // Theme state
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);

  // Active View Tab Name
  const [activeTab, setActiveTab] = useState<'dashboard' | 'reminders' | 'analytics' | 'profile'>('dashboard');

  // Authenticated user state
  const [user, setUser] = useState<SessionUser | null>(() => {
    const saved = localStorage.getItem('hc_user');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return null;
  });

  const handleLoginSuccess = (signedInUser: SessionUser) => {
    setUser(signedInUser);
    localStorage.setItem('hc_user', JSON.stringify(signedInUser));
    setProfile(prev => ({
      ...prev,
      name: signedInUser.name
    }));
  };

  const handleSignOut = () => {
    setUser(null);
    localStorage.removeItem('hc_user');
    setActiveTab('dashboard');
  };

  // Load state from local storage or use defaults
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('hc_profile');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return {
      name: 'Alex Carter',
      age: 26,
      gender: 'Male',
      height: 180,
      weight: 76,
      healthGoals: ['Intermittent Water Hydration', 'Stress Relief & Meditation Habits', '8 hours Sleep Consistency']
    };
  });

  const [metrics, setMetrics] = useState<HealthMetrics>(() => {
    const saved = localStorage.getItem('hc_metrics');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return {
      heartRate: 72,
      spo2: 98,
      weight: 76,
      waterIntake: 1250,
      sleepHours: 7.5,
      exerciseDuration: 20,
      stressLevel: 4,
      mood: '🧘 Relaxed',
      waterGoal: 2000,
      exerciseGoal: 30,
      sleepGoal: 8
    };
  });

  const [reminders, setReminders] = useState<Reminder[]>(() => {
    const saved = localStorage.getItem('hc_reminders');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return DEFAULT_REMINDERS;
  });

  const [challenges, setChallenges] = useState<Challenge[]>(() => {
    const saved = localStorage.getItem('hc_challenges');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return DEFAULT_CHALLENGES;
  });

  const [badges, setBadges] = useState<AchievementBadge[]>(() => {
    const saved = localStorage.getItem('hc_badges');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return DEFAULT_BADGES;
  });

  const [logs, setLogs] = useState<MetricLog[]>(() => {
    const saved = localStorage.getItem('hc_logs');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return SEED_MOCK_LOGS;
  });

  const [notificationLog, setNotificationLog] = useState<NotificationLogItem[]>(() => {
    const saved = localStorage.getItem('hc_notification_log');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [];
  });

  const [streak, setStreak] = useState<number>(() => {
    const saved = localStorage.getItem('hc_streak');
    return saved ? parseInt(saved, 10) : 4;
  });

  const [healthScore, setHealthScore] = useState<number>(75);

  // Synchronize state changes to localStorage
  useEffect(() => {
    localStorage.setItem('hc_profile', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('hc_metrics', JSON.stringify(metrics));
    handleChallengesUpdate();
  }, [metrics]);

  useEffect(() => {
    localStorage.setItem('hc_reminders', JSON.stringify(reminders));
  }, [reminders]);

  useEffect(() => {
    localStorage.setItem('hc_challenges', JSON.stringify(challenges));
  }, [challenges]);

  useEffect(() => {
    localStorage.setItem('hc_badges', JSON.stringify(badges));
  }, [badges]);

  useEffect(() => {
    localStorage.setItem('hc_logs', JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem('hc_notification_log', JSON.stringify(notificationLog));
  }, [notificationLog]);

  useEffect(() => {
    localStorage.setItem('hc_streak', streak.toString());
  }, [streak]);

  // Recalculate daily health score based on metrics and tasks
  const computeScore = () => {
    let score = 0;
    
    // 1. Water Intake (Max 20 points)
    const waterRatio = Math.min(metrics.waterIntake / metrics.waterGoal, 1);
    score += waterRatio * 20;

    // 2. Exercise Duration (Max 20 points)
    const exerciseRatio = Math.min(metrics.exerciseDuration / metrics.exerciseGoal, 1);
    score += exerciseRatio * 20;

    // 3. Sleep hours (Max 20 points)
    if (metrics.sleepHours >= metrics.sleepGoal) {
      score += 20;
    } else {
      score += (metrics.sleepHours / metrics.sleepGoal) * 20;
    }

    // 4. BPM status (Max 15 points)
    if (metrics.heartRate >= 60 && metrics.heartRate <= 85) {
      score += 15;
    } else if (metrics.heartRate > 85 && metrics.heartRate <= 100) {
      score += 10;
    } else if (metrics.heartRate > 0) {
      score += 5;
    }

    // 5. SpO2 status (Max 15 points)
    if (metrics.spo2 >= 95) {
      score += 15;
    } else if (metrics.spo2 >= 90) {
      score += 8;
    } else if (metrics.spo2 > 0) {
      score += 3;
    }

    // 6. Wellness tasks completed (Max 10 points)
    const activeTasks = reminders.filter(r => r.isActive).length;
    const today = new Date().toISOString().split('T')[0];
    const completedToday = reminders.filter(r => r.completedDates.includes(today)).length;
    
    if (activeTasks > 0) {
      score += (completedToday / activeTasks) * 10;
    } else {
      score += 10;
    }

    const finalScore = Math.min(Math.round(score), 100);
    setHealthScore(finalScore);

    // Sync today's log entries instantly
    setLogs(prev => {
      const todayDate = new Date().toISOString().split('T')[0];
      const filtered = prev.filter(l => l.date !== todayDate);
      const todayLog: MetricLog = {
        date: todayDate,
        heartRate: metrics.heartRate,
        spo2: metrics.spo2,
        weight: metrics.weight,
        waterIntake: metrics.waterIntake,
        sleepHours: metrics.sleepHours,
        exerciseDuration: metrics.exerciseDuration,
        stressLevel: metrics.stressLevel,
        mood: metrics.mood,
        healthScore: finalScore
      };
      return [...filtered, todayLog];
    });
  };

  useEffect(() => {
    computeScore();
  }, [reminders, metrics.waterIntake, metrics.exerciseDuration, metrics.sleepHours, metrics.heartRate, metrics.spo2]);

  // Update badges & challenges based on metrics
  const handleChallengesUpdate = () => {
    setChallenges(prev => prev.map(ch => {
      let currentVal = ch.current;
      if (ch.id === 'c-1') {
        currentVal = metrics.waterIntake;
      } else if (ch.id === 'c-3') {
        currentVal = metrics.sleepHours;
      } else if (ch.id === 'c-4') {
        currentVal = metrics.exerciseDuration;
      }

      const completed = currentVal >= ch.target;
      if (completed && !ch.isUnlocked) {
        // Unlock badge counterparts
        unlockBadgeForChallenge(ch.id);
      }

      return {
        ...ch,
        current: currentVal,
        isUnlocked: completed
      };
    }));
  };

  const unlockBadgeForChallenge = (challengeId: string) => {
    setBadges(prev => prev.map(b => {
      let shouldUnlock = false;
      if (challengeId === 'c-1' && b.id === 'b-1') shouldUnlock = true;
      if (challengeId === 'c-3' && b.id === 'b-2') shouldUnlock = true;
      if (challengeId === 'c-4' && b.id === 'b-3') shouldUnlock = true;

      if (shouldUnlock && !b.isUnlocked) {
        return {
          ...b,
          isUnlocked: true,
          unlockedAt: new Date().toISOString()
        };
      }
      return b;
    }));
  };

  // Complete a pending alarm notification/reminder activity
  const completeAlarmReminder = (id: string) => {
    const today = new Date().toISOString().split('T')[0];

    setNotificationLog(prev => prev.map(item => {
      if (item.id === id) {
        // Find parents
        const parenRemId = item.reminderId;
        setReminders(rList => rList.map(r => {
          if (r.id === parenRemId) {
            const list = r.completedDates.includes(today) ? r.completedDates : [...r.completedDates, today];
            return { ...r, completedDates: list };
          }
          return r;
        }));
        return { ...item, status: 'Completed' };
      }
      return item;
    }));

    // Trigger streak checks
    const todayStrStr = new Date().toDateString();
    const lastCheck = localStorage.getItem('hc_last_completed_streak');
    if (lastCheck !== todayStrStr) {
      setStreak(s => s + 1);
      localStorage.setItem('hc_last_completed_streak', todayStrStr);
    }
  };

  // Snooze incoming notification
  const snoozeAlarmReminder = (id: string) => {
    setNotificationLog(prev => prev.map(item => {
      if (item.id === id) {
        const parenRemId = item.reminderId;
        setReminders(rList => rList.map(r => {
          if (r.id === parenRemId) {
            return { ...r, snoozedTimes: r.snoozedTimes + 1 };
          }
          return r;
        }));
        return { ...item, status: 'Snoozed' };
      }
      return item;
    }));
  };

  const unlockedBadgeCount = badges.filter(b => b.isUnlocked).length;

  if (!user) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 ${isDarkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-800'}`} id="healthcare-root">
      {/* Upper Universal Layout */}
      <div className="flex border-b border-slate-200/50 dark:border-slate-900/50 backdrop-blur-md sticky top-0 z-30 bg-white/70 dark:bg-slate-950/70" id="healthcare-topbar">
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-3.5 flex justify-between items-center" id="healthcare-inside-topbar">
          
          {/* Logo Brand heading */}
          <div className="flex items-center gap-2.5" id="brand-indicator">
            <div className="bg-gradient-to-tr from-emerald-500 to-teal-500 p-2 rounded-2xl text-white shadow-md shadow-emerald-500/15">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-emerald-500 to-teal-500 bg-clip-text text-transparent">HealthCare</span>
              <span className="text-xs text-slate-400 font-bold block leading-none">Daily Tracker</span>
            </div>
          </div>

          {/* Configuration Actions */}
          <div className="flex items-center gap-3" id="topbar-actions bg-slate">
            
            {/* Quick clock log feedback */}
            <div className="hidden sm:flex items-center gap-1 bg-slate-150 dark:bg-slate-900/40 py-1.5 px-3 rounded-xl border border-slate-200/50 dark:border-slate-800/50 text-[10px] font-bold text-slate-400" id="live-system-time">
              <Clock className="w-3.5 h-3.5 text-[#7BA67E] animate-pulse" /> {new Date().toISOString().split('T')[0]}
            </div>

            {/* Light Mode / Dark Mode toggle */}
            <button
              onClick={() => setIsDarkMode(prev => !prev)}
              className="p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 transition shadow-sm cursor-pointer"
              title="Toggle Light / Dark Mode"
              id="theme-switcher-btn"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <MoonIcon className="w-4 h-4 text-indigo-500" />}
            </button>

            {/* User Session Detail & Sign Out block */}
            <div className="flex items-center gap-2 pl-3 border-l border-slate-200 dark:border-slate-800 ml-1" id="user-topbar-profile">
              {user.picture ? (
                <img 
                  src={user.picture} 
                  alt={user.name} 
                  className="w-8 h-8 rounded-full border border-slate-200" 
                  referrerPolicy="no-referrer" 
                />
              ) : (
                <div className="w-8 h-8 bg-[#7BA67E] text-white font-bold text-xs flex items-center justify-center rounded-full shadow-sm">
                  {user.name.charAt(0)}
                </div>
              )}
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 leading-tight">{user.name}</span>
                <span className="text-[9px] text-[#6D8263] dark:text-[#8FA385] leading-none mt-0.5 font-bold uppercase tracking-widest">
                  {user.isGuest ? 'Guest user' : 'Gmail linked'}
                </span>
              </div>
              <button
                onClick={handleSignOut}
                className="ml-1.5 py-1 px-3 bg-slate-100 hover:bg-rose-50 hover:text-rose-600 dark:bg-slate-900 dark:hover:bg-rose-950/30 text-slate-500 dark:text-slate-400 border border-slate-200/40 dark:border-slate-800/40 rounded-xl text-[10px] font-black uppercase tracking-wider transition cursor-pointer"
                id="signout-topbar-btn"
                title="Sign out of your session"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Responsive Grid Layout */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6" id="healthcare-main-grid">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="layout-grid-manager">
          
          {/* Left Navigation Menu Sidebar (Large Desktop screen) */}
          <nav className="lg:col-span-3 space-y-2 lg:sticky lg:top-24 h-fit" id="desktop-sidebar-menu">
            <h2 className="text-xs font-black uppercase text-slate-400 tracking-widest pl-3 mb-3">Main Navigation</h2>
            
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full text-left p-3.5 rounded-2xl font-bold text-sm transition flex items-center gap-3 border ${
                activeTab === 'dashboard'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-transparent shadow-md'
                  : 'text-slate-500 dark:text-slate-400 border-transparent hover:bg-slate-100 dark:hover:bg-slate-900/40'
              }`}
              id="nav-btn-dashboard"
            >
              <Heart className="w-5 h-5" /> Health Dashboard
            </button>

            <button
              onClick={() => setActiveTab('reminders')}
              className={`w-full text-left p-3.5 rounded-2xl font-bold text-sm transition flex items-center gap-3 border ${
                activeTab === 'reminders'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-transparent shadow-md'
                  : 'text-slate-500 dark:text-slate-400 border-transparent hover:bg-slate-100 dark:hover:bg-slate-900/40'
              }`}
              id="nav-btn-reminders"
            >
              <Bell className="w-5 h-5" /> Smart Reminders
            </button>

            <button
              onClick={() => setActiveTab('analytics')}
              className={`w-full text-left p-3.5 rounded-2xl font-bold text-sm transition flex items-center gap-3 border ${
                activeTab === 'analytics'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-transparent shadow-md'
                  : 'text-slate-500 dark:text-slate-400 border-transparent hover:bg-slate-100 dark:hover:bg-slate-900/40'
              }`}
              id="nav-btn-analytics"
            >
              <TrendingUp className="w-5 h-5" /> Reports & Analytics
            </button>

            <button
              onClick={() => setActiveTab('profile')}
              className={`w-full text-left p-3.5 rounded-2xl font-bold text-sm transition flex items-center gap-3 border ${
                activeTab === 'profile'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-transparent shadow-md'
                  : 'text-slate-500 dark:text-slate-400 border-transparent hover:bg-slate-100 dark:hover:bg-slate-900/40'
              }`}
              id="nav-btn-profile"
            >
              <User className="w-5 h-5" /> Subject Profile
            </button>
          </nav>

          {/* Central Workspace Tab Router */}
          <main className="lg:col-span-9" id="main-content-canvas">
            {activeTab === 'dashboard' && (
              <Dashboard 
                metrics={metrics}
                profile={profile}
                setMetrics={setMetrics}
                healthScore={healthScore}
                streak={streak}
                unlockedBadgeCount={unlockedBadgeCount}
                isDarkMode={isDarkMode}
                onRefreshScore={computeScore}
              />
            )}
            {activeTab === 'reminders' && (
              <Reminders 
                reminders={reminders}
                setReminders={setReminders}
                notificationLog={notificationLog}
                setNotificationLog={setNotificationLog}
                onCompleteReminder={completeAlarmReminder}
                onSnoozeReminder={snoozeAlarmReminder}
                onRefreshScore={computeScore}
              />
            )}
            {activeTab === 'analytics' && (
              <Analytics 
                logs={logs}
                challenges={challenges}
                badges={badges}
                profile={profile}
              />
            )}
            {activeTab === 'profile' && (
              <Profile 
                profile={profile}
                setProfile={setProfile}
                onSaveProfile={computeScore}
              />
            )}
          </main>
        </div>
      </div>

      {/* Sensitive mobile sticky navigation bar (appears only on smaller mobile screen ratios) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-900 p-2 flex justify-around items-center z-40 backdrop-blur-md shadow-lg" id="mobile-bottom-tabs">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center gap-1 p-2 ${activeTab === 'dashboard' ? 'text-emerald-500 scale-105' : 'text-slate-400'}`}
          id="mobile-nav-dashboard"
        >
          <Heart className="w-5 h-5" />
          <span className="text-[9px] font-bold">Dashboard</span>
        </button>
        <button
          onClick={() => setActiveTab('reminders')}
          className={`flex flex-col items-center gap-1 p-2 ${activeTab === 'reminders' ? 'text-emerald-500 scale-105' : 'text-slate-400'}`}
          id="mobile-nav-reminders"
        >
          <Bell className="w-5 h-5" />
          <span className="text-[9px] font-bold">Reminders</span>
        </button>
        <button
          onClick={() => setActiveTab('analytics')}
          className={`flex flex-col items-center gap-1 p-2 ${activeTab === 'analytics' ? 'text-emerald-500 scale-105' : 'text-slate-400'}`}
          id="mobile-nav-analytics"
        >
          <TrendingUp className="w-5 h-5" />
          <span className="text-[9px] font-bold">Analytics</span>
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center gap-1 p-2 ${activeTab === 'profile' ? 'text-emerald-500 scale-105' : 'text-slate-400'}`}
          id="mobile-nav-profile"
        >
          <User className="w-5 h-5" />
          <span className="text-[9px] font-bold">Profile</span>
        </button>
      </div>

      {/* Outer subtle space credit stamp footer matching rules */}
      <footer className="py-6 border-t border-slate-100 dark:border-slate-900 text-center text-[10px] text-slate-400 dark:text-slate-600 mb-12 lg:mb-0">
        ♥ Designed for Life Health Improvement. Premium Wellness Companion Engine.
      </footer>
    </div>
  );
}
