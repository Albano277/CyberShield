// AI-assisted Firebase Authentication initialization.
// Configuration reviewed for the CyberShield project.

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyBQEuq5Nu__japZtGFsD9FV7PaYhbUPUFQ",
  authDomain: "cybershield-albano.firebaseapp.com",
  projectId: "cybershield-albano",
  storageBucket: "cybershield-albano.firebasestorage.app",
  messagingSenderId: "673868771437",
  appId: "1:673868771437:web:f88006b12b53aa25c94f64"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);