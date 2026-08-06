import React, { useState, useEffect } from 'react';
import { 
  Medicine, 
  HistoryRecord, 
  NotificationItem, 
  UserProfile, 
  UserSettings, 
  DoseScheduleItem 
} from './types';
import { 
  getStoredMedicines, 
  saveMedicines, 
  getStoredHistory, 
  saveHistory, 
  getStoredNotifications, 
  saveNotifications, 
  getStoredProfile, 
  saveProfile, 
  getStoredSettings, 
  saveSettings,
  generateScheduleForDate,
  INITIAL_MEDICINES,
  INITIAL_HISTORY,
  INITIAL_NOTIFICATIONS
} from './utils/storage';
import { getTodayDateString, formatTime } from './utils/dateUtils';
import { playReminderSound } from './utils/audio';

// Components
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { WelcomeCard } from './components/Dashboard/WelcomeCard';
import { StatsCards } from './components/Dashboard/StatsCards';
import { ReminderCountdown } from './components/Dashboard/ReminderCountdown';
import { TodayTimeline } from './components/Dashboard/TodayTimeline';
import { QuickActions } from './components/Dashboard/QuickActions';
import { AdherenceCalendar } from './components/Dashboard/AdherenceCalendar';

import { ScheduleView } from './components/Schedule/ScheduleView';
import { MedicineListView } from './components/Medicines/MedicineListView';
import { MedicineModal } from './components/Medicines/MedicineModal';
import { HistoryView } from './components/History/HistoryView';
import { NotificationsView } from './components/Notifications/NotificationsView';
import { ReminderPopupModal } from './components/Notifications/ReminderPopupModal';
import { ProfileView } from './components/Profile/ProfileView';
import { SettingsView } from './components/Settings/SettingsView';
import { AuthScreen } from './components/Auth/AuthScreen';
import { SplashScreen } from './components/Auth/SplashScreen';

export default function App() {
  const [medicines, setMedicines] = useState<Medicine[]>(getStoredMedicines);
  const [history, setHistory] = useState<HistoryRecord[]>(getStoredHistory);
  const [notifications, setNotifications] = useState<NotificationItem[]>(getStoredNotifications);
  const [user, setUser] = useState<UserProfile>(getStoredProfile);
  const [settings, setSettings] = useState<UserSettings>(getStoredSettings);

  // Auth State & 2-Second Splash Screen State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('medicare_authenticated') === 'true';
  });
  const [showSplash, setShowSplash] = useState<boolean>(false);
  const [splashUsername, setSplashUsername] = useState<string>('');

  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedDate, setSelectedDate] = useState<string>(getTodayDateString());
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals
  const [isMedicineModalOpen, setIsMedicineModalOpen] = useState(false);
  const [medicineToEdit, setMedicineToEdit] = useState<Medicine | null>(null);
  const [activeReminderPopup, setActiveReminderPopup] = useState<DoseScheduleItem | null>(null);

  // Sync state to localStorage
  useEffect(() => { saveMedicines(medicines); }, [medicines]);
  useEffect(() => { saveHistory(history); }, [history]);
  useEffect(() => { saveNotifications(notifications); }, [notifications]);
  useEffect(() => { saveProfile(user); }, [user]);
  useEffect(() => { saveSettings(settings); }, [settings]);

  // Handle dark mode class on document element
  useEffect(() => {
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.darkMode]);

  // Today's schedule dynamic calculation
  const todaySchedule = generateScheduleForDate(selectedDate, medicines, history);

  // Live Alarm Interval Check
  useEffect(() => {
    const checkAlarms = () => {
      const now = new Date();
      const currentHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const today = getTodayDateString();

      if (selectedDate === today) {
        const dueDose = todaySchedule.find(s => s.status === 'pending' && s.scheduledTime === currentHHMM);
        if (dueDose && (!activeReminderPopup || activeReminderPopup.id !== dueDose.id)) {
          setActiveReminderPopup(dueDose);
          if (settings.soundEnabled) {
            playReminderSound(settings.soundType, settings.soundVolume);
          }
        }
      }
    };

    const timer = setInterval(checkAlarms, 15000); // check every 15s
    return () => clearInterval(timer);
  }, [todaySchedule, selectedDate, activeReminderPopup, settings]);

  // Handlers for dosage status changes
  const handleMarkTaken = (item: DoseScheduleItem, customNote?: string) => {
    const nowTime = new Date().toTimeString().slice(0, 5);
    const uniqueRand = Math.random().toString(36).substring(2, 7);
    const newRecord: HistoryRecord = {
      id: `hist_${Date.now()}_${uniqueRand}`,
      medicineId: item.medicineId,
      medicineName: item.medicineName,
      dosage: item.dosage,
      type: item.type,
      date: item.date,
      scheduledTime: item.scheduledTime,
      loggedTime: nowTime,
      status: 'taken',
      notes: customNote || item.notes,
    };

    setHistory(prev => [newRecord, ...prev]);

    if (settings.soundEnabled) {
      playReminderSound('success', settings.soundVolume);
    }

    // Check if stock drop triggers refill notification
    let refillNotif: NotificationItem | null = null;
    const targetMed = medicines.find(m => m.id === item.medicineId);

    if (targetMed && targetMed.stockCount > 0) {
      const newStock = targetMed.stockCount - 1;
      if (newStock <= targetMed.refillThreshold) {
        refillNotif = {
          id: `notif_refill_${Date.now()}_${uniqueRand}`,
          userId: user.id,
          title: `Refill Needed: ${targetMed.name}`,
          message: `${targetMed.name} stock has dropped to ${newStock} units (Threshold: ${targetMed.refillThreshold}). Please request a refill.`,
          type: 'refill',
          medicineId: targetMed.id,
          read: false,
          createdAt: new Date().toISOString(),
        };
      }
    }

    // Decrement stock count for medicine if active
    setMedicines(prev => prev.map(m => {
      if (m.id === item.medicineId && m.stockCount > 0) {
        return { ...m, stockCount: m.stockCount - 1 };
      }
      return m;
    }));

    if (refillNotif) {
      setNotifications(nPrev => [refillNotif!, ...nPrev.filter(n => n.id !== refillNotif!.id)]);
    }

    if (activeReminderPopup && activeReminderPopup.id === item.id) {
      setActiveReminderPopup(null);
    }
  };

  const handleMarkSkipped = (item: DoseScheduleItem, skipReason?: string) => {
    const nowTime = new Date().toTimeString().slice(0, 5);
    const uniqueRand = Math.random().toString(36).substring(2, 7);
    const newRecord: HistoryRecord = {
      id: `hist_${Date.now()}_${uniqueRand}`,
      medicineId: item.medicineId,
      medicineName: item.medicineName,
      dosage: item.dosage,
      type: item.type,
      date: item.date,
      scheduledTime: item.scheduledTime,
      loggedTime: nowTime,
      status: 'skipped',
      skipReason: skipReason || 'Skipped by user',
    };

    setHistory(prev => [newRecord, ...prev]);

    if (activeReminderPopup && activeReminderPopup.id === item.id) {
      setActiveReminderPopup(null);
    }
  };

  const handleResetStatus = (item: DoseScheduleItem) => {
    setHistory(prev => prev.filter(h => !(h.medicineId === item.medicineId && h.date === item.date && h.scheduledTime === item.scheduledTime)));
  };

  const handleSaveNoteToItem = (item: DoseScheduleItem, newNote: string) => {
    setHistory(prev => {
      const existing = prev.find(h => h.medicineId === item.medicineId && h.date === item.date && h.scheduledTime === item.scheduledTime);
      if (existing) {
        return prev.map(h => h.id === existing.id ? { ...h, notes: newNote } : h);
      } else {
        // If not logged yet, log it with note or update
        const nowTime = new Date().toTimeString().slice(0, 5);
        const uniqueRand = Math.random().toString(36).substring(2, 7);
        return [{
          id: `hist_${Date.now()}_${uniqueRand}`,
          medicineId: item.medicineId,
          medicineName: item.medicineName,
          dosage: item.dosage,
          type: item.type,
          date: item.date,
          scheduledTime: item.scheduledTime,
          loggedTime: nowTime,
          status: item.status === 'pending' ? 'taken' : item.status,
          notes: newNote,
        }, ...prev];
      }
    });
  };

  // Medicine CRUD
  const handleSaveMedicine = (data: Partial<Medicine>) => {
    const uniqueRand = Math.random().toString(36).substring(2, 7);
    if (data.id) {
      // Edit existing
      setMedicines(prev => prev.map(m => m.id === data.id ? { ...m, ...data } as Medicine : m));
    } else {
      // Create new
      const newMed: Medicine = {
        id: `med_${Date.now()}_${uniqueRand}`,
        userId: user.id,
        name: data.name || '',
        dosage: data.dosage || '',
        type: data.type || 'tablet',
        frequency: data.frequency || 'daily',
        timeSlots: data.timeSlots || ['morning'],
        exactTimes: data.exactTimes || ['08:00'],
        startDate: data.startDate || getTodayDateString(),
        endDate: data.endDate,
        notes: data.notes,
        stockCount: data.stockCount || 30,
        refillThreshold: data.refillThreshold || 7,
        color: data.color || '#059669',
        active: true,
        createdAt: new Date().toISOString(),
      };
      setMedicines(prev => [newMed, ...prev]);

      // Add notification for new medicine
      const notif: NotificationItem = {
        id: `notif_${Date.now()}_${uniqueRand}`,
        userId: user.id,
        title: `Prescription Added: ${newMed.name}`,
        message: `Scheduled ${newMed.dosage} at ${newMed.exactTimes.join(', ')}.`,
        type: 'system',
        read: false,
        createdAt: new Date().toISOString(),
      };
      setNotifications(prev => [notif, ...prev]);
    }
  };

  const handleDeleteMedicine = (id: string) => {
    setMedicines(prev => prev.filter(m => m.id !== id));
  };

  const handleToggleActive = (id: string) => {
    setMedicines(prev => prev.map(m => m.id === id ? { ...m, active: !m.active } : m));
  };

  const handleRefillStock = (id: string, amount: number) => {
    setMedicines(prev => prev.map(m => m.id === id ? { ...m, stockCount: m.stockCount + amount } : m));
  };

  // Export CSV Report
  const handleExportCSV = () => {
    const headers = ['Medicine Name', 'Dosage', 'Type', 'Date', 'Scheduled Time', 'Logged Time', 'Status', 'Notes/Reason'];
    const rows = history.map(h => [
      `"${h.medicineName}"`,
      `"${h.dosage}"`,
      `"${h.type}"`,
      `"${h.date}"`,
      `"${h.scheduledTime}"`,
      `"${h.loggedTime || ''}"`,
      `"${h.status}"`,
      `"${(h.skipReason || h.notes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `medicare_history_report_${getTodayDateString()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Sound Test Chime
  const handleTestSound = () => {
    playReminderSound(settings.soundType, settings.soundVolume);
  };

  // Test live alarm modal popup
  const handleTestReminderPopup = () => {
    if (todaySchedule.length > 0) {
      setActiveReminderPopup(todaySchedule[0]);
    } else if (medicines.length > 0) {
      const dummyItem: DoseScheduleItem = {
        id: 'dummy_test',
        medicineId: medicines[0].id,
        medicineName: medicines[0].name,
        dosage: medicines[0].dosage,
        type: medicines[0].type,
        color: medicines[0].color,
        scheduledTime: '08:00',
        timeSlot: 'morning',
        date: getTodayDateString(),
        notes: medicines[0].notes,
        status: 'pending',
        stockCount: medicines[0].stockCount,
      };
      setActiveReminderPopup(dummyItem);
    }
    if (settings.soundEnabled) {
      playReminderSound(settings.soundType, settings.soundVolume);
    }
  };

  // Reset Demo Data
  const handleResetDemoData = () => {
    setMedicines(INITIAL_MEDICINES);
    setHistory(INITIAL_HISTORY);
    setNotifications(INITIAL_NOTIFICATIONS);
  };

  const handleAuthSuccess = (username: string, email: string) => {
    setUser(prev => ({
      ...prev,
      name: username,
      email: email || prev.email,
    }));
    sessionStorage.setItem('medicare_authenticated', 'true');
    setSplashUsername(username);
    setShowSplash(true);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('medicare_authenticated');
    setIsAuthenticated(false);
    setShowSplash(false);
  };

  const unreadNotifCount = notifications.filter(n => !n.read).length;

  // Render 2-second Splash Screen after Login / Register
  if (showSplash) {
    return (
      <SplashScreen
        username={splashUsername || user.name}
        onComplete={() => setShowSplash(false)}
      />
    );
  }

  // Render Login & Register AuthScreen if not authenticated
  if (!isAuthenticated) {
    return (
      <AuthScreen
        settings={settings}
        onToggleDarkMode={() => setSettings(s => ({ ...s, darkMode: !s.darkMode }))}
        onAuthSuccess={handleAuthSuccess}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200 pb-20 md:pb-8">
      
      {/* App Header */}
      <Header
        user={user}
        settings={settings}
        notifications={notifications}
        onToggleDarkMode={() => setSettings(s => ({ ...s, darkMode: !s.darkMode }))}
        onOpenAddMedicine={() => {
          setMedicineToEdit(null);
          setIsMedicineModalOpen(true);
        }}
        onNavigate={setActiveTab}
        onSearchChange={setSearchQuery}
        searchQuery={searchQuery}
        onTestSound={handleTestSound}
        onLogout={handleLogout}
      />

      {/* Main Navigation Sub-Bar */}
      <Navigation
        activeTab={activeTab}
        onNavigate={setActiveTab}
        unreadCount={unreadNotifCount}
      />

      {/* Main Content Body */}
      <main id="main-content" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        
        {/* Tab 1: Dashboard */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <WelcomeCard
              user={user}
              todaySchedule={todaySchedule}
              onNavigate={setActiveTab}
            />

            <StatsCards
              medicines={medicines}
              todaySchedule={todaySchedule}
              onNavigate={setActiveTab}
            />

            <ReminderCountdown
              todaySchedule={todaySchedule}
              timeFormat12h={settings.timeFormat === '12h'}
              onMarkTaken={handleMarkTaken}
              onNavigate={setActiveTab}
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <TodayTimeline
                  schedule={todaySchedule}
                  timeFormat12h={settings.timeFormat === '12h'}
                  onMarkTaken={handleMarkTaken}
                  onMarkSkipped={(item) => handleMarkSkipped(item, 'Skipped from dashboard timeline')}
                  onSaveNote={handleSaveNoteToItem}
                  onNavigate={setActiveTab}
                />

                <QuickActions
                  user={user}
                  onOpenAddMedicine={() => {
                    setMedicineToEdit(null);
                    setIsMedicineModalOpen(true);
                  }}
                  onNavigate={setActiveTab}
                  onTestSound={handleTestSound}
                  onExportCSV={handleExportCSV}
                />
              </div>

              <div className="space-y-6">
                <AdherenceCalendar history={history} />
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Daily Schedule */}
        {activeTab === 'schedule' && (
          <ScheduleView
            schedule={generateScheduleForDate(selectedDate, medicines, history)}
            selectedDate={selectedDate}
            timeFormat12h={settings.timeFormat === '12h'}
            onDateChange={setSelectedDate}
            onMarkTaken={handleMarkTaken}
            onMarkSkipped={handleMarkSkipped}
            onResetStatus={handleResetStatus}
          />
        )}

        {/* Tab 3: Medicines Inventory */}
        {activeTab === 'medicines' && (
          <MedicineListView
            medicines={medicines}
            searchQuery={searchQuery}
            timeFormat12h={settings.timeFormat === '12h'}
            onOpenAddModal={() => {
              setMedicineToEdit(null);
              setIsMedicineModalOpen(true);
            }}
            onEditMedicine={(med) => {
              setMedicineToEdit(med);
              setIsMedicineModalOpen(true);
            }}
            onDeleteMedicine={handleDeleteMedicine}
            onToggleActive={handleToggleActive}
            onRefillStock={handleRefillStock}
          />
        )}

        {/* Tab 4: History & Logs */}
        {activeTab === 'history' && (
          <HistoryView
            history={history}
            timeFormat12h={settings.timeFormat === '12h'}
            onClearHistory={() => setHistory([])}
            onExportCSV={handleExportCSV}
          />
        )}

        {/* Tab 5: Notifications */}
        {activeTab === 'notifications' && (
          <NotificationsView
            notifications={notifications}
            onMarkAllAsRead={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
            onClearAll={() => setNotifications([])}
            onTestReminderPopup={handleTestReminderPopup}
          />
        )}

        {/* Tab 6: Profile */}
        {activeTab === 'profile' && (
          <ProfileView
            user={user}
            onSaveProfile={setUser}
            onLogout={handleLogout}
          />
        )}

        {/* Tab 7: Settings */}
        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={(newSet) => setSettings(prev => ({ ...prev, ...newSet }))}
            onTestSound={handleTestSound}
            onResetDemoData={handleResetDemoData}
          />
        )}

      </main>

      {/* Add / Edit Medicine Modal */}
      <MedicineModal
        isOpen={isMedicineModalOpen}
        medicineToEdit={medicineToEdit}
        onClose={() => setIsMedicineModalOpen(false)}
        onSave={handleSaveMedicine}
      />

      {/* Live Reminder Audio & Popup Alert */}
      <ReminderPopupModal
        item={activeReminderPopup}
        timeFormat12h={settings.timeFormat === '12h'}
        soundEnabled={settings.soundEnabled}
        soundVolume={settings.soundVolume}
        soundType={settings.soundType}
        onTakeNow={handleMarkTaken}
        onSnooze={(item, mins) => {
          setActiveReminderPopup(null);
        }}
        onSkip={(item) => handleMarkSkipped(item, 'Skipped from alarm popup')}
        onClose={() => setActiveReminderPopup(null)}
      />

    </div>
  );
}
