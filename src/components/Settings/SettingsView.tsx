import React from 'react';
import { 
  Settings, 
  Moon, 
  Sun, 
  Volume2, 
  Bell, 
  Clock, 
  RotateCcw,
  VolumeX,
  Sparkles,
  Sliders
} from 'lucide-react';
import { UserSettings } from '../../types';

interface SettingsViewProps {
  settings: UserSettings;
  onUpdateSettings: (newSettings: Partial<UserSettings>) => void;
  onTestSound: () => void;
  onResetDemoData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onTestSound,
  onResetDemoData,
}) => {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      {/* Title */}
      <div>
        <h2 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-2">
          <Settings className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          Application Settings & Preferences
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Customize healthcare theme, reminder sounds, time formatting, and alert volume.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-6 shadow-xs space-y-6">
        
        {/* 1. Theme & Appearance */}
        <div className="space-y-3 pb-6 border-b border-slate-100 dark:border-slate-800">
          <h3 className="font-bold text-xs text-slate-400 uppercase tracking-wider">
            Appearance & Theme
          </h3>

          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-slate-700 flex items-center justify-center text-amber-600 dark:text-blue-400">
                {settings.darkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-sm text-slate-800 dark:text-white">Dark Healthcare Theme</h4>
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                    settings.darkMode 
                      ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300' 
                      : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                  }`}>
                    Present: {settings.darkMode ? 'Dark Mode' : 'Light Mode'}
                  </span>
                </div>
                <p className="text-xs text-slate-500">Enable soft dark background for night-time viewing</p>
              </div>
            </div>

            <button
              onClick={() => onUpdateSettings({ darkMode: !settings.darkMode })}
              className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
                settings.darkMode ? 'bg-blue-600' : 'bg-slate-300'
              }`}
            >
              <div className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                settings.darkMode ? 'translate-x-6' : 'translate-x-0'
              }`} />
            </button>
          </div>
        </div>

        {/* 2. Audio & Sound Chimes */}
        <div className="space-y-4 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-xs text-slate-400 uppercase tracking-wider">
              Reminder Audio & Alarm Chime
            </h3>
            <button
              onClick={onTestSound}
              className="px-3.5 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-bold text-xs flex items-center gap-1.5 hover:bg-blue-100 transition-colors"
            >
              <Volume2 className="w-4 h-4" />
              <span>Test Audio Sound</span>
            </button>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Volume2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-slate-800 dark:text-white">Reminder Sound Effects</h4>
                <p className="text-xs text-slate-500">Play pleasant medical chime audio when dose is due</p>
              </div>
            </div>

            <button
              onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
              className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
                settings.soundEnabled ? 'bg-blue-600' : 'bg-slate-300'
              }`}
            >
              <div className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                settings.soundEnabled ? 'translate-x-6' : 'translate-x-0'
              }`} />
            </button>
          </div>

          {settings.soundEnabled && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Chime Melody Type
                </label>
                <select
                  value={settings.soundType}
                  onChange={(e) => onUpdateSettings({ soundType: e.target.value as any })}
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none"
                >
                  <option value="gentle">Gentle Dual-Tone (Soft)</option>
                  <option value="chime">Bright Hospital Chime</option>
                  <option value="pulse">Attention Pulse Beep</option>
                  <option value="alert">🚨 Urgent Medical Alert (High Pitch)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Volume ({settings.soundVolume}%)
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={settings.soundVolume}
                  onChange={(e) => onUpdateSettings({ soundVolume: Number(e.target.value) })}
                  className="w-full accent-blue-600 mt-2"
                />
              </div>
            </div>
          )}
        </div>

        {/* 3. Time & Formatting */}
        <div className="space-y-4 pb-6 border-b border-slate-100 dark:border-slate-800">
          <h3 className="font-bold text-xs text-slate-400 uppercase tracking-wider">
            Time & Snooze Configuration
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Time Display Format
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => onUpdateSettings({ timeFormat: '12h' })}
                  className={`py-2 rounded-xl text-xs font-bold transition-all ${
                    settings.timeFormat === '12h'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  12 Hour (AM/PM)
                </button>
                <button
                  onClick={() => onUpdateSettings({ timeFormat: '24h' })}
                  className={`py-2 rounded-xl text-xs font-bold transition-all ${
                    settings.timeFormat === '24h'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  24 Hour (08:00)
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Default Snooze Duration
              </label>
              <select
                value={settings.snoozeDurationMinutes}
                onChange={(e) => onUpdateSettings({ snoozeDurationMinutes: Number(e.target.value) })}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none"
              >
                <option value={5}>5 Minutes</option>
                <option value={10}>10 Minutes</option>
                <option value={15}>15 Minutes</option>
                <option value={30}>30 Minutes</option>
              </select>
            </div>
          </div>
        </div>

        {/* 4. Reset & Maintenance */}
        <div className="flex items-center justify-between pt-2">
          <div>
            <h4 className="font-bold text-sm text-slate-800 dark:text-white">Reset Demo Data</h4>
            <p className="text-xs text-slate-500">Restore default medicines and clean initial state</p>
          </div>

          <button
            onClick={onResetDemoData}
            className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Demo Medicines</span>
          </button>
        </div>

      </div>

    </div>
  );
};
