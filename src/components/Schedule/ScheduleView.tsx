import React, { useState } from 'react';
import { 
  Calendar, 
  Clock, 
  Sun, 
  SunMedium, 
  Sunset, 
  Moon, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  Pill,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  RotateCcw
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { DoseScheduleItem, TimeSlot } from '../../types';
import { TIME_SLOT_CONFIGS, formatTime, formatDatePretty, getTodayDateString } from '../../utils/dateUtils';

interface ScheduleViewProps {
  schedule: DoseScheduleItem[];
  selectedDate: string;
  timeFormat12h: boolean;
  onDateChange: (dateStr: string) => void;
  onMarkTaken: (item: DoseScheduleItem) => void;
  onMarkSkipped: (item: DoseScheduleItem, reason?: string) => void;
  onResetStatus: (item: DoseScheduleItem) => void;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  schedule,
  selectedDate,
  timeFormat12h,
  onDateChange,
  onMarkTaken,
  onMarkSkipped,
  onResetStatus,
}) => {
  const [activeSlotFilter, setActiveSlotFilter] = useState<string>('all');
  const [skipModalItem, setSkipModalItem] = useState<DoseScheduleItem | null>(null);
  const [skipReasonInput, setSkipReasonInput] = useState('');

  const todayStr = getTodayDateString();
  const isToday = selectedDate === todayStr;

  const handlePrevDay = () => {
    const d = new Date(selectedDate + 'T00:00:00');
    d.setDate(d.getDate() - 1);
    onDateChange(d.toISOString().split('T')[0]);
  };

  const handleNextDay = () => {
    const d = new Date(selectedDate + 'T00:00:00');
    d.setDate(d.getDate() + 1);
    onDateChange(d.toISOString().split('T')[0]);
  };

  const handleTakeWithConfetti = (item: DoseScheduleItem) => {
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.7 }
    });
    onMarkTaken(item);
  };

  const handleConfirmSkip = () => {
    if (skipModalItem) {
      onMarkSkipped(skipModalItem, skipReasonInput || 'User skipped dose');
      setSkipModalItem(null);
      setSkipReasonInput('');
    }
  };

  const filteredItems = schedule.filter((item) => {
    if (activeSlotFilter === 'all') return true;
    return item.timeSlot === activeSlotFilter;
  });

  const slots: TimeSlot[] = ['morning', 'afternoon', 'evening', 'night'];

  const getSlotIcon = (slot: TimeSlot) => {
    switch (slot) {
      case 'morning': return Sun;
      case 'afternoon': return SunMedium;
      case 'evening': return Sunset;
      case 'night': return Moon;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Date Navigation Toolbar */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-6 shadow-xs space-y-4">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-2">
              <Calendar className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              Daily Medicine Schedule
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Detailed dosage timeline for {formatDatePretty(selectedDate)}
            </p>
          </div>

          {/* Date Selector Navigation */}
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              onClick={handlePrevDay}
              className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
              title="Previous Day"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="relative flex items-center">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => onDateChange(e.target.value)}
                className="px-4 py-2 text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none cursor-pointer"
              />
            </div>

            <button
              onClick={handleNextDay}
              className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
              title="Next Day"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            {!isToday && (
              <button
                onClick={() => onDateChange(todayStr)}
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-xs shadow-md shadow-blue-200 dark:shadow-none transition-all"
              >
                Go to Today
              </button>
            )}
          </div>
        </div>

        {/* Time Slot Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={() => setActiveSlotFilter('all')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeSlotFilter === 'all'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
            }`}
          >
            All Slots ({schedule.length})
          </button>

          {slots.map((slot) => {
            const config = TIME_SLOT_CONFIGS[slot];
            const Icon = getSlotIcon(slot);
            const slotCount = schedule.filter(s => s.timeSlot === slot).length;
            const isActive = activeSlotFilter === slot;

            return (
              <button
                key={slot}
                onClick={() => setActiveSlotFilter(slot)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white font-bold'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{config.label}</span>
                <span className="opacity-75">({slotCount})</span>
              </button>
            );
          })}
        </div>

      </div>

      {/* Schedule Items List grouped by Time */}
      {filteredItems.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center">
          <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-3">
            <Clock className="w-8 h-8" />
          </div>
          <h3 className="font-bold text-lg text-slate-900 dark:text-white">No Medicines Scheduled</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
            No medicine dosages scheduled for {formatDatePretty(selectedDate)} in this time slot.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item) => {
            const isTaken = item.status === 'taken';
            const isSkipped = item.status === 'skipped';
            const isMissed = item.status === 'missed';

            return (
              <div
                key={item.id}
                className={`bg-white dark:bg-slate-900 rounded-2xl border p-5 transition-all shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  isTaken
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20'
                    : isSkipped
                    ? 'border-slate-200 dark:border-slate-800 opacity-70 bg-slate-50 dark:bg-slate-950'
                    : isMissed
                    ? 'border-rose-300 dark:border-rose-800/80 bg-rose-50/40 dark:bg-rose-950/20'
                    : 'border-slate-200/80 dark:border-slate-800 hover:border-emerald-500/50'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-sm mt-0.5"
                    style={{ backgroundColor: item.color || '#059669' }}
                  >
                    <Pill className="w-6 h-6" />
                  </div>

                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100">
                        ⏰ {formatTime(item.scheduledTime, timeFormat12h)}
                      </span>
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                        {TIME_SLOT_CONFIGS[item.timeSlot]?.label}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                      {item.medicineName} <span className="text-sm font-normal text-slate-500">({item.dosage})</span>
                    </h3>

                    {item.notes && (
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                        📝 {item.notes}
                      </p>
                    )}

                    {isSkipped && item.skipReason && (
                      <p className="text-xs text-amber-700 dark:text-amber-400 mt-1 italic">
                        Reason skipped: "{item.skipReason}"
                      </p>
                    )}
                  </div>
                </div>

                {/* Status Badges & Action Buttons */}
                <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                  {isTaken ? (
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1.5 rounded-full bg-emerald-200 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold text-xs flex items-center gap-1.5 uppercase">
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                        Taken at {formatTime(item.loggedAt || item.scheduledTime, timeFormat12h)}
                      </span>
                      <button
                        onClick={() => onResetStatus(item)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                        title="Undo Status"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    </div>
                  ) : isSkipped ? (
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs flex items-center gap-1.5 uppercase">
                        <XCircle className="w-4 h-4" />
                        Skipped
                      </span>
                      <button
                        onClick={() => onResetStatus(item)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                        title="Undo Status"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleTakeWithConfetti(item)}
                        className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-emerald-600 active:scale-95 hover:scale-[1.02] text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-blue-200 dark:shadow-none transition-all duration-200 ease-in-out cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Mark Taken
                      </button>
                      <button
                        onClick={() => setSkipModalItem(item)}
                        className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-600 dark:bg-slate-800 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 text-slate-700 dark:text-slate-300 active:scale-95 hover:scale-[1.02] font-semibold text-xs transition-all duration-200 ease-in-out cursor-pointer"
                      >
                        Skip
                      </button>
                    </div>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Skip Reason Dialog Modal */}
      {skipModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl max-w-md w-full border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
              <XCircle className="w-5 h-5 text-amber-500" />
              Skip Dose: {skipModalItem.medicineName}
            </h3>
            <p className="text-xs text-slate-500">
              Please enter an optional reason for skipping this dose for your medical history records:
            </p>

            <input
              type="text"
              placeholder="e.g. Feeling nauseous, Out of medicine, Physician advised..."
              value={skipReasonInput}
              onChange={(e) => setSkipReasonInput(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none"
            />

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setSkipModalItem(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmSkip}
                className="px-5 py-2 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-xl shadow-sm"
              >
                Confirm Skip
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
