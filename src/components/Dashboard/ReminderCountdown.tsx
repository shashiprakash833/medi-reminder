import React, { useState, useEffect } from 'react';
import { Clock, Pill, CheckCircle2, BellRing, ChevronRight } from 'lucide-react';
import { DoseScheduleItem } from '../../types';
import { getMinutesUntilTime, getRelativeTimeString, formatTime } from '../../utils/dateUtils';

interface ReminderCountdownProps {
  todaySchedule: DoseScheduleItem[];
  timeFormat12h: boolean;
  onMarkTaken: (item: DoseScheduleItem) => void;
  onNavigate: (tab: string) => void;
}

export const ReminderCountdown: React.FC<ReminderCountdownProps> = ({
  todaySchedule,
  timeFormat12h,
  onMarkTaken,
  onNavigate,
}) => {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 5000);
    return () => clearInterval(interval);
  }, []);

  // Find nearest pending or due dose
  const pendingDoses = todaySchedule.filter(s => s.status === 'pending');
  
  if (pendingDoses.length === 0) {
    return (
      <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 rounded-xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-300 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-semibold text-sm text-emerald-900 dark:text-emerald-200">No Pending Medicines for Today</h4>
            <p className="text-xs text-emerald-700 dark:text-emerald-400">All scheduled doses have been marked as taken or reviewed.</p>
          </div>
        </div>
        <button
          onClick={() => onNavigate('medicines')}
          className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:underline flex items-center gap-1"
        >
          View Medicines &rarr;
        </button>
      </div>
    );
  }

  const nextDose = pendingDoses[0]; // sorted by time
  const minutesLeft = getMinutesUntilTime(nextDose.scheduledTime);
  const isDueNow = minutesLeft <= 0;

  return (
    <div className={`rounded-xl p-4 border transition-all ${
      isDueNow 
        ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800 animate-pulse' 
        : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 shadow-sm'
    }`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        
        <div className="flex items-center gap-3">
          <div 
            className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold shadow-sm"
            style={{ backgroundColor: nextDose.color || '#059669' }}
          >
            <Pill className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                isDueNow ? 'bg-amber-500 text-white animate-bounce' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}>
                {isDueNow ? '⚠️ DUE NOW' : 'UPCOMING REMINDER'}
              </span>
              <span className="text-xs text-slate-500 font-mono font-medium">
                {formatTime(nextDose.scheduledTime, timeFormat12h)}
              </span>
            </div>
            
            <h3 className="font-bold text-base text-slate-900 dark:text-white mt-0.5">
              {nextDose.medicineName} <span className="text-sm font-normal text-slate-500">({nextDose.dosage})</span>
            </h3>

            {nextDose.notes && (
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-md">
                💡 {nextDose.notes}
              </p>
            )}
          </div>
        </div>

        {/* Countdown timer & Quick action */}
        <div className="flex items-center gap-3 self-end sm:self-center">
          <div className="text-right">
            <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Time Status</div>
            <div className={`text-sm font-bold font-mono ${isDueNow ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
              {getRelativeTimeString(minutesLeft)}
            </div>
          </div>

          <button
            onClick={() => onMarkTaken(nextDose)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-semibold text-xs shadow-sm transition-all"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Mark Taken</span>
          </button>
        </div>

      </div>
    </div>
  );
};
