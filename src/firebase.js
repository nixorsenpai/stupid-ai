import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAVnbF0GbGkYvpKF8Hz2MBOuO0ulumRtAc",
  authDomain: "stupid-ai-e3150.firebaseapp.com",
  projectId: "stupid-ai-e3150",
  storageBucket: "stupid-ai-e3150.firebasestorage.app",
  messagingSenderId: "1016653739991",
  appId: "1:1016653739991:web:6c0b0c4d879269cf46bd92"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);