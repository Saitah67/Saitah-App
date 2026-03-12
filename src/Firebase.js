// src/Firebase.js

import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

/*
  Your Firebase configuration object.
  Make sure this matches the config from your Firebase Console.
*/
const firebaseConfig = {
  apiKey: "AIzaSyDG-hZuWeHDpumGrVDf2ZXsLaZpU1OG0u0",
  authDomain: "saitah.firebaseapp.com",
  projectId: "saitah",
  storageBucket: "saitah.appspot.com",
  messagingSenderId: "250047427569",
  appId: "1:250047427569:web:812cea6ed7af56a88f4a50",
  measurementId: "G-9JZG77ZQTM",
};

// Initialize Firebase app (only once)
const app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];

// Export Firebase services
export const auth = getAuth(app);       // Authentication
export const db = getFirestore(app);    // Firestore database
export const storage = getStorage(app); // Storage for images/videos

export default app;

/*
  === FIRESTORE RULES SUGGESTION ===
  To avoid "Missing or insufficient permissions" error, use:

  rules_version = '2';
  service cloud.firestore {
    match /databases/{database}/documents {

      match /users/{userId} {
        allow read: if true; // Anyone can read users (for login)
        allow write: if request.auth != null && request.auth.uid == userId;
      }

      match /posts/{postId} {
        allow read, write: if request.auth != null;
      }

      match /reels/{reelId} {
        allow read, write: if request.auth != null;
      }
    }
  }

  After updating, click "Publish" in Firebase Console → Firestore → Rules.
*/