import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail,
  User
} from "firebase/auth"
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore"
import { auth, db } from "./firebase-config"

export interface UserData {
  firstName: string
  lastName: string
  email: string
  role: "admin" | "teacher" | "monitor" | "delegate"
  department?: string
  school?: string
  employeeId?: string
  matriculeNumber?: string
  class?: string
  phone?: string
  address?: string
  dateOfBirth?: string
}

export interface AuthResult {
  success: boolean
  user?: any
  error?: string
}

export const createUser = async (userData: UserData, password: string): Promise<AuthResult> => {
  try {
    // Create Firebase Auth user
    const userCredential = await createUserWithEmailAndPassword(auth, userData.email, password)
    const user = userCredential.user

    // Determine approval status
    const isApproved = userData.role === "admin" || userData.email === process.env.NEXT_PUBLIC_ADMIN_EMAIL
    
    // Create user document in Firestore
    const userDoc = {
      uid: user.uid,
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: userData.email,
      role: userData.role,
      department: userData.department || "",
      school: userData.school || "",
      employeeId: userData.employeeId || "",
      matriculeNumber: userData.matriculeNumber || "",
      class: userData.class || "",
      phone: userData.phone || "",
      address: userData.address || "",
      dateOfBirth: userData.dateOfBirth || "",
      isApproved,
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }

    await setDoc(doc(db, "users", user.uid), userDoc)

    return {
      success: true,
      user: { ...userDoc, id: user.uid }
    }
  } catch (error: any) {
    let errorMessage = "Failed to create account"
    
    if (error.code === "auth/email-already-in-use") {
      errorMessage = "An account with this email already exists"
    } else if (error.code === "auth/weak-password") {
      errorMessage = "Password should be at least 6 characters"
    } else if (error.code === "auth/invalid-email") {
      errorMessage = "Invalid email address"
    }

    return {
      success: false,
      error: errorMessage
    }
  }
}

export const signInUser = async (email: string, password: string): Promise<AuthResult> => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password)
    const user = userCredential.user

    // Get user data from Firestore
    const userDoc = await getDoc(doc(db, "users", user.uid))
    
    if (!userDoc.exists()) {
      return {
        success: false,
        error: "User profile not found"
      }
    }

    const userData = userDoc.data()

    // Check if user is approved
    if (!userData.isApproved) {
      await signOut(auth)
      return {
        success: false,
        error: "Your account is pending approval. Please contact an administrator."
      }
    }

    // Check if user is active
    if (!userData.isActive) {
      await signOut(auth)
      return {
        success: false,
        error: "Your account has been deactivated. Please contact an administrator."
      }
    }

    return {
      success: true,
      user: { ...userData, id: user.uid }
    }
  } catch (error: any) {
    let errorMessage = "Failed to sign in"
    
    if (error.code === "auth/user-not-found") {
      errorMessage = "No account found with this email"
    } else if (error.code === "auth/wrong-password") {
      errorMessage = "Incorrect password"
    } else if (error.code === "auth/invalid-email") {
      errorMessage = "Invalid email address"
    } else if (error.code === "auth/too-many-requests") {
      errorMessage = "Too many failed attempts. Please try again later."
    }

    return {
      success: false,
      error: errorMessage
    }
  }
}

export const signOutUser = async (): Promise<AuthResult> => {
  try {
    await signOut(auth)
    return { success: true }
  } catch (error) {
    return {
      success: false,
      error: "Failed to sign out"
    }
  }
}

export const resetPassword = async (email: string): Promise<AuthResult> => {
  try {
    await sendPasswordResetEmail(auth, email)
    return { success: true }
  } catch (error: any) {
    let errorMessage = "Failed to send reset email"
    
    if (error.code === "auth/user-not-found") {
      errorMessage = "No account found with this email"
    } else if (error.code === "auth/invalid-email") {
      errorMessage = "Invalid email address"
    }

    return {
      success: false,
      error: errorMessage
    }
  }
}

export const getCurrentUser = (): User | null => {
  return auth.currentUser
}
