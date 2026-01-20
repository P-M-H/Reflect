// Simulating local storage for auth state
const STORAGE_KEY_GPHOTOS_AUTH = 'reflect_gphotos_auth';

export interface GooglePhotoItem {
  id: string;
  url: string;
  creationTime: string;
}

export const isConnected = (): boolean => {
  return localStorage.getItem(STORAGE_KEY_GPHOTOS_AUTH) === 'true';
};

export const connect = async (): Promise<boolean> => {
  // Simulate API OAuth delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  localStorage.setItem(STORAGE_KEY_GPHOTOS_AUTH, 'true');
  return true;
};

export const disconnect = async (): Promise<void> => {
  await new Promise(resolve => setTimeout(resolve, 300));
  localStorage.removeItem(STORAGE_KEY_GPHOTOS_AUTH);
};

export const getPhotosLibrary = async (): Promise<GooglePhotoItem[]> => {
  await new Promise(resolve => setTimeout(resolve, 800)); // Simulate network fetch

  if (!isConnected()) return [];

  // Return a set of high-quality mock images suitable for a diary
  return [
    {
      id: 'gp_1',
      url: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=300&q=80',
      creationTime: new Date().toISOString()
    },
    {
      id: 'gp_2',
      url: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=300&q=80',
      creationTime: new Date().toISOString()
    },
    {
      id: 'gp_3',
      url: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=300&q=80',
      creationTime: new Date().toISOString()
    },
    {
      id: 'gp_4',
      url: 'https://images.unsplash.com/photo-1485217988980-11786ced9454?auto=format&fit=crop&w=300&q=80',
      creationTime: new Date().toISOString()
    },
    {
      id: 'gp_5',
      url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=300&q=80',
      creationTime: new Date().toISOString()
    },
    {
      id: 'gp_6',
      url: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=300&q=80',
      creationTime: new Date().toISOString()
    },
    {
      id: 'gp_7',
      url: 'https://images.unsplash.com/photo-1533158326339-7f3cf2404354?auto=format&fit=crop&w=300&q=80',
      creationTime: new Date().toISOString()
    },
    {
      id: 'gp_8',
      url: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=300&q=80',
      creationTime: new Date().toISOString()
    }
  ];
};