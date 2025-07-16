import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  updateProfile,
  type User as FirebaseAuthUser,
} from "firebase/auth"
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore"
import { auth, db } from "./firebase-config"
import type { UserProfile, UserRole } from "@/types/user"
import { formatTimestampToDate } from "./firebase-firestore"

// Register a new user
export async function registerUser(
  email: string,
  password: string,
  displayName: string,
  role: UserRole = "student", // Default role
): Promise<UserProfile> {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password)
    const user = userCredential.user

    if (user) {
      // Update user profile in Firebase Auth
      await updateProfile(user, { displayName })

      // Create user profile in Firestore
      const userProfile: UserProfile = {
        uid: user.uid,
        email: user.email!,
        displayName: displayName,
        photoURL: user.photoURL,
        role: role,
        createdAt: serverTimestamp() as any, // Firestore Timestamp
        updatedAt: serverTimestamp() as any, // Firestore Timestamp
      }
      await setDoc(doc(db, "users", user.uid), userProfile)

      return {
        ...userProfile,
        createdAt: formatTimestampToDate(userProfile.createdAt as any),
        updatedAt: formatTimestampToDate(userProfile.updatedAt as any),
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
      if (!userProfile) {
        throw new Error("User profile not found.")
      }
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
        unsubscribe() // Unsubscribe after getting the user
        resolve(profile)
      } else {
        unsubscribe() // Unsubscribe if no user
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
      const data = docSnap.data() as Omit<UserProfile, "createdAt" | "updatedAt"> & {
        createdAt: any
        updatedAt: any
      }

      return {
        ...data,
        createdAt: formatTimestampToDate(data.createdAt),
        updatedAt: formatTimestampToDate(data.updatedAt),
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

// Listen for auth state changes (client-side)
export function onAuthChange(callback: (user: FirebaseAuthUser | null) => void) {
  return onAuthStateChanged(auth, callback)
}
