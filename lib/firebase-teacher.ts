import {
  collection,
  query,
  where,
  getDocs,
  doc,
  updateDoc,
  type Timestamp,
  arrayUnion,
  arrayRemove,
} from "firebase/firestore"
import { db } from "./firebase-config"
import type { Course, AttendanceRecord, UserProfile } from "@/types/user"
import { formatTimestampToDate } from "./firebase-firestore"
import { addAttendanceRecord } from "./firebase-firestore"

// Get courses taught by a specific teacher
export async function getTeacherCourses(teacherId: string): Promise<Course[]> {
  const q = query(collection(db, "courses"), where("teacherId", "==", teacherId))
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

// Get students enrolled in a specific course
export async function getStudentsInCourse(courseId: string): Promise<UserProfile[]> {
  const courseDoc = await getDocs(query(collection(db, "courses"), where("__name__", "==", courseId)))
  if (courseDoc.empty) {
    return []
  }
  const courseData = courseDoc.docs[0].data() as Course
  const studentUids = courseData.students || []

  if (studentUids.length === 0) {
    return []
  }

  // Firestore `in` query has a limit of 10
  const studentProfiles: UserProfile[] = []
  const chunkSize = 10
  for (let i = 0; i < studentUids.length; i += chunkSize) {
    const chunk = studentUids.slice(i, i + chunkSize)
    const q = query(collection(db, "users"), where("uid", "in", chunk))
    const querySnapshot = await getDocs(q)
    querySnapshot.docs.forEach((doc) => {
      const data = doc.data() as Omit<UserProfile, "createdAt" | "updatedAt"> & {
        createdAt: Timestamp
        updatedAt: Timestamp
      }
      studentProfiles.push({
        uid: doc.id,
        ...data,
        createdAt: formatTimestampToDate(data.createdAt),
        updatedAt: formatTimestampToDate(data.updatedAt),
      } as UserProfile)
    })
  }

  return studentProfiles
}

// Record attendance for a student in a course
export async function recordStudentAttendance(
  studentId: string,
  courseId: string,
  date: Date,
  status: "present" | "absent" | "late" | "excused",
  recordedBy: string, // Teacher's UID
): Promise<AttendanceRecord> {
  return addAttendanceRecord(studentId, courseId, date, status, recordedBy)
}

// Get attendance records for a specific course
export async function getCourseAttendanceRecords(courseId: string): Promise<AttendanceRecord[]> {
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

// Enroll a student in a course (teacher can do this)
export async function enrollStudentInCourse(courseId: string, studentId: string): Promise<void> {
  const courseRef = doc(db, "courses", courseId)
  await updateDoc(courseRef, {
    students: arrayUnion(studentId),
  })
}

// Remove a student from a course (teacher can do this)
export async function removeStudentFromCourse(courseId: string, studentId: string): Promise<void> {
  const courseRef = doc(db, "courses", courseId)
  await updateDoc(courseRef, {
    students: arrayRemove(studentId),
  })
}
