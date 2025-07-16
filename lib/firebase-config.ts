import { initializeApp } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getFirestore } from "firebase/firestore"
import { getStorage } from "firebase/storage"

const firebaseConfig = {
  apiKey: "AIzaSyCD5gdYKhWWGAMYsiF06MVxRULEC2Z2hNE",
  authDomain: "attendance-hub-69abc.firebaseapp.com",
  projectId: "attendance-hub-69abc",
  storageBucket: "attendance-hub-69abc.firebasestorage.app",
  messagingSenderId: "426846410572",
  appId: "1:426846410572:web:af468658c986128fac21e9",
  measurementId: "G-794QZL9DK9"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig)

// Initialize Firebase services
export const auth = getAuth(app)
export const db = getFirestore(app)
export const storage = getStorage(app)

export default app
