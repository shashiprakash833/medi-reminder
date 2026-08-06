import React from 'react';
import { Calendar as CalendarIcon, CheckCircle2, AlertCircle } from 'lucide-react';
import { HistoryRecord } from '../../types';

interface AdherenceCalendarProps {
  history: HistoryRecord[];
}

export const AdherenceCalendar: React.FC<AdherenceCalendarProps> = ({ history }) => {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();

  // Get total days in month
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();

  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const blankDays = Array.from({ length: firstDayIndex }, (_, i) => i);

  // Group history by date
  const historyByDate: Record<string, HistoryRecord[]> = {};
  history.forEach((h) => {
    if (!historyByDate[h.date]) historyByDate[h.date] = [];
    historyByDate[h.date].push(h);
  });

  const getDayStatus = (dayNum: number) => {
    const dayStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    const logs = historyByDate[dayStr];
    if (!logs || logs.length === 0) return 'none';

    const taken = logs.filter(l => l.status === 'taken').length;
    const total = logs.length;

    if (taken === total) return 'full';
    if (taken > 0) return 'partial';
    return 'missed';
  };

  const monthName = today.toLocaleString('default', { month: 'long', year: 'numeric' });

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
          <CalendarIcon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          Adherence Calendar ({monthName})
        </h3>

        <div className="flex items-center gap-3 text-[11px] text-slate-500">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> 100% Taken
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" /> Partial
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700 inline-block" /> Upcoming
          </span>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
          <div key={d} className="font-semibold text-slate-400 py-1">{d}</div>
        ))}

        {blankDays.map(b => (
          <div key={`blank-${b}`} className="p-2" />
        ))}

        {daysArray.map((day) => {
          const status = getDayStatus(day);
          const isToday = day === today.getDate();

          return (
            <div
              key={day}
              className={`p-2 rounded-lg flex flex-col items-center justify-center relative transition-all ${
                isToday 
                  ? 'ring-2 ring-emerald-500 font-bold bg-emerald-50/40 dark:bg-emerald-950/20' 
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <span className={`text-xs ${isToday ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-700 dark:text-slate-300'}`}>
                {day}
              </span>

              <span className="mt-1">
                {status === 'full' && (
                  <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block shadow-xs" title="Complete adherence" />
                )}
                {status === 'partial' && (
                  <span className="w-2 h-2 rounded-full bg-amber-500 inline-block shadow-xs" title="Partial adherence" />
                )}
                {status === 'missed' && (
                  <span className="w-2 h-2 rounded-full bg-rose-500 inline-block shadow-xs" title="Missed dose" />
                )}
                {status === 'none' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 inline-block" />
                )}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
