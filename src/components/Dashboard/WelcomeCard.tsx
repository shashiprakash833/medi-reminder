import React from 'react';
import { Sparkles, CheckCircle2, AlertCircle, Clock, Heart, Calendar } from 'lucide-react';
import { UserProfile, DoseScheduleItem } from '../../types';
import { getGreeting } from '../../utils/dateUtils';

interface WelcomeCardProps {
  user: UserProfile;
  todaySchedule: DoseScheduleItem[];
  onNavigate: (tab: string) => void;
}

export const WelcomeCard: React.FC<WelcomeCardProps> = ({
  user,
  todaySchedule,
  onNavigate,
}) => {
  const greeting = getGreeting();
  const totalToday = todaySchedule.length;
  const takenToday = todaySchedule.filter(s => s.status === 'taken').length;
  const percentage = totalToday > 0 ? Math.round((takenToday / totalToday) * 100) : 100;

  const nextPending = todaySchedule.find(s => s.status === 'pending');

  return (
    <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-blue-900/15 relative overflow-hidden border border-blue-500/20">
      {/* Decorative background vectors */}
      <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-white/5 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute right-20 top-0 w-32 h-32 bg-blue-400/10 rounded-full blur-xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-blue-100 text-xs font-semibold border border-white/15 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              MediCare Today
            </span>
            <span className="text-xs text-blue-100/80">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
            {greeting.text}, {user.name.split(' ')[0]}! 👋
          </h2>
          <p className="mt-1.5 text-sm text-blue-100 max-w-xl leading-relaxed font-medium">
            {greeting.subtext} You have completed <strong className="text-white font-bold">{takenToday} of {totalToday}</strong> scheduled doses today.
          </p>

          {nextPending ? (
            <div className="mt-4 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-black/25 backdrop-blur-sm border border-white/10 text-xs text-blue-100">
              <Clock className="w-4 h-4 text-amber-300" />
              <span>Next up: <strong>{nextPending.medicineName} ({nextPending.dosage})</strong> at {nextPending.scheduledTime}</span>
            </div>
          ) : (
            <div className="mt-4 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500/30 backdrop-blur-sm border border-emerald-400/30 text-xs text-white">
              <CheckCircle2 className="w-4 h-4 text-emerald-300" />
              <span>All scheduled doses for today are up to date!</span>
            </div>
          )}
        </div>

        {/* Adherence Circular Progress */}
        <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/15 shrink-0 self-start md:self-auto shadow-sm">
          <div className="relative w-16 h-16 flex items-center justify-center">
            <svg className="w-16 h-16 -rotate-90 transform" viewBox="0 0 36 36">
              <path
                className="text-white/20"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="text-emerald-400 transition-all duration-700 ease-out"
                strokeDasharray={`${percentage}, 100`}
                strokeWidth="3.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <span className="absolute font-extrabold text-sm text-white">{percentage}%</span>
          </div>
          <div>
            <div className="text-xs text-blue-200 font-semibold">Daily Adherence</div>
            <div className="text-lg font-black text-white">{takenToday}/{totalToday} Doses</div>
            <button
              onClick={() => onNavigate('schedule')}
              className="mt-1 text-xs text-blue-200 hover:text-white underline font-semibold transition-colors"
            >
              View Schedule &rarr;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
