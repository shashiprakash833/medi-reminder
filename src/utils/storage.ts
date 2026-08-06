import { Medicine, HistoryRecord, NotificationItem, UserProfile, UserSettings, TimeSlot, DoseScheduleItem } from '../types';
import { getTodayDateString, getTimeSlotFromTime } from './dateUtils';

const STORAGE_KEYS = {
  MEDICINES: 'medicare_medicines',
  HISTORY: 'medicare_history',
  NOTIFICATIONS: 'medicare_notifications',
  USER_PROFILE: 'medicare_profile',
  USER_SETTINGS: 'medicare_settings',
  DAILY_STATUSES: 'medicare_daily_statuses', // map of scheduledId -> status info
};

export const DEFAULT_USER: UserProfile = {
  id: 'u_1',
  name: 'Aarav Sharma',
  email: 'aarav.sharma@medicare.health',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  emergencyContactName: 'Dr. Sunita Sharma (Primary Physician)',
  emergencyContactPhone: '+91 98765 43210',
  doctorName: 'Dr. Rajesh Patel (Cardiology)',
  doctorPhone: '+91 98123 45678',
  createdAt: '2026-01-15',
};

export const DEFAULT_SETTINGS: UserSettings = {
  darkMode: false,
  soundEnabled: true,
  soundVolume: 80,
  browserNotifications: true,
  timeFormat: '12h',
  snoozeDurationMinutes: 15,
  soundType: 'gentle',
};

const todayStr = getTodayDateString();

export const INITIAL_MEDICINES: Medicine[] = [
  {
    id: 'med_1',
    userId: 'u_1',
    name: 'Amoxicillin',
    dosage: '500 mg',
    type: 'capsule',
    frequency: 'twice_daily',
    timeSlots: ['morning', 'evening'],
    exactTimes: ['08:00', '20:00'],
    startDate: '2026-08-01',
    endDate: '2026-08-14',
    notes: 'Take with food and a full glass of water. Finish whole course.',
    stockCount: 16,
    refillThreshold: 6,
    color: '#059669', // Emerald
    active: true,
    createdAt: '2026-08-01T08:00:00Z',
  },
  {
    id: 'med_2',
    userId: 'u_1',
    name: 'Lisinopril',
    dosage: '10 mg',
    type: 'tablet',
    frequency: 'daily',
    timeSlots: ['morning'],
    exactTimes: ['08:30'],
    startDate: '2026-01-01',
    notes: 'Blood pressure medication. Check pulse if feeling dizzy.',
    stockCount: 22,
    refillThreshold: 7,
    color: '#0284c7', // Sky Blue
    active: true,
    createdAt: '2026-01-01T08:00:00Z',
  },
  {
    id: 'med_3',
    userId: 'u_1',
    name: 'Metformin XR',
    dosage: '850 mg',
    type: 'tablet',
    frequency: 'twice_daily',
    timeSlots: ['morning', 'evening'],
    exactTimes: ['09:00', '19:30'],
    startDate: '2026-02-10',
    notes: 'Take after meals to prevent stomach discomfort.',
    stockCount: 5, // Low stock for refill warning demo!
    refillThreshold: 8,
    color: '#7c3aed', // Purple
    active: true,
    createdAt: '2026-02-10T08:00:00Z',
  },
  {
    id: 'med_4',
    userId: 'u_1',
    name: 'Vitamin D3 & K2',
    dosage: '2000 IU',
    type: 'capsule',
    frequency: 'daily',
    timeSlots: ['afternoon'],
    exactTimes: ['13:00'],
    startDate: '2026-01-01',
    notes: 'Dietary supplement. Take with healthy fats.',
    stockCount: 45,
    refillThreshold: 10,
    color: '#d97706', // Amber
    active: true,
    createdAt: '2026-01-01T08:00:00Z',
  },
  {
    id: 'med_5',
    userId: 'u_1',
    name: 'Eye Moisture Drops',
    dosage: '2 drops per eye',
    type: 'drops',
    frequency: 'as_needed',
    timeSlots: ['afternoon', 'night'],
    exactTimes: ['15:30', '21:30'],
    startDate: '2026-05-15',
    notes: 'Preservative-free lubricating eye drops.',
    stockCount: 12,
    refillThreshold: 3,
    color: '#0891b2', // Cyan
    active: true,
    createdAt: '2026-05-15T08:00:00Z',
  },
  {
    id: 'med_6',
    userId: 'u_1',
    name: 'Melatonin Sleep Support',
    dosage: '3 mg',
    type: 'tablet',
    frequency: 'daily',
    timeSlots: ['night'],
    exactTimes: ['22:00'],
    startDate: '2026-03-01',
    notes: 'Take 30 minutes before bedtime.',
    stockCount: 28,
    refillThreshold: 5,
    color: '#4f46e5', // Indigo
    active: true,
    createdAt: '2026-03-01T08:00:00Z',
  },
];

export const INITIAL_HISTORY: HistoryRecord[] = [
  {
    id: 'hist_1',
    medicineId: 'med_1',
    medicineName: 'Amoxicillin',
    dosage: '500 mg',
    type: 'capsule',
    date: todayStr,
    scheduledTime: '08:00',
    loggedTime: '08:05',
    status: 'taken',
    notes: 'Taken with breakfast',
  },
  {
    id: 'hist_2',
    medicineId: 'med_2',
    medicineName: 'Lisinopril',
    dosage: '10 mg',
    type: 'tablet',
    date: todayStr,
    scheduledTime: '08:30',
    loggedTime: '08:32',
    status: 'taken',
    notes: 'Blood pressure was 120/78',
  },
  {
    id: 'hist_3',
    medicineId: 'med_3',
    medicineName: 'Metformin XR',
    dosage: '850 mg',
    type: 'tablet',
    date: todayStr,
    scheduledTime: '09:00',
    loggedTime: '09:15',
    status: 'taken',
  },
  // Yesterday history items
  {
    id: 'hist_y1',
    medicineId: 'med_1',
    medicineName: 'Amoxicillin',
    dosage: '500 mg',
    type: 'capsule',
    date: '2026-08-05',
    scheduledTime: '08:00',
    loggedTime: '08:10',
    status: 'taken',
  },
  {
    id: 'hist_y2',
    medicineId: 'med_1',
    medicineName: 'Amoxicillin',
    dosage: '500 mg',
    type: 'capsule',
    date: '2026-08-05',
    scheduledTime: '20:00',
    loggedTime: '20:05',
    status: 'taken',
  },
  {
    id: 'hist_y3',
    medicineId: 'med_4',
    medicineName: 'Vitamin D3 & K2',
    dosage: '2000 IU',
    type: 'capsule',
    date: '2026-08-05',
    scheduledTime: '13:00',
    loggedTime: '13:30',
    status: 'skipped',
    skipReason: 'Out of town during lunch',
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif_1',
    userId: 'u_1',
    title: 'Refill Warning: Metformin XR',
    message: 'Only 5 tablets left! Threshold is 8. Please request a prescription refill.',
    type: 'refill',
    medicineId: 'med_3',
    read: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'notif_2',
    userId: 'u_1',
    title: 'Morning Medicines Completed!',
    message: 'Great job! You took 3 of 3 morning medicines on time today.',
    type: 'system',
    read: true,
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
];

// LocalStorage Helper Functions
export function getStoredMedicines(): Medicine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MEDICINES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.MEDICINES, JSON.stringify(INITIAL_MEDICINES));
      return INITIAL_MEDICINES;
    }
    return JSON.parse(raw);
  } catch (e) {
    return INITIAL_MEDICINES;
  }
}

export function saveMedicines(meds: Medicine[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.MEDICINES, JSON.stringify(meds));
  } catch (e) {
    console.error('Error saving medicines:', e);
  }
}

export function getStoredHistory(): HistoryRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(INITIAL_HISTORY));
      return INITIAL_HISTORY;
    }
    return JSON.parse(raw);
  } catch (e) {
    return INITIAL_HISTORY;
  }
}

export function saveHistory(hist: HistoryRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(hist));
  } catch (e) {
    console.error('Error saving history:', e);
  }
}

export function getStoredNotifications(): NotificationItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(INITIAL_NOTIFICATIONS));
      return INITIAL_NOTIFICATIONS;
    }
    const parsed: NotificationItem[] = JSON.parse(raw);
    const seen = new Set<string>();
    const unique: NotificationItem[] = [];
    for (const item of parsed) {
      if (item && item.id && !seen.has(item.id)) {
        seen.add(item.id);
        unique.push(item);
      }
    }
    return unique;
  } catch (e) {
    return INITIAL_NOTIFICATIONS;
  }
}

export function saveNotifications(notifs: NotificationItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifs));
  } catch (e) {
    console.error('Error saving notifications:', e);
  }
}

export function getStoredProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER_PROFILE);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(DEFAULT_USER));
      return DEFAULT_USER;
    }
    const parsed: UserProfile = JSON.parse(raw);
    if (parsed.name === 'Alex Morgan' || parsed.doctorName?.includes('Chen') || parsed.emergencyContactName?.includes('Jenkins')) {
      const updated = {
        ...parsed,
        name: parsed.name === 'Alex Morgan' ? DEFAULT_USER.name : parsed.name,
        email: parsed.email === 'alex.morgan@medicare.health' ? DEFAULT_USER.email : parsed.email,
        emergencyContactName: DEFAULT_USER.emergencyContactName,
        emergencyContactPhone: DEFAULT_USER.emergencyContactPhone,
        doctorName: DEFAULT_USER.doctorName,
        doctorPhone: DEFAULT_USER.doctorPhone,
      };
      localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(updated));
      return updated;
    }
    return parsed;
  } catch (e) {
    return DEFAULT_USER;
  }
}

export function saveProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile));
  } catch (e) {
    console.error('Error saving profile:', e);
  }
}

export function getStoredSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER_SETTINGS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.USER_SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
      return DEFAULT_SETTINGS;
    }
    return JSON.parse(raw);
  } catch (e) {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.USER_SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('Error saving settings:', e);
  }
}

// Dynamic Daily Schedule Generator
export function generateScheduleForDate(dateStr: string, medicines: Medicine[], history: HistoryRecord[]): DoseScheduleItem[] {
  const schedule: DoseScheduleItem[] = [];

  medicines.filter(m => m.active).forEach(med => {
    // Check start and end dates
    if (med.startDate && dateStr < med.startDate) return;
    if (med.endDate && dateStr > med.endDate) return;

    med.exactTimes.forEach((time) => {
      const scheduledId = `${med.id}_${dateStr}_${time}`;
      const timeSlot = getTimeSlotFromTime(time);

      // Check if there is an existing history entry for this date and time
      const match = history.find(h => h.medicineId === med.id && h.date === dateStr && h.scheduledTime === time);
      
      let status: 'taken' | 'skipped' | 'missed' | 'pending' = 'pending';
      let loggedAt: string | undefined = undefined;
      let skipReason: string | undefined = undefined;

      if (match) {
        status = match.status;
        loggedAt = match.loggedTime;
        skipReason = match.skipReason;
      } else if (dateStr < getTodayDateString()) {
        status = 'missed'; // Past date without log is missed
      }

      schedule.push({
        id: scheduledId,
        medicineId: med.id,
        medicineName: med.name,
        dosage: med.dosage,
        type: med.type,
        color: med.color,
        scheduledTime: time,
        timeSlot: timeSlot,
        date: dateStr,
        notes: med.notes,
        status: status,
        loggedAt: loggedAt,
        skipReason: skipReason,
        stockCount: med.stockCount,
      });
    });
  });

  // Sort by time
  schedule.sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));
  return schedule;
}
