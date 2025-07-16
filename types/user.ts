import type { Timestamp } from "firebase/firestore"

export type UserRole = "admin" | "teacher" | "attendance_monitor" | "class_delegate" | "student"

export interface UserProfile {
  uid: string
  email: string
  firstName: string
  lastName: string
  role: UserRole
  isApproved: boolean
  isActive: boolean
  employeeId?: string
  matriculeNumber?: string
  school?: string
  department?: string
  className?: string // Renamed from 'class' to avoid keyword conflict
  phone?: string
  address?: string
  dateOfBirth?: Date | Timestamp // Allow both Date and Timestamp
  createdAt?: Date | Timestamp // Allow both Date and Timestamp
  updatedAt?: Date | Timestamp // Allow both Date and Timestamp
}

export interface School {
  id: string
  name: string
  address: string
  createdAt?: Date | Timestamp
  updatedAt?: Date | Timestamp
}

export interface Department {
  id: string
  name: string
  schoolName: string
  createdAt?: Date | Timestamp
  updatedAt?: Date | Timestamp
}

export interface Course {
  id: string
  name: string
  code: string
  departmentName: string
  schoolName: string
  teacherId?: string
  createdAt?: Date | Timestamp
  updatedAt?: Date | Timestamp
}

export interface Class {
  id: string
  name: string
  courseId: string
  teacherId: string
  students: string[] // Array of student UIDs
  schedule: { day: string; time: string; location: string }[]
  createdAt?: Date | Timestamp
  updatedAt?: Date | Timestamp
}

export interface AttendanceRecord {
  id: string
  classId: string
  studentId: string
  date: Date | Timestamp
  status: "present" | "absent" | "late" | "excused"
  recordedBy: string // UID of the user who recorded it
  createdAt?: Date | Timestamp
  updatedAt?: Date | Timestamp
}
