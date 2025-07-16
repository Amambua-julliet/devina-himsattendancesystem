import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  type User,
} from "firebase/auth"
import { doc, setDoc, getDoc } from "firebase/firestore"
import { auth, db } from "./firebase-config"

export interface UserData {
  email: string
  firstName: string
  lastName: string
  role: "admin" | "teacher" | "monitor" | "delegate"
  school: string
  department: string
  employeeId?: string
  matriculeNumber?: string
  class?: string
  phone?: string
  address?: string
  dateOfBirth?: string
  isApproved: boolean
  isActive: boolean
  createdAt?: Date
  updatedAt?: Date
}

export interface AuthResult {
  success: boolean
  user?: any
  error?: string
}

export const signUp = async (userData: UserData, password: string): Promise<AuthResult> => {
  try {
    // Create user account
    const userCredential = await createUserWithEmailAndPassword(auth, userData.email, password)
    const user = userCredential.user

    // Save user data to Firestore
    const userDocData = {
      ...userData,
      uid: user.uid,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    await setDoc(doc(db, "users", user.uid), userDocData)

    return {
      success: true,
      user: {
        uid: user.uid,
        email: user.email,
        ...userData,
      },
    }
  } catch (error: any) {
    console.error("Sign up error:", error)
    return {
      success: false,
      error: error.message || "Failed to create account",
    }
  }
}

export const signIn = async (email: string, password: string): Promise<AuthResult> => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password)
    const user = userCredential.user

    // Get user data from Firestore
    const userDoc = await getDoc(doc(db, "users", user.uid))

    if (!userDoc.exists()) {
      return {
        success: false,
        error: "User data not found",
      }
    }

    const userData = userDoc.data()

    // Check if user is approved and active
    if (!userData.isApproved) {
      return {
        success: false,
        error: "Your account is pending approval. Please contact an administrator.",
      }
    }

    if (!userData.isActive) {
      return {
        success: false,
        error: "Your account has been deactivated. Please contact an administrator.",
      }
    }

    return {
      success: true,
      user: {
        uid: user.uid,
        email: user.email,
        ...userData,
      },
    }
  } catch (error: any) {
    console.error("Sign in error:", error)
    let errorMessage = "Failed to sign in"

    if (error.code === "auth/user-not-found") {
      errorMessage = "No account found with this email address"
    } else if (error.code === "auth/wrong-password") {
      errorMessage = "Incorrect password"
    } else if (error.code === "auth/invalid-email") {
      errorMessage = "Invalid email address"
    } else if (error.code === "auth/too-many-requests") {
      errorMessage = "Too many failed attempts. Please try again later."
    }

    return {
      success: false,
      error: errorMessage,
    }
  }
}

export const signOut = async (): Promise<AuthResult> => {
  try {
    await firebaseSignOut(auth)
    return { success: true }
  } catch (error: any) {
    console.error("Sign out error:", error)
    return {
      success: false,
      error: error.message || "Failed to sign out",
    }
  }
}

export const resetPassword = async (email: string): Promise<AuthResult> => {
  try {
    await sendPasswordResetEmail(auth, email)
    return { success: true }
  } catch (error: any) {
    console.error("Password reset error:", error)
    let errorMessage = "Failed to send password reset email"

    if (error.code === "auth/user-not-found") {
      errorMessage = "No account found with this email address"
    } else if (error.code === "auth/invalid-email") {
      errorMessage = "Invalid email address"
    }

    return {
      success: false,
      error: errorMessage,
    }
  }
}

export const getCurrentUser = (): User | null => {
  return auth.currentUser
}
