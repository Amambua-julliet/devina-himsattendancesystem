import {
  collection,
  doc,
  addDoc,
  updateDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  serverTimestamp,
} from "firebase/firestore"
import { db } from "./firebase-config"

// Monitor Functions
export const getAllActiveCourses = async () => {
  try {
    const q = query(collection(db, "courses"), where("isActive", "==", true), orderBy("name"))
    const querySnapshot = await getDocs(q)
    const courses = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
    return { success: true, courses }
  } catch (error) {
    console.error("Error getting active courses:", error)
    return { success: false, error: "Failed to fetch active courses", courses: [] }
  }
}

export const getActiveAttendanceSessions = async () => {
  try {
    // Get today's date
    const today = new Date().toISOString().split("T")[0]

    // Get all attendance sessions for today
    const q = query(
      collection(db, "attendanceSessions"),
      where("date", "==", today),
      where("isActive", "==", true),
      orderBy("startTime", "desc"),
    )
    const querySnapshot = await getDocs(q)
    const sessions = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    return { success: true, sessions }
  } catch (error) {
    console.error("Error getting active attendance sessions:", error)
    return { success: false, error: "Failed to fetch active sessions", sessions: [] }
  }
}

export const pauseAttendanceSession = async (sessionId: string) => {
  try {
    await updateDoc(doc(db, "attendanceSessions", sessionId), {
      isPaused: true,
      updatedAt: serverTimestamp(),
      pausedBy: "monitor", // Could be the actual monitor ID
      pausedAt: serverTimestamp(),
    })
    return { success: true }
  } catch (error) {
    console.error("Error pausing attendance session:", error)
    return { success: false, error: "Failed to pause attendance session" }
  }
}

export const resumeAttendanceSession = async (sessionId: string) => {
  try {
    await updateDoc(doc(db, "attendanceSessions", sessionId), {
      isPaused: false,
      updatedAt: serverTimestamp(),
      resumedBy: "monitor", // Could be the actual monitor ID
      resumedAt: serverTimestamp(),
    })
    return { success: true }
  } catch (error) {
    console.error("Error resuming attendance session:", error)
    return { success: false, error: "Failed to resume attendance session" }
  }
}

export const overrideAttendance = async (attendanceData: {
  sessionId: string
  courseId: string
  date: string
  students: Array<{
    studentId: string
    status: "present" | "absent" | "late"
    notes?: string
  }>
  overrideReason: string
}) => {
  try {
    const { sessionId, courseId, date, students, overrideReason } = attendanceData

    // Get course details
    const courseDoc = await getDoc(doc(db, "courses", courseId))
    if (!courseDoc.exists()) {
      return { success: false, error: "Course not found" }
    }
    const courseData = courseDoc.data()

    // Create attendance records with override flag
    const attendancePromises = students.map((student) =>
      addDoc(collection(db, "attendance"), {
        courseId,
        courseName: courseData.name,
        courseCode: courseData.code,
        sessionId,
        studentId: student.studentId,
        status: student.status,
        notes: student.notes || "",
        date,
        isOverride: true,
        overrideReason,
        overrideBy: "monitor", // Could be the actual monitor ID
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
    )

    await Promise.all(attendancePromises)

    // Update the session to indicate it was overridden
    await updateDoc(doc(db, "attendanceSessions", sessionId), {
      wasOverridden: true,
      overriddenAt: serverTimestamp(),
      overriddenBy: "monitor", // Could be the actual monitor ID
      updatedAt: serverTimestamp(),
    })

    return { success: true }
  } catch (error) {
    console.error("Error overriding attendance:", error)
    return { success: false, error: "Failed to override attendance" }
  }
}

export const getMonitoringStats = async () => {
  try {
    // Get today's date
    const today = new Date().toISOString().split("T")[0]

    // Get all sessions for today
    const sessionsQuery = query(collection(db, "attendanceSessions"), where("date", "==", today))
    const sessionsSnapshot = await getDocs(sessionsQuery)

    // Count active, paused, and completed sessions
    const activeSessions = sessionsSnapshot.docs.filter((doc) => doc.data().isActive && !doc.data().isPaused).length

    const pausedSessions = sessionsSnapshot.docs.filter((doc) => doc.data().isActive && doc.data().isPaused).length

    const completedSessions = sessionsSnapshot.docs.filter((doc) => !doc.data().isActive).length

    // Get teacher attendance for today
    const teacherAttendanceQuery = query(collection(db, "teacherAttendance"), where("date", "==", today))
    const teacherAttendanceSnapshot = await getDocs(teacherAttendanceQuery)

    const teacherPresent = teacherAttendanceSnapshot.docs.filter((doc) => doc.data().status === "present").length

    const teacherAbsent = teacherAttendanceSnapshot.docs.filter((doc) => doc.data().status === "absent").length

    const teacherLate = teacherAttendanceSnapshot.docs.filter((doc) => doc.data().status === "late").length

    // Get student attendance for today
    const studentAttendanceQuery = query(collection(db, "attendance"), where("date", "==", today))
    const studentAttendanceSnapshot = await getDocs(studentAttendanceQuery)

    const studentPresent = studentAttendanceSnapshot.docs.filter((doc) => doc.data().status === "present").length

    const studentAbsent = studentAttendanceSnapshot.docs.filter((doc) => doc.data().status === "absent").length

    const studentLate = studentAttendanceSnapshot.docs.filter((doc) => doc.data().status === "late").length

    return {
      success: true,
      stats: {
        sessions: {
          active: activeSessions,
          paused: pausedSessions,
          completed: completedSessions,
          total: sessionsSnapshot.size,
        },
        teacherAttendance: {
          present: teacherPresent,
          absent: teacherAbsent,
          late: teacherLate,
          total: teacherAttendanceSnapshot.size,
        },
        studentAttendance: {
          present: studentPresent,
          absent: studentAbsent,
          late: studentLate,
          total: studentAttendanceSnapshot.size,
        },
      },
    }
  } catch (error) {
    console.error("Error getting monitoring stats:", error)
    return { success: false, error: "Failed to fetch monitoring statistics" }
  }
}
