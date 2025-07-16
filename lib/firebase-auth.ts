// lib/firebase-auth.ts
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
} from "firebase/auth"
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore"
import { auth, db } from "./firebase-config"
import type { UserProfile } from "@/types/user"

// Helper to convert Firebase Timestamps to JS Dates
function convertTimestamps(data: any): any {
  if (data === null || typeof data !== "object") {
    return data
  }

  if (data.toDate && typeof data.toDate === "function") {
    return data.toDate()
  }

  if (Array.isArray(data)) {
    return data.map((item) => convertTimestamps(item))
  }

  const newData: { [key: string]: any } = {}
  for (const key in data) {
    if (Object.prototype.hasOwnProperty.call(data, key)) {
      newData[key] = convertTimestamps(data[key])
    }
  }
  return newData
}

export async function registerUser(
  userData: Omit<UserProfile, "uid" | "createdAt" | "updatedAt"> & { password: string },
): Promise<{ success: boolean; error?: string }> {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, userData.email, userData.password)
    const user = userCredential.user

    if (user) {
      const newUserProfile: UserProfile = {
        uid: user.uid,
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        role: userData.role,
        isApproved: false, // All new users require admin approval
        isActive: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        ...(userData.employeeId && { employeeId: userData.employeeId }),
        ...(userData.matriculeNumber && { matriculeNumber: userData.matriculeNumber }),
        ...(userData.school && { school: userData.school }),
        ...(userData.department && { department: userData.department }),
        ...(userData.className && { className: userData.className }),
        ...(userData.phone && { phone: userData.phone }),
        ...(userData.address && { address: userData.address }),
        ...(userData.dateOfBirth && { dateOfBirth: userData.dateOfBirth }),
      }

      await setDoc(doc(db, "users", user.uid), newUserProfile)

      // Send email verification
      await sendEmailVerification(user)

      return { success: true }
    }
    return { success: false, error: "User creation failed." }
  } catch (error: any) {
    console.error("Error registering user:", error)
    return { success: false, error: error.message }
  }
}

export async function loginUser(
  email: string,
  password: string,
): Promise<{ success: boolean; userProfile?: UserProfile; error?: string }> {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password)
    const user = userCredential.user

    if (user) {
      const profileResult = await getUserProfile(user.uid)
      if (profileResult.success && profileResult.userProfile) {
        if (!profileResult.userProfile.isApproved) {
          await signOut(auth) // Log out if not approved
          return { success: false, error: "Your account is pending admin approval." }
        }
        return { success: true, userProfile: profileResult.userProfile }
      } else {
        await signOut(auth) // Log out if profile not found
        return { success: false, error: profileResult.error || "User profile not found." }
      }
    }
    return { success: false, error: "Login failed." }
  } catch (error: any) {
    console.error("Error logging in:", error)
    return { success: false, error: error.message }
  }
}

export async function logoutUser(): Promise<{ success: boolean; error?: string }> {
  try {
    await signOut(auth)
    return { success: true }
  } catch (error: any) {
    console.error("Error logging out:", error)
    return { success: false, error: error.message }
  }
}

export async function getUserProfile(
  uid: string,
): Promise<{ success: boolean; userProfile?: UserProfile; error?: string }> {
  try {
    const userDocRef = doc(db, "users", uid)
    const userDocSnap = await getDoc(userDocRef)

    if (userDocSnap.exists()) {
      const data = userDocSnap.data()
      const convertedData = convertTimestamps(data) // Convert timestamps
      return { success: true, userProfile: convertedData as UserProfile }
    } else {
      return { success: false, error: "User profile not found." }
    }
  } catch (error: any) {
    console.error("Error fetching user profile:", error)
    return { success: false, error: error.message || "Failed to fetch user profile." }
  }
}

export async function sendPasswordReset(email: string): Promise<{ success: boolean; error?: string }> {
  try {
    await sendPasswordResetEmail(auth, email)
    return { success: true }
  } catch (error: any) {
    console.error("Error sending password reset email:", error)
    return { success: false, error: error.message }
  }
}

export { auth, onAuthStateChanged }
