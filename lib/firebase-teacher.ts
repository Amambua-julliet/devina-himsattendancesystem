import { collection, doc, addDoc, getDoc, getDocs, query, where, orderBy, serverTimestamp } from "firebase/firestore"
import { db } from "./firebase-config"

// Course Management
export const getTeacherCourses = async (teacherId: string) => {
  try {
    const q = query(
      collection(db, "courses"),
      where("teacherId", "==", teacherId),
      where("isActive", "==", true),
      orderBy("name"),
    )
    const querySnapshot = await getDocs(q)
    const courses = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
    return { success: true, courses }
  } catch (error) {
    console.error("Error getting teacher courses:", error)
    return { success: false, error: "Failed to fetch courses", courses: [] }
  }
}

export const getCourseDetails = async (courseId: string) => {
  try {
    const courseDoc = await getDoc(doc(db, "courses", courseId))

    if (!courseDoc.exists()) {
      return { success: false, error: "Course not found" }
    }

    const courseData = {
      id: courseDoc.id,
      ...courseDoc.data(),
    }

    // Get enrolled students
    const studentsQuery = query(
      collection(db, "users"),
      where("role", "==", "student"),
      where("courses", "array-contains", courseId),
    )
    const studentsSnapshot = await getDocs(studentsQuery)
    const students = studentsSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    return {
      success: true,
      course: courseData,
      students,
    }
  } catch (error) {
    console.error("Error getting course details:", error)
    return { success: false, error: "Failed to fetch course details" }
  }
}

// Attendance Management
export const markStudentAttendance = async (attendanceData: {
  courseId: string
  teacherId: string
  date: string
  students: Array<{
    studentId: string
    status: "present" | "absent" | "late"
    notes?: string
  }>
}) => {
  try {
    // Create attendance records for each student
    const { courseId, teacherId, date, students } = attendanceData

    // Get course details
    const courseDoc = await getDoc(doc(db, "courses", courseId))
    if (!courseDoc.exists()) {
      return { success: false, error: "Course not found" }
    }
    const courseData = courseDoc.data()

    // Create attendance records
    const attendancePromises = students.map((student) =>
      addDoc(collection(db, "attendance"), {
        courseId,
        courseName: courseData.name,
        courseCode: courseData.code,
        teacherId,
        studentId: student.studentId,
        status: student.status,
        notes: student.notes || "",
        date,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
    )

    await Promise.all(attendancePromises)

    return { success: true }
  } catch (error) {
    console.error("Error marking attendance:", error)
    return { success: false, error: "Failed to mark attendance" }
  }
}

export const getAttendanceHistory = async (courseId: string, date?: string) => {
  try {
    let q

    if (date) {
      q = query(
        collection(db, "attendance"),
        where("courseId", "==", courseId),
        where("date", "==", date),
        orderBy("createdAt", "desc"),
      )
    } else {
      q = query(
        collection(db, "attendance"),
        where("courseId", "==", courseId),
        orderBy("date", "desc"),
        orderBy("createdAt", "desc"),
      )
    }

    const querySnapshot = await getDocs(q)
    const attendance = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    return { success: true, attendance }
  } catch (error) {
    console.error("Error getting attendance history:", error)
    return { success: false, error: "Failed to fetch attendance history", attendance: [] }
  }
}

export const getTeacherAttendanceStats = async (teacherId: string) => {
  try {
    // Get all courses taught by this teacher
    const coursesQuery = query(
      collection(db, "courses"),
      where("teacherId", "==", teacherId),
      where("isActive", "==", true),
    )
    const coursesSnapshot = await getDocs(coursesQuery)
    const courseIds = coursesSnapshot.docs.map((doc) => doc.id)

    // Get attendance records for these courses
    const attendanceStats = []

    for (const courseId of courseIds) {
      const courseDoc = await getDoc(doc(db, "courses", courseId))
      const courseData = courseDoc.data()

      const attendanceQuery = query(collection(db, "attendance"), where("courseId", "==", courseId))
      const attendanceSnapshot = await getDocs(attendanceQuery)

      // Calculate attendance rates
      const totalRecords = attendanceSnapshot.size
      const presentCount = attendanceSnapshot.docs.filter((doc) => doc.data().status === "present").length
      const absentCount = attendanceSnapshot.docs.filter((doc) => doc.data().status === "absent").length
      const lateCount = attendanceSnapshot.docs.filter((doc) => doc.data().status === "late").length

      const attendanceRate = totalRecords > 0 ? (presentCount / totalRecords) * 100 : 0

      attendanceStats.push({
        courseId,
        courseName: courseData?.name || "Unknown Course",
        courseCode: courseData?.code || "",
        totalRecords,
        presentCount,
        absentCount,
        lateCount,
        attendanceRate: attendanceRate.toFixed(1),
      })
    }

    return { success: true, stats: attendanceStats }
  } catch (error) {
    console.error("Error getting teacher attendance stats:", error)
    return { success: false, error: "Failed to fetch attendance statistics", stats: [] }
  }
}
