export interface PhotoAttachment {
  id: string;
  url: string; // Base64 or external URL
  caption?: string;
  aiAnalysis?: string;
}

export interface DiaryEntry {
  date: string; // ISO format YYYY-MM-DD
  content: string;
  photos: PhotoAttachment[];
  lastModified: number;
  mood?: string;
  aiReflection?: string;
}

export interface CalendarDayStats {
  date: string;
  hasEntry: boolean;
  isToday: boolean;
  isFuture: boolean;
  isMissed: boolean; // Past day with no entry
}

export interface StravaActivity {
  id: string;
  type: 'Run' | 'Ride' | 'Walk' | 'Hike' | 'Yoga';
  title: string;
  distance: number; // in meters
  moving_time: number; // in seconds
  calories: number;
  start_date_local: string;
  average_heartrate?: number;
  max_heartrate?: number;
  total_elevation_gain?: number; // in meters
  description?: string; // User notes
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
}

export enum ViewMode {
  CALENDAR = 'CALENDAR',
  EDITOR = 'EDITOR',
  STATS = 'STATS'
}