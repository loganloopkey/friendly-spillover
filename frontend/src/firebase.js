import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// ✅ Your Firebase config (same as what’s in the console)
const firebaseConfig = {
  apiKey: "AIzaSyBSgyThDvivk1hADuF4QxseD5P7cB6pdQ8",
  authDomain: "friendlyspillover.firebaseapp.com",
  projectId: "friendlyspillover",
  storageBucket: "friendlyspillover.appspot.com",
  messagingSenderId: "907450451209",
  appId: "1:907450451209:web:5e9b4aa09b7410c139bfd8", // Replace with the full app ID from Firebase Console
  measurementId: "G-397H335HHQ",
};

// ✅ Initialize Firebase
const app = initializeApp(firebaseConfig);

// ✅ Set up services
export const auth = getAuth(app);
export const db = getFirestore(app);

// ✅ Add Google sign-in helpers
const provider = new GoogleAuthProvider();

export const login = async () => {
  try {
    const result = await signInWithPopup(auth, provider);
    console.log("User signed in:", result.user);
    return result.user;
  } catch (error) {
    console.error("Login error:", error.message);
    alert("Login failed: " + error.message);
  }
};

export const logout = async () => {
  try {
    await signOut(auth);
    console.log("User signed out");
  } catch (error) {
    console.error("Logout error:", error.message);
    alert("Logout failed: " + error.message);
  }
};

export default app;
