import type { Timestamp } from "firebase/firestore"

export type UserRole = "admin" | "teacher" | "attendance_monitor" | "class_delegate" | "student"
export type Semester = "First Semester" | "Second Semester"

export interface UserProfile {
  uid: string
  email: string
  displayName: string | null
  photoURL: string | null
  role: UserRole
  matriculeNumber?: string // Added matricule number for students and teachers
  schoolId?: string
  departmentId?: string
  courseIds?: string[]
  createdAt: Date
  updatedAt: Date
}

export interface School {
  id: string
  name: string
  address?: string // Made address optional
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

export interface Course {
  id: string
  name: string
  departmentId: string
  teacherId: string // UID of the teacher assigned to this course
  students: string[] // Array of student UIDs enrolled in this course
  semester: Semester // Added semester field
  createdAt: Date
  updatedAt: Date
}

export interface AttendanceRecord {
  id: string
  studentId: string
  courseId: string
  date: Date
  status: "present" | "absent" | "late" | "excused"
  recordedBy: string // UID of the teacher or delegate who recorded it
  createdAt: Date
  updatedAt: Date
}