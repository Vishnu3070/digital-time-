// ============================================================
// FIREBASE CLIENT INIT
// Frontend-only Firebase SDK — Auth + Firestore
// ============================================================
import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDtKGoY-mg579QVqVXcSBTaSHfTq1FeFwM",
  authDomain: "digicapsule-4eb1d.firebaseapp.com",
  projectId: "digicapsule-4eb1d",
  storageBucket: "digicapsule-4eb1d.firebasestorage.app",
  messagingSenderId: "406931585378",
  appId: "1:406931585378:web:20cadb0089fcdfa2a1543b"
};

// Prevent duplicate initialisation on hot-reload
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);
export const db = getFirestore(app);
