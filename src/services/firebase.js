// Firebase configuration and initialization
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

export const DEMO_MODE = false;

// Your Firebase project config
const firebaseConfig = {
  apiKey: "AIzaSyDw_LLXmXak1cPVlEef7l34lTbz9ojqhF4",
  authDomain: "cinevault-5e344.firebaseapp.com",
  projectId: "cinevault-5e344",
  storageBucket: "cinevault-5e344.firebasestorage.app",
  messagingSenderId: "615376500014",
  appId: "1:615376500014:web:88596d13af925fa8e5f6bf",
  measurementId: "G-EV3S65R25X"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Auth instance
export const auth = getAuth(app);

// Firestore instance
export const db = getFirestore(app);

export default app;
