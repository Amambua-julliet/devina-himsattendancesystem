import * as admin from "firebase-admin"
import type { UserProfile } from "@/types/user"
import { formatTimestampToDate } from "./firebase-firestore"

// Initialize Firebase Admin SDK
if (!admin.apps.length) {
  try {
    const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
    if (!serviceAccountKey) {
      throw new Error("FIREBASE_SERVICE_ACCOUNT_KEY is not set.")
    }
    const serviceAccount = JSON.parse(serviceAccountKey)

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL, // Optional, if using Realtime Database
    })
  } catch (error) {
    console.error("Firebase Admin initialization error", error)
    // It's important to handle this error gracefully in a production environment.
    // For development, you might want to throw to make it obvious.
    throw new Error("Failed to initialize Firebase Admin SDK.")
  }
}

const adminAuth = admin.auth()
const adminDb = admin.firestore()

// Get user by UID using Admin SDK
export async function getAdminUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const userRecord = await adminAuth.getUser(uid)
    const userDoc = await adminDb.collection("users").doc(uid).get()

    if (userDoc.exists) {
      const data = userDoc.data() as Omit<UserProfile, "createdAt" | "updatedAt"> & {
        createdAt: admin.firestore.Timestamp
        updatedAt: admin.firestore.Timestamp
      }
      return {
        uid: userRecord.uid,
        email: userRecord.email!,
        displayName: userRecord.displayName || null,
        photoURL: userRecord.photoURL || null,
        role: data.role,
        schoolId: data.schoolId,
        departmentId: data.departmentId,
        courseIds: data.courseIds,
        createdAt: formatTimestampToDate(data.createdAt),
        updatedAt: formatTimestampToDate(data.updatedAt),
      } as UserProfile
    }
    return null
  } catch (error) {
    console.error("Error fetching admin user profile:", error)
    return null
  }
}

// Update user role using Admin SDK
export async function updateAdminUserRole(uid: string, role: UserProfile["role"]): Promise<void> {
  try {
    await adminDb.collection("users").doc(uid).update({ role, updatedAt: admin.firestore.FieldValue.serverTimestamp() })
  } catch (error) {
    console.error("Error updating user role:", error)
    throw error
  }
}

// Delete user using Admin SDK
export async function deleteAdminUser(uid: string): Promise<void> {
  try {
    await adminAuth.deleteUser(uid)
    await adminDb.collection("users").doc(uid).delete()
  } catch (error) {
    console.error("Error deleting user:", error)
    throw error
  }
}

// List all users (for admin dashboard)
export async function listAllUsers(nextPageToken?: string): Promise<{ users: UserProfile[]; nextPageToken?: string }> {
  try {
    const listUsersResult = await adminAuth.listUsers(1000, nextPageToken) // Max 1000 users per call
    const userProfiles: UserProfile[] = []

    for (const userRecord of listUsersResult.users) {
      const userDoc = await adminDb.collection("users").doc(userRecord.uid).get()
      if (userDoc.exists) {
        const data = userDoc.data() as Omit<UserProfile, "createdAt" | "updatedAt"> & {
          createdAt: admin.firestore.Timestamp
          updatedAt: admin.firestore.Timestamp
        }
        userProfiles.push({
          uid: userRecord.uid,
          email: userRecord.email!,
          displayName: userRecord.displayName || null,
          photoURL: userRecord.photoURL || null,
          role: data.role,
          schoolId: data.schoolId,
          departmentId: data.departmentId,
          courseIds: data.courseIds,
          createdAt: formatTimestampToDate(data.createdAt),
          updatedAt: formatTimestampToDate(data.updatedAt),
        } as UserProfile)
      }
    }

    return {
      users: userProfiles,
      nextPageToken: listUsersResult.pageToken,
    }
  } catch (error) {
    console.error("Error listing users:", error)
    throw error
  }
}

export { adminAuth, adminDb }
