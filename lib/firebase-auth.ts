import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User,
  updateProfile,
} from "firebase/auth"
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore"
import { auth, db } from "./firebase-config"

export interface UserData {
  id: string
  email: string
  firstName: string
  lastName: string
  role: "admin" | "teacher" | "monitor" | "delegate"
  school?: string
  department?: string
  employeeId?: string
  matriculeNumber?: string
  class?: string
  phone?: string
  address?: string
  dateOfBirth?: string
  isApproved: boolean
  isActive: boolean
  createdAt: any
  updatedAt: any
}

export const signUp = async (userData: Omit<UserData, "id" | "createdAt" | "updatedAt">, password: string) => {
  try {
    // Create user with email and password
    const userCredential = await createUserWithEmailAndPassword(auth, userData.email, password)
    const user = userCredential.user

    // Update the user's display name
    await updateProfile(user, {
      displayName: `${userData.firstName} ${userData.lastName}`,
    })

    // Save additional user data to Firestore
    await setDoc(doc(db, "users", user.uid), {
      ...userData,
      id: user.uid,
      isApproved: false, // Requires admin approval
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })

    return { success: true, user }
  } catch (error: any) {
    console.error("Error signing up:", error)
    return { success: false, error: error.message }
  }
}

export const signIn = async (email: string, password: string) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password)
    const user = userCredential.user

    // Get user data from Firestore
    const userDoc = await getDoc(doc(db, "users", user.uid))

    if (!userDoc.exists()) {
      await signOut(auth)
      return { success: false, error: "User data not found" }
    }

    const userData = userDoc.data() as UserData

    // Check if user is approved and active
    if (!userData.isApproved) {
      await signOut(auth)
      return { success: false, error: "Your account is pending approval. Please contact an administrator." }
    }

    if (!userData.isActive) {
      await signOut(auth)
      return { success: false, error: "Your account has been deactivated. Please contact an administrator." }
    }

    return { success: true, user: userData }
  } catch (error: any) {
    console.error("Error signing in:", error)
    return { success: false, error: error.message }
  }
}

export const signOutUser = async () => {
  try {
    await signOut(auth)
    return { success: true }
  } catch (error: any) {
    console.error("Error signing out:", error)
    return { success: false, error: error.message }
  }
}

export const getCurrentUser = (): Promise<User | null> => {
  return new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe()
      resolve(user)
    })
  })
}

export const getUserData = async (userId: string): Promise<UserData | null> => {
  try {
    const userDoc = await getDoc(doc(db, "users", userId))
    if (userDoc.exists()) {
      return userDoc.data() as UserData
    }
    return null
  } catch (error) {
    console.error("Error getting user data:", error)
    return null
  }
}
