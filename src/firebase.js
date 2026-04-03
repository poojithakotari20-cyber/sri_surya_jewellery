import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyA0ZWH1-b02OoXcqPegCpUN0MdLyRt2f6E",
  authDomain: "srisuryajewellery-9d43d.firebaseapp.com",
  projectId: "srisuryajewellery-9d43d",
  storageBucket: "srisuryajewellery-9d43d.firebasestorage.app",
  messagingSenderId: "106607498798",
  appId: "1:106607498798:web:aefc5334eb0d85228b71bf",
  measurementId: "G-R8G8CMHPH0"
};

const app = initializeApp(firebaseConfig);
export const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;
export const db = getFirestore(app);
export const auth = getAuth(app);
