// Firebase-initialisering (modular SDK v9+, npm-pakken "firebase").
//
// Opret et EGET Firebase-projekt (gratis, Spark-planen) på https://console.firebase.google.com
//  1) Slå Authentication til → Sign-in method → Email/Password = Enabled
//  2) Opret Firestore Database (production mode) og indsæt reglerne fra ../firestore.rules
//  3) Projektindstillinger → Dine apps → Web → kopiér config herunder.
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "REPLACE_WITH_YOUR_OWN_FIREBASE_API_KEY",
  authDomain: "REPLACE_WITH_YOUR_OWN_PROJECT.firebaseapp.com",
  projectId: "REPLACE_WITH_YOUR_OWN_PROJECT_ID",
  storageBucket: "REPLACE_WITH_YOUR_OWN_PROJECT.firebasestorage.app",
  messagingSenderId: "REPLACE_WITH_YOUR_OWN_SENDER_ID",
  appId: "REPLACE_WITH_YOUR_OWN_APP_ID",
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
