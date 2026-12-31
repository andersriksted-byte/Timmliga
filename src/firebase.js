// Firebase-initialisering for PadelLiga (Timmliga)
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC3WCjjRsw33Owg7x0JkXnUNf1_7enD4KQ",
  authDomain: "timmliga-284af.firebaseapp.com",
  projectId: "timmliga-284af",
  storageBucket: "timmliga-284af.firebasestorage.app",
  messagingSenderId: "652887255031",
  appId: "1:652887255031:web:a5d53b99ef763b82c5f0f2",
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
