import React, { useState, useEffect } from 'react';
import { 
  Pill, 
  Bell, 
  Sun, 
  Moon, 
  Search, 
  Clock, 
  Plus, 
  CheckCircle2, 
  User, 
  ShieldCheck,
  Volume2,
  LogOut
} from 'lucide-react';
import { UserProfile, UserSettings, NotificationItem } from '../types';
import { formatTime } from '../utils/dateUtils';

interface HeaderProps {
  user: UserProfile;
  settings: UserSettings;
  notifications: NotificationItem[];
  onToggleDarkMode: () => void;
  onOpenAddMedicine: () => void;
  onNavigate: (tab: string) => void;
  onSearchChange: (query: string) => void;
  searchQuery: string;
  onTestSound: () => void;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  settings,
  notifications,
  onToggleDarkMode,
  onOpenAddMedicine,
  onNavigate,
  onSearchChange,
  searchQuery,
  onTestSound,
  onLogout,
}) => {
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [showNotificationsDropdown, setShowNotificationsDropdown] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  const timeString = currentTime.toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit', 
    second: '2-digit',
    hour12: settings.timeFormat === '12h'
  });

  const dateString = currentTime.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });

  return (
    <header id="app-header" className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => onNavigate('dashboard')}>
            <div className="w-10 h-10 rounded-xl bg-blue-600 dark:bg-blue-500 flex items-center justify-center text-white shadow-lg shadow-blue-200 dark:shadow-none">
              <Pill className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-xl tracking-tight text-slate-800 dark:text-white">MediCare</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">Reminder</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">Healthcare & Dosage Tracking</p>
            </div>
          </div>

          {/* Search Bar */}
          <div className="hidden md:flex flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search medicines, dosages, notes..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 text-sm bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 rounded-full border border-transparent focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 focus:outline-none transition-all"
              />
              {searchQuery && (
                <button 
                  onClick={() => onSearchChange('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Live Clock & Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Live Digital Clock Badge */}
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 text-xs font-medium border border-slate-200/60 dark:border-slate-700">
              <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>{dateString}</span>
              <span className="font-mono font-bold text-slate-900 dark:text-white">{timeString}</span>
            </div>

            {/* Sound Test Quick Button */}
            <button
              onClick={onTestSound}
              title="Test Reminder Sound Chime"
              className="hidden sm:flex items-center justify-center p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Volume2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </button>

            {/* Add Medicine Quick CTA */}
            <button
              id="add-medicine-header-btn"
              onClick={onOpenAddMedicine}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-xs sm:text-sm shadow-md shadow-blue-200 dark:shadow-none transition-all"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Medicine</span>
              <span className="sm:hidden">Add</span>
            </button>

            {/* Notifications Dropdown Toggle */}
            <div className="relative">
              <button
                id="notifications-bell-btn"
                onClick={() => setShowNotificationsDropdown(!showNotificationsDropdown)}
                className="relative p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center animate-bounce">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {/* Quick Notifications Popover */}
              {showNotificationsDropdown && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 p-4 z-50">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                    <h4 className="font-semibold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                      <Bell className="w-4 h-4 text-emerald-600" />
                      Notifications
                    </h4>
                    <button
                      onClick={() => {
                        setShowNotificationsDropdown(false);
                        onNavigate('notifications');
                      }}
                      className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline font-medium"
                    >
                      View All
                    </button>
                  </div>

                  <div className="mt-3 space-y-2 max-h-64 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-slate-500 text-center py-4">No notifications yet.</p>
                    ) : (
                      notifications.slice(0, 4).map((n) => (
                        <div 
                          key={n.id}
                          className={`p-2.5 rounded-xl text-xs transition-colors ${
                            n.read 
                              ? 'bg-slate-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400' 
                              : 'bg-emerald-50 dark:bg-emerald-950/40 text-slate-800 dark:text-slate-200 border-l-2 border-emerald-500'
                          }`}
                        >
                          <div className="font-medium text-slate-900 dark:text-white flex items-center justify-between">
                            <span>{n.title}</span>
                            <span className="text-[10px] text-slate-400">
                              {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Sound Alert Quick Test Button */}
            <button
              onClick={onTestSound}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition-all shadow-2xs"
              title="Test Sound Alert / Play Chime Tone"
            >
              <Volume2 className="w-4 h-4 active:scale-95 transition-transform" />
            </button>

            {/* Dark / Light Mode Toggle - Displays Present Theme */}
            <button
              onClick={onToggleDarkMode}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all shadow-2xs text-xs font-bold"
              title={`Present Theme: ${settings.darkMode ? 'Dark Mode' : 'Light Mode'}. Click to toggle.`}
            >
              {settings.darkMode ? (
                <>
                  <Moon className="w-4 h-4 text-blue-400" />
                  <span className="hidden sm:inline">Theme: Dark</span>
                </>
              ) : (
                <>
                  <Sun className="w-4 h-4 text-amber-500" />
                  <span className="hidden sm:inline">Theme: Light</span>
                </>
              )}
            </button>

            {/* User Profile Avatar Quick Access */}
            <button
              onClick={() => onNavigate('profile')}
              className="flex items-center gap-2 p-1 rounded-full hover:ring-2 hover:ring-blue-500/50 transition-all"
              title="User Profile & Account"
            >
              <img
                src={user.avatar}
                alt={user.name}
                className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700"
              />
            </button>

            {/* Sign Out Button */}
            {onLogout && (
              <button
                onClick={onLogout}
                className="p-2 rounded-lg text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                title="Sign Out / Change User"
              >
                <LogOut className="w-5 h-5" />
              </button>
            )}

          </div>
        </div>
      </div>
    </header>
  );
};
