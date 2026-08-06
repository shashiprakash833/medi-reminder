import React from 'react';
import { 
  Plus, 
  FileSpreadsheet, 
  Volume2, 
  PhoneCall, 
  CalendarCheck,
  ShieldAlert
} from 'lucide-react';
import { UserProfile } from '../../types';

interface QuickActionsProps {
  user: UserProfile;
  onOpenAddMedicine: () => void;
  onNavigate: (tab: string) => void;
  onTestSound: () => void;
  onExportCSV: () => void;
}

export const QuickActions: React.FC<QuickActionsProps> = ({
  user,
  onOpenAddMedicine,
  onNavigate,
  onTestSound,
  onExportCSV,
}) => {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-6 shadow-xs space-y-4">
      <h3 className="text-base font-bold text-slate-800 dark:text-white">
        Quick Actions
      </h3>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        
        <button
          onClick={onOpenAddMedicine}
          className="flex flex-col items-center justify-center p-4 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/60 dark:hover:bg-slate-800 rounded-2xl transition-all border border-slate-100 dark:border-slate-700/60 group text-center"
        >
          <div className="w-10 h-10 bg-blue-100 dark:bg-blue-950/80 rounded-full flex items-center justify-center text-blue-600 dark:text-blue-400 mb-2 group-hover:scale-110 transition-transform shadow-xs">
            <Plus className="w-5 h-5" />
          </div>
          <span className="text-xs font-bold text-slate-800 dark:text-white">Add Med</span>
          <span className="text-[10px] text-slate-400 mt-0.5">New prescription</span>
        </button>

        <button
          onClick={() => onNavigate('schedule')}
          className="flex flex-col items-center justify-center p-4 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/60 dark:hover:bg-slate-800 rounded-2xl transition-all border border-slate-100 dark:border-slate-700/60 group text-center"
        >
          <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-950/80 rounded-full flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-2 group-hover:scale-110 transition-transform shadow-xs">
            <CalendarCheck className="w-5 h-5" />
          </div>
          <span className="text-xs font-bold text-slate-800 dark:text-white">Schedule</span>
          <span className="text-[10px] text-slate-400 mt-0.5">Daily breakdown</span>
        </button>

        <button
          onClick={onExportCSV}
          className="flex flex-col items-center justify-center p-4 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/60 dark:hover:bg-slate-800 rounded-2xl transition-all border border-slate-100 dark:border-slate-700/60 group text-center"
        >
          <div className="w-10 h-10 bg-amber-100 dark:bg-amber-950/80 rounded-full flex items-center justify-center text-amber-600 dark:text-amber-400 mb-2 group-hover:scale-110 transition-transform shadow-xs">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <span className="text-xs font-bold text-slate-800 dark:text-white">Report</span>
          <span className="text-[10px] text-slate-400 mt-0.5">Export CSV logs</span>
        </button>

        <button
          onClick={onTestSound}
          className="flex flex-col items-center justify-center p-4 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/60 dark:hover:bg-slate-800 rounded-2xl transition-all border border-slate-100 dark:border-slate-700/60 group text-center"
        >
          <div className="w-10 h-10 bg-purple-100 dark:bg-purple-950/80 rounded-full flex items-center justify-center text-purple-600 dark:text-purple-400 mb-2 group-hover:scale-110 transition-transform shadow-xs">
            <Volume2 className="w-5 h-5" />
          </div>
          <span className="text-xs font-bold text-slate-800 dark:text-white">Audio Test</span>
          <span className="text-[10px] text-slate-400 mt-0.5">Preview sound</span>
        </button>

      </div>

      {user.emergencyContactPhone && (
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <ShieldAlert className="w-4 h-4 text-rose-500" />
            <span>Emergency Doctor: <strong>{user.doctorName}</strong></span>
          </div>
          <a
            href={`tel:${user.doctorPhone}`}
            className="font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            {user.doctorPhone}
          </a>
        </div>
      )}
    </div>
  );
};
