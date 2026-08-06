import React, { useState } from 'react';
import { 
  BellRing, 
  CheckCircle2, 
  Clock, 
  Pill, 
  XCircle, 
  Volume2,
  VolumeX
} from 'lucide-react';
import { DoseScheduleItem } from '../../types';
import { formatTime } from '../../utils/dateUtils';
import { playReminderSound } from '../../utils/audio';

interface ReminderPopupModalProps {
  item: DoseScheduleItem | null;
  timeFormat12h: boolean;
  soundEnabled: boolean;
  soundVolume: number;
  soundType: 'gentle' | 'chime' | 'pulse' | 'alert';
  onTakeNow: (item: DoseScheduleItem) => void;
  onSnooze: (item: DoseScheduleItem, minutes: number) => void;
  onSkip: (item: DoseScheduleItem) => void;
  onClose: () => void;
}

export const ReminderPopupModal: React.FC<ReminderPopupModalProps> = ({
  item,
  timeFormat12h,
  soundEnabled,
  soundVolume,
  soundType,
  onTakeNow,
  onSnooze,
  onSkip,
  onClose,
}) => {
  const [muted, setMuted] = useState(false);

  if (!item) return null;

  const handleSoundReplay = () => {
    if (soundEnabled && !muted) {
      playReminderSound(soundType, soundVolume);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-200 dark:border-slate-800 relative overflow-hidden text-center space-y-5">
        
        {/* Top glowing aura */}
        <div 
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-48 h-48 rounded-full blur-3xl opacity-30 pointer-events-none"
          style={{ backgroundColor: item.color || '#059669' }}
        />

        {/* Pulsing Bell Icon */}
        <div className="relative mx-auto w-20 h-20 rounded-3xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shadow-lg shadow-blue-500/20 animate-bounce">
          <BellRing className="w-10 h-10" />
        </div>

        <div>
          <span className="px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-bold text-xs uppercase tracking-wider">
            Medicine Reminder Alert
          </span>
          <h2 className="text-2xl font-black text-slate-800 dark:text-white mt-2">
            Time for {item.medicineName}!
          </h2>
          <div className="text-sm font-semibold text-slate-600 dark:text-slate-300 mt-1 flex items-center justify-center gap-2">
            <Pill className="w-4 h-4 text-blue-600" />
            <span>Dosage: <strong>{item.dosage}</strong></span>
            <span>•</span>
            <Clock className="w-4 h-4 text-blue-600" />
            <span>Scheduled: <strong>{formatTime(item.scheduledTime, timeFormat12h)}</strong></span>
          </div>
        </div>

        {item.notes && (
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 text-xs text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 leading-relaxed">
            💡 <strong>Special Instructions:</strong> {item.notes}
          </div>
        )}

        {/* Sound toggle & replay alert quick control */}
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => {
              setMuted(!muted);
              if (muted) handleSoundReplay();
            }}
            className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 transition-colors"
          >
            {muted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-blue-600" />}
            <span>{muted ? 'Audio Muted' : 'Sound Active'}</span>
          </button>

          <button
            onClick={handleSoundReplay}
            className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 transition-colors"
            title="Play reminder audio alert tone"
          >
            <Volume2 className="w-4 h-4 animate-pulse text-blue-600" />
            <span>Replay Sound Alert</span>
          </button>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 space-y-3">
          <button
            onClick={() => onTakeNow(item)}
            className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-extrabold text-base shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 transition-all"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>Take Dose Now</span>
          </button>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => onSnooze(item, 15)}
              className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs transition-all flex items-center justify-center gap-1.5"
            >
              <Clock className="w-4 h-4" />
              <span>Snooze 15m</span>
            </button>

            <button
              onClick={() => onSkip(item)}
              className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs transition-all flex items-center justify-center gap-1.5"
            >
              <XCircle className="w-4 h-4 text-slate-400" />
              <span>Skip Dose</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
