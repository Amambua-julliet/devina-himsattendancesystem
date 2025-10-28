// lib/firebase-config.ts
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, Timestamp, documentId } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCD5gdYKhWWGAMYsiF06MVxRULEC2Z2hNE",
  authDomain: "attendance-hub-69abc.firebaseapp.com",
  projectId: "attendance-hub-69abc",
  storageBucket: "attendance-hub-69abc.firebasestorage.app",
  messagingSenderId: "426846410572",
  appId: "1:426846410572:web:af468658c986128fac21e9",
  measurementId: "G-794QZL9DK9"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { auth, db, storage, Timestamp, documentId };
