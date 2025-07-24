"use server"

import { adminDb } from "@/lib/firebase-admin"
import type { AttendanceRecord, Course, UserProfile } from "@/types/user"
import { formatTimestampToDate } from "@/lib/firebase-firestore"
import type { QueryDocumentSnapshot, DocumentData } from "firebase-admin/firestore"
import * as admin from "firebase-admin"

// Get courses assigned to a class delegate
export async function getDelegateCourses(delegateId: string): Promise<Course[]> {
  try {
    const coursesRef = adminDb.collection("courses")
    const snapshot = await coursesRef.where("students", "array-contains", delegateId).get()
    return snapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: formatTimestampToDate(doc.data().createdAt),
      updatedAt: formatTimestampToDate(doc.data().updatedAt),
    })) as Course[]
  } catch (error) {
    console.error("Error fetching delegate courses:", error)
    throw new Error("Failed to fetch courses")
  }
}

// Get students in a specific course (similar to teacher's function)
export async function getStudentsInCourseForDelegate(courseId: string): Promise<UserProfile[]> {
  try {
    const courseDoc = await adminDb.collection("courses").doc(courseId).get()
    if (!courseDoc.exists) {
      return []
    }
    const courseData = courseDoc.data() as Course
    if (!courseData.students || courseData.students.length === 0) {
      return []
    }

    const studentsRef = adminDb.collection("users")
    const snapshot = await studentsRef
      .where(admin.firestore.FieldPath.documentId(), "in", courseData.students)
      .get()

    return snapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
      uid: doc.id,
      ...doc.data(),
      createdAt: formatTimestampToDate(doc.data().createdAt),
      updatedAt: formatTimestampToDate(doc.data().updatedAt),
    })) as UserProfile[]
  } catch (error) {
    console.error("Error fetching students for delegate:", error)
    throw new Error("Failed to fetch students")
  }
}

// Record attendance (similar to teacher's function)
export async function recordAttendanceDelegate(
  studentId: string,
  courseId: string,
  date: Date,
  status: "present" | "absent" | "late" | "excused",
  recordedBy: string,
): Promise<AttendanceRecord> {
  try {
    const attendanceRef = adminDb.collection("attendance")
    const newRecord = {
      studentId,
      courseId,
      date: admin.firestore.Timestamp.fromDate(date),
      status,
      recordedBy,
      createdAt: admin.firestore.Timestamp.now(),
      updatedAt: admin.firestore.Timestamp.now(),
    }
    const docRef = await attendanceRef.add(newRecord)
    return {
      id: docRef.id,
      ...newRecord,
      createdAt: formatTimestampToDate(newRecord.createdAt),
      updatedAt: formatTimestampToDate(newRecord.updatedAt),
      date: formatTimestampToDate(newRecord.date),
    } as AttendanceRecord
  } catch (error) {
    console.error("Error recording attendance for delegate:", error)
    throw new Error("Failed to record attendance")
  }
}

// Get attendance records for a specific course (similar to teacher's function)
export async function getCourseAttendanceRecordsDelegate(courseId: string): Promise<AttendanceRecord[]> {
  try {
    const attendanceRef = adminDb.collection("attendance")
    const snapshot = await attendanceRef.where("courseId", "==", courseId).get()
    return snapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
      id: doc.id,
      ...doc.data(),
      date: formatTimestampToDate(doc.data().date),
      createdAt: formatTimestampToDate(doc.data().createdAt),
      updatedAt: formatTimestampToDate(doc.data().updatedAt),
    })) as AttendanceRecord[]
  } catch (error) {
    console.error("Error fetching attendance records for delegate:", error)
    throw new Error("Failed to fetch attendance records")
  }
}
