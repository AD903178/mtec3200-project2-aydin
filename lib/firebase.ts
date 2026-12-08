import { getApp, getApps, initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyARvhev5viSfBy0mHp0QUEyqyNfq4Y3-sA",
  authDomain: "disasterready-cab59.firebaseapp.com",
  projectId: "disasterready-cab59",
  storageBucket: "disasterready-cab59.firebasestorage.app",
  messagingSenderId: "754720254588",
  appId: "1:754720254588:web:09e83b3b8ab69e53e5b7f9",
};

const firebaseAppName = "disasterready";
const firebaseApp = getApps().some((app) => app.name === firebaseAppName)
  ? getApp(firebaseAppName)
  : initializeApp(firebaseConfig, firebaseAppName);

export const communityDatabase = getFirestore(firebaseApp);
