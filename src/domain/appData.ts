import type { ShiftEntry, ShiftType } from './shiftMath';

export interface AppData {
  shiftTypes: (ShiftType & { color: string; icon?: string })[];
  shifts: Record<string, ShiftEntry[]>;
  notes: Record<string, { id: string; text: string; time?: string; notify?: boolean; notifyHours?: number }[]>;
  settings: {
    calendarStyleAsked?: boolean;
    weeklyDigestAsked?: boolean;
    calendarStyle?: 'classic' | 'bars';
    palette?: 'violet' | 'blue' | 'green' | 'coral' | 'pink' | 'teal';
    theme?: 'light' | 'dark';
    language?: 'en' | 'es' | null;
    hourlyWage?: number | null;
    extraHourlyWage?: number | null;
    wageAsked?: boolean;
    extraWageAsked?: boolean;
    fontSize?: 'sm' | 'md' | 'lg' | 'xl';
    remindersEnabled?: boolean;
    weeklyDigestEnabled?: boolean;
    exportPeriod?: 'weekly' | 'monthly' | 'annual';
  };
}
