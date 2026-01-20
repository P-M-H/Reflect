import { User } from '../types';

const STORAGE_KEY_USER = 'reflect_user_session';

export const getCurrentUser = (): User | null => {
  const stored = localStorage.getItem(STORAGE_KEY_USER);
  return stored ? JSON.parse(stored) : null;
};

export const login = async (): Promise<User> => {
  // Simulate Google Login Popup delay and flow
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  const mockUser: User = {
    id: 'usr_12345',
    name: 'Alex Doe',
    email: 'alex.doe@gmail.com',
    avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&h=100&q=80'
  };
  
  localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(mockUser));
  return mockUser;
};

export const logout = async (): Promise<void> => {
  await new Promise(resolve => setTimeout(resolve, 500));
  localStorage.removeItem(STORAGE_KEY_USER);
};