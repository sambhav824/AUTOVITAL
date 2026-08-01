import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import {
  getAuth,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBTNv9CphrW_Bvo1Dne2uF_7bnPSMNjdlQ",
  authDomain: "ai-based-vehicle-health-detect.firebaseapp.com",
  projectId: "ai-based-vehicle-health-detect",
  storageBucket: "ai-based-vehicle-health-detect.firebasestorage.app",
  messagingSenderId: "472673608638",
  appId: "1:472673608638:web:bc62fa4c19964c7da24fef",
  measurementId: "G-19SJ40W7K3",
};

const app = initializeApp(firebaseConfig);

// Firestore
export const db = getFirestore(app);

// Authentication
export const auth = getAuth(app);

// Google Provider
export const googleProvider = new GoogleAuthProvider();

// Export Firebase Authentication methods
export {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
};