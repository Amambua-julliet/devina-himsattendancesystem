import { db } from "./firebase-config"
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  updateDoc,
  addDoc,
  deleteDoc,
  serverTimestamp,
  Timestamp,
  arrayUnion,
  arrayRemove,
  getDoc,
} from "firebase/firestore"
import type { Course, Class, AttendanceRecord, UserProfile } from "@/types/user"
import type { AdminResult } from "@/types/admin"
import { convertTimestamps } from "./firebase-firestore" // Import the helper

interface TeacherResult<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

// --- Course Management (Teacher) ---
export const getTeacherCourses = async (teacherId: string): Promise<AdminResult<Course[]>> => {
  try {
    const q = query(collection(db, "courses"), where("teacherId", "==", teacherId))
    const querySnapshot = await getDocs(q)
    const courses = querySnapshot.docs.map((doc) => ({ id: doc.id, ...convertTimestamps(doc.data()) })) as Course[]
    return { success: true, data: courses }
  } catch (error: any) {
    console.error("Error getting teacher courses:", error)
    return { success: false, error: error.message }
  }
}

export const addCourseByTeacher = async (
  courseData: Omit<Course, "id" | "createdAt" | "updatedAt">,
): Promise<TeacherResult<Course>> => {
  try {
    const docRef = await addDoc(collection(db, "courses"), {
      ...courseData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    return { success: true, data: { id: docRef.id, ...courseData, createdAt: new Date(), updatedAt: new Date() } }
  } catch (error: any) {
    console.error("Error adding course by teacher:", error)
    return { success: false, error: error.message }
  }
}

export const updateCourseByTeacher = async (id: string, data: Partial<Course>): Promise<TeacherResult<Course>> => {
  try {
    const docRef = doc(db, "courses", id)
    await updateDoc(docRef, { ...data, updatedAt: serverTimestamp() })
    return { success: true, message: "Course updated successfully" }
  } catch (error: any) {
    console.error("Error updating course by teacher:", error)
    return { success: false, error: error.message }
  }
}

export const deleteCourseByTeacher = async (id: string): Promise<TeacherResult<null>> => {
  try {
    await deleteDoc(doc(db, "courses", id))
    return { success: true, message: "Course deleted successfully" }
  } catch (error: any) {
    console.error("Error deleting course by teacher:", error)
    return { success: false, error: error.message }
  }
}

// --- Attendance Session Management (Teacher) ---
export const createAttendanceSession = async (
  sessionData: Omit<AttendanceRecord, "id" | "createdAt" | "updatedAt">,
): Promise<TeacherResult<AttendanceRecord>> => {
  try {
    const docRef = await addDoc(collection(db, "attendanceRecords"), {
      ...sessionData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    return { success: true, data: { id: docRef.id, ...sessionData, createdAt: new Date(), updatedAt: new Date() } }
  } catch (error: any) {
    console.error("Error creating attendance session:", error)
    return { success: false, error: error.message }
  }
}

export const getCourseStudents = async (courseId: string): Promise<TeacherResult<UserProfile[]>> => {
  try {
    const q = query(collection(db, "users"), where("role", "==", "student"), where("class", "==", courseId))
    const querySnapshot = await getDocs(q)
    const students: UserProfile[] = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as Omit<UserProfile, "id">),
    }))
    return { success: true, data: students }
  } catch (error: any) {
    console.error("Error getting course students:", error)
    return { success: false, error: error.message }
  }
}

export const markAttendance = async (
  courseId: string,
  studentId: string,
  status: "present" | "absent" | "late",
): Promise<AdminResult<void>> => {
  try {
    await addDoc(collection(db, "attendance"), {
      courseId,
      studentId,
      status,
      timestamp: Timestamp.now(),
    })
    return { success: true }
  } catch (error: any) {
    console.error("Error marking attendance:", error)
    return { success: false, error: error.message }
  }
}

export const getAttendanceRecordsForSession = async (sessionId: string): Promise<TeacherResult<AttendanceRecord[]>> => {
  try {
    const q = query(collection(db, "attendanceRecords"), where("sessionId", "==", sessionId))
    const querySnapshot = await getDocs(q)
    const records: AttendanceRecord[] = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as Omit<AttendanceRecord, "id">),
    }))
    return { success: true, data: records }
  } catch (error: any) {
    console.error("Error getting attendance records for session:", error)
    return { success: false, error: error.message }
  }
}

// --- Class Management (Teacher) ---
export const getCourseClasses = async (
  courseId: string,
): Promise<{ success: boolean; data?: Class[]; error?: string }> => {
  try {
    const q = query(collection(db, "classes"), where("courseId", "==", courseId))
    const querySnapshot = await getDocs(q)
    const classes = querySnapshot.docs.map((doc) => ({ id: doc.id, ...convertTimestamps(doc.data()) })) as Class[]
    return { success: true, data: classes }
  } catch (error: any) {
    console.error("Error fetching course classes:", error)
    return { success: false, error: error.message }
  }
}

export const getStudentsInClass = async (
  classId: string,
): Promise<{ success: boolean; data?: UserProfile[]; error?: string }> => {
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
    const students = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...convertTimestamps(doc.data()),
    })) as UserProfile[]
    return { success: true, data: students }
  } catch (error: any) {
    console.error("Error fetching students in class:", error)
    return { success: false, error: error.message }
  }
}

export const recordBulkAttendance = async (
  classId: string,
  date: Date,
  attendanceData: { studentId: string; status: "present" | "absent" | "late" | "excused" }[],
  recordedBy: string,
): Promise<{ success: boolean; error?: string }> => {
  try {
    const batch = db.batch()
    const attendanceCollectionRef = collection(db, "attendanceRecords")

    for (const record of attendanceData) {
      const newRecord: Omit<AttendanceRecord, "id"> = {
        classId,
        studentId: record.studentId,
        date: date, // Store as Date object, Firestore will convert to Timestamp
        status: record.status,
        recordedBy,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }
      const docRef = doc(attendanceCollectionRef) // Create a new doc ref with auto-generated ID
      batch.set(docRef, newRecord)
    }

    await batch.commit()
    return { success: true }
  } catch (error: any) {
    console.error("Error recording bulk attendance:", error)
    return { success: false, error: error.message }
  }
}

export const updateAttendanceStatus = async (
  recordId: string,
  newStatus: "present" | "absent" | "late" | "excused",
): Promise<{ success: boolean; error?: string }> => {
  try {
    const recordRef = doc(db, "attendanceRecords", recordId)
    await updateDoc(recordRef, {
      status: newStatus,
      updatedAt: serverTimestamp(),
    })
    return { success: true }
  } catch (error: any) {
    console.error("Error updating attendance status:", error)
    return { success: false, error: error.message }
  }
}

export const addStudentToClass = async (
  classId: string,
  studentUid: string,
): Promise<{ success: boolean; error?: string }> => {
  try {
    const classRef = doc(db, "classes", classId)
    await updateDoc(classRef, {
      students: arrayUnion(studentUid),
      updatedAt: serverTimestamp(),
    })
    return { success: true }
  } catch (error: any) {
    console.error("Error adding student to class:", error)
    return { success: false, error: error.message }
  }
}

export const removeStudentFromClass = async (
  classId: string,
  studentUid: string,
): Promise<{ success: boolean; error?: string }> => {
  try {
    const classRef = doc(db, "classes", classId)
    await updateDoc(classRef, {
      students: arrayRemove(studentUid),
      updatedAt: serverTimestamp(),
    })
    return { success: true }
  } catch (error: any) {
    console.error("Error removing student from class:", error)
    return { success: false, error: error.message }
  }
}
