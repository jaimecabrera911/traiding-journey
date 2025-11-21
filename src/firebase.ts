import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyC09weGlPE3uyPKyMKP9gqx1Tx-T2R1Esk",
  authDomain: "traidejourney.firebaseapp.com",
  projectId: "traidejourney",
  storageBucket: "traidejourney.firebasestorage.app",
  messagingSenderId: "825880921760",
  appId: "1:825880921760:web:a63ca50600abb032dcabc5"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);