import { collection, doc, addDoc, getDoc, getDocs, query, where, orderBy, serverTimestamp } from "firebase/firestore"
import { db } from "./firebase-config"

// Class Delegate Functions
export const getClassSchedule = async (classId: string, date?: string) => {
  try {
    // Get today's date if not provided
    const scheduleDate = date || new Date().toISOString().split("T")[0]

    // Get the day of the week (0 = Sunday, 1 = Monday, etc.)
    const dayOfWeek = new Date(scheduleDate).getDay()
    const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"]
    const dayName = days[dayOfWeek]

    // Get courses for this class that have sessions on this day
    const q = query(
      collection(db, "courses"),
      where("classes", "array-contains", classId),
      where("isActive", "==", true),
    )
    const coursesSnapshot = await getDocs(q)

    // Filter courses that have sessions on this day
    const todaySchedule = []

    for (const courseDoc of coursesSnapshot.docs) {
      const courseData = courseDoc.data()
      const schedule = courseData.schedule || []

      // Find sessions for today
      const todaySessions = schedule.filter((session) => session.day.toLowerCase() === dayName)

      if (todaySessions.length > 0) {
        // Get teacher info
        const teacherDoc = await getDoc(doc(db, "users", courseData.teacherId))
        const teacherData = teacherDoc.exists() ? teacherDoc.data() : { firstName: "Unknown", lastName: "Teacher" }

        // Check if attendance has been marked for this teacher today
        const teacherAttendanceQuery = query(
          collection(db, "teacherAttendance"),
          where("courseId", "==", courseDoc.id),
          where("date", "==", scheduleDate),
        )
        const teacherAttendanceSnapshot = await getDocs(teacherAttendanceQuery)
        const teacherAttendance =
          teacherAttendanceSnapshot.docs.length > 0 ? teacherAttendanceSnapshot.docs[0].data() : null

        // Add to schedule
        todaySessions.forEach((session) => {
          todaySchedule.push({
            id: courseDoc.id,
            name: courseData.name,
            code: courseData.code,
            teacher: `${teacherData.firstName} ${teacherData.lastName}`,
            teacherId: courseData.teacherId,
            time: `${session.startTime}-${session.endTime}`,
            room: session.room || "TBD",
            teacherPresent: teacherAttendance ? teacherAttendance.status : null,
            attendanceMarked: teacherAttendance !== null,
          })
        })
      }
    }

    // Sort by time
    todaySchedule.sort((a, b) => {
      const timeA = a.time.split("-")[0]
      const timeB = b.time.split("-")[0]
      return timeA.localeCompare(timeB)
    })

    return { success: true, schedule: todaySchedule }
  } catch (error) {
    console.error("Error getting class schedule:", error)
    return { success: false, error: "Failed to fetch class schedule", schedule: [] }
  }
}

export const markTeacherAttendance = async (attendanceData: {
  courseId: string
  teacherId: string
  delegateId: string
  status: "present" | "absent" | "late"
  date: string
  time: string
  notes?: string
}) => {
  try {
    const { courseId, teacherId, delegateId, status, date, time, notes } = attendanceData

    // Get course details
    const courseDoc = await getDoc(doc(db, "courses", courseId))
    if (!courseDoc.exists()) {
      return { success: false, error: "Course not found" }
    }
    const courseData = courseDoc.data()

    // Create teacher attendance record
    await addDoc(collection(db, "teacherAttendance"), {
      courseId,
      courseName: courseData.name,
      courseCode: courseData.code,
      teacherId,
      delegateId,
      status,
      date,
      time,
      notes: notes || "",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })

    return { success: true }
  } catch (error) {
    console.error("Error marking teacher attendance:", error)
    return { success: false, error: "Failed to mark teacher attendance" }
  }
}

export const getTeacherAttendanceHistory = async (classId: string, startDate?: string, endDate?: string) => {
  try {
    // Default to last 30 days if dates not provided
    const end = endDate || new Date().toISOString().split("T")[0]
    const start = startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]

    // Get courses for this class
    const coursesQuery = query(
      collection(db, "courses"),
      where("classes", "array-contains", classId),
      where("isActive", "==", true),
    )
    const coursesSnapshot = await getDocs(coursesQuery)
    const courseIds = coursesSnapshot.docs.map((doc) => doc.id)

    // Get teacher attendance for these courses
    const attendanceQuery = query(
      collection(db, "teacherAttendance"),
      where("courseId", "in", courseIds),
      where("date", ">=", start),
      where("date", "<=", end),
      orderBy("date", "desc"),
      orderBy("createdAt", "desc"),
    )
    const attendanceSnapshot = await getDocs(attendanceQuery)

    const attendance = attendanceSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    return { success: true, attendance }
  } catch (error) {
    console.error("Error getting teacher attendance history:", error)
    return { success: false, error: "Failed to fetch attendance history", attendance: [] }
  }
}

export const getDelegateStats = async (delegateId: string, classId: string) => {
  try {
    // Get all teacher attendance records marked by this delegate
    const attendanceQuery = query(collection(db, "teacherAttendance"), where("delegateId", "==", delegateId))
    const attendanceSnapshot = await getDocs(attendanceQuery)

    // Calculate statistics
    const totalRecords = attendanceSnapshot.size
    const presentCount = attendanceSnapshot.docs.filter((doc) => doc.data().status === "present").length
    const absentCount = attendanceSnapshot.docs.filter((doc) => doc.data().status === "absent").length
    const lateCount = attendanceSnapshot.docs.filter((doc) => doc.data().status === "late").length

    // Get teacher attendance rate for this class
    const coursesQuery = query(
      collection(db, "courses"),
      where("classes", "array-contains", classId),
      where("isActive", "==", true),
    )
    const coursesSnapshot = await getDocs(coursesQuery)
    const courseIds = coursesSnapshot.docs.map((doc) => doc.id)

    const classAttendanceQuery = query(collection(db, "teacherAttendance"), where("courseId", "in", courseIds))
    const classAttendanceSnapshot = await getDocs(classAttendanceQuery)

    const classPresent = classAttendanceSnapshot.docs.filter((doc) => doc.data().status === "present").length
    const classTotal = classAttendanceSnapshot.size
    const classAttendanceRate = classTotal > 0 ? (classPresent / classTotal) * 100 : 0

    return {
      success: true,
      stats: {
        totalRecorded: totalRecords,
        teacherPresent: presentCount,
        teacherAbsent: absentCount,
        teacherLate: lateCount,
        attendanceRate: classAttendanceRate.toFixed(1),
      },
    }
  } catch (error) {
    console.error("Error getting delegate stats:", error)
    return { success: false, error: "Failed to fetch delegate statistics" }
  }
}
