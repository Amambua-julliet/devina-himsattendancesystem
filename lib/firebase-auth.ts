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
  collection,
  addDoc,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  deleteDoc,
} from "firebase/firestore"

import { auth, db } from "./firebase-config"
import type { UserProfile } from "@/types/user"
import { sendOTPEmail } from "./email-service"

type UserRole = "student" | "teacher" | "monitor" | "admin" | "attendance_monitor" | "class_delegate"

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

// Generate OTP
function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

// Send OTP via email (using Firebase Functions or external service)
export async function sendOTP(email: string): Promise<string> {
  try {
    const otp = generateOTP()
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

    // Store OTP in Firestore
    await addDoc(collection(db, "otps"), {
      email,
      otp,
      expiresAt: Timestamp.fromDate(expiresAt),
      used: false,
      createdAt: serverTimestamp(),
    })

    // Send OTP via email using API route
    try {
      console.log('Attempting to send OTP email to:', email)

      const response = await fetch('/api/send-otp-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, otp }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to send email')
      }

      const result = await response.json()
      console.log(`OTP sent successfully to ${email}`)
    } catch (emailError: any) {
      console.error('Failed to send OTP email:', emailError)
      // For demo purposes, still log the OTP if email fails
      console.log(`OTP for ${email}: ${otp} (Email failed, check console)`)
      throw new Error(`Failed to send verification email: ${emailError.message}`)
    }

    return otp
  } catch (error: any) {
    console.error("Error sending OTP:", error)
    throw new Error("Failed to send verification code")
  }
}

// Verify OTP
export async function verifyOTP(email: string, otp: string): Promise<boolean> {
  try {
    const now = new Date()
    const q = query(
      collection(db, "otps"),
      where("email", "==", email),
      where("otp", "==", otp),
      where("used", "==", false),
      orderBy("createdAt", "desc"),
      limit(1)
    )

    const snapshot = await getDocs(q)

    if (snapshot.empty) {
      throw new Error("Invalid verification code")
    }

    const otpDoc = snapshot.docs[0]
    const otpData = otpDoc.data()

    if (otpData.expiresAt.toDate() < now) {
      throw new Error("Verification code has expired")
    }

    // Mark OTP as used
    await setDoc(otpDoc.ref, { used: true }, { merge: true })

    return true
  } catch (error: any) {
    console.error("Error verifying OTP:", error)
    throw error
  }
}

// Resend OTP
export async function resendOTP(email: string): Promise<string> {
  try {
    // Clean up expired OTPs first
    const now = new Date()
    const expiredOtpsQuery = query(
      collection(db, "otps"),
      where("expiresAt", "<", Timestamp.fromDate(now))
    )
    const expiredSnapshot = await getDocs(expiredOtpsQuery)
    expiredSnapshot.docs.forEach(doc => deleteDoc(doc.ref))

    // Send new OTP
    return await sendOTP(email)
  } catch (error: any) {
    console.error("Error resending OTP:", error)
    throw error
  }
}

// Enhanced login with OTP
export async function loginUserWithOTP(email: string, password: string): Promise<{ user: UserProfile; requiresOTP: boolean }> {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password)
    const user = userCredential.user

    if (user) {
      const userProfile = await getUserProfile(user.uid)
      if (!userProfile) throw new Error("User profile not found.")

      // Send OTP for 2FA
      await sendOTP(email)

      return {
        user: userProfile,
        requiresOTP: true
      }
    }

    throw new Error("Login failed.")
  } catch (error: any) {
    console.error("Error logging in:", error)
    throw error
  }
}

// Listen for auth state changes
export function onAuthChange(callback: (user: FirebaseAuthUser | null) => void) {
  return onAuthStateChanged(auth, callback)
}
