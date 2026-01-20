import { StravaActivity } from "../types";

// Simulating local storage for auth state
const STORAGE_KEY_AUTH = 'reflect_strava_auth';

export const isConnected = (): boolean => {
  return localStorage.getItem(STORAGE_KEY_AUTH) === 'true';
};

export const connect = async (): Promise<boolean> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 800));
  localStorage.setItem(STORAGE_KEY_AUTH, 'true');
  return true;
};

export const disconnect = async (): Promise<void> => {
  await new Promise(resolve => setTimeout(resolve, 300));
  localStorage.removeItem(STORAGE_KEY_AUTH);
};

// Mock data generator based on date seed
export const getActivitiesForDate = async (dateStr: string): Promise<StravaActivity[]> => {
  await new Promise(resolve => setTimeout(resolve, 600)); // Simulate network

  if (!isConnected()) return [];

  // Deterministic random based on date string
  const hash = dateStr.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const hasActivity = hash % 3 !== 0; // 66% chance of activity

  if (!hasActivity) return [];

  const type = hash % 2 === 0 ? 'Run' : 'Ride';
  
  // Create realistic looking mock activity
  const activity: StravaActivity = {
    id: `act_${dateStr}_${hash}`,
    type: type,
    title: type === 'Run' ? 'Morning Loop' : 'Sunset Ride',
    distance: type === 'Run' ? 5000 + (hash * 100) : 20000 + (hash * 500),
    moving_time: type === 'Run' ? 1500 + (hash * 10) : 3600 + (hash * 20),
    calories: type === 'Run' ? 300 + (hash % 100) : 500 + (hash % 200),
    start_date_local: `${dateStr}T08:30:00Z`,
    average_heartrate: type === 'Run' ? 145 + (hash % 20) : 130 + (hash % 20),
    max_heartrate: type === 'Run' ? 175 + (hash % 15) : 165 + (hash % 15),
    total_elevation_gain: type === 'Run' ? 45 + (hash % 50) : 350 + (hash % 400),
    description: hash % 2 === 0 ? "Felt pretty good today, nice weather for it." : undefined
  };

  // Maybe add a second activity for some days
  if (hash % 5 === 0) {
    return [activity, {
      id: `act_${dateStr}_${hash}_2`,
      type: 'Yoga',
      title: 'Evening Flow',
      distance: 0,
      moving_time: 1800,
      calories: 120,
      start_date_local: `${dateStr}T18:00:00Z`,
      description: "Recovery session."
    }];
  }

  return [activity];
};

export const formatDuration = (seconds: number): string => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
};

export const formatDistance = (meters: number): string => {
  return (meters / 1000).toFixed(1) + ' km';
};