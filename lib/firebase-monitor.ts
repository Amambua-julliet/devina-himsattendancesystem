import { collection, getDocs, type Timestamp } from "firebase/firestore"
import { db } from "./firebase-config"
import type { AttendanceRecord, Course, UserProfile } from "@/types/user"
import { formatTimestampToDate } from "./firebase-firestore"

// Get all attendance records (for attendance monitor)
export async function getAllAttendanceRecords(): Promise<AttendanceRecord[]> {
  const attendanceCol = collection(db, "attendance")
  const querySnapshot = await getDocs(attendanceCol)
  const records = querySnapshot.docs.map((doc) => {
    const data = doc.data() as Omit<AttendanceRecord, "createdAt" | "updatedAt" | "date"> & {
      createdAt: Timestamp
      updatedAt: Timestamp
      date: Timestamp
    }
    return {
      id: doc.id,
      ...data,
      date: formatTimestampToDate(data.date),
      createdAt: formatTimestampToDate(data.createdAt),
      updatedAt: formatTimestampToDate(data.updatedAt),
    } as AttendanceRecord
  })
  return records
}

// Get all courses
export async function getAllCoursesMonitor(): Promise<Course[]> {
  const coursesCol = collection(db, "courses")
  const querySnapshot = await getDocs(coursesCol)
  const courses = querySnapshot.docs.map((doc) => {
    const data = doc.data() as Omit<Course, "createdAt" | "updatedAt"> & {
      createdAt: Timestamp
      updatedAt: Timestamp
    }
    return {
      id: doc.id,
      ...data,
      createdAt: formatTimestampToDate(data.createdAt),
      updatedAt: formatTimestampToDate(data.updatedAt),
    } as Course
  })
  return courses
}

// Get all users (students, teachers, etc.)
export async function getAllUsersMonitor(): Promise<UserProfile[]> {
  const usersCol = collection(db, "users")
  const querySnapshot = await getDocs(usersCol)
  const users = querySnapshot.docs.map((doc) => {
    const data = doc.data() as Omit<UserProfile, "createdAt" | "updatedAt"> & {
      createdAt: Timestamp
      updatedAt: Timestamp
    }
    return {
      uid: doc.id,
      ...data,
      createdAt: formatTimestampToDate(data.createdAt),
      updatedAt: formatTimestampToDate(data.updatedAt),
    } as UserProfile
  })
  return users
}
