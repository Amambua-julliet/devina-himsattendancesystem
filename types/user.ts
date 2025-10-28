export interface UserProfile {
  uid: string
  email: string
  displayName: string
  photoURL: string | null
  role: "student" | "teacher" | "monitor" | "admin"
  schoolId: string
  departmentId: string
  courseIds: string[]
  createdAt: Date
  updatedAt: Date
}

export interface Course {
  id: string
  name: string
  students: string[]
  schoolId: string
  departmentId: string
  levelId: string
  semester: Semester
  teacherId: string
  teacherName?: string
  departmentName?: string
  levelName?: string
  schoolName?: string
  createdAt: Date
  updatedAt: Date
}

export interface AttendanceRecord {
  id: string
  studentId: string
  courseId: string
  date: Date
  timeSlot?: string // e.g., "08:00 AM - 09:00 AM"
  status: "present" | "absent" | "late" | "excused"
  recordedBy: string
  createdAt: Date
  updatedAt: Date
}

export interface TeacherAttendanceRecord {
  id: string
  teacherId: string
  date: Date
  arrivalTime: Date
  status: "present" | "absent" | "late"
  videoUrl?: string
  recordedBy?: string
  createdAt: Date
  updatedAt: Date
}

export interface Department {
  id: string
  name: string
  schoolId: string
  createdAt: Date
  updatedAt: Date
}

export interface Level {
  id: string
  name: string
  schoolId: string
  departmentId: string
  createdAt: Date
  updatedAt: Date
}

export interface School {
  id: string
  name?: string
  createdAt: Date
  updatedAt: Date
}

export interface TimetableEntry {
  id: string
  day: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday"
  startTime: string // e.g., "08:00"
  endTime: string // e.g., "09:00"
  courseId: string
  teacherId: string
  room: string
  schoolId: string
  departmentId: string
  levelId: string
  semester: string
  createdAt: Date
  updatedAt: Date
}

export interface Timetable {
  id: string
  name: string
  type: "teacher" | "department" | "school" | "level"
  targetId: string // teacherId, departmentId, schoolId, or levelId
  entries: TimetableEntry[]
  sentAt?: Date | null // When the timetable was sent to the teacher (for teacher timetables)
  createdAt: Date
  updatedAt: Date
}

export type Semester = "Fall" | "Spring" | "Summer" | "First" | "Second" | "Third"
