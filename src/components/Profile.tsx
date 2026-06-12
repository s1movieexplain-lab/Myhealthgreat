/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, Scale, Eye, FileDown, CheckCircle2, Bookmark, Flame } from 'lucide-react';
import { UserProfile } from '../types';

interface ProfileProps {
  profile: UserProfile;
  setProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  onSaveProfile: () => void;
}

const AVAILABLE_GOALS = [
  'General Fitness & Cardio Strength',
  'Intermittent Water Hydration',
  'Stress Relief & Meditation Habits',
  'Weight management & Diet plans',
  '8 hours Sleep Consistency',
  'Deep Grooming & Facecare routines'
];

export default function Profile({ profile, setProfile, onSaveProfile }: ProfileProps) {
  const [success, setSuccess] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile();
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  const toggleGoal = (goal: string) => {
    if (profile.healthGoals.includes(goal)) {
      setProfile(prev => ({
        ...prev,
        healthGoals: prev.healthGoals.filter(g => g !== goal)
      }));
    } else {
      setProfile(prev => ({
        ...prev,
        healthGoals: [...prev.healthGoals, goal]
      }));
    }
  };

  const calculatedBMI = () => {
    if (profile.height <= 0 || profile.weight <= 0) return { val: 0, tag: 'N/A', color: 'text-slate-400' };
    const hMeters = profile.height / 100;
    const bmiVal = parseFloat((profile.weight / (hMeters * hMeters)).toFixed(1));
    
    if (bmiVal < 18.5) return { val: bmiVal, tag: 'Underweight', color: 'text-indigo-500 bg-indigo-500/10' };
    if (bmiVal < 25.0) return { val: bmiVal, tag: 'Standard Weight', color: 'text-emerald-500 bg-emerald-500/10' };
    if (bmiVal < 30.0) return { val: bmiVal, tag: 'Overweight', color: 'text-amber-500 bg-amber-500/10' };
    return { val: bmiVal, tag: 'Obese', color: 'text-rose-500 bg-rose-500/10' };
  };

  const bmi = calculatedBMI();

  return (
    <div className="space-y-6 pt-2 pb-12 animate-fade-in" id="profile-viewport">
      {/* Upper header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4" id="profile-header">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight" id="profile-page-title">
            Subject Vitals Profile
          </h2>
          <p className="text-sm text-slate-400 mt-1">Configure vital thresholds, physical parameters, and habit targets.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="profile-layout-grid">
        {/* Left Vitals summary Card */}
        <div className="lg:col-span-1 bg-white/75 dark:bg-slate-900/75 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-6 backdrop-blur-md shadow-sm flex flex-col items-center justify-center text-center" id="bmi-status-card">
          <div className="bg-emerald-500/10 p-4 rounded-3xl text-emerald-500 mb-4 ring-8 ring-emerald-500/5">
            <User className="w-12 h-12" />
          </div>

          <h3 className="text-xl font-extrabold text-slate-800 dark:text-white" id="profile-summary-name">{profile.name || 'Anonymous User'}</h3>
          <p className="text-xs text-slate-400 mt-1">{profile.age} years old • {profile.gender}</p>

          <div className="w-full border-t border-slate-100 dark:border-slate-800/80 my-5 pt-5 space-y-4" id="bmi-evaluation-row">
            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Height Reference</span>
              <span className="font-bold text-slate-800 dark:text-white">{profile.height} cm</span>
            </div>
            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Weight Reference</span>
              <span className="font-bold text-slate-800 dark:text-white">{profile.weight} kg</span>
            </div>
            
            <div className="border border-slate-200/50 dark:border-slate-800/50 p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20 text-center" id="bmi-result-widget">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Dynamic Body Index (BMI)</span>
              <span className="block text-3xl font-black text-slate-800 dark:text-white mt-1">{bmi.val}</span>
              <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-bold ${bmi.color}`}>
                {bmi.tag}
              </span>
            </div>
          </div>
        </div>

        {/* Right editable Forms and target goals */}
        <div className="lg:col-span-2 bg-white/75 dark:bg-slate-900/75 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-6 backdrop-blur-md shadow-sm" id="profile-edit-panel">
          {success && (
            <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 p-4 rounded-2xl text-emerald-700 dark:text-emerald-400 mb-6 flex items-center gap-2 text-xs" id="profile-success-prompt">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <p className="font-bold">Vitals Profile changes saved successfully to local storage engine!</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6" id="profile-details-form">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="form-upper-grid">
              {/* Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Your Full Name</label>
                <input 
                  type="text"
                  required
                  value={profile.name}
                  onChange={(e) => setProfile(p => ({ ...p, name: e.target.value }))}
                  className="w-full bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl py-2.5 px-3 text-slate-800 dark:text-white text-xs font-bold"
                  placeholder="Insert username"
                  id="profile-name-input"
                />
              </div>

              {/* Gender */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Gender Identity</label>
                <select
                  value={profile.gender}
                  onChange={(e) => setProfile(p => ({ ...p, gender: e.target.value }))}
                  className="w-full bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl py-2.5 px-3 text-slate-800 dark:text-white text-xs font-bold"
                  id="profile-gender-select"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other / Refused</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="form-lower-grid">
              {/* Age */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Age (Years)</label>
                <input 
                  type="number"
                  required
                  value={profile.age}
                  onChange={(e) => setProfile(p => ({ ...p, age: parseInt(e.target.value) || 0 }))}
                  className="w-full bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl py-2.5 px-3 text-slate-800 dark:text-white text-xs font-bold"
                  id="profile-age-input"
                />
              </div>

              {/* Height */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Height (cm)</label>
                <input 
                  type="number"
                  required
                  value={profile.height}
                  onChange={(e) => setProfile(p => ({ ...p, height: parseInt(e.target.value) || 0 }))}
                  className="w-full bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl py-2.5 px-3 text-slate-800 dark:text-white text-xs font-bold"
                  id="profile-height-input"
                />
              </div>

              {/* Weight */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Total Weight (kg)</label>
                <input 
                  type="number"
                  required
                  value={profile.weight}
                  onChange={(e) => setProfile(p => ({ ...p, weight: parseInt(e.target.value) || 0 }))}
                  className="w-full bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl py-2.5 px-3 text-slate-800 dark:text-white text-xs font-bold"
                  id="profile-weight-input"
                />
              </div>
            </div>

            {/* Health Goals selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Choose Health Target Goals</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3" id="profile-goals-container">
                {AVAILABLE_GOALS.map(goal => {
                  const isChecked = profile.healthGoals.includes(goal);
                  return (
                    <div 
                      key={goal}
                      onClick={() => toggleGoal(goal)}
                      className={`p-3 rounded-2xl border cursor-pointer transition flex items-center gap-2.5 ${
                        isChecked 
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' 
                          : 'border-slate-200/50 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-950/20 text-slate-600 dark:text-slate-400'
                      }`}
                      id={`profile-goal-option-${goal.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <Bookmark className={`w-4 h-4 shrink-0 ${isChecked ? 'fill-emerald-500' : ''}`} />
                      <span className="text-xs font-bold">{goal}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Submit button */}
            <div className="flex justify-end pt-4" id="profile-actions">
              <button
                type="submit"
                className="py-3 px-6 bg-emerald-600 hover:bg-emerald-500 hover:shadow-lg text-white text-xs font-semibold rounded-2xl transition cursor-pointer"
                id="submit-profile-form"
              >
                Save Profile Vitals
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
