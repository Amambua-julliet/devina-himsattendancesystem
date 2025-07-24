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

// Get courses taught by a specific teacher with enhanced error handling
export async function getTeacherCourses(teacherId: string): Promise<Course[]> {
  try {
    if (!teacherId) throw new Error("Teacher ID is required")
    
    const q = query(collection(db, "courses"), where("teacherId", "==", teacherId))
    const querySnapshot = await getDocs(q)
    
    if (querySnapshot.empty) return []

    return querySnapshot.docs.map((doc) => {
      const data = doc.data()
      return {
        id: doc.id,
        name: data.name || "Unnamed Course",
        departmentId: data.departmentId || "",
        teacherId: data.teacherId,
        students: data.students || [],
        semester: data.semester || "First Semester",
        createdAt: data.createdAt ? formatTimestampToDate(data.createdAt) : new Date(),
        updatedAt: data.updatedAt ? formatTimestampToDate(data.updatedAt) : new Date(),
      } as Course
    })
  } catch (error) {
    console.error("Error fetching teacher courses:", error)
    throw new Error("Failed to fetch courses. Please try again later.")
  }
}

// Get students enrolled in a specific course with batching and error handling
export async function getStudentsInCourse(courseId: string): Promise<UserProfile[]> {
  try {
    if (!courseId) throw new Error("Course ID is required")

    // Get course document
    const courseQuery = query(collection(db, "courses"), where("__name__", "==", courseId))
    const courseSnapshot = await getDocs(courseQuery)
    
    if (courseSnapshot.empty) {
      throw new Error("Course not found")
    }

    const courseData = courseSnapshot.docs[0].data()
    const studentUids = courseData.students || []

    if (studentUids.length === 0) return []

    // Process students in batches of 10 (Firestore limit for 'in' queries)
    const batchSize = 10
    const studentProfiles: UserProfile[] = []

    for (let i = 0; i < studentUids.length; i += batchSize) {
      const batch = studentUids.slice(i, i + batchSize)
      const studentsQuery = query(collection(db, "users"), where("uid", "in", batch))
      const studentsSnapshot = await getDocs(studentsQuery)

      studentsSnapshot.docs.forEach((doc) => {
        const data = doc.data()
        studentProfiles.push({
          uid: doc.id,
          email: data.email || "",
          displayName: data.displayName || "Unknown",
          photoURL: data.photoURL || null,
          role: data.role || "student",
          schoolId: data.schoolId || "",
          departmentId: data.departmentId || "",
          courseIds: data.courseIds || [],
          createdAt: data.createdAt ? formatTimestampToDate(data.createdAt) : new Date(),
          updatedAt: data.updatedAt ? formatTimestampToDate(data.updatedAt) : new Date(),
        } as UserProfile)
      })
    }

    return studentProfiles
  } catch (error) {
    console.error("Error fetching course students:", error)
    throw new Error("Failed to fetch students. Please try again later.")
  }
}

// Record attendance with validation and error handling
export async function recordStudentAttendance(
  studentId: string,
  courseId: string,
  date: Date,
  status: "present" | "absent" | "late" | "excused",
  recordedBy: string,
): Promise<AttendanceRecord> {
  try {
    if (!studentId || !courseId || !recordedBy) {
      throw new Error("Missing required parameters")
    }

    if (!date || !(date instanceof Date)) {
      throw new Error("Invalid date provided")
    }

    if (!["present", "absent", "late", "excused"].includes(status)) {
      throw new Error("Invalid attendance status")
    }

    return await addAttendanceRecord(studentId, courseId, date, status, recordedBy)
  } catch (error) {
    console.error("Error recording attendance:", error)
    throw new Error("Failed to record attendance. Please try again.")
  }
}

// Get attendance records with improved query and error handling
export async function getCourseAttendanceRecords(courseId: string): Promise<AttendanceRecord[]> {
  try {
    if (!courseId) throw new Error("Course ID is required")

    const q = query(collection(db, "attendance"), where("courseId", "==", courseId))
    const querySnapshot = await getDocs(q)
    
    if (querySnapshot.empty) return []

    return querySnapshot.docs.map((doc) => {
      const data = doc.data()
      return {
        id: doc.id,
        studentId: data.studentId,
        courseId: data.courseId,
        status: data.status || "absent",
        recordedBy: data.recordedBy,
        date: data.date ? formatTimestampToDate(data.date) : new Date(),
        createdAt: data.createdAt ? formatTimestampToDate(data.createdAt) : new Date(),
        updatedAt: data.updatedAt ? formatTimestampToDate(data.updatedAt) : new Date(),
      } as AttendanceRecord
    })
  } catch (error) {
    console.error("Error fetching attendance records:", error)
    throw new Error("Failed to fetch attendance records. Please try again later.")
  }
}

// Enroll student with validation
export async function enrollStudentInCourse(courseId: string, studentId: string): Promise<void> {
  try {
    if (!courseId || !studentId) {
      throw new Error("Course ID and Student ID are required")
    }

    const courseRef = doc(db, "courses", courseId)
    await updateDoc(courseRef, {
      students: arrayUnion(studentId),
      updatedAt: new Date(),
    })
  } catch (error) {
    console.error("Error enrolling student:", error)
    throw new Error("Failed to enroll student. Please try again.")
  }
}

// Remove student with validation
export async function removeStudentFromCourse(courseId: string, studentId: string): Promise<void> {
  try {
    if (!courseId || !studentId) {
      throw new Error("Course ID and Student ID are required")
    }

    const courseRef = doc(db, "courses", courseId)
    await updateDoc(courseRef, {
      students: arrayRemove(studentId),
      updatedAt: new Date(),
    })
  } catch (error) {
    console.error("Error removing student:", error)
    throw new Error("Failed to remove student. Please try again.")
  }
}