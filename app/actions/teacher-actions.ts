// app/actions/teacher-actions.ts
"use server";

import { db, Timestamp, documentId } from "@/lib/firebase-config";
import { collection, query, where, getDocs, doc, getDoc, addDoc } from "firebase/firestore";
import type { Course, AttendanceRecord, UserProfile, TeacherAttendanceRecord } from "@/types/user";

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
  recordedBy: string,
  timeSlot?: string
): Promise<AttendanceRecord> {
  try {
    const attendanceData = {
      studentId,
      courseId,
      date: Timestamp.fromDate(date),
      timeSlot,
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

// Export attendance as CSV
export async function exportAttendanceAsCSV(courseId: string, teacherId: string, courseName: string): Promise<string> {
  try {
    const records = await getCourseAttendanceRecords(courseId);

    // Get course and student details
    const courseDoc = await getDoc(doc(db, "courses", courseId));
    if (!courseDoc.exists()) {
      throw new Error("Course not found");
    }

    const studentIds = courseDoc.data().students || [];
    const students: UserProfile[] = [];

    // Get student details in batches
    const batchSize = 10;
    for (let i = 0; i < studentIds.length; i += batchSize) {
      const batch = studentIds.slice(i, i + batchSize);
      const q = query(
        collection(db, "users"),
        where(documentId(), "in", batch)
      );
      const snapshot = await getDocs(q);
      snapshot.forEach(doc => {
        students.push(formatDocData(doc) as UserProfile);
      });
    }

    // Create CSV header
    const headers = ["Date", "Student Name", "Student Email", "Status", "Recorded By"];

    // Create CSV rows
    const rows = records.map(record => {
      const student = students.find(s => s.uid === record.studentId);
      const dateStr = record.date.toISOString().split('T')[0]; // YYYY-MM-DD format
      return [
        dateStr,
        student?.displayName || "Unknown Student",
        student?.email || "Unknown Email",
        record.status,
        record.recordedBy || "Unknown"
      ];
    });

    // Sort by date
    rows.sort((a, b) => a[0].localeCompare(b[0]));

    // Combine headers and rows
    const csvContent = [headers, ...rows]
      .map(row => row.map(field => `"${field}"`).join(","))
      .join("\n");

    return csvContent;
  } catch (error) {
    console.error("Error exporting attendance:", error);
    throw new Error("Failed to export attendance records");
  }
}

// Get teacher attendance statistics
export async function getTeacherAttendanceStats(teacherId: string): Promise<{
  totalRecorded: number;
  todayRecorded: number;
  averageAttendanceRate: number;
  courseStats: Array<{
    courseId: string;
    courseName: string;
    totalRecords: number;
    presentCount: number;
    attendanceRate: number;
  }>;
}> {
  try {
    const courses = await getTeacherCourses(teacherId);
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);

    let totalRecorded = 0;
    let todayRecorded = 0;
    let totalPresent = 0;
    const courseStats = [];

    for (const course of courses) {
      const records = await getCourseAttendanceRecords(course.id);
      const coursePresent = records.filter(r => r.status === "present").length;
      const courseTodayRecords = records.filter(r =>
        r.date >= todayStart && r.date < todayEnd
      ).length;

      totalRecorded += records.length;
      todayRecorded += courseTodayRecords;
      totalPresent += coursePresent;

      courseStats.push({
        courseId: course.id,
        courseName: course.name,
        totalRecords: records.length,
        presentCount: coursePresent,
        attendanceRate: records.length > 0 ? Math.round((coursePresent / records.length) * 100) : 0
      });
    }

    const averageAttendanceRate = totalRecorded > 0 ? Math.round((totalPresent / totalRecorded) * 100) : 0;

    return {
      totalRecorded,
      todayRecorded,
      averageAttendanceRate,
      courseStats
    };
  } catch (error) {
    console.error("Error fetching teacher attendance stats:", error);
    throw new Error("Failed to fetch teacher attendance statistics");
  }
}

// Get all teachers with their details for admin view
export async function getAllTeachersForAdmin(): Promise<Array<UserProfile & {
  schoolName?: string;
  departmentName?: string;
  coursesCount: number;
  totalStudents: number;
  attendanceStats?: {
    totalRecorded: number;
    averageAttendanceRate: number;
  };
}>> {
  try {
    const q = query(
      collection(db, "users"),
      where("role", "==", "teacher")
    );
    const snapshot = await getDocs(q);
    const teachers = snapshot.docs.map(formatDocData) as UserProfile[];

    // Get additional details for each teacher
    const teachersWithDetails = await Promise.all(
      teachers.map(async (teacher) => {
        try {
          // Get school name
          let schoolName = "Unknown School";
          if (teacher.schoolId) {
            const schoolDoc = await getDoc(doc(db, "schools", teacher.schoolId));
            if (schoolDoc.exists()) {
              schoolName = schoolDoc.data().name || "Unknown School";
            }
          }

          // Get department name
          let departmentName = "Unknown Department";
          if (teacher.departmentId) {
            const deptDoc = await getDoc(doc(db, "departments", teacher.departmentId));
            if (deptDoc.exists()) {
              departmentName = deptDoc.data().name || "Unknown Department";
            }
          }

          // Get courses taught by this teacher
          const courses = await getTeacherCourses(teacher.uid);
          const coursesCount = courses.length;
          const totalStudents = courses.reduce((total, course) => total + (course.students?.length || 0), 0);

          // Get attendance statistics
          let attendanceStats;
          try {
            const stats = await getTeacherAttendanceStats(teacher.uid);
            attendanceStats = {
              totalRecorded: stats.totalRecorded,
              averageAttendanceRate: stats.averageAttendanceRate
            };
          } catch (error) {
            console.error(`Error getting attendance stats for teacher ${teacher.uid}:`, error);
            attendanceStats = {
              totalRecorded: 0,
              averageAttendanceRate: 0
            };
          }

          return {
            ...teacher,
            schoolName,
            departmentName,
            coursesCount,
            totalStudents,
            attendanceStats
          };
        } catch (error) {
          console.error(`Error processing teacher ${teacher.uid}:`, error);
          return {
            ...teacher,
            schoolName: "Unknown School",
            departmentName: "Unknown Department",
            coursesCount: 0,
            totalStudents: 0,
            attendanceStats: {
              totalRecorded: 0,
              averageAttendanceRate: 0
            }
          };
        }
      })
    );

    return teachersWithDetails;
  } catch (error) {
    console.error("Error fetching teachers for admin:", error);
    throw new Error("Failed to fetch teachers");
  }
}

// Record teacher attendance with video evidence
export async function recordTeacherAttendance(
  teacherId: string,
  date: Date,
  arrivalTime: Date,
  videoUrl?: string,
  recordedBy?: string
): Promise<TeacherAttendanceRecord> {
  try {
    // Save attendance record
    const attendanceData = {
      teacherId,
      date: Timestamp.fromDate(date),
      arrivalTime: Timestamp.fromDate(arrivalTime),
      status: "present" as const, // Teachers mark themselves as present when they check in
      videoUrl,
      recordedBy,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    const docRef = await addDoc(collection(db, "teacher_attendance"), attendanceData);
    return {
      id: docRef.id,
      ...attendanceData,
      date: attendanceData.date.toDate(),
      arrivalTime: attendanceData.arrivalTime.toDate(),
      createdAt: attendanceData.createdAt.toDate(),
      updatedAt: attendanceData.updatedAt.toDate(),
    };
  } catch (error) {
    console.error("Error recording teacher attendance:", error);
    throw new Error("Failed to record teacher attendance");
  }
}

// Get teacher attendance records for a specific date
export async function getTeacherAttendanceRecords(date: Date): Promise<TeacherAttendanceRecord[]> {
  try {
    const q = query(
      collection(db, "teacher_attendance"),
      where("date", "==", Timestamp.fromDate(date))
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      ...formatDocData(doc),
      date: doc.data().date?.toDate() || new Date(),
      arrivalTime: doc.data().arrivalTime?.toDate() || new Date(),
    })) as TeacherAttendanceRecord[];
  } catch (error) {
    console.error("Error fetching teacher attendance:", error);
    throw new Error("Failed to fetch teacher attendance records");
  }
}

// Get teacher details by ID for admin view
export async function getTeacherDetailsForAdmin(teacherId: string): Promise<UserProfile & {
  schoolName?: string;
  departmentName?: string;
  courses: Course[];
  attendanceStats: {
    totalRecorded: number;
    todayRecorded: number;
    averageAttendanceRate: number;
    courseStats: Array<{
      courseId: string;
      courseName: string;
      totalRecords: number;
      presentCount: number;
      attendanceRate: number;
    }>;
  };
}> {
  try {
    const teacherDoc = await getDoc(doc(db, "users", teacherId));
    if (!teacherDoc.exists()) {
      throw new Error("Teacher not found");
    }

    const teacher = formatDocData(teacherDoc) as UserProfile;

    // Get school name
    let schoolName = "Unknown School";
    if (teacher.schoolId) {
      const schoolDoc = await getDoc(doc(db, "schools", teacher.schoolId));
      if (schoolDoc.exists()) {
        schoolName = schoolDoc.data().name || "Unknown School";
      }
    }

    // Get department name
    let departmentName = "Unknown Department";
    if (teacher.departmentId) {
      const deptDoc = await getDoc(doc(db, "departments", teacher.departmentId));
      if (deptDoc.exists()) {
        departmentName = deptDoc.data().name || "Unknown Department";
      }
    }

    // Get courses and attendance stats
    const courses = await getTeacherCourses(teacherId);
    const attendanceStats = await getTeacherAttendanceStats(teacherId);

    return {
      ...teacher,
      schoolName,
      departmentName,
      courses,
      attendanceStats
    };
  } catch (error) {
    console.error("Error fetching teacher details for admin:", error);
    throw new Error("Failed to fetch teacher details");
  }
}
