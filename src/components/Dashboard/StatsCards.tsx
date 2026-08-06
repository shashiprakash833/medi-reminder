import React from 'react';
import { 
  CheckCircle2, 
  Clock, 
  Pill, 
  AlertTriangle, 
  TrendingUp, 
  Calendar 
} from 'lucide-react';
import { Medicine, DoseScheduleItem } from '../../types';

interface StatsCardsProps {
  medicines: Medicine[];
  todaySchedule: DoseScheduleItem[];
  onNavigate: (tab: string) => void;
}

export const StatsCards: React.FC<StatsCardsProps> = ({
  medicines,
  todaySchedule,
  onNavigate,
}) => {
  const activeMeds = medicines.filter(m => m.active);
  const lowStockMeds = activeMeds.filter(m => m.stockCount <= m.refillThreshold);
  
  const totalDoses = todaySchedule.length;
  const takenCount = todaySchedule.filter(s => s.status === 'taken').length;
  const pendingCount = todaySchedule.filter(s => s.status === 'pending').length;
  const skippedCount = todaySchedule.filter(s => s.status === 'skipped').length;
  const missedCount = todaySchedule.filter(s => s.status === 'missed').length;

  const adherenceRate = totalDoses > 0 ? Math.round((takenCount / totalDoses) * 100) : 100;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {/* 1. Total Active Meds */}
      <div 
        onClick={() => onNavigate('medicines')}
        className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md transition-all cursor-pointer group flex items-center gap-4"
      >
        <div className="w-12 h-12 bg-blue-50 dark:bg-blue-950/60 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:scale-105 transition-transform shrink-0">
          <Pill className="w-6 h-6" />
        </div>
        <div>
          <p className="text-2xl font-black text-slate-800 dark:text-white">{activeMeds.length}</p>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Total Meds</p>
        </div>
      </div>

      {/* 2. Doses Taken Today */}
      <div 
        onClick={() => onNavigate('schedule')}
        className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md transition-all cursor-pointer group flex items-center gap-4"
      >
        <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-950/60 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:scale-105 transition-transform shrink-0">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <div>
          <p className="text-2xl font-black text-slate-800 dark:text-white">{takenCount}/{totalDoses}</p>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Taken Today</p>
        </div>
      </div>

      {/* 3. Upcoming / Pending Doses */}
      <div 
        onClick={() => onNavigate('schedule')}
        className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md transition-all cursor-pointer group flex items-center gap-4"
      >
        <div className="w-12 h-12 bg-amber-50 dark:bg-amber-950/60 rounded-xl flex items-center justify-center text-amber-600 dark:text-amber-400 group-hover:scale-105 transition-transform shrink-0">
          <Clock className="w-6 h-6" />
        </div>
        <div>
          <p className="text-2xl font-black text-slate-800 dark:text-white">{pendingCount}</p>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Upcoming</p>
        </div>
      </div>

      {/* 4. Adherence Rate */}
      <div 
        onClick={() => onNavigate('history')}
        className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md transition-all cursor-pointer group flex items-center gap-4"
      >
        <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-300 group-hover:scale-105 transition-transform shrink-0">
          <TrendingUp className="w-6 h-6" />
        </div>
        <div>
          <p className="text-2xl font-black text-slate-800 dark:text-white">{adherenceRate}%</p>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Adherence</p>
        </div>
      </div>
    </div>
  );
};
