// app/actions/teacher-actions.ts
"use server";

import { db, Timestamp, documentId } from "@/lib/firebase-config";
import { collection, query, where, getDocs, doc, getDoc, addDoc } from "firebase/firestore";
import type { Course, AttendanceRecord, UserProfile } from "@/types/user";

// Helper function to convert Firestore data
const formatDocData = (doc: any) => ({
  ...doc.data(),
  id: doc.id,
  createdAt: doc.data().createdAt?.toDate() || new Date(),
  updatedAt: doc.data().updatedAt?.toDate() || new Date(),
});

// Get courses taught by a specific teacher
export async function getTeacherCourses(teacherId: string): Promise<Course[]> {
  try {
    const q = query(
      collection(db, "courses"),
      where("teacherId", "==", teacherId)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(formatDocData) as Course[];
  } catch (error) {
    console.error("Error fetching courses:", error);
    throw new Error("Failed to fetch courses");
  }
}

// Get students enrolled in a specific course
export async function getStudentsInCourse(courseId: string): Promise<UserProfile[]> {
  try {
    const courseDoc = await getDoc(doc(db, "courses", courseId));
    if (!courseDoc.exists()) {
      throw new Error("Course not found");
    }

    const studentIds = courseDoc.data().students || [];
    if (studentIds.length === 0) return [];

    // Process in batches of 10 (Firestore limit)
    const batchSize = 10;
    const students: UserProfile[] = [];

    for (let i = 0; i < studentIds.length; i += batchSize) {
      const batch = studentIds.slice(i, i + batchSize);
      const q = query(
        collection(db, "users"),
        where(documentId(), "in", batch)  // Fixed this line
      );
      const snapshot = await getDocs(q);
      snapshot.forEach(doc => {
        students.push(formatDocData(doc) as UserProfile);
      });
    }

    return students;
  } catch (error) {
    console.error("Error fetching students:", error);
    throw new Error("Failed to fetch students");
  }
}

// Record attendance
export async function recordAttendance(
  studentId: string,
  courseId: string,
  date: Date,
  status: "present" | "absent" | "late" | "excused",
  recordedBy: string
): Promise<AttendanceRecord> {
  try {
    const attendanceData = {
      studentId,
      courseId,
      date: Timestamp.fromDate(date),
      status,
      recordedBy,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    const docRef = await addDoc(collection(db, "attendance"), attendanceData);
    return {
      id: docRef.id,
      ...attendanceData,
      date: attendanceData.date.toDate(),
      createdAt: attendanceData.createdAt.toDate(),
      updatedAt: attendanceData.updatedAt.toDate(),
    };
  } catch (error) {
    console.error("Error recording attendance:", error);
    throw new Error("Failed to record attendance");
  }
}

// Get attendance records
export async function getCourseAttendanceRecords(courseId: string): Promise<AttendanceRecord[]> {
  try {
    const q = query(
      collection(db, "attendance"),
      where("courseId", "==", courseId)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      ...formatDocData(doc),
      date: doc.data().date?.toDate() || new Date(),
    })) as AttendanceRecord[];
  } catch (error) {
    console.error("Error fetching attendance:", error);
    throw new Error("Failed to fetch attendance records");
  }
}