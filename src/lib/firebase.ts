import { initializeApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyAwCylWl9DXMSuSnMJi4B260YJXhmMeryQ',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'demogreen-ace01.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'demogreen-ace01',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'demogreen-ace01.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '751417585435',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:751417585435:web:c1adb0b665256d1abbadbe',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-C8YSSFT3N2',
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export const initAnalytics = async () => {
  try {
    if (await isSupported()) {
      return getAnalytics(app);
    }
  } catch {
    // Analytics optional in restricted environments
  }
  return null;
};
