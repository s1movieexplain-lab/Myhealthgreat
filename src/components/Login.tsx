/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from 'react';
import { ShieldCheck, ArrowRight, Chrome, Sparkles, LogIn, AlertCircle, Sparkle } from 'lucide-react';
import { SessionUser } from '../types';

interface LoginProps {
  onLoginSuccess: (user: SessionUser) => void;
}

const PRESET_ACCOUNTS = [
  { name: 'Alex Jensen', email: 'alex.jensen@gmail.com', picture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces' },
  { name: 'Sarah Miller', email: 'sarah.m@gmail.com', picture: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=faces' },
  { name: 'Marcus Chen', email: 'marcus.chen@gmail.com', picture: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces' }
];

export default function Login({ onLoginSuccess }: LoginProps) {
  const [showSimulatedModal, setShowSimulatedModal] = useState<boolean>(false);
  const [customEmail, setCustomEmail] = useState<string>('');
  const [customName, setCustomName] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isConnecting, setIsConnecting] = useState<boolean>(false);

  // Setup message listener for standard Google OAuth redirect popup response
  useEffect(() => {
    const handleAuthMessage = (event: MessageEvent) => {
      // Validate origin is from standard run.app or localhost to satisfy secure parameters
      const origin = event.origin;
      if (!origin.endsWith('.run.app') && !origin.includes('localhost') && !origin.includes('127.0.0.1')) {
        return;
      }

      if (event.data?.type === 'OAUTH_AUTH_SUCCESS' && event.data?.user) {
        setIsConnecting(false);
        onLoginSuccess(event.data.user as SessionUser);
      }
    };

    window.addEventListener('message', handleAuthMessage);
    return () => window.removeEventListener('message', handleAuthMessage);
  }, [onLoginSuccess]);

  const handleGoogleLoginClick = async () => {
    setIsConnecting(true);
    setErrorMessage('');
    
    try {
      // Fetch dynamic URL from the server with the origin query param to help with proxy routes
      const response = await fetch(`/api/auth/google/url?origin=${encodeURIComponent(window.location.origin)}`);
      
      if (!response.ok) {
        throw new Error('Could not request Google auth URLs');
      }

      const data = await response.json();

      // Fallback if client ID is not configured (simulated interactive sandbox modal)
      if (data.simulated) {
        setIsConnecting(false);
        setShowSimulatedModal(true);
        return;
      }

      // Launch standard secure popup window to host provider sign-in directly
      const authWindow = window.open(
        data.url,
        'google_oauth_popup',
        'width=550,height=650,resizable=yes,scrollbars=yes,status=yes'
      );

      if (!authWindow) {
        setIsConnecting(false);
        setErrorMessage('Popup blocked. Please permit popups to authorize with your Google Account.');
      }
    } catch (err: any) {
      console.error('Google Sign-in initial error:', err);
      setIsConnecting(false);
      setErrorMessage(err.message || 'Connecting to Google Authentication failed.');
    }
  };

  const handleContinueAsGuest = () => {
    onLoginSuccess({
      email: 'guest@healthcare.local',
      name: 'Alex Carter',
      isGuest: true
    });
  };

  const handleSimulatedSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customEmail || !customEmail.includes('@')) {
      alert('Please write down a valid Gmail credentials address.');
      return;
    }
    const nameStr = customName.trim() || customEmail.split('@')[0].replace(/[._]/g, ' ');
    onLoginSuccess({
      email: customEmail,
      name: nameStr.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
      isGuest: false
    });
  };

  const handleSelectPreset = (preset: typeof PRESET_ACCOUNTS[0]) => {
    onLoginSuccess({
      email: preset.email,
      name: preset.name,
      picture: preset.picture,
      isGuest: false
    });
  };

  return (
    <div className="min-h-screen bg-[#F0F2ED] flex flex-col justify-between p-6 md:p-12 font-sans select-none text-slate-800" id="login-layout">
      
      {/* Top Header */}
      <header className="flex justify-between items-center max-w-6xl mx-auto w-full" id="login-top-bar">
        <div className="flex items-center gap-3" id="login-logo-group">
          <div className="w-10 h-10 bg-[#7BA67E] rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/10">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-[#4A5D4B] leading-none">HealthCare</h1>
            <span className="text-[10px] uppercase font-bold text-[#8FA385] tracking-widest mt-0.5 block">Daily Tracker</span>
          </div>
        </div>
        
        <span className="text-xs text-[#6D8263] bg-white border border-[#E2E8DF] py-1.5 px-3.5 rounded-full font-bold">
          v2.1 Stable
        </span>
      </header>

      {/* Main Form Center Layout */}
      <main className="max-w-md w-full mx-auto my-12 bg-white border border-[#E2E8DF] rounded-[32px] p-8 md:p-10 shadow-sm relative overflow-hidden" id="login-viewport-card">
        {/* Soft natural radial ambient background element */}
        <div className="absolute -top-10 -right-10 w-36 h-36 bg-[#7BA67E]/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-10 -left-10 w-36 h-36 bg-[#79A7D3]/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="text-center space-y-3 mb-8" id="login-welcome-block">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F0F2ED] text-[#4A5D4B] rounded-full text-[10px] font-bold uppercase tracking-wider">
            <Sparkle className="w-3 h-3 animate-spin text-[#7BA67E]" /> Elevate Your Lifestyle
          </div>
          <h2 className="text-2xl md:text-3xl font-black text-[#2D3A2E] tracking-tight">
            Start Your Day Well
          </h2>
          <p className="text-sm text-slate-500 leading-relaxed max-w-xs mx-auto">
            Log physical parameters, customize alarms, and analyze logs with artificial intelligence support.
          </p>
        </div>

        {errorMessage && (
          <div className="bg-rose-50 border border-rose-200/50 p-4 rounded-2xl flex items-start gap-2.5 text-rose-700 text-xs font-semibold mb-6 animate-fade-in" id="login-error-label">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#E68A8A]" />
            <p>{errorMessage}</p>
          </div>
        )}

        <div className="space-y-4" id="login-choices">
          {/* Gmail / Google Authentic Sign-In */}
          <button
            onClick={handleGoogleLoginClick}
            disabled={isConnecting}
            className="w-full flex items-center justify-center gap-3 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 rounded-2xl py-3 px-4 font-bold text-sm shadow-sm hover:shadow transition duration-200 cursor-pointer disabled:opacity-75"
            id="google-signin-btn"
          >
            {isConnecting ? (
              <div className="w-4 h-4 border-2 border-slate-300 border-t-slate-800 rounded-full animate-spin"></div>
            ) : (
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M12 5.04c1.78 0 3.37.61 4.62 1.8l3.44-3.44C17.97 1.38 15.22.5 12 .5 7.37.5 3.38 3.16 1.44 7.07l4.13 3.2C6.54 7.33 9.04 5.04 12 5.04z"
                />
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.83-.07-1.63-.2-2.4H12v4.54h6.44c-.28 1.47-1.11 2.72-2.36 3.56l3.66 2.84c2.14-1.97 3.39-4.88 3.39-8.54z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.57 10.27a7.08 7.08 0 0 1 0-4.47L1.44 2.6a11.96 11.96 0 0 0 0 10.87l4.13-3.2z"
                />
                <path
                  fill="#34A853"
                  d="M12 23.5c3.24 0 5.97-1.07 7.96-2.92l-3.66-2.84c-1.01.68-2.31 1.08-4.3 1.08-3.04 0-5.61-2.07-6.53-4.85H1.33v3.3A12.01 12.01 0 0 0 12 23.5z"
                />
              </svg>
            )}
            Sign In with Google
          </button>

          <div className="flex items-center my-6" id="login-divider-row">
            <div className="flex-1 border-t border-[#E2E8DF]"></div>
            <span className="px-3 text-[10px] font-black uppercase text-slate-400 tracking-wider">Or</span>
            <div className="flex-1 border-t border-[#E2E8DF]"></div>
          </div>

          {/* Continue as Guest Button */}
          <button
            onClick={handleContinueAsGuest}
            className="w-full flex items-center justify-center gap-2 bg-[#7BA67E] hover:bg-[#6B956E] text-white rounded-2xl py-3 px-4 font-bold text-sm shadow-sm transition duration-200 cursor-pointer"
            id="guest-signin-btn"
          >
            Continue as Guest <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <p className="text-[10px] text-[#8FA385] text-center mt-6 uppercase tracking-widest font-bold">
          No credit card required • Offline compatible
        </p>
      </main>

      {/* Quote Banner Footer matching "Natural Tones" guidelines */}
      <footer className="max-w-6xl mx-auto w-full text-center space-y-4" id="login-page-footer">
        <div className="max-w-md mx-auto bg-[#E2E8DF] p-5 rounded-2xl border border-[#CCD5C5]" id="footer-quote-box">
          <p className="text-[10px] font-black text-[#4A5D4B] uppercase tracking-wider mb-1.5">Daily Devotion</p>
          <p className="text-xs italic leading-relaxed text-slate-600">
            "Wellness is the result of small, compounding, daily lifestyle actions."
          </p>
        </div>
        <p className="text-[10px] text-[#8FA385]">
          © 2026 HealthCare Daily Tracker Corporation. Crafted for durable health enhancement.
        </p>
      </footer>

      {/* STUNNING Fallback Google Sign-In Account Selector Modal */}
      {showSimulatedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4 animate-fade-in" id="google-simulator-backdrop">
          <div className="bg-white border border-[#E2E8DF] rounded-[28px] max-w-sm w-full p-6 shadow-2xl relative" id="google-simulator-box">
            
            {/* Modal header simulating Google accounts */}
            <div className="flex flex-col items-center text-center space-y-1.5 mb-6" id="google-sim-header">
              <svg className="w-6 h-6 mb-1" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.07H2.18A11.99 11.99 0 0 0 1 12c0 1.92.45 3.74 1.18 5.38l3.66-2.84-1-.44z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              <h3 className="text-base font-bold text-slate-800">Sign in with Google</h3>
              <p className="text-xs text-slate-400">to continue to HealthCare Daily Tracker</p>
            </div>

            <div className="space-y-2 mb-5" id="presets-container">
              <span className="block text-[9px] font-black uppercase text-[#8FA385] tracking-widest pl-1 mb-2">Preset Gmail Accounts</span>
              {PRESET_ACCOUNTS.map(preset => (
                <button
                  key={preset.email}
                  onClick={() => handleSelectPreset(preset)}
                  className="w-full flex items-center justify-between p-3 rounded-2xl border border-[#E2E8DF] bg-slate-50/40 hover:bg-slate-50 transition text-left cursor-pointer"
                  id={`preset-${preset.name.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <div className="flex items-center gap-3">
                    <img 
                      src={preset.picture} 
                      alt={preset.name} 
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-full border border-slate-200" 
                    />
                    <div>
                      <p className="text-xs font-bold text-slate-800 leading-tight">{preset.name}</p>
                      <p className="text-[10px] text-slate-400 leading-tight">{preset.email}</p>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                </button>
              ))}
            </div>

            <form onSubmit={handleSimulatedSubmit} className="space-y-3 pt-3 border-t border-slate-100" id="google-custom-provider">
              <span className="block text-[9px] font-black uppercase text-[#8FA385] tracking-widest pl-1">Or use custom Gmail credentials</span>
              
              <div>
                <input 
                  type="email"
                  required
                  placeholder="name@gmail.com"
                  value={customEmail}
                  onChange={(e) => setCustomEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-bold text-slate-700 focus:outline-[#7BA67E]"
                  id="google-sim-email-input"
                />
              </div>

              <div>
                <input 
                  type="text"
                  placeholder="Your Full Name (Optional)"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-bold text-slate-700 focus:outline-[#7BA67E]"
                  id="google-sim-name-input"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSimulatedModal(false)}
                  className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition cursor-pointer"
                  id="google-sim-cancel"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-[#7BA67E] hover:bg-[#6B956E] text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                  id="google-sim-submit"
                >
                  <LogIn className="w-3.5 h-3.5" /> Authorize
                </button>
              </div>
            </form>

            <button 
              onClick={() => setShowSimulatedModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition text-sm cursor-pointer"
              id="google-sim-close"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
