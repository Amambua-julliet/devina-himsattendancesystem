// Utility functions for attendance management

export interface User {
  id: string
  name: string
  email: string
  role: "admin" | "teacher" | "attendance_monitor" | "class_delegate"
  department?: string
  school?: string
  class?: string
}

export interface School {
  id: string
  name: string
  departments: Department[]
  createdAt: Date
}

export interface Department {
  id: string
  name: string
  schoolId: string
  teachers: Teacher[]
  students: Student[]
}

export interface Teacher {
  id: string
  name: string
  email: string
  departmentId: string
  courses: Course[]
}

export interface Student {
  id: string
  name: string
  email: string
  matricule: string
  departmentId: string
  semester: string
}

export interface Course {
  id: string
  name: string
  code: string
  teacherId: string
  departmentId: string
  schedule: ClassSchedule[]
  students: string[] // student IDs
}

export interface ClassSchedule {
  id: string
  courseId: string
  dayOfWeek: number // 0-6 (Sunday-Saturday)
  startTime: string // "HH:MM"
  endTime: string // "HH:MM"
  room?: string
}

export interface AttendanceRecord {
  id: string
  courseId: string
  date: Date
  period: string
  studentAttendance: StudentAttendance[]
  teacherAttendance?: TeacherAttendance
  takenBy: string // user ID
  takenAt: Date
  status: "active" | "completed" | "paused"
}

export interface StudentAttendance {
  studentId: string
  status: "present" | "absent" | "late"
  timestamp?: Date
  markedBy: string // user ID
}

export interface TeacherAttendance {
  teacherId: string
  status: "present" | "absent"
  timestamp: Date
  markedBy: string // user ID (class delegate)
}

// Utility functions
export const isWithinScheduledTime = (schedule: ClassSchedule, currentTime: Date): boolean => {
  const currentDay = currentTime.getDay()
  const currentHour = currentTime.getHours()
  const currentMinute = currentTime.getMinutes()
  const currentTimeInMinutes = currentHour * 60 + currentMinute

  if (currentDay !== schedule.dayOfWeek) return false

  const [startHour, startMinute] = schedule.startTime.split(":").map(Number)
  const [endHour, endMinute] = schedule.endTime.split(":").map(Number)

  const startTimeInMinutes = startHour * 60 + startMinute
  const endTimeInMinutes = endHour * 60 + endMinute

  return currentTimeInMinutes >= startTimeInMinutes && currentTimeInMinutes <= endTimeInMinutes
}

export const canTakeAttendance = (
  user: User,
  course: Course,
  schedule: ClassSchedule,
  currentTime: Date,
): { canTake: boolean; reason?: string } => {
  const isInTime = isWithinScheduledTime(schedule, currentTime)

  if (!isInTime) {
    return { canTake: false, reason: "Not within scheduled class time" }
  }

  switch (user.role) {
    case "teacher":
      if (course.teacherId !== user.id) {
        return { canTake: false, reason: "Not assigned to this course" }
      }
      return { canTake: true }

    case "attendance_monitor":
      return { canTake: true }

    case "class_delegate":
      // Class delegates can only mark teacher attendance
      return { canTake: true }

    default:
      return { canTake: false, reason: "Insufficient permissions" }
  }
}

export const calculateAttendanceRate = (records: AttendanceRecord[]): number => {
  if (records.length === 0) return 0

  const totalSessions = records.length
  const totalStudents = records.reduce((sum, record) => sum + record.studentAttendance.length, 0)
  const presentStudents = records.reduce(
    (sum, record) => sum + record.studentAttendance.filter((att) => att.status === "present").length,
    0,
  )

  return totalStudents > 0 ? (presentStudents / totalStudents) * 100 : 0
}

export const formatScheduleTime = (schedule: ClassSchedule): string => {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
  return `${days[schedule.dayOfWeek]} ${schedule.startTime}-${schedule.endTime}`
}

export const generateMatriculeNumber = (departmentCode: string, year: number): string => {
  const randomNum = Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, "0")
  return `${departmentCode}${year}${randomNum}`
}
