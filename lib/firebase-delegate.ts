import { collection, query, where, getDocs, type Timestamp } from "firebase/firestore"
import { db } from "./firebase-config"
import type { Course, AttendanceRecord, UserProfile } from "@/types/user"
import { formatTimestampToDate, addAttendanceRecord } from "./firebase-firestore"

// Get courses where the delegate is enrolled as a student
export async function getDelegateCourses(studentId: string): Promise<Course[]> {
  const q = query(collection(db, "courses"), where("students", "array-contains", studentId))
  const querySnapshot = await getDocs(q)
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

// Get students in the same course as the delegate
export async function getPeersInCourse(courseId: string, delegateId: string): Promise<UserProfile[]> {
  const courseDoc = await getDocs(query(collection(db, "courses"), where("__name__", "==", courseId)))
  if (courseDoc.empty) {
    return []
  }
  const courseData = courseDoc.docs[0].data() as Course
  const studentUids = courseData.students || []

  if (studentUids.length === 0) {
    return []
  }

  // Filter out the delegate themselves
  const peerUids = studentUids.filter((uid) => uid !== delegateId)

  if (peerUids.length === 0) {
    return []
  }

  // Firestore `in` query has a limit of 10
  const peerProfiles: UserProfile[] = []
  const chunkSize = 10
  for (let i = 0; i < peerUids.length; i += chunkSize) {
    const chunk = peerUids.slice(i, i + chunkSize)
    const q = query(collection(db, "users"), where("uid", "in", chunk))
    const querySnapshot = await getDocs(q)
    querySnapshot.docs.forEach((doc) => {
      const data = doc.data() as Omit<UserProfile, "createdAt" | "updatedAt"> & {
        createdAt: Timestamp
        updatedAt: Timestamp
      }
      peerProfiles.push({
        uid: doc.id,
        ...data,
        createdAt: formatTimestampToDate(data.createdAt),
        updatedAt: formatTimestampToDate(data.updatedAt),
      } as UserProfile)
    })
  }

  return peerProfiles
}

// Record attendance for a peer in a course (delegate can do this)
export async function recordPeerAttendance(
  studentId: string,
  courseId: string,
  date: Date,
  status: "present" | "absent" | "late" | "excused",
  recordedBy: string, // Delegate's UID
): Promise<AttendanceRecord> {
  return addAttendanceRecord(studentId, courseId, date, status, recordedBy)
}

// Get attendance records for a specific course (delegate can view)
export async function getCourseAttendanceRecordsDelegate(courseId: string): Promise<AttendanceRecord[]> {
  const q = query(collection(db, "attendance"), where("courseId", "==", courseId))
  const querySnapshot = await getDocs(q)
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
