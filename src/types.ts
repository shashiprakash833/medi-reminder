export type MedicineType = 
  | 'tablet' 
  | 'capsule' 
  | 'liquid' 
  | 'injection' 
  | 'drops' 
  | 'inhaler' 
  | 'topical' 
  | 'other';

export type FrequencyType = 
  | 'daily' 
  | 'twice_daily' 
  | 'every_x_hours' 
  | 'weekly' 
  | 'as_needed';

export type TimeSlot = 'morning' | 'afternoon' | 'evening' | 'night';

export interface TimeSlotConfig {
  slot: TimeSlot;
  label: string;
  defaultTime: string; // e.g. "08:00"
  icon: string;
  range: string;
}

export interface Medicine {
  id: string;
  userId: string;
  name: string;
  dosage: string;
  type: MedicineType;
  frequency: FrequencyType;
  timeSlots: TimeSlot[];
  exactTimes: string[]; // HH:mm format e.g. ["08:00", "20:00"]
  startDate: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD
  notes?: string;
  stockCount: number;
  refillThreshold: number;
  color: string;
  active: boolean;
  createdAt: string;
}

export type DoseStatus = 'taken' | 'skipped' | 'missed' | 'pending';

export interface DoseScheduleItem {
  id: string; // unique scheduled instance key
  medicineId: string;
  medicineName: string;
  dosage: string;
  type: MedicineType;
  color: string;
  scheduledTime: string; // HH:mm
  timeSlot: TimeSlot;
  date: string; // YYYY-MM-DD
  notes?: string;
  status: DoseStatus;
  loggedAt?: string;
  skipReason?: string;
  stockCount: number;
}

export interface HistoryRecord {
  id: string;
  medicineId: string;
  medicineName: string;
  dosage: string;
  type: MedicineType;
  date: string; // YYYY-MM-DD
  scheduledTime: string; // HH:mm
  loggedTime: string; // HH:mm
  status: DoseStatus;
  notes?: string;
  skipReason?: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'reminder' | 'missed' | 'refill' | 'system';
  medicineId?: string;
  read: boolean;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  doctorName?: string;
  doctorPhone?: string;
  createdAt: string;
}

export interface UserSettings {
  darkMode: boolean;
  soundEnabled: boolean;
  soundVolume: number; // 0 to 100
  browserNotifications: boolean;
  timeFormat: '12h' | '24h';
  snoozeDurationMinutes: number;
  soundType: 'gentle' | 'chime' | 'pulse' | 'alert';
}
