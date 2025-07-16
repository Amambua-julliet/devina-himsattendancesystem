// lib/firebase-delegate.ts
import { collection, query, where, getDocs, doc, getDoc } from "firebase/firestore"
import { db } from "./firebase-config"
import type { Class, AttendanceRecord, UserProfile } from "@/types/user"
import { convertTimestamps } from "./firebase-firestore" // Import the helper

// Get the class represented by the delegate
export async function getDelegateClass(classId: string): Promise<{ success: boolean; data?: Class; error?: string }> {
  try {
    const docRef = doc(db, "classes", classId)
    const docSnap = await getDoc(docRef)
    if (docSnap.exists()) {
      return { success: true, data: { id: docSnap.id, ...convertTimestamps(docSnap.data()) } as Class }
    } else {
      return { success: false, error: "Class not found for delegate." }
    }
  } catch (error: any) {
    console.error("Error fetching delegate's class:", error)
    return { success: false, error: error.message }
  }
}

// Get students in the delegate's class
export async function getStudentsInDelegateClass(
  classId: string,
): Promise<{ success: boolean; data?: UserProfile[]; error?: string }> {
  try {
    const classDocRef = doc(db, "classes", classId)
    const classDocSnap = await getDoc(classDocRef)

    if (!classDocSnap.exists()) {
      return { success: false, error: "Class not found." }
    }

    const classData = convertTimestamps(classDocSnap.data()) as Class
    if (!classData.students || classData.students.length === 0) {
      return { success: true, data: [] }
    }

    const q = query(collection(db, "users"), where("uid", "in", classData.students))
    const querySnapshot = await getDocs(q)
    const students = querySnapshot.docs.map((doc) => ({ id: doc.id, ...convertTimestamps(doc.data()) }) as UserProfile)
    return { success: true, data: students }
  } catch (error: any) {
    console.error("Error fetching students in delegate's class:", error)
    return { success: false, error: error.message }
  }
}

// Get attendance records for the delegate's class on a specific date
export async function getDelegateClassAttendanceOnDate(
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
    console.error("Error fetching delegate class attendance on date:", error)
    return { success: false, error: error.message }
  }
}
