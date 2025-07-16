import type { Timestamp } from "firebase/firestore"

export type UserRole = "admin" | "teacher" | "attendance_monitor" | "class_delegate" | "student"

export interface UserProfile {
  uid: string
  email: string
  displayName: string | null
  photoURL: string | null
  role: UserRole
  schoolId?: string
  departmentId?: string
  courseIds?: string[]
  createdAt: Timestamp
  updatedAt: Timestamp
}

export interface School {
  id: string
  name: string
  address: string
  createdAt: Timestamp
  updatedAt: Timestamp
}

export interface Department {
  id: string
  name: string
  schoolId: string
  createdAt: Timestamp
  updatedAt: Timestamp
}

export interface Course {
  id: string
  name: string
  departmentId: string
  teacherId: string // UID of the teacher assigned to this course
  students: string[] // Array of student UIDs enrolled in this course
  createdAt: Timestamp
  updatedAt: Timestamp
}

export interface AttendanceRecord {
  id: string
  studentId: string
  courseId: string
  date: Timestamp
  status: "present" | "absent" | "late" | "excused"
  recordedBy: string // UID of the teacher or delegate who recorded it
  createdAt: Timestamp
  updatedAt: Timestamp
}
