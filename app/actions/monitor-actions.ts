"use server"

import { adminDb } from "@/lib/firebase-admin"
import type { AttendanceRecord, Course, UserProfile, TeacherAttendanceRecord } from "@/types/user"
import { formatTimestampToDate } from "@/lib/firebase-firestore"
import type { QueryDocumentSnapshot, DocumentData } from "firebase-admin/firestore"
import * as admin from "firebase-admin"

// Get all courses (for attendance monitor to select from)
export async function getAllCoursesForMonitor(): Promise<Course[]> {
  try {
    const coursesRef = adminDb.collection("courses")
    const snapshot = await coursesRef.get()
    return snapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: formatTimestampToDate(doc.data().createdAt),
      updatedAt: formatTimestampToDate(doc.data().updatedAt),
    })) as Course[]
  } catch (error) {
    console.error("Error fetching courses for monitor:", error)
    throw new Error("Failed to fetch courses")
  }
}

// Get students in a specific course
export async function getStudentsInCourseForMonitor(courseId: string): Promise<UserProfile[]> {
  try {
    const studentsRef = adminDb.collection("users")
    const snapshot = await studentsRef.where("courseIds", "array-contains", courseId).get()
    return snapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
      uid: doc.id,
      ...doc.data(),
      createdAt: formatTimestampToDate(doc.data().createdAt),
      updatedAt: formatTimestampToDate(doc.data().updatedAt),
    })) as UserProfile[]
  } catch (error) {
    console.error("Error fetching students for monitor:", error)
    throw new Error("Failed to fetch students")
  }
}

// Record attendance
export async function recordAttendanceMonitor(
  studentId: string,
  courseId: string,
  date: Date,
  status: "present" | "absent" | "late" | "excused",
  recordedBy: string,
): Promise<AttendanceRecord> {
  try {
    const attendanceRef = adminDb.collection("attendance")
    const dateString = date.toISOString().split('T')[0]
    const recordId = `${studentId}_${courseId}_${dateString}`
    const newRecord = {
      studentId,
      courseId,
      date: admin.firestore.Timestamp.fromDate(date),
      status,
      recordedBy,
      createdAt: admin.firestore.Timestamp.now(),
      updatedAt: admin.firestore.Timestamp.now(),
    }
    const docRef = attendanceRef.doc(recordId)
    await docRef.set(newRecord)
    return {
      id: recordId,
      ...newRecord,
      createdAt: formatTimestampToDate(newRecord.createdAt),
      updatedAt: formatTimestampToDate(newRecord.updatedAt),
      date: formatTimestampToDate(newRecord.date),
    } as AttendanceRecord
  } catch (error) {
    console.error("Error recording attendance for monitor:", error)
    throw new Error("Failed to record attendance")
  }
}

// Get attendance records for a specific course and date
export async function getCourseAttendanceRecordsMonitor(courseId: string, date: Date): Promise<AttendanceRecord[]> {
  try {
    const attendanceRef = adminDb.collection("attendance")
    const dateString = date.toISOString().split('T')[0]
    const snapshot = await attendanceRef
      .where("courseId", "==", courseId)
      .where("date", "==", admin.firestore.Timestamp.fromDate(date))
      .get()
    return snapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
      id: doc.id,
      ...doc.data(),
      date: formatTimestampToDate(doc.data().date),
      createdAt: formatTimestampToDate(doc.data().createdAt),
      updatedAt: formatTimestampToDate(doc.data().updatedAt),
    })) as AttendanceRecord[]
  } catch (error) {
    console.error("Error fetching attendance records for monitor:", error)
    throw new Error("Failed to fetch attendance records")
  }
}

// Get all teachers for attendance monitoring
export async function getAllTeachersForMonitor(): Promise<UserProfile[]> {
  try {
    const teachersRef = adminDb.collection("users")
    const snapshot = await teachersRef.where("role", "==", "teacher").get()
    return snapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
      uid: doc.id,
      ...doc.data(),
      createdAt: formatTimestampToDate(doc.data().createdAt),
      updatedAt: formatTimestampToDate(doc.data().updatedAt),
    })) as UserProfile[]
  } catch (error) {
    console.error("Error fetching teachers for monitor:", error)
    throw new Error("Failed to fetch teachers")
  }
}

// Get teacher attendance records for a specific date
export async function getTeacherAttendanceRecordsMonitor(date: Date): Promise<TeacherAttendanceRecord[]> {
  try {
    const teacherAttendanceRef = adminDb.collection("teacher_attendance")
    const snapshot = await teacherAttendanceRef
      .where("date", "==", admin.firestore.Timestamp.fromDate(date))
      .get()
    return snapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
      id: doc.id,
      ...doc.data(),
      date: formatTimestampToDate(doc.data().date),
      arrivalTime: formatTimestampToDate(doc.data().arrivalTime),
      createdAt: formatTimestampToDate(doc.data().createdAt),
      updatedAt: formatTimestampToDate(doc.data().updatedAt),
    })) as TeacherAttendanceRecord[]
  } catch (error) {
    console.error("Error fetching teacher attendance records for monitor:", error)
    throw new Error("Failed to fetch teacher attendance records")
  }
}

// Update teacher attendance status (for monitor to mark as present/absent/late)
export async function updateTeacherAttendanceStatus(
  teacherId: string,
  date: Date,
  status: "present" | "absent" | "late",
  recordedBy: string
): Promise<void> {
  try {
    const teacherAttendanceRef = adminDb.collection("teacher_attendance")
    const dateString = date.toISOString().split('T')[0]
    const recordId = `${teacherId}_${dateString}`

    const docRef = teacherAttendanceRef.doc(recordId)
    const doc = await docRef.get()

    if (doc.exists) {
      // Update existing record
      await docRef.update({
        status,
        recordedBy,
        updatedAt: admin.firestore.Timestamp.now(),
      })
    } else {
      // Create new record if it doesn't exist
      await docRef.set({
        teacherId,
        date: admin.firestore.Timestamp.fromDate(date),
        arrivalTime: admin.firestore.Timestamp.fromDate(new Date()), // Default to now if not set
        status,
        recordedBy,
        createdAt: admin.firestore.Timestamp.now(),
        updatedAt: admin.firestore.Timestamp.now(),
      })
    }
  } catch (error) {
    console.error("Error updating teacher attendance status:", error)
    throw new Error("Failed to update teacher attendance status")
  }
}
