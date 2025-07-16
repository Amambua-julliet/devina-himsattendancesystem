// lib/firebase-monitor.ts
import { collection, query, where, getDocs, doc, getDoc } from "firebase/firestore"
import { db } from "./firebase-config"
import type { AttendanceRecord, Class, UserProfile } from "@/types/user"
import { convertTimestamps } from "./firebase-firestore" // Import the helper

// Get all classes (for monitor to view)
export async function getAllClassesForMonitor(): Promise<{ success: boolean; data?: Class[]; error?: string }> {
  try {
    const q = query(collection(db, "classes"))
    const querySnapshot = await getDocs(q)
    const classes = querySnapshot.docs.map((doc) => ({ id: doc.id, ...convertTimestamps(doc.data()) }) as Class)
    return { success: true, data: classes }
  } catch (error: any) {
    console.error("Error fetching all classes for monitor:", error)
    return { success: false, error: error.message }
  }
}

// Get attendance records for a specific class on a given date
export async function getAttendanceForClassOnDate(
  classId: string,
  date: Date,
): Promise<{ success: boolean; data?: AttendanceRecord[]; error?: string }> {
  try {
    const startOfDay = new Date(date.setHours(0, 0, 0, 0))
    const endOfDay = new Date(date.setHours(23, 59, 59, 999))

    const q = query(
      collection(db, "attendanceRecords"),
      where("classId", "==", classId),
      where("date", ">=", startOfDay),
      where("date", "<=", endOfDay),
    )
    const querySnapshot = await getDocs(q)
    const records = querySnapshot.docs.map(
      (doc) => ({ id: doc.id, ...convertTimestamps(doc.data()) }) as AttendanceRecord,
    )
    return { success: true, data: records }
  } catch (error: any) {
    console.error("Error fetching attendance for class on date:", error)
    return { success: false, error: error.message }
  }
}

// Get student details by UID
export async function getStudentProfile(
  uid: string,
): Promise<{ success: boolean; data?: UserProfile; error?: string }> {
  try {
    const docRef = doc(db, "users", uid)
    const docSnap = await getDoc(docRef)
    if (docSnap.exists()) {
      return { success: true, data: { id: docSnap.id, ...convertTimestamps(docSnap.data()) } as UserProfile }
    } else {
      return { success: false, error: "Student profile not found." }
    }
  } catch (error: any) {
    console.error("Error fetching student profile:", error)
    return { success: false, error: error.message }
  }
}
