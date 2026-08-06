import { TimeSlot, TimeSlotConfig } from '../types';

export const TIME_SLOT_CONFIGS: Record<TimeSlot, TimeSlotConfig> = {
  morning: {
    slot: 'morning',
    label: 'Morning',
    defaultTime: '08:00',
    icon: 'Sun',
    range: '6:00 AM - 12:00 PM',
  },
  afternoon: {
    slot: 'afternoon',
    label: 'Afternoon',
    defaultTime: '13:00',
    icon: 'SunMedium',
    range: '12:00 PM - 5:00 PM',
  },
  evening: {
    slot: 'evening',
    label: 'Evening',
    defaultTime: '18:00',
    icon: 'Sunset',
    range: '5:00 PM - 9:00 PM',
  },
  night: {
    slot: 'night',
    label: 'Night',
    defaultTime: '21:30',
    icon: 'Moon',
    range: '9:00 PM - 6:00 AM',
  },
};

export function getTimeSlotFromTime(time24: string): TimeSlot {
  const [hours] = time24.split(':').map(Number);
  if (hours >= 6 && hours < 12) return 'morning';
  if (hours >= 12 && hours < 17) return 'afternoon';
  if (hours >= 17 && hours < 21) return 'evening';
  return 'night';
}

export function formatTime(time24: string, format12h: boolean = true): string {
  if (!time24) return '';
  const [hoursStr, minutesStr] = time24.split(':');
  let hours = parseInt(hoursStr, 10);
  const minutes = minutesStr || '00';
  
  if (isNaN(hours)) return time24;

  if (!format12h) {
    return `${hours.toString().padStart(2, '0')}:${minutes}`;
  }

  const period = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; // 0 becomes 12
  return `${hours}:${minutes} ${period}`;
}

export function getTodayDateString(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDatePretty(dateStr: string): string {
  if (!dateStr) return '';
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getGreeting(): { text: string; subtext: string; slot: TimeSlot } {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) {
    return { text: 'Good Morning', subtext: 'Start your day with your morning health check.', slot: 'morning' };
  } else if (hour >= 12 && hour < 17) {
    return { text: 'Good Afternoon', subtext: 'Stay on track with your afternoon medicines.', slot: 'afternoon' };
  } else if (hour >= 17 && hour < 21) {
    return { text: 'Good Evening', subtext: 'Time for your evening dose review.', slot: 'evening' };
  } else {
    return { text: 'Good Night', subtext: 'Rest well after completing your night routine.', slot: 'night' };
  }
}

export function getMinutesUntilTime(time24: string): number {
  const now = new Date();
  const [hours, minutes] = time24.split(':').map(Number);
  const target = new Date();
  target.setHours(hours, minutes, 0, 0);

  let diffMs = target.getTime() - now.getTime();
  return Math.round(diffMs / (1000 * 60));
}

export function getRelativeTimeString(minutes: number): string {
  if (minutes < -60) {
    const hoursPast = Math.abs(Math.floor(minutes / 60));
    return `${hoursPast}h ago`;
  }
  if (minutes < 0) {
    return `${Math.abs(minutes)}m ago (Due)`;
  }
  if (minutes === 0) {
    return 'Due Now!';
  }
  if (minutes < 60) {
    return `In ${minutes} mins`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMins = minutes % 60;
  return `In ${hours}h ${remainingMins}m`;
}
