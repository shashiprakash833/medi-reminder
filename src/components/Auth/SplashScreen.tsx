import React, { useEffect } from 'react';
import { Pill, Sparkles, HeartPulse, ShieldCheck } from 'lucide-react';

interface SplashScreenProps {
  username: string;
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ username, onComplete }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 2000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-white via-blue-50/50 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-slate-800 dark:text-white transition-colors duration-300">
      
      {/* Ambient background glow */}
      <div className="absolute w-96 h-96 rounded-full bg-blue-500/10 dark:bg-blue-600/20 blur-3xl animate-pulse pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-md w-full">
        
        {/* Animated Pill Logo Icon */}
        <div className="relative mb-6">
          <div className="w-24 h-24 rounded-3xl bg-blue-600 text-white flex items-center justify-center shadow-2xl shadow-blue-500/40 dark:shadow-blue-900/50 animate-bounce">
            <Pill className="w-12 h-12" />
          </div>
          <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-md animate-ping">
            <Sparkles className="w-4 h-4" />
          </div>
        </div>

        {/* Welcome Text */}
        <div className="space-y-2 mb-8">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 text-xs font-bold uppercase tracking-wider border border-blue-200/60 dark:border-blue-800">
            <HeartPulse className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            MediCare Health System
          </span>

          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Welcome, <span className="text-blue-600 dark:text-blue-400">{username || 'User'}</span>!
          </h1>

          <p className="text-sm text-slate-600 dark:text-slate-300 font-medium max-w-xs mx-auto">
            Loading your personalized medication schedule & reminder dashboard...
          </p>
        </div>

        {/* 2-Second Progress Bar */}
        <div className="w-full bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden p-0.5 border border-slate-300/40 dark:border-slate-700">
          <div 
            className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-500 dark:to-indigo-400 rounded-full transition-all duration-[2000ms] ease-out w-full animate-[progress_2s_ease-in-out]" 
            style={{
              animation: 'splashProgress 2s linear forwards'
            }}
          />
        </div>

        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-400 dark:text-slate-500">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>HIPAA Compliant & Encrypted Storage</span>
        </div>

      </div>

      <style>{`
        @keyframes splashProgress {
          0% { width: 0%; }
          100% { width: 100%; }
        }
      `}</style>
    </div>
  );
};
