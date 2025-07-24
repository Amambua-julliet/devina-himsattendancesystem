import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  updateProfile,
  type User as FirebaseAuthUser,
} from "firebase/auth"

import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore"

import { auth, db } from "./firebase-config"
import type { UserProfile, UserRole } from "@/types/user"

// Helper to generate a matricule number
function generateMatriculeNumber(role: UserRole): string {
  const prefix = role === "teacher" ? "T" : "S"
  const date = new Date()
  const year = date.getFullYear().toString()
  const month = (date.getMonth() + 1).toString().padStart(2, "0")
  const day = date.getDate().toString().padStart(2, "0")
  const randomSuffix = Math.floor(1000 + Math.random() * 9000).toString()
  return `${prefix}-${year}${month}${day}-${randomSuffix}`
}

// Register a new user
export async function registerUser(
  email: string,
  password: string,
  displayName: string,
  role: UserRole = "student",
): Promise<UserProfile> {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password)
    const user = userCredential.user

    if (user) {
      await updateProfile(user, { displayName })

      let matriculeNumber: string | undefined
      if (role === "student" || role === "teacher") {
        matriculeNumber = generateMatriculeNumber(role)
      }

      const userProfileData = {
        uid: user.uid,
        email: user.email!,
        displayName: displayName,
        photoURL: user.photoURL,
        role: role,
        ...(matriculeNumber && { matriculeNumber }),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }

      await setDoc(doc(db, "users", user.uid), userProfileData)

      // Return temporary local object with JS Date
      return {
        ...userProfileData,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as UserProfile
    }

    throw new Error("User creation failed.")
  } catch (error: any) {
    console.error("Error registering user:", error)
    throw error
  }
}

// Log in a user
export async function loginUser(email: string, password: string): Promise<UserProfile> {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password)
    const user = userCredential.user

    if (user) {
      const userProfile = await getUserProfile(user.uid)
      if (!userProfile) throw new Error("User profile not found.")
      return userProfile
    }

    throw new Error("Login failed.")
  } catch (error: any) {
    console.error("Error logging in:", error)
    throw error
  }
}

// Log out a user
export async function logoutUser(): Promise<void> {
  try {
    await signOut(auth)
  } catch (error: any) {
    console.error("Error logging out:", error)
    throw error
  }
}

// Get current authenticated user profile
export async function getCurrentUserProfile(): Promise<UserProfile | null> {
  return new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const profile = await getUserProfile(user.uid)
        unsubscribe()
        resolve(profile)
      } else {
        unsubscribe()
        resolve(null)
      }
    })
  })
}

// Get user profile from Firestore
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const docRef = doc(db, "users", uid)
    const docSnap = await getDoc(docRef)

    if (docSnap.exists()) {
      const data = docSnap.data()

      return {
        ...data,
        createdAt: (data.createdAt as Timestamp).toDate(),
        updatedAt: (data.updatedAt as Timestamp).toDate(),
      } as UserProfile
    }

    return null
  } catch (error) {
    console.error("Error fetching user profile:", error)
    return null
  }
}

// Send password reset email
export async function resetPassword(email: string): Promise<void> {
  try {
    await sendPasswordResetEmail(auth, email)
  } catch (error: any) {
    console.error("Error sending password reset email:", error)
    throw error
  }
}

// Listen for auth state changes
export function onAuthChange(callback: (user: FirebaseAuthUser | null) => void) {
  return onAuthStateChanged(auth, callback)
}
